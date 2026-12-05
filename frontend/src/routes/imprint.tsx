import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import { getPublicLegalDocumentQuery } from '@/public/module/legal/api/queries'
import { LegalDocumentPage } from '@/public/module/legal/pages/LegalDocumentPage'
import { LegalErrorPage } from '@/public/module/legal/pages/LegalErrorPage'

export const Route = createFileRoute('/imprint')({
  loader: () =>
    queryClient.ensureQueryData(getPublicLegalDocumentQuery('imprint')),
  component: RouteComponent,
  errorComponent: LegalErrorPage,
})

function RouteComponent() {
  const { data } = useSuspenseQuery(getPublicLegalDocumentQuery('imprint'))
  return <LegalDocumentPage document="imprint" data={data} />
}
