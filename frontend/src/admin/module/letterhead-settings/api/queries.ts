import { queryOptions } from '@tanstack/react-query'
import { getLetterheadSettings } from './requests'

export const letterheadSettingsQuery = queryOptions({
  queryFn: () => getLetterheadSettings(),
  queryKey: ['letterheadSettings'],
  // The logo URL is signed and expires; do not serve an old one for long.
  staleTime: 0,
})
