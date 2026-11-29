import { createFileRoute, Outlet } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import {
  Archive,
  ArchiveRestore,
  ArrowUpDown,
  Copy,
  Edit,
  Plus,
} from 'lucide-react'
import { useAuth } from '@/lib/auth.hook'
import { Button } from '@/shadcn/components/ui/button'
import { DropdownMenuItem } from '@/shadcn/components/ui/dropdown-menu'
import { getCatalogueQuery } from '@/admin/module/case-file-catalogue/api/queries'
import { CatalogueEditorPage } from '@/admin/module/case-file-catalogue/pages/CatalogueEditorPage'
import { Route as GroupNewRoute } from '../group.new'
import { Route as GroupEditRoute } from '../group.$groupId.edit'
import { Route as FieldArchiveRoute } from './field.$fieldId.archive'
import { Route as CopyRoute } from './copy'
import { Route as OrderRoute } from '../order'
import { Route as FieldNewRoute } from '../field.new.$groupId'
import { Route as FieldEditRoute } from '../field.$fieldId'

export const Route = createFileRoute(
  '/admin/_authenticated/settings/animal-types/$animalTypeId/case-file/_editor'
)({
  // In the URL, so links out of the editor (which don't carry it) end the preview.
  validateSearch: (search: Record<string, unknown>): { preview?: true } =>
    search.preview === true || search.preview === 'true'
      ? { preview: true }
      : {},
  component: RouteComponent,
})

function RouteComponent() {
  const { animalTypeId } = Route.useParams()
  const { data: catalogue } = useSuspenseQuery(getCatalogueQuery(animalTypeId))
  const { isAdmin } = useAuth()
  const { preview } = Route.useSearch()
  const navigate = Route.useNavigate()

  return (
    <>
      <CatalogueEditorPage
        catalogue={catalogue}
        previewMode={preview === true}
        onPreviewModeChange={(on) =>
          navigate({ search: on ? { preview: true } : {}, replace: true })
        }
        menuActions={
          isAdmin && (
            <>
              <DropdownMenuItem asChild>
                <OrderRoute.Link params={{ animalTypeId }}>
                  <ArrowUpDown />
                  Reihenfolge ändern
                </OrderRoute.Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <CopyRoute.Link params={{ animalTypeId }}>
                  <Copy />
                  Von anderer Tierart kopieren
                </CopyRoute.Link>
              </DropdownMenuItem>
            </>
          )
        }
        addGroupAction={
          isAdmin && (
            <Button size="sm" asChild>
              <GroupNewRoute.Link params={{ animalTypeId }}>
                <Plus />
                Abschnitt hinzufügen
              </GroupNewRoute.Link>
            </Button>
          )
        }
        renderGroupActions={(group) =>
          isAdmin && (
            <>
              <Button size="icon-sm" variant="ghost" asChild>
                <GroupEditRoute.Link
                  params={{ animalTypeId, groupId: group.id }}
                  aria-label={`Abschnitt ${group.title} bearbeiten`}
                >
                  <Edit />
                </GroupEditRoute.Link>
              </Button>
            </>
          )
        }
        renderAddFieldAction={(group) =>
          isAdmin && (
            <Button size="sm" variant="outline" asChild>
              <FieldNewRoute.Link params={{ animalTypeId, groupId: group.id }}>
                <Plus />
                Feld hinzufügen
              </FieldNewRoute.Link>
            </Button>
          )
        }
        renderFieldActions={(field) =>
          isAdmin && (
            <>
              {!field.archived_at && (
                <Button size="icon-sm" variant="ghost" asChild>
                  <FieldEditRoute.Link
                    params={{ animalTypeId, fieldId: field.id }}
                    aria-label={`${field.label} bearbeiten`}
                  >
                    <Edit />
                  </FieldEditRoute.Link>
                </Button>
              )}
              {field.built_in ? (
                // Keeps the buttons of all rows aligned.
                <span className="size-8" aria-hidden />
              ) : (
                <Button size="icon-sm" variant="ghost" asChild>
                  <FieldArchiveRoute.Link
                    params={{ animalTypeId, fieldId: field.id }}
                    aria-label={`${field.label} ${field.archived_at ? 'wiederherstellen' : 'archivieren'}`}
                  >
                    {field.archived_at ? <ArchiveRestore /> : <Archive />}
                  </FieldArchiveRoute.Link>
                </Button>
              )}
            </>
          )
        }
      />
      <Outlet />
    </>
  )
}
