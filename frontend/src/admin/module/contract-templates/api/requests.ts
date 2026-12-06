import { apiBlobRequest, apiRequest } from '@/lib/api'
import type { RichTextValue } from '@/lib/richText'
import type {
  ContractFieldOptions,
  ContractTemplateField,
  ContractTemplateResource,
} from '@/api/types/contract-templates'

export interface ContractTemplateRequest {
  name: string
  title: string
  body: RichTextValue
  animal_type_id: string
  animal_fields: ContractTemplateField[]
  mediator_fields: ContractTemplateField[]
  adopter_fields: ContractTemplateField[]
}

export interface ContractTemplateResponse {
  message: string
  data: ContractTemplateResource
}

const json = (method: string, body?: unknown): RequestInit => ({
  method,
  body: body === undefined ? undefined : JSON.stringify(body),
})

export const getContractTemplates = (animalTypeId?: string) =>
  apiRequest<ContractTemplateResource[]>(
    animalTypeId
      ? `contract-templates?animal_type_id=${encodeURIComponent(animalTypeId)}`
      : 'contract-templates'
  )

export const getContractTemplate = (id: string) =>
  apiRequest<ContractTemplateResource>(`contract-templates/${id}`)

export const getContractFieldOptions = () =>
  apiRequest<ContractFieldOptions>('contract-templates/field-options')

export const createContractTemplate = (data: ContractTemplateRequest) =>
  apiRequest<ContractTemplateResponse>('contract-templates', json('POST', data))

export const updateContractTemplate = (
  id: string,
  data: ContractTemplateRequest
) =>
  apiRequest<ContractTemplateResponse>(
    `contract-templates/${id}`,
    json('PUT', data)
  )

/** The saved template as a PDF with demo data. */
export const getContractTemplatePreview = (id: string): Promise<Blob> =>
  apiBlobRequest(`contract-templates/${id}/preview`, 'application/pdf')

export const archiveContractTemplate = (id: string) =>
  apiRequest<ContractTemplateResponse>(
    `contract-templates/${id}/archive`,
    json('POST')
  )

export const restoreContractTemplate = (id: string) =>
  apiRequest<ContractTemplateResponse>(
    `contract-templates/${id}/archive`,
    json('DELETE')
  )
