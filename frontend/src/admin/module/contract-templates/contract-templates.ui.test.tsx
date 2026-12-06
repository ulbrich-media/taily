import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import type {
  ContractFieldOptions,
  ContractTemplateResource,
} from '@/api/types/contract-templates'
import { ApiValidationError } from '@/lib/api'
import { ContractTemplateFormPage } from './pages/ContractTemplateFormPage'
import {
  createContractTemplate,
  getContractTemplatePreview,
  updateContractTemplate,
} from './api/requests'

vi.mock('./api/requests', () => ({
  createContractTemplate: vi.fn(),
  updateContractTemplate: vi.fn(),
  getContractTemplatePreview: vi.fn(),
}))
vi.mock('@/components/form/FormBlocker', () => ({ FormBlocker: () => null }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const createMock = vi.mocked(createContractTemplate)
const updateMock = vi.mocked(updateContractTemplate)
const previewMock = vi.mocked(getContractTemplatePreview)

// Radix Select measures and scrolls; jsdom does neither.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Element.prototype.hasPointerCapture ??= () => false
Element.prototype.scrollIntoView ??= () => {}

// dnd-kit sorts by the rows' positions, which jsdom doesn't lay out: stack
// list items 40px apart.
Element.prototype.getBoundingClientRect = function (this: Element) {
  const index =
    this.tagName === 'LI' && this.parentElement
      ? [...this.parentElement.children].indexOf(this)
      : 0
  return DOMRect.fromRect({ x: 0, y: index * 40, width: 400, height: 40 })
}

const options: ContractFieldOptions = {
  animal: [
    { key: 'animal.breed', label: 'Rasse des Tieres' },
    { key: 'animal.tasso_id', label: 'Tasso-ID des Tieres' },
  ],
  mediator: [{ key: 'mediator.email', label: 'E-Mail der Vermittler:in' }],
  adopter: [
    {
      animal_type_id: 'dog',
      fields: [
        { key: 'date_of_birth', label: 'Geburtsdatum' },
        { key: 'id_card_number', label: 'Ausweisnummer' },
      ],
    },
    {
      animal_type_id: 'cat',
      fields: [{ key: 'date_of_birth', label: 'Geburtsdatum' }],
    },
  ],
  fixed: {
    animal: [
      { key: 'animal.name', label: 'Name des Tieres', required: true },
      { key: 'animal.photo', label: 'Foto des Tieres', required: false },
    ],
    mediator: [
      { key: 'mediator.full_name', label: 'Vermittler:in', required: true },
    ],
    adopter: [
      { key: 'first_name', label: 'Vorname', required: true },
      { key: 'email', label: 'E-Mail', required: true },
    ],
  },
}

const template: ContractTemplateResource = {
  id: 'tpl',
  name: 'Schutzvertrag Hund',
  title: 'Schutzvertrag',
  body: {
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Text' }] }],
  },
  animal_type: { id: 'dog', title: 'Hund' },
  animal_fields: [
    { key: 'animal.breed', required: true },
    { key: 'animal.tasso_id', required: false },
  ],
  mediator_fields: [],
  adopter_fields: [{ key: 'id_card_number', required: true }],
  archived_at: null,
  updated_at: '2026-11-02T00:00:00Z',
}

function renderPage(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

function section(title: string) {
  return screen
    .getByText(title, { selector: '[data-slot="card-title"]' })
    .closest('[data-slot="card"]') as HTMLElement
}

beforeEach(() => {
  createMock.mockReset()
  updateMock.mockReset()
})

describe('ContractTemplateFormPage', () => {
  it('creates a template with fields added per section', async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    const onCreated = vi.fn()
    createMock.mockResolvedValue({ message: 'ok', data: template })

    renderPage(
      <ContractTemplateFormPage
        animalTypeId="dog"
        options={options}
        onDone={onDone}
        onCreated={onCreated}
      />
    )

    await user.type(screen.getByLabelText(/^Name/), 'Schutzvertrag Hund')
    // The animal type comes from the URL, so the form has no select for it.
    expect(screen.queryByRole('combobox', { name: /Tierart/ })).toBeNull()

    await user.click(
      within(section('Adoptant:in')).getByRole('combobox', {
        name: 'Feld zum Abschnitt hinzufügen',
      })
    )
    await user.click(screen.getByRole('option', { name: 'Ausweisnummer' }))

    await user.click(
      within(section('Tier')).getByRole('combobox', {
        name: 'Feld zum Abschnitt hinzufügen',
      })
    )
    await user.click(screen.getByRole('option', { name: 'Rasse des Tieres' }))

    await user.click(screen.getByRole('button', { name: 'Speichern' }))

    expect(createMock).toHaveBeenCalledWith({
      name: 'Schutzvertrag Hund',
      title: 'Schutzvertrag',
      body: '',
      animal_type_id: 'dog',
      animal_fields: [{ key: 'animal.breed', required: true }],
      mediator_fields: [],
      adopter_fields: [{ key: 'id_card_number', required: true }],
    })
    expect(onCreated).toHaveBeenCalledWith(template)
    expect(onDone).not.toHaveBeenCalled()
  })

  it('reorders, makes optional and removes fields', async () => {
    const user = userEvent.setup()
    updateMock.mockResolvedValue({ message: 'ok', data: template })

    renderPage(
      <ContractTemplateFormPage
        template={template}
        animalTypeId="dog"
        options={options}
        onDone={vi.fn()}
      />
    )

    const animal = section('Tier')
    // Fixed fields are listed, but can't be moved or removed.
    const fixed = within(animal).getByRole('list', {
      name: 'Felder in jedem Vertrag',
    })
    expect(within(fixed).getByText('Foto des Tieres')).toBeInTheDocument()
    expect(within(fixed).getByText('Wenn vorhanden')).toBeInTheDocument()
    expect(within(fixed).queryByRole('button')).toBeNull()

    // Drag with the keyboard: pick up, move up one row, drop.
    within(animal)
      .getByRole('button', { name: 'Tasso-ID des Tieres verschieben' })
      .focus()
    await user.keyboard(' ')
    await user.keyboard('{ArrowUp}')
    await user.keyboard(' ')
    await user.click(within(animal).getAllByRole('switch')[1])
    await user.click(
      within(section('Adoptant:in')).getByRole('button', {
        name: 'Ausweisnummer entfernen',
      })
    )
    await user.click(screen.getByRole('button', { name: 'Speichern' }))

    expect(updateMock).toHaveBeenCalledWith(
      'tpl',
      expect.objectContaining({
        animal_fields: [
          { key: 'animal.tasso_id', required: false },
          { key: 'animal.breed', required: false },
        ],
        adopter_fields: [],
      })
    )
  })

  it('shows the template read-only to users who are not admins', () => {
    renderPage(
      <ContractTemplateFormPage
        template={template}
        animalTypeId="dog"
        options={options}
        onDone={vi.fn()}
        readOnly
      />
    )

    expect(screen.getByLabelText(/^Name/)).toBeDisabled()
    // Only the required switch stays, as it tells how a field is printed.
    const animal = section('Tier')
    expect(
      within(animal).queryByRole('button', { name: /verschieben|entfernen/ })
    ).toBeNull()
    expect(
      within(animal).queryByRole('combobox', { name: /hinzufügen/ })
    ).toBeNull()
    expect(within(animal).getAllByRole('switch')[0]).toHaveAttribute(
      'data-disabled'
    )
    expect(screen.queryByRole('button', { name: 'Speichern' })).toBeNull()
    expect(
      screen.getByRole('button', { name: 'Zurück zu den Vorlagen' })
    ).toBeEnabled()
  })

  it('offers the preview only for a saved template an admin can edit', async () => {
    const user = userEvent.setup()
    previewMock.mockResolvedValue(new Blob(['pdf']))
    URL.createObjectURL = vi.fn(() => 'blob:preview')
    URL.revokeObjectURL = vi.fn()
    vi.spyOn(window, 'open').mockReturnValue(null)

    const { unmount } = renderPage(
      <ContractTemplateFormPage
        template={template}
        animalTypeId="dog"
        options={options}
        onDone={vi.fn()}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Vorschau-PDF' }))
    expect(previewMock).toHaveBeenCalledWith(template.id)
    unmount()

    const readOnly = renderPage(
      <ContractTemplateFormPage
        template={template}
        animalTypeId="dog"
        options={options}
        onDone={vi.fn()}
        readOnly
      />
    )
    expect(screen.queryByRole('button', { name: 'Vorschau-PDF' })).toBeNull()
    readOnly.unmount()

    renderPage(
      <ContractTemplateFormPage
        animalTypeId="dog"
        options={options}
        onDone={vi.fn()}
      />
    )
    expect(screen.queryByRole('button', { name: 'Vorschau-PDF' })).toBeNull()
  })

  it('flags an adopter field the animal type lacks and shows the server error', async () => {
    const user = userEvent.setup()
    updateMock.mockRejectedValue(
      new ApiValidationError('invalid', {
        'adopter_fields.0.key': [
          'Dieses Feld gibt es in den Angaben der Tierart nicht.',
        ],
      })
    )

    renderPage(
      <ContractTemplateFormPage
        template={template}
        animalTypeId="cat"
        options={options}
        onDone={vi.fn()}
      />
    )

    const adopter = section('Adoptant:in')
    expect(within(adopter).getByText('Nicht verfügbar')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Speichern' }))
    expect(
      await within(adopter).findByText(
        'Dieses Feld gibt es in den Angaben der Tierart nicht.'
      )
    ).toBeInTheDocument()
  })
})
