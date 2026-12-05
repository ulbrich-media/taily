import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LegalSettingsPage } from './LegalSettingsPage'
import type { LegalSettingsResponse } from '@/admin/module/legal-settings/api/types'

vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
)

const settings: LegalSettingsResponse = {
  privacy: { mode: 'link', url: null, content: null },
  imprint: { mode: 'content', url: null, content: null },
}

describe('LegalSettingsPage', () => {
  it('requires a url in link mode', async () => {
    const onSave = vi.fn()
    render(<LegalSettingsPage settings={settings} isAdmin onSave={onSave} />)

    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }))

    expect(await screen.findByText('Bitte gib eine URL an.')).toBeVisible()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('rejects a url that is not http(s)', async () => {
    const onSave = vi.fn()
    render(<LegalSettingsPage settings={settings} isAdmin onSave={onSave} />)

    await userEvent.type(
      screen.getByLabelText(/Externe URL/),
      'javascript:alert(1)'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }))

    expect(
      await screen.findByText(/die mit http:\/\/ oder https:\/\/ beginnt/)
    ).toBeVisible()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('saves both documents with a valid url', async () => {
    const onSave = vi.fn()
    render(<LegalSettingsPage settings={settings} isAdmin onSave={onSave} />)

    await userEvent.type(
      screen.getByLabelText(/Externe URL/),
      'https://example.org/datenschutz'
    )
    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }))

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
    expect(onSave.mock.calls[0][0]).toMatchObject({
      privacy: { mode: 'link', url: 'https://example.org/datenschutz' },
      imprint: { mode: 'content', url: '' },
    })
  })

  it('is read-only for non-admins', () => {
    render(
      <LegalSettingsPage
        settings={{
          ...settings,
          privacy: { mode: 'link', url: 'https://example.org', content: null },
        }}
        isAdmin={false}
        onSave={vi.fn()}
      />
    )

    expect(screen.getByText('https://example.org')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Speichern' })
    ).not.toBeInTheDocument()
  })
})
