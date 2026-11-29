import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { AnimalTypeResource } from '@/api/types/animal-types'
import { AnimalTypeEditPage } from './AnimalTypeEditPage'

vi.mock('@/components/form/FormBlocker', () => ({ FormBlocker: () => null }))

const dogs: AnimalTypeResource = {
  id: 'dog',
  title: 'Hund',
  tiervermittlung_species: 'dog',
  icon: 'dog',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
}

describe('AnimalTypeEditPage', () => {
  it('disables every control for users who are not admins', () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AnimalTypeEditPage animalType={dogs} readOnly />
      </QueryClientProvider>
    )

    expect(screen.getByLabelText(/^Name/)).toBeDisabled()
    // Radix Select ignores the disabled fieldset and opens on pointerdown,
    // so it needs its own flag; data-disabled shows Radix got it.
    for (const combobox of screen.getAllByRole('combobox')) {
      expect(combobox).toHaveAttribute('data-disabled')
    }
    expect(screen.queryByRole('button', { name: /Speichern/ })).toBeNull()
  })
})
