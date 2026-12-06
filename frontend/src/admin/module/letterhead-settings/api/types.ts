import type { RichTextResponse, RichTextValue } from '@/lib/richText'

export interface LetterheadSettingsResponse {
  name: string
  columns: RichTextResponse[]
  /** A signed, temporary URL of the stored logo; null without a logo. */
  logo_url: string | null
}

export interface UpdateLetterheadSettingsRequest {
  name: string
  columns: RichTextValue[]
  /** A newly chosen logo file. */
  logo: File | null
  removeLogo: boolean
}

export type UpdateLetterheadSettingsResponse = LetterheadSettingsResponse & {
  message: string
}
