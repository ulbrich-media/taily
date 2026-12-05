import { queryOptions } from '@tanstack/react-query'
import { getLegalSettings } from './requests'

export const legalSettingsQuery = queryOptions({
  queryFn: () => getLegalSettings(),
  queryKey: ['legalSettings'],
})
