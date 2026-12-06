import { apiBlobRequest, apiRequest } from '@/lib/api'
import type {
  LetterheadSettingsResponse,
  UpdateLetterheadSettingsRequest,
  UpdateLetterheadSettingsResponse,
} from './types'

export function getLetterheadSettings(): Promise<LetterheadSettingsResponse> {
  return apiRequest<LetterheadSettingsResponse>('settings/letterhead')
}

/** Multipart (the logo is a file), hence POST: PHP ignores multipart PUTs. */
export function updateLetterheadSettings(
  data: UpdateLetterheadSettingsRequest
): Promise<UpdateLetterheadSettingsResponse> {
  const body = new FormData()
  body.append('name', data.name)
  body.append('subtitle', data.subtitle)
  data.columns.forEach((column, index) => {
    body.append(
      `columns[${index}]`,
      column === '' ? '' : JSON.stringify(column)
    )
  })
  if (data.logo) {
    body.append('logo', data.logo)
  }
  if (data.removeLogo) {
    body.append('remove_logo', '1')
  }

  return apiRequest<UpdateLetterheadSettingsResponse>('settings/letterhead', {
    method: 'POST',
    body,
  })
}

/** The sample PDF rendered with the saved letterhead. */
export function getLetterheadPreview(): Promise<Blob> {
  return apiBlobRequest('settings/letterhead/preview', 'application/pdf')
}
