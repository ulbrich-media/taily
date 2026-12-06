import { apiRequest } from '@/lib/api'
import type {
  AnimalListResource,
  AnimalDetailResource,
  AnimalPicture,
  AnimalDocument,
} from '@/api/types/animals'
import type { PaginatedResponse } from '@/api/types/pagination'
import {
  buildAnimalListQuery,
  type AnimalListParams,
} from '../animal-list.search'
import type { CreateAnimalRequest, UpdateAnimalRequest } from './types'

export async function getAnimalsPage(
  params: AnimalListParams,
  perPage?: number
): Promise<PaginatedResponse<AnimalListResource>> {
  return apiRequest<PaginatedResponse<AnimalListResource>>(
    `animals?${buildAnimalListQuery(params, perPage)}`
  )
}

export async function getAnimal(id: string): Promise<AnimalDetailResource> {
  return apiRequest<AnimalDetailResource>(`animals/${id}`)
}

export async function createAnimal(
  data: CreateAnimalRequest
): Promise<{ message: string; data: AnimalDetailResource }> {
  return apiRequest<{ message: string; data: AnimalDetailResource }>(
    'animals',
    {
      method: 'POST',
      body: JSON.stringify(data),
    }
  )
}

export async function updateAnimal(
  id: string,
  data: Partial<UpdateAnimalRequest>
): Promise<{ message: string; data: AnimalDetailResource }> {
  return apiRequest<{ message: string; data: AnimalDetailResource }>(
    `animals/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(data),
    }
  )
}

export async function uploadAnimalPicture(
  animalId: string,
  file: File
): Promise<{ message: string; data: AnimalPicture }> {
  const formData = new FormData()
  formData.append('file', file)
  return apiRequest(`animals/${animalId}/pictures`, {
    method: 'POST',
    body: formData,
  })
}

export async function deleteAnimalPicture(
  animalId: string,
  pictureId: string
): Promise<{ message: string }> {
  return apiRequest(`animals/${animalId}/pictures/${pictureId}`, {
    method: 'DELETE',
  })
}

export async function uploadAnimalDocument(
  animalId: string,
  file: File
): Promise<{ message: string; data: AnimalDocument }> {
  const formData = new FormData()
  formData.append('file', file)
  return apiRequest(`animals/${animalId}/documents`, {
    method: 'POST',
    body: formData,
  })
}

export async function deleteAnimalDocument(
  animalId: string,
  documentId: string
): Promise<{ message: string }> {
  return apiRequest(`animals/${animalId}/documents/${documentId}`, {
    method: 'DELETE',
  })
}

export async function getAnimalTraitSuggestions(
  animalTypeId: string
): Promise<{ compatibilities: string[]; personality_traits: string[] }> {
  return apiRequest(
    `animal-types/${encodeURIComponent(animalTypeId)}/trait-suggestions`
  )
}

export async function reorderAnimalPictures(
  animalId: string,
  ids: string[]
): Promise<{ message: string }> {
  return apiRequest(`animals/${animalId}/pictures/reorder`, {
    method: 'PUT',
    body: JSON.stringify({ ids }),
  })
}
