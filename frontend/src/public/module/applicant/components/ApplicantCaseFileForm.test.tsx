import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiValidationError } from '@/lib/api'
import type { ApplicantField, ApplicantGroup } from '../api/types'
import { ApplicantCaseFileForm } from './ApplicantCaseFileForm'

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Element.prototype.scrollIntoView = vi.fn()

const field = (overrides: Partial<ApplicantField>): ApplicantField =>
  ({
    key: 'field',
    label: 'Feld',
    help: '',
    content: null,
    type: 'text',
    options: null,
    built_in: false,
    collect_at: 'application',
    required_for: 'application',
    effective_required_for: 'application',
    condition: null,
    applies: true,
    value: null,
    status: 'missing',
    locked: false,
    ...overrides,
  }) as ApplicantField

const groups = [
  {
    id: 'about',
    title: 'Über dich',
    fields: [
      field({ key: 'occupation', label: 'Beruf' }),
      field({ key: 'has_garden', label: 'Garten', type: 'boolean' }),
    ],
  },
] as unknown as ApplicantGroup[]

describe('ApplicantCaseFileForm', () => {
  it('focuses the first field the server rejects', async () => {
    const onSubmit = vi.fn().mockRejectedValue(
      new ApiValidationError('Fehler', {
        'values.has_garden': ['Pflichtfeld fehlt.'],
      })
    )
    render(
      <ApplicantCaseFileForm
        groups={groups}
        currentStep="application"
        onSubmit={onSubmit}
        footer={() => <button type="submit">Senden</button>}
      />
    )

    await userEvent.click(screen.getByRole('button', { name: 'Senden' }))

    await waitFor(() =>
      expect(screen.getByRole('radio', { name: 'Ja' })).toHaveFocus()
    )
  })

  it('shows the Info Blocks a group starts with in its header', () => {
    const note = (key: string, text: string) =>
      field({
        key,
        type: 'info',
        content: {
          type: 'doc',
          content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
        },
      })
    render(
      <ApplicantCaseFileForm
        groups={
          [
            {
              id: 'home',
              title: 'Wohnsituation',
              fields: [
                note('intro', 'Warum wir fragen'),
                field({ key: 'housing', label: 'Wohnform' }),
                note('later', 'Zum Garten'),
              ],
            },
          ] as unknown as ApplicantGroup[]
        }
        currentStep="application"
        onSubmit={vi.fn()}
        footer={() => null}
      />
    )

    const header = screen
      .getByText('Wohnsituation')
      .closest<HTMLElement>('[data-slot="card-header"]')!
    expect(within(header).getByText('Warum wir fragen')).toBeInTheDocument()
    expect(within(header).queryByText('Zum Garten')).toBeNull()
    expect(screen.getByText('Zum Garten')).toBeInTheDocument()
  })

  it('focuses a rejected choice and the rejected part of an address', async () => {
    const choiceGroups = [
      {
        id: 'about',
        title: 'Über dich',
        fields: [
          field({ key: 'occupation', label: 'Beruf' }),
          field({
            key: 'housing',
            label: 'Wohnform',
            type: 'radio',
            options: {
              choices: [
                { value: 'flat', label: 'Wohnung' },
                { value: 'house', label: 'Haus' },
              ],
            },
          }),
          field({ key: 'address', label: 'Anschrift', type: 'address' }),
        ],
      },
    ] as unknown as ApplicantGroup[]
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(
        new ApiValidationError('Fehler', {
          'values.housing': ['Pflichtfeld fehlt.'],
        })
      )
      .mockRejectedValueOnce(
        new ApiValidationError('Fehler', {
          'values.address.postal_code': ['Die PLZ fehlt.'],
        })
      )
    render(
      <ApplicantCaseFileForm
        groups={choiceGroups}
        currentStep="application"
        onSubmit={onSubmit}
        footer={() => <button type="submit">Senden</button>}
      />
    )

    await userEvent.click(screen.getByRole('button', { name: 'Senden' }))
    await waitFor(() =>
      expect(screen.getByRole('radio', { name: 'Wohnung' })).toHaveFocus()
    )

    await userEvent.click(screen.getByRole('radio', { name: 'Haus' }))
    await userEvent.click(screen.getByRole('button', { name: 'Senden' }))
    await waitFor(() => expect(screen.getByLabelText('PLZ')).toHaveFocus())
    expect(screen.getByText('Die PLZ fehlt.')).toBeInTheDocument()
    expect(screen.getByLabelText('Ort')).not.toHaveAttribute(
      'aria-invalid',
      'true'
    )
  })

  it('says so when the server rejects a field the form does not show', async () => {
    const onSubmit = vi.fn().mockRejectedValue(
      new ApiValidationError('Fehler', {
        'values.occupation': ['Bitte ausfüllen.'],
        'values.new_field': ['Bitte ausfüllen.'],
      })
    )
    render(
      <ApplicantCaseFileForm
        groups={groups}
        currentStep="application"
        onSubmit={onSubmit}
        footer={() => <button type="submit">Senden</button>}
      />
    )

    await userEvent.click(screen.getByRole('button', { name: 'Senden' }))

    expect(
      await screen.findByText(/Das Formular hat sich inzwischen geändert/)
    ).toBeInTheDocument()
  })

  it('shows no page message when every rejected field is shown', async () => {
    const onSubmit = vi.fn().mockRejectedValue(
      new ApiValidationError('Fehler', {
        'values.occupation': ['Bitte ausfüllen.'],
      })
    )
    render(
      <ApplicantCaseFileForm
        groups={groups}
        currentStep="application"
        onSubmit={onSubmit}
        footer={() => <button type="submit">Senden</button>}
      />
    )

    await userEvent.click(screen.getByRole('button', { name: 'Senden' }))

    expect(await screen.findByText('Bitte ausfüllen.')).toBeInTheDocument()
    expect(
      screen.queryByText(/Das Formular hat sich inzwischen geändert/)
    ).toBeNull()
  })
})
