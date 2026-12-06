import { API_URL, apiRequest } from '@/lib/api'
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
export async function getLetterheadPreview(): Promise<Blob> {
  const response = await fetch(`${API_URL}/settings/letterhead/preview`, {
    credentials: 'include',
    headers: { Accept: 'application/pdf' },
  })
  if (!response.ok) {
    throw new Error('Die Vorschau konnte nicht erstellt werden.')
  }
  return response.blob()
}
