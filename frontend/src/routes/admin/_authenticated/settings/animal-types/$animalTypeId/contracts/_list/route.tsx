import { createFileRoute, Outlet } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Edit, Eye, Plus } from 'lucide-react'
import { queryClient } from '@/lib/queryClient'
import { useAuth } from '@/lib/auth.hook'
import { Button } from '@/shadcn/components/ui/button'
import { listContractTemplatesQuery } from '@/admin/module/contract-templates/api/queries'
import { ContractTemplateListPage } from '@/admin/module/contract-templates/pages/ContractTemplateListPage'
import { Route as NewRoute } from '../new'
import { Route as EditRoute } from '../$templateId'

export const Route = createFileRoute(
  '/admin/_authenticated/settings/animal-types/$animalTypeId/contracts/_list'
)({
  loader: ({ params }) =>
    queryClient.ensureQueryData(
      listContractTemplatesQuery(params.animalTypeId)
    ),
  component: RouteComponent,
})

function RouteComponent() {
  const { isAdmin } = useAuth()
  const { animalTypeId } = Route.useParams()
  const { data: templates } = useSuspenseQuery(
    listContractTemplatesQuery(animalTypeId)
  )

  return (
    <>
      <ContractTemplateListPage
        templates={templates}
        createAction={
          isAdmin && (
            <Button size="sm" asChild>
              <NewRoute.Link params={{ animalTypeId }}>
                <Plus />
                Vorlage anlegen
              </NewRoute.Link>
            </Button>
          )
        }
        renderActions={(template) => (
          <Button size="sm" variant="outline" asChild>
            <EditRoute.Link params={{ animalTypeId, templateId: template.id }}>
              {isAdmin ? <Edit /> : <Eye />}
              {isAdmin ? 'Bearbeiten' : 'Ansehen'}
            </EditRoute.Link>
          </Button>
        )}
      />
      <Outlet />
    </>
  )
}
