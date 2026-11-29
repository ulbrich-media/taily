import { useRef, useState } from 'react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { Trash2 } from 'lucide-react'
import { Button } from '@/shadcn/components/ui/button'
import { FieldGroupDeleteDialog } from '@/admin/module/case-file-catalogue/pages/FieldGroupDeleteDialog'
import { useSuspenseQuery } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import { getCatalogueQuery } from '@/admin/module/case-file-catalogue/api/queries'
import { FieldGroupPage } from '@/admin/module/case-file-catalogue/pages/FieldGroupPage'
import { Route as EditorRoute } from './_editor/index'

export const Route = createFileRoute(
  '/admin/_authenticated/settings/animal-types/$animalTypeId/case-file/group/$groupId/edit'
)({
  beforeLoad: ({ context }) => {
    if (!context.isAdmin) {
      throw new Error('403: Forbidden - Admin access required')
    }
  },
  loader: async ({ params }) => {
    const catalogue = await queryClient.ensureQueryData(
      getCatalogueQuery(params.animalTypeId)
    )
    const group = catalogue.groups.find((g) => g.id === params.groupId)
    if (!group) throw notFound()
    return { breadcrumb: `${group.title} bearbeiten` }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { animalTypeId, groupId } = Route.useParams()
  const navigate = EditorRoute.useNavigate()
  const { data: catalogue } = useSuspenseQuery(getCatalogueQuery(animalTypeId))
  const group = catalogue.groups.find((g) => g.id === groupId)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const deleteButton = useRef<HTMLButtonElement>(null)
  const backToEditor = () => navigate({ params: { animalTypeId } })
  // Unsaved edits of a deleted section are moot, so no prompt to keep them.
  const afterDelete = () =>
    navigate({ params: { animalTypeId }, ignoreBlocker: true })

  // Gone once it is deleted; the navigation back to the editor follows.
  if (!group) return null

  return (
    <>
      <FieldGroupPage
        animalTypeId={animalTypeId}
        group={group}
        onDone={backToEditor}
        headerActions={
          <Button
            size="sm"
            variant="destructive_outline"
            ref={deleteButton}
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 />
            Löschen
          </Button>
        }
      />
      {deleteOpen && (
        <FieldGroupDeleteDialog
          animalTypeId={animalTypeId}
          group={group}
          onClose={() => setDeleteOpen(false)}
          returnFocusRef={deleteButton}
          onDeleted={afterDelete}
        />
      )}
    </>
  )
}
