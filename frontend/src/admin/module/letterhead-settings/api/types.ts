import type { RichTextResponse, RichTextValue } from '@/lib/richText'

export interface LetterheadSettingsResponse {
  name: string
  subtitle: string
  /** Up to three footer slots (left, centre, right); null = unused. */
  columns: RichTextResponse[]
  /** A signed, temporary URL of the stored logo; null without a logo. */
  logo_url: string | null
}

export interface UpdateLetterheadSettingsRequest {
  name: string
  subtitle: string
  columns: RichTextValue[]
  /** A newly chosen logo file. */
  logo: File | null
  removeLogo: boolean
}

export type UpdateLetterheadSettingsResponse = LetterheadSettingsResponse & {
  message: string
}
