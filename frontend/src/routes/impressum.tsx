import { createFileRoute } from '@tanstack/react-router'
import { queryClient } from '@/lib/queryClient'
import { getPublicLegalDocumentQuery } from '@/public/module/legal/api/queries'
import { LegalDocumentPage } from '@/public/module/legal/pages/LegalDocumentPage'
import { LegalErrorPage } from '@/public/module/legal/pages/LegalErrorPage'

export const Route = createFileRoute('/impressum')({
  loader: () =>
    queryClient.ensureQueryData(getPublicLegalDocumentQuery('imprint')),
  component: () => <LegalDocumentPage document="imprint" />,
  errorComponent: LegalErrorPage,
})
