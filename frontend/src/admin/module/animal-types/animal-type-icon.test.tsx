import { describe, expect, it } from 'vitest'
import {
  ANIMAL_TYPE_ICON_OPTIONS,
  fromIconFormValue,
  NO_ICON,
  toIconFormValue,
} from './animal-type-icon-options'

describe('animal type icon form values', () => {
  it('turns a missing icon into the "no icon" option and back', () => {
    expect(toIconFormValue(null)).toBe(NO_ICON)
    expect(toIconFormValue(undefined)).toBe(NO_ICON)
    expect(fromIconFormValue(NO_ICON)).toBeNull()
  })

  it('keeps a chosen icon as it is', () => {
    expect(toIconFormValue('bird')).toBe('bird')
    expect(fromIconFormValue('bird')).toBe('bird')
  })

  it('offers "no icon" first, then every icon', () => {
    expect(ANIMAL_TYPE_ICON_OPTIONS[0]).toEqual({
      value: NO_ICON,
      label: 'Kein Icon',
    })
    expect(ANIMAL_TYPE_ICON_OPTIONS.map((o) => o.value)).toEqual([
      NO_ICON,
      'dog',
      'cat',
      'rabbit',
      'bird',
      'turtle',
      'rat',
      'fish',
      'snail',
      'paw',
    ])
  })
})
