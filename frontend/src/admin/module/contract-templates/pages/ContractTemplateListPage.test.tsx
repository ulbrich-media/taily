import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import type { ContractTemplateResource } from '@/api/types/contract-templates'
import { ContractTemplateListPage } from './ContractTemplateListPage'

function template(
  overrides: Partial<ContractTemplateResource>
): ContractTemplateResource {
  return {
    id: 'tpl',
    name: 'Schutzvertrag Hund',
    title: 'Schutzvertrag',
    body: null,
    animal_type: { id: 'dog', title: 'Hund' },
    animal_fields: [{ key: 'animal.breed', required: true }],
    mediator_fields: [],
    adopter_fields: [
      { key: 'id_card_number', required: true },
      { key: 'date_of_birth', required: false },
    ],
    archived_at: null,
    updated_at: '2026-11-02T00:00:00Z',
    ...overrides,
  }
}

function renderList(templates: ContractTemplateResource[]) {
  render(
    <ContractTemplateListPage
      templates={templates}
      createAction={<button>Vorlage anlegen</button>}
      renderActions={(t) => <button>{`${t.name} bearbeiten`}</button>}
    />
  )
}

describe('ContractTemplateListPage', () => {
  it('lists active and archived templates with their status and a count', () => {
    renderList([
      template({ id: 'a' }),
      template({
        id: 'b',
        name: 'Alter Vertrag',
        archived_at: '2026-01-01T00:00:00Z',
      }),
    ])

    const table = screen.getByRole('table')
    const active = within(table).getByText('Schutzvertrag Hund').closest('tr')!
    const archived = within(table).getByText('Alter Vertrag').closest('tr')!
    expect(within(active).getByText('Aktiv')).toBeInTheDocument()
    expect(within(archived).getByText('Archiviert')).toBeInTheDocument()

    expect(screen.getByText('1–2 von 2 Vorlagen')).toBeInTheDocument()
  })

  it('sums up the fields of all sections, with the sections for assistive tech', () => {
    renderList([template({})])

    const table = screen.getByRole('table')
    expect(
      within(table).getByLabelText(
        '3 Felder, 2 Pflicht (Tier: 1 Feld, 1 Pflicht, Vermittler:in: 0 Felder, Adoptant:in: 2 Felder, 1 Pflicht)'
      )
    ).toHaveTextContent('3 Felder, 2 Pflicht')
  })

  it('shows an empty state without templates', () => {
    renderList([])

    expect(screen.getByText('Keine Vertragsvorlage')).toBeInTheDocument()
    expect(screen.queryByText(/von 0 Vorlagen/)).not.toBeInTheDocument()
  })
})
