import { beforeAll, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LetterheadSettingsPage } from './LetterheadSettingsPage'
import type { LetterheadSettingsResponse } from '@/admin/module/letterhead-settings/api/types'

vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
)

beforeAll(() => {
  const rect = {
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: 0,
    height: 0,
    toJSON: () => ({}),
  }
  const emptyRects = () =>
    ({
      length: 0,
      item: () => null,
      [Symbol.iterator]: [][Symbol.iterator],
    }) as unknown as DOMRectList
  Range.prototype.getClientRects = emptyRects
  Range.prototype.getBoundingClientRect = () => rect as DOMRect
  Element.prototype.getClientRects = emptyRects
  document.elementFromPoint = () => null
})

const settings: LetterheadSettingsResponse = {
  name: 'Tierhilfe e. V.',
  logo_url: null,
  columns: [
    {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'Vereinssitz' }] },
      ],
    },
  ],
}

describe('LetterheadSettingsPage', () => {
  it('says that generated contracts keep their letterhead', () => {
    render(
      <LetterheadSettingsPage settings={settings} isAdmin onSave={vi.fn()} />
    )

    expect(
      screen.getByText('Bereits erzeugte Verträge bleiben unverändert')
    ).toBeVisible()
  })

  it('saves the name and the columns', async () => {
    const onSave = vi.fn()
    render(
      <LetterheadSettingsPage settings={settings} isAdmin onSave={onSave} />
    )

    const name = screen.getByLabelText(/Name der Organisation/)
    await userEvent.clear(name)
    await userEvent.type(name, 'Neuer Name')
    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }))

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
    expect(onSave.mock.calls[0][0]).toMatchObject({
      name: 'Neuer Name',
      logo: null,
      removeLogo: false,
    })
    expect(onSave.mock.calls[0][0].columns).toHaveLength(1)
  })

  it('offers at most three columns', async () => {
    render(
      <LetterheadSettingsPage settings={settings} isAdmin onSave={vi.fn()} />
    )

    const add = () =>
      screen.queryByRole('button', { name: /Spalte hinzufügen/ })
    await userEvent.click(add()!)
    await userEvent.click(add()!)

    expect(add()).toBeNull()
    expect(
      screen.getAllByRole('button', { name: /^Spalte \d entfernen$/ })
    ).toHaveLength(3)
  })

  it('rejects a logo that is not a PNG or JPG', async () => {
    const onSave = vi.fn()
    render(
      <LetterheadSettingsPage settings={settings} isAdmin onSave={onSave} />
    )

    const file = new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' })
    await userEvent.upload(screen.getByLabelText('Logo'), file, {
      applyAccept: false,
    })

    expect(
      await screen.findByText(
        'Das Logo muss eine PNG- oder JPG-Datei bis 2 MB sein.'
      )
    ).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }))
    expect(onSave).not.toHaveBeenCalled()
  })

  it('shows the Vorschau-PDF button and triggers the preview', async () => {
    const onPreview = vi.fn()
    render(
      <LetterheadSettingsPage
        settings={settings}
        isAdmin
        onSave={vi.fn()}
        onPreview={onPreview}
      />
    )

    await userEvent.click(screen.getByRole('button', { name: 'Vorschau-PDF' }))

    expect(onPreview).toHaveBeenCalledTimes(1)
  })

  it('is read-only for non-admins', () => {
    render(
      <LetterheadSettingsPage
        settings={settings}
        isAdmin={false}
        onSave={vi.fn()}
      />
    )

    expect(screen.getByText('Tierhilfe e. V.')).toBeInTheDocument()
    expect(screen.getByText('Vereinssitz')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Speichern' })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Vorschau-PDF' })
    ).not.toBeInTheDocument()
  })
})
