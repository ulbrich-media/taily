// Mirrors: api/app/Http/Resources/AnimalBaseResource.php
//          api/app/Http/Resources/AnimalListResource.php
//          api/app/Http/Resources/AnimalDetailResource.php

import type { RichTextResponse } from '@/lib/richText'
import type { AnimalTypeResource } from './animal-types'
import type { PersonBaseResource } from './people'
import type { AnimalVaccinationResource } from './vaccinations'
import type { AnimalMedicalTestResource } from './medical-tests'
import type { AdoptionBaseResource } from './adoptions'

export interface AnimalPicture {
  id: string
  sort_order: number
  type: 'image' | 'video'
  url: string
  full: string
}

export interface AnimalDocument {
  id: string
  name: string
  mime_type: string
  size: number
  created_at: string
  url: string
  download_url: string
}

// Scalar fields shared by list and detail resources.
// Use this when an Animal is nested inside another resource (e.g. AdoptionBaseResource).
// For endpoint responses use AnimalListResource or AnimalDetailResource.
export interface AnimalBaseResource {
  id: string
  // Tab 1: Basic & Description
  animal_type_id: string
  animal_number: string
  name: string
  old_name: string | null
  breed: string | null
  gender: 'male' | 'female'
  color: string | null
  weight_grams: number | null
  size_cm: number | null
  date_of_birth: string | null
  origin_country: string | null
  is_boarding_animal: boolean
  intake_date: string | null
  character_description: string | null
  contract_notes: string | null
  internal_notes: string | null
  // Tab 2: Health & Identification
  is_neutered: boolean
  health_description: string | null
  tasso_id: string | null
  findefix_id: string | null
  trace_id: string | null
  // Tab 3: Placement, Contract & Costs
  assigned_agent_id: string | null
  origin_organization: string | null
  owner_id: string | null
  adoption_fee: string | null
  monthly_boarding_cost: string | null
  monthly_sponsorship: string | null
  sponsor_id: string | null
  sponsor_external: string | null
  // Tab 4: Organization, Marketing & Status
  current_location: string | null
  current_country: string
  current_postal_code: string
  current_city: string
  alternate_transport_trace: string | null
  alternate_arrival_location: string | null
  do_publish: boolean
  is_reserved: boolean
  publish_title: string | null
  publish_description: RichTextResponse
  compatibilities: string[]
  personality_traits: string[]
  application_url: string | null
  // Reported back by the public website; read-only in the admin.
  website_url: string | null
  is_deceased: boolean
  date_of_death: string | null
  // Metadata
  created_at: string
  updated_at: string
}

// Returned by GET /animals (index).
// Relations loaded: animalType, media.
export interface AnimalListResource extends AnimalBaseResource {
  animal_type: AnimalTypeResource
  profile_picture_url: string | null
}

// Returned by GET /animals/:id (show), POST /animals (store), PUT /animals/:id (update).
// All relations are loaded.
export interface AnimalDetailResource extends AnimalBaseResource {
  // Taily's own application form for this animal, shared by copying the link.
  public_application_url: string
  animal_type: AnimalTypeResource
  assigned_agent: PersonBaseResource | null
  owner: PersonBaseResource | null
  sponsor: PersonBaseResource | null
  adoptions: AdoptionBaseResource[]
  vaccinations: AnimalVaccinationResource[]
  medical_tests: AnimalMedicalTestResource[]
  pictures: AnimalPicture[]
  documents: AnimalDocument[]
  // Absent while the Tiervermittlung.de export is disabled.
  tiervermittlung?: AnimalTiervermittlungState
}

// Status values are the platform's own (`veroeffentlicht`, `doppelt`,
// `nicht_veroeffentlicht`), plus `abgelehnt` for a payload it rejected and
// '' before the first successful delivery.
export interface TiervermittlungListing {
  status: string
  tv_id: number | null
  url: string
  reasons: string[]
  warnings: string[]
  last_error: string
  last_sent_at: string | null
}

export interface AnimalTiervermittlungState {
  // Empty when the animal is exported.
  exclusion_reasons: string[]
  // Approved for publishing but held back for a reason somebody can fix.
  blocked: boolean
  // Deceased or adopted: left out on purpose, the listing just goes away.
  intentionally_excluded: boolean
  listing: TiervermittlungListing | null
}
