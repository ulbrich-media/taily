import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getCatalogueQuery } from '@/admin/module/case-file-catalogue/api/queries'
import { CatalogueOrderPage } from '@/admin/module/case-file-catalogue/pages/CatalogueOrderPage'
import { Route as EditorRoute } from './_editor/index'

export const Route = createFileRoute(
  '/admin/_authenticated/settings/animal-types/$animalTypeId/case-file/order'
)({
  beforeLoad: ({ context }) => {
    if (!context.isAdmin) {
      throw new Error('403: Forbidden - Admin access required')
    }
  },
  staticData: { breadcrumb: 'Reihenfolge' },
  component: RouteComponent,
})

function RouteComponent() {
  const { animalTypeId } = Route.useParams()
  const navigate = EditorRoute.useNavigate()
  const { data: catalogue } = useSuspenseQuery(getCatalogueQuery(animalTypeId))

  return (
    <CatalogueOrderPage
      catalogue={catalogue}
      onDone={() => navigate({ params: { animalTypeId } })}
    />
  )
}
