import type { RichTextResponse } from '@/lib/richText'

export type LegalDocumentType = 'privacy' | 'imprint'

export interface PublicLegalDocument {
  mode: 'content' | 'link'
  url: string | null
  content: RichTextResponse
}
