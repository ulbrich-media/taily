import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import type { AnimalTypeResource } from '@/api/types/animal-types'
import { AnimalTypeList } from './AnimalTypeList'

const dogs: AnimalTypeResource = {
  id: 'dog',
  title: 'Hund',
  tiervermittlung_species: 'dog',
  icon: 'dog',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  counts: {
    animals: 48,
    not_adopted_animals: 12,
  },
}

describe('AnimalTypeList', () => {
  it('links the animal counts', () => {
    render(
      <AnimalTypeList
        animalTypes={[dogs]}
        renderAnimalsLink={(_, children) => <a href="/animals">{children}</a>}
      />
    )

    const row = screen.getByText('Hund').closest('tr')!
    expect(within(row).getByRole('link')).toHaveTextContent(
      '12 von 48 noch nicht vermittelt'
    )
  })
})
