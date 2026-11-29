import type { AnimalTypeIcon } from '@/api/types/animal-types'
import type { SelectOption } from '@/components/field/SelectInput'

// Mirrors: api/src/Enums/AnimalTypeIcon.php
export const ANIMAL_TYPE_ICON_LABELS: Record<AnimalTypeIcon, string> = {
  dog: 'Hund',
  cat: 'Katze',
  rabbit: 'Hase',
  bird: 'Vogel',
  turtle: 'Schildkröte',
  rat: 'Ratte',
  fish: 'Fisch',
  snail: 'Schnecke',
  paw: 'Pfote',
}

// The select cannot hold null, so "no icon" travels as this value.
export const NO_ICON = 'none'

export type AnimalTypeIconFormValue = AnimalTypeIcon | typeof NO_ICON

export const ANIMAL_TYPE_ICON_FORM_VALUES = [
  NO_ICON,
  ...(Object.keys(ANIMAL_TYPE_ICON_LABELS) as AnimalTypeIcon[]),
] as [AnimalTypeIconFormValue, ...AnimalTypeIconFormValue[]]

export const ANIMAL_TYPE_ICON_OPTIONS: SelectOption[] = [
  { value: NO_ICON, label: 'Kein Icon' },
  ...Object.entries(ANIMAL_TYPE_ICON_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
]

export function toIconFormValue(
  icon: AnimalTypeIcon | null | undefined
): AnimalTypeIconFormValue {
  return icon ?? NO_ICON
}

export function fromIconFormValue(
  value: AnimalTypeIconFormValue
): AnimalTypeIcon | null {
  return value === NO_ICON ? null : value
}
