import { createFileRoute } from '@tanstack/react-router'
import { queryClient } from '@/lib/queryClient'
import { getPublicLegalDocumentQuery } from '@/public/module/legal/api/queries'
import { LegalDocumentPage } from '@/public/module/legal/pages/LegalDocumentPage'
import { LegalErrorPage } from '@/public/module/legal/pages/LegalErrorPage'

export const Route = createFileRoute('/datenschutz')({
  loader: () =>
    queryClient.ensureQueryData(getPublicLegalDocumentQuery('privacy')),
  component: () => <LegalDocumentPage document="privacy" />,
  errorComponent: LegalErrorPage,
})
