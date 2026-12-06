import type { AnyRouter } from '@tanstack/react-router'

interface MatchWithStaticData {
  staticData?: { dialog?: boolean }
}

/**
 * Dialogs are routes, but opening or closing one must not move the page
 * behind it. Scroll is only reset when neither side of a navigation is a
 * dialog route.
 */
export function shouldResetScroll(
  fromMatches: readonly MatchWithStaticData[],
  toMatches: readonly MatchWithStaticData[]
): boolean {
  const isDialog = (match: MatchWithStaticData) =>
    match.staticData?.dialog === true
  return !fromMatches.some(isDialog) && !toMatches.some(isDialog)
}

/**
 * Keeps the page behind a dialog route where it was. The router resets scroll
 * in its own `onRendered` listener (registered inside `createRouter`), so ours
 * runs right after it and puts the pre-navigation position back. Only public
 * router events are used, so it works with or without a mounted blocker.
 */
export function registerDialogScrollGuard(router: AnyRouter): void {
  let savedX = 0
  let savedY = 0

  router.subscribe('onBeforeLoad', () => {
    savedX = window.scrollX
    savedY = window.scrollY
  })

  router.subscribe('onRendered', ({ fromLocation, toLocation }) => {
    const reset = shouldResetScroll(
      fromLocation ? router.matchRoutes(fromLocation) : [],
      router.matchRoutes(toLocation)
    )
    if (!reset && (window.scrollX !== savedX || window.scrollY !== savedY)) {
      window.scrollTo({ left: savedX, top: savedY, behavior: 'instant' })
    }
  })
}
