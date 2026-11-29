import { createFileRoute } from '@tanstack/react-router'
import { FieldGroupPage } from '@/admin/module/case-file-catalogue/pages/FieldGroupPage'
import { Route as EditorRoute } from './_editor/index'

export const Route = createFileRoute(
  '/admin/_authenticated/settings/animal-types/$animalTypeId/case-file/group/new'
)({
  beforeLoad: ({ context }) => {
    if (!context.isAdmin) {
      throw new Error('403: Forbidden - Admin access required')
    }
  },
  staticData: { breadcrumb: 'Neuer Abschnitt' },
  component: RouteComponent,
})

function RouteComponent() {
  const { animalTypeId } = Route.useParams()
  const navigate = EditorRoute.useNavigate()

  return (
    <FieldGroupPage
      animalTypeId={animalTypeId}
      onDone={() => navigate({ params: { animalTypeId } })}
    />
  )
}
