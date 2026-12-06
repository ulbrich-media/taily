import type { RichTextResponse, RichTextValue } from '@/lib/richText'

export type LegalMode = 'content' | 'link'

export interface LegalDocumentSetting {
  mode: LegalMode
  url: string | null
  content: RichTextResponse
}

export interface LegalSettingsResponse {
  privacy: LegalDocumentSetting
  imprint: LegalDocumentSetting
}

export interface LegalDocumentInput {
  mode: LegalMode
  url: string
  content: RichTextValue
}

export interface UpdateLegalSettingsRequest {
  privacy: LegalDocumentInput
  imprint: LegalDocumentInput
}

export type UpdateLegalSettingsResponse = LegalSettingsResponse & {
  message: string
}
