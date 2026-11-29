// Mirrors: api/src/Http/Resources/AnimalTypeResource.php

// Mirrors: api/src/Enums/TiervermittlungSpecies.php
export type TiervermittlungSpecies =
  'dog' | 'cat' | 'small' | 'bird' | 'reptile' | 'horse' | 'fish' | 'other'

// Mirrors: api/src/Enums/AnimalTypeIcon.php
export type AnimalTypeIcon =
  | 'dog'
  | 'cat'
  | 'rabbit'
  | 'bird'
  | 'turtle'
  | 'rat'
  | 'fish'
  | 'snail'
  | 'paw'

export interface AnimalTypeResource {
  id: string
  title: string
  // null keeps animals of this type out of the Tiervermittlung.de export
  tiervermittlung_species: TiervermittlungSpecies | null
  // null shows a paw
  icon: AnimalTypeIcon | null
  created_at: string
  updated_at: string
  // Only in the paginated list (AnimalType::scopeWithListCounts)
  counts?: AnimalTypeCounts
}

export interface AnimalTypeCounts {
  animals: number
  // Not adopted yet: open or with an adoption in progress
  not_adopted_animals: number
}
