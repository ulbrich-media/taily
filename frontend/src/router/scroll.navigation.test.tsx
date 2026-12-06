import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { render } from '@testing-library/react'
import {
  type AnyRouter,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
  useBlocker,
} from '@tanstack/react-router'
import { registerDialogScrollGuard } from './scroll'

function Blocker() {
  useBlocker({ shouldBlockFn: () => false })
  return null
}

function setup(withBlocker: boolean) {
  const root = createRootRoute({
    component: () => (
      <>
        {withBlocker && <Blocker />}
        <Outlet />
      </>
    ),
  })
  const page = createRoute({
    getParentRoute: () => root,
    path: '/page',
    component: Outlet,
  })
  const dialog = createRoute({
    getParentRoute: () => page,
    path: '/dialog',
    staticData: { dialog: true },
    component: () => <div>dialog</div>,
  })
  const other = createRoute({
    getParentRoute: () => root,
    path: '/other',
    component: () => <div>other</div>,
  })
  const router = createRouter({
    routeTree: root.addChildren([page.addChildren([dialog]), other]),
    history: createMemoryHistory({ initialEntries: ['/page'] }),
  })
  registerDialogScrollGuard(router)
  // The test tree is not the app's registered route tree
  return router as unknown as AnyRouter
}

describe.each([false, true])('dialog scroll guard (blocker: %s)', (blocker) => {
  let scrollY = 0
  const scrollTo = vi.fn((opts: ScrollToOptions) => {
    scrollY = opts.top ?? 0
  })

  beforeEach(() => {
    scrollY = 0
    scrollTo.mockClear()
    vi.stubGlobal('scrollTo', scrollTo)
    Object.defineProperty(window, 'scrollTo', {
      value: scrollTo,
      configurable: true,
    })
    Object.defineProperty(window, 'scrollY', {
      get: () => scrollY,
      configurable: true,
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  async function mount() {
    const router = setup(blocker)
    await act(async () => {
      render(<RouterProvider router={router} />)
      await router.load()
    })
    scrollTo.mockClear()
    scrollY = 300
    return router
  }

  it('keeps scroll when opening and closing a dialog route', async () => {
    const router = await mount()

    await act(() => router.navigate({ to: '/page/dialog' } as never))
    expect(scrollY).toBe(300)

    await act(() => router.navigate({ to: '/page' } as never))
    expect(scrollY).toBe(300)
  })

  it('still resets scroll between plain pages', async () => {
    const router = await mount()

    await act(() => router.navigate({ to: '/other' } as never))
    expect(scrollY).toBe(0)
  })
})
