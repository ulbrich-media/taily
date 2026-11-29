import { describe, expect, it } from 'vitest'
import type {
  CatalogueField,
  CatalogueResource,
} from '@/api/types/case-file-catalogue'
import {
  conditionViolations,
  isDropTarget,
  moveField,
  toDraft,
  toOrderRequest,
  type DraftGroup,
} from './catalogue-order'

function field(
  id: string,
  overrides: Partial<CatalogueField> = {}
): CatalogueField {
  return {
    id,
    key: id,
    label: id.toUpperCase(),
    condition: null,
    archived_at: null,
    ...overrides,
  } as CatalogueField
}

const hasGarden = field('has_garden')
const gardenSize = field('garden_size', {
  condition: { field: 'has_garden', equals: true },
})
const name = field('name')
const oldNote = field('old_note', { archived_at: '2026-01-01' })

const catalogue = {
  animal_type: { id: 'dog', title: 'Hund' },
  groups: [
    { id: 'about', title: 'Über dich', intro: '', fields: [name, oldNote] },
    {
      id: 'home',
      title: 'Wohnen',
      intro: '',
      fields: [hasGarden, gardenSize],
    },
  ],
} as unknown as CatalogueResource

const ids = (draft: DraftGroup[]) =>
  draft.map((group) => [group.id, group.fields.map((f) => f.id)])

describe('toDraft', () => {
  it('leaves archived fields out', () => {
    expect(ids(toDraft(catalogue))).toEqual([
      ['about', ['name']],
      ['home', ['has_garden', 'garden_size']],
    ])
  })
})

describe('toOrderRequest', () => {
  it('keeps archived fields at the end of their original group', () => {
    const draft = moveField(toDraft(catalogue), 'name', 'home')

    expect(toOrderRequest(draft, catalogue)).toEqual([
      { id: 'about', field_ids: ['old_note'] },
      { id: 'home', field_ids: ['has_garden', 'garden_size', 'name'] },
    ])
  })
})

describe('moveField', () => {
  it('moves a field to the end of another group by default', () => {
    expect(ids(moveField(toDraft(catalogue), 'has_garden', 'about'))).toEqual([
      ['about', ['name', 'has_garden']],
      ['home', ['garden_size']],
    ])
  })

  it('moves a field to an index of the target group', () => {
    expect(
      ids(moveField(toDraft(catalogue), 'garden_size', 'about', 0))
    ).toEqual([
      ['about', ['garden_size', 'name']],
      ['home', ['has_garden']],
    ])
  })

  it('leaves the draft alone for an unknown field', () => {
    const draft = toDraft(catalogue)
    expect(moveField(draft, 'nope', 'about')).toBe(draft)
  })
})

describe('conditionViolations', () => {
  it('is empty while every condition follows its field', () => {
    expect(conditionViolations(toDraft(catalogue), catalogue).size).toBe(0)
  })

  it('names the field a condition depends on when it stands below', () => {
    const draft = moveField(toDraft(catalogue), 'garden_size', 'about', 0)

    expect(conditionViolations(draft, catalogue)).toEqual(
      new Map([['garden_size', 'HAS_GARDEN']])
    )
  })

  it('checks against archived fields too, as they keep their place', () => {
    // The controller is archived and stays at the end of the first group.
    const archived = {
      ...catalogue,
      groups: [
        {
          ...catalogue.groups[0],
          fields: [name, { ...hasGarden, archived_at: '2026-01-01' }],
        },
        { ...catalogue.groups[1], fields: [gardenSize] },
      ],
    } as CatalogueResource
    expect(conditionViolations(toDraft(archived), archived).size).toBe(0)

    // Moved above it, the dependent field breaks the condition.
    const above = moveField(toDraft(archived), 'garden_size', 'about', 0)
    expect(conditionViolations(above, archived)).toEqual(
      new Map([['garden_size', 'HAS_GARDEN']])
    )
  })

  it('ignores the conditions of archived fields', () => {
    const archived = {
      ...catalogue,
      groups: [
        {
          ...catalogue.groups[0],
          fields: [{ ...gardenSize, archived_at: '2026-01-01' }],
        },
        { ...catalogue.groups[1], fields: [hasGarden] },
      ],
    } as CatalogueResource
    expect(conditionViolations(toDraft(archived), archived).size).toBe(0)
  })

  it('counts across groups, not only within one', () => {
    // The controller in the first group, the conditional field in the second.
    const draft = moveField(toDraft(catalogue), 'has_garden', 'about')
    expect(conditionViolations(draft, catalogue).size).toBe(0)
  })
})

describe('isDropTarget', () => {
  const draft: DraftGroup[] = [
    { id: 'a', title: 'A', fields: [field('x')] },
    { id: 'b', title: 'B', fields: [] },
  ]

  it('lets a dragged group meet only groups', () => {
    expect(isDropTarget('g:a', 'g:b', draft)).toBe(true)
    expect(isDropTarget('g:a', 'f:x', draft)).toBe(false)
    expect(isDropTarget('g:a', 'c:b', draft)).toBe(false)
  })

  it('lets a dragged field meet fields and empty groups, never the group cards', () => {
    expect(isDropTarget('f:x', 'f:x', draft)).toBe(true)
    expect(isDropTarget('f:x', 'g:a', draft)).toBe(false)
    expect(isDropTarget('f:x', 'c:a', draft)).toBe(false)
    expect(isDropTarget('f:x', 'c:b', draft)).toBe(true)
  })
})
