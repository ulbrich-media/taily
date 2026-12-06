import { apiRequest } from '@/lib/api'
import type { LegalDocumentType, PublicLegalDocument } from './types'

export function getPublicLegalDocument(
  document: LegalDocumentType
): Promise<PublicLegalDocument> {
  return apiRequest<PublicLegalDocument>(`legal/${document}`)
}
