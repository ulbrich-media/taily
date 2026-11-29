import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  CatalogueField,
  CatalogueResource,
} from '@/api/types/case-file-catalogue'
import { CatalogueOrderPage } from './CatalogueOrderPage'
import { reorderCatalogue } from '../api/requests'

vi.mock('../api/requests', () => ({ reorderCatalogue: vi.fn() }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock('@/components/form/FormBlocker', () => ({ FormBlocker: () => null }))
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
)

const reorderMock = vi.mocked(reorderCatalogue)

function field(
  id: string,
  label: string,
  overrides: Partial<CatalogueField> = {}
): CatalogueField {
  return {
    id,
    key: id,
    label,
    type: 'text',
    condition: null,
    archived_at: null,
    ...overrides,
  } as CatalogueField
}

const catalogue = {
  animal_type: { id: 'dog', title: 'Hund' },
  groups: [
    {
      id: 'about',
      title: 'Über dich',
      intro: '',
      fields: [
        field('name', 'Name'),
        field('old_note', 'Alte Notiz', { archived_at: '2026-01-01' }),
      ],
    },
    {
      id: 'home',
      title: 'Wohnen',
      intro: '',
      fields: [
        field('has_garden', 'Garten vorhanden', { type: 'boolean' }),
        field('garden_size', 'Gartengröße', {
          condition: { field: 'has_garden', equals: true },
        }),
      ],
    },
  ],
} as unknown as CatalogueResource

function renderPage(onDone = vi.fn()) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <CatalogueOrderPage catalogue={catalogue} onDone={onDone} />
    </QueryClientProvider>
  )
  return onDone
}

async function moveViaMenu(fieldLabel: string, groupTitle: string) {
  const user = userEvent.setup()
  await user.click(
    screen.getByRole('button', { name: `${fieldLabel}: weitere Aktionen` })
  )
  await user.click(await screen.findByRole('menuitem', { name: groupTitle }))
  return user
}

describe('CatalogueOrderPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('lists the active fields and shows what a condition depends on', () => {
    renderPage()

    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.queryByText('Alte Notiz')).not.toBeInTheDocument()
    expect(
      screen.getByText('Hängt von „Garten vorhanden“ ab')
    ).toBeInTheDocument()
  })

  it('saves the new order with archived fields kept at the end of their group', async () => {
    reorderMock.mockResolvedValue({ data: catalogue, message: 'ok' } as never)
    const onDone = renderPage()

    const user = await moveViaMenu('Name', 'Wohnen')
    await user.click(screen.getByRole('button', { name: /Speichern/ }))

    await waitFor(() => expect(onDone).toHaveBeenCalled())
    expect(reorderMock).toHaveBeenCalledWith('dog', [
      { id: 'about', field_ids: ['old_note'] },
      { id: 'home', field_ids: ['has_garden', 'garden_size', 'name'] },
    ])
  })

  it('warns about and refuses a condition above the field it depends on', async () => {
    renderPage()

    // To the end of the first section, so above "Garten vorhanden".
    const user = await moveViaMenu('Gartengröße', 'Über dich')

    expect(
      screen.getByText(/Ein Feld steht über dem Feld, von dem ihre Bedingung/)
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Hängt von „Garten vorhanden“ ab, das weiter unten steht.'
      )
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Speichern/ }))
    expect(toast.error).toHaveBeenCalled()
    expect(reorderMock).not.toHaveBeenCalled()
  })

  it('resets the draft', async () => {
    renderPage()

    const user = await moveViaMenu('Gartengröße', 'Über dich')
    await user.click(screen.getByRole('button', { name: 'Zurücksetzen' }))

    expect(screen.queryByText(/das weiter unten steht/)).not.toBeInTheDocument()
  })
})
