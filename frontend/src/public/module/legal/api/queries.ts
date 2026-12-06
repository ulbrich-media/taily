import { queryOptions } from '@tanstack/react-query'
import { getPublicLegalDocument } from './requests'
import type { LegalDocumentType } from './types'

export const getPublicLegalDocumentQuery = (document: LegalDocumentType) =>
  queryOptions({
    queryKey: ['public-legal', document] as const,
    queryFn: () => getPublicLegalDocument(document),
  })
