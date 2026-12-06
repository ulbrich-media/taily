import { apiRequest } from '@/lib/api'
import type {
  LegalSettingsResponse,
  UpdateLegalSettingsRequest,
  UpdateLegalSettingsResponse,
} from './types'

export function getLegalSettings(): Promise<LegalSettingsResponse> {
  return apiRequest<LegalSettingsResponse>('settings/legal')
}

export function updateLegalSettings(
  data: UpdateLegalSettingsRequest
): Promise<UpdateLegalSettingsResponse> {
  return apiRequest<UpdateLegalSettingsResponse>('settings/legal', {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}
