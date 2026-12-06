import { useState, type ReactNode } from 'react'
import { ChevronDown, ChevronRight, MoreVertical } from 'lucide-react'
import type {
  CatalogueField,
  CatalogueGroup,
  CatalogueResource,
} from '@/api/types/case-file-catalogue'
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shadcn/components/ui/card'
import { RichTextView } from '@/components/field/RichTextView'
import { Badge } from '@/shadcn/components/ui/badge'
import { Button } from '@/shadcn/components/ui/button'
import { Switch } from '@/shadcn/components/ui/switch'
import { Field, FieldLabel } from '@/shadcn/components/ui/field'
import { PageHeader } from '@/components/layout/PageHeader'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/shadcn/components/ui/dropdown-menu'
import { CataloguePreview } from './CataloguePreview'
import {
  FIELD_TYPE_LABELS,
  conditionSummary,
  stepSummary,
} from '../catalogue.utils'

interface CatalogueEditorPageProps {
  catalogue: CatalogueResource
  addGroupAction: ReactNode
  /** Rarely used actions (sorting, copying) as DropdownMenuItems. */
  menuActions: ReactNode
  previewMode: boolean
  onPreviewModeChange: (preview: boolean) => void
  renderGroupActions: (group: CatalogueGroup) => ReactNode
  renderAddFieldAction: (group: CatalogueGroup) => ReactNode
  renderFieldActions: (field: CatalogueField) => ReactNode
}

/**
 * The Case File catalogue of one animal type: what an adoption of this type
 * asks, in which order and from which step on (docs/features/case-file.md).
 */
export function CatalogueEditorPage({
  catalogue,
  addGroupAction,
  menuActions,
  previewMode,
  onPreviewModeChange,
  renderGroupActions,
  renderAddFieldAction,
  renderFieldActions,
}: CatalogueEditorPageProps) {
  return (
    <div className="space-y-4">
      <PageHeader
        variant="intro"
        title="Angaben"
        actions={
          <>
            <Field orientation="horizontal" className="w-auto mr-2">
              <Switch
                id="catalogue-preview-mode"
                checked={previewMode}
                onCheckedChange={onPreviewModeChange}
              />
              <FieldLabel htmlFor="catalogue-preview-mode">Vorschau</FieldLabel>
            </Field>
            {/* Stay usable in preview: they lead to pages that drop the preview param. */}
            {menuActions && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon-sm"
                    variant="outline"
                    aria-label="Weitere Aktionen"
                    title="Weitere Aktionen"
                  >
                    <MoreVertical />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {menuActions}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {addGroupAction}
          </>
        }
      />

      {previewMode && <CataloguePreview groups={catalogue.groups} />}

      {!previewMode &&
        catalogue.groups.map((group) => (
          <Card key={group.id}>
            <CardHeader>
              <CardTitle>{group.title}</CardTitle>
              <RichTextView
                value={group.intro}
                variant="card"
                className="col-start-1 text-sm text-muted-foreground"
              />
              <CardAction className="flex flex-wrap justify-end gap-1">
                {renderGroupActions(group)}
              </CardAction>
            </CardHeader>
            <CardContent className="space-y-3">
              <FieldList
                group={group}
                groups={catalogue.groups}
                renderFieldActions={renderFieldActions}
              />
              <div className="flex justify-end">
                {renderAddFieldAction(group)}
              </div>
            </CardContent>
          </Card>
        ))}
    </div>
  )
}

function FieldList({
  group,
  groups,
  renderFieldActions,
}: {
  group: CatalogueGroup
  groups: CatalogueGroup[]
  renderFieldActions: (field: CatalogueField) => ReactNode
}) {
  const [showArchived, setShowArchived] = useState(false)
  const active = group.fields.filter((field) => !field.archived_at)
  const archived = group.fields.filter((field) => field.archived_at)

  if (group.fields.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Noch keine Felder in diesem Abschnitt.
      </p>
    )
  }

  return (
    <div className="space-y-2">
      <ul className="divide-y rounded-md border">
        {active.map((field) => {
          return (
            <li
              key={field.id}
              className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center"
            >
              <FieldSummary field={field} groups={groups} />
              <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
                {renderFieldActions(field)}
              </div>
            </li>
          )
        })}
      </ul>

      {archived.length > 0 && (
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowArchived((show) => !show)}
          >
            {showArchived ? <ChevronDown /> : <ChevronRight />}
            {archived.length} archiviert
          </Button>
          {showArchived && (
            <ul className="divide-y rounded-md border border-dashed">
              {archived.map((field) => (
                <li
                  key={field.id}
                  className="flex flex-col gap-2 p-3 opacity-70 sm:flex-row sm:items-center"
                >
                  <FieldSummary field={field} groups={groups} />
                  <div className="shrink-0 self-end sm:self-center">
                    {renderFieldActions(field)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

function FieldSummary({
  field,
  groups,
}: {
  field: CatalogueField
  groups: CatalogueGroup[]
}) {
  const condition = conditionSummary(field, groups)

  if (field.type === 'info') {
    return (
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">Hinweis</Badge>
          <span className="text-xs text-muted-foreground">
            {stepSummary(field)}
          </span>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {field.label}
        </p>
      </div>
    )
  }

  return (
    <div className="min-w-0 flex-1 space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{field.label}</span>
        <span className="text-xs text-muted-foreground">
          {FIELD_TYPE_LABELS[field.type]}
        </span>
        {field.built_in && <Badge variant="secondary">Standardfeld</Badge>}
        {field.requires_review && <Badge variant="info">Wird geprüft</Badge>}
        {!field.visible_to_applicant && <Badge variant="outline">Intern</Badge>}
        {!field.visible_to_inspector && (
          <Badge variant="outline">Nicht für Kontrolleure</Badge>
        )}
        {field.archived_at && <Badge variant="outline">Archiviert</Badge>}
      </div>
      <p className="text-xs text-muted-foreground">
        {stepSummary(field)}
        {condition && ` · ${condition}`}
      </p>
    </div>
  )
}
