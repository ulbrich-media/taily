import { useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  AlertTriangle,
  FolderInput,
  GitBranch,
  MoreVertical,
} from 'lucide-react'
import { toast } from 'sonner'
import type {
  CatalogueField,
  CatalogueResource,
} from '@/api/types/case-file-catalogue'
import { PageHeader } from '@/components/layout/PageHeader'
import { BackButton } from '@/components/layout/BackButton'
import { FormBlocker } from '@/components/form/FormBlocker'
import { FormFloatingActions } from '@/components/form/FormFloatingActions'
import { DragHandle } from '@/components/sortable/DragHandle'
import { sortableEdges } from '@/components/sortable/sortableEdges'
import { Badge } from '@/shadcn/components/ui/badge'
import { Button } from '@/shadcn/components/ui/button'
import { Card } from '@/shadcn/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/shadcn/components/ui/dropdown-menu'
import { cn } from '@/shadcn/lib/utils'
import { reorderCatalogue } from '../api/requests'
import { FIELD_TYPE_LABELS } from '../catalogue.utils'
import {
  conditionViolations,
  DND_CONTAINER as CONTAINER,
  DND_FIELD as FIELD,
  DND_GROUP as GROUP,
  isDropTarget,
  moveField,
  toDraft,
  toOrderRequest,
  type DraftGroup,
} from '../catalogue-order'
import { useCatalogueMutation } from '../useCatalogueMutation'

interface OrderForm {
  groups: DraftGroup[]
}

interface CatalogueOrderPageProps {
  catalogue: CatalogueResource
  onDone: () => void
}

/**
 * The order of the whole catalogue on one page: sections and their fields,
 * sorted by drag and drop (or keyboard), saved at once.
 */
export function CatalogueOrderPage({
  catalogue,
  onDone,
}: CatalogueOrderPageProps) {
  const animalTypeId = catalogue.animal_type.id
  const form = useForm<OrderForm>({
    defaultValues: { groups: toDraft(catalogue) },
  })
  const groups = useWatch({ control: form.control, name: 'groups' })
  const setGroups = (next: DraftGroup[]) =>
    form.setValue('groups', next, { shouldDirty: true })
  // The draft before a drag: a field moves into another group while it is
  // dragged over it, so a cancelled drag has to undo that.
  const beforeDrag = useRef<DraftGroup[]>(groups)

  const violations = useMemo(
    () => conditionViolations(groups, catalogue),
    [groups, catalogue]
  )

  const mutation = useCatalogueMutation(
    animalTypeId,
    (draft: DraftGroup[]) =>
      reorderCatalogue(animalTypeId, toOrderRequest(draft, catalogue)),
    onDone
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const collisionDetection: CollisionDetection = (args) =>
    closestCenter({
      ...args,
      droppableContainers: args.droppableContainers.filter((target) =>
        isDropTarget(String(args.active.id), String(target.id), groups)
      ),
    })

  const groupOfField = (fieldId: string) =>
    groups.find((group) => group.fields.some((f) => f.id === fieldId))

  /** The group an `over` id belongs to: a field, or an empty group's drop area. */
  const groupOfOver = (overId: string) => {
    if (overId.startsWith(FIELD)) return groupOfField(overId.slice(2))
    return groups.find((group) => group.id === overId.slice(2))
  }

  const moveTo = (fieldId: string, toGroupId: string, toIndex?: number) =>
    setGroups(moveField(groups, fieldId, toGroupId, toIndex))

  // Moves a field into another group while it is dragged over it, so the
  // target list opens a gap for it.
  const onDragOver = ({ active, over }: DragOverEvent) => {
    const activeId = String(active.id)
    if (!over || !activeId.startsWith(FIELD)) return
    const fieldId = activeId.slice(2)
    const from = groupOfField(fieldId)
    const to = groupOfOver(String(over.id))
    if (!from || !to || from.id === to.id) return

    const overId = String(over.id)
    // Over a field of the group, or the drop area of an empty one.
    const overIndex = overId.startsWith(FIELD)
      ? to.fields.findIndex((f) => f.id === overId.slice(2))
      : to.fields.length
    moveTo(fieldId, to.id, overIndex)
  }

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const activeId = String(active.id)
    const overId = String(over.id)

    if (activeId.startsWith(GROUP)) {
      const from = groups.findIndex((g) => g.id === activeId.slice(2))
      const to = groups.findIndex((g) => g.id === overId.slice(2))
      if (from >= 0 && to >= 0) setGroups(arrayMove(groups, from, to))
      return
    }

    if (activeId.startsWith(FIELD) && overId.startsWith(FIELD)) {
      const group = groupOfField(activeId.slice(2))
      if (!group || group !== groupOfField(overId.slice(2))) return
      const from = group.fields.findIndex((f) => f.id === activeId.slice(2))
      const to = group.fields.findIndex((f) => f.id === overId.slice(2))
      setGroups(
        groups.map((g) =>
          g.id === group.id
            ? { ...g, fields: arrayMove(g.fields, from, to) }
            : g
        )
      )
    }
  }

  const onSubmit = form.handleSubmit(async ({ groups: draft }) => {
    if (conditionViolations(draft, catalogue).size > 0) {
      toast.error(
        'Einige Felder stehen über dem Feld, von dem ihre Bedingung abhängt.'
      )
      return
    }
    try {
      await mutation.mutateAsync(draft)
      form.reset({ groups: draft })
    } catch {
      // Shown as a toast by the mutation.
    }
  })

  return (
    <div className="space-y-6">
      <PageHeader
        variant="section"
        title={
          <>
            <BackButton
              onClick={onDone}
              label="Zurück zu den Angaben"
              disabled={mutation.isPending}
            />
            Reihenfolge ändern
          </>
        }
      />

      <FormProvider {...form}>
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          <FormBlocker />

          {violations.size > 0 && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive-text">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p>
                {violations.size === 1
                  ? 'Ein Feld steht'
                  : `${violations.size} Felder stehen`}{' '}
                über dem Feld, von dem ihre Bedingung abhängt. So kann die
                Reihenfolge nicht gespeichert werden.
              </p>
            </div>
          )}

          <DndContext
            sensors={sensors}
            collisionDetection={collisionDetection}
            onDragStart={() => (beforeDrag.current = groups)}
            onDragOver={onDragOver}
            onDragEnd={onDragEnd}
            onDragCancel={() => setGroups(beforeDrag.current)}
          >
            <SortableContext
              items={groups.map((group) => GROUP + group.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3">
                {groups.map((group) => (
                  <SortableGroup key={group.id} group={group}>
                    <SortableContext
                      items={group.fields.map((field) => FIELD + field.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <GroupDropArea groupId={group.id}>
                        {group.fields.map((field) => (
                          <SortableField
                            key={field.id}
                            field={field}
                            violation={violations.get(field.id)}
                            conditionLabel={
                              field.condition &&
                              groups
                                .flatMap((g) => g.fields)
                                .find((f) => f.key === field.condition?.field)
                                ?.label
                            }
                            menu={
                              <MoveMenu
                                field={field}
                                groups={groups}
                                currentGroupId={group.id}
                                onMove={(toGroupId) =>
                                  moveTo(field.id, toGroupId)
                                }
                              />
                            }
                          />
                        ))}
                      </GroupDropArea>
                    </SortableContext>
                  </SortableGroup>
                ))}
              </div>
            </SortableContext>
          </DndContext>

          <FormFloatingActions
            onCancel={onDone}
            isPending={mutation.isPending}
          />
        </form>
      </FormProvider>
    </div>
  )
}

function useSortableStyle(id: string) {
  const sortable = useSortable({ id })
  const style: CSSProperties = {
    transform: CSS.Translate.toString(sortable.transform),
    transition: sortable.transition,
  }
  return { ...sortable, style }
}

/**
 * A group with its fields, dragged as a whole. It keeps its fields while
 * dragged: collapsing the groups shifted a scrolled page away from the cursor.
 */
function SortableGroup({
  group,
  children,
}: {
  group: DraftGroup
  children: ReactNode
}) {
  const { setNodeRef, attributes, listeners, style, isDragging } =
    useSortableStyle(GROUP + group.id)

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={cn(
        // Not overflow-hidden: that would clip fields dragged out of the
        // group. The header and the last field take the corners instead.
        'gap-0 py-0',
        isDragging && 'relative z-10 shadow-lg'
      )}
    >
      <div className="flex items-center gap-2 rounded-t-[inherit] border-b bg-muted/40 px-3 py-2">
        <DragHandle
          label={`Abschnitt ${group.title} verschieben`}
          attributes={attributes}
          listeners={listeners}
        />
        <span className="font-medium">{group.title}</span>
        <span className="text-xs text-muted-foreground">
          {group.fields.length} {group.fields.length === 1 ? 'Feld' : 'Felder'}
        </span>
      </div>
      {children}
    </Card>
  )
}

/** Lets a field be dropped into a group without fields. */
function GroupDropArea({
  groupId,
  children,
}: {
  groupId: string
  children: ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id: CONTAINER + groupId })
  const empty = !Array.isArray(children) || children.length === 0

  return (
    <ul ref={setNodeRef} className="divide-y rounded-b-[inherit]">
      {children}
      {empty && (
        <li
          className={cn(
            'rounded-b-[inherit] px-3 py-3 text-sm text-muted-foreground',
            isOver && 'bg-accent'
          )}
        >
          Keine Felder – hierher ziehen, um eines aufzunehmen.
        </li>
      )}
    </ul>
  )
}

function SortableField({
  field,
  violation,
  conditionLabel,
  menu,
}: {
  field: CatalogueField
  violation?: string
  conditionLabel?: string | null
  menu: ReactNode
}) {
  const sortable = useSortableStyle(FIELD + field.id)
  const { setNodeRef, attributes, listeners, style, isDragging } = sortable
  const { last } = sortableEdges(sortable)

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-2 bg-card px-3 py-1.5',
        // The card's corners; the dragged field keeps a square bottom.
        last && !isDragging && 'rounded-b-[inherit]',
        isDragging && 'relative z-10 shadow-lg',
        violation && 'bg-destructive/5'
      )}
    >
      <DragHandle
        label={`${field.label} verschieben`}
        attributes={attributes}
        listeners={listeners}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {field.type === 'info' && <Badge variant="outline">Hinweis</Badge>}
          <span className="truncate text-sm">{field.label}</span>
          {field.type !== 'info' && (
            <span className="shrink-0 text-xs text-muted-foreground">
              {FIELD_TYPE_LABELS[field.type]}
            </span>
          )}
        </div>
        {violation ? (
          <p className="text-xs text-destructive-text">
            Hängt von „{violation}“ ab, das weiter unten steht.
          </p>
        ) : (
          conditionLabel && (
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <GitBranch className="size-3" />
              Hängt von „{conditionLabel}“ ab
            </p>
          )
        )}
      </div>
      {menu}
    </li>
  )
}

function MoveMenu({
  field,
  groups,
  currentGroupId,
  onMove,
}: {
  field: CatalogueField
  groups: DraftGroup[]
  currentGroupId: string
  onMove: (groupId: string) => void
}) {
  const others = groups.filter((group) => group.id !== currentGroupId)
  if (others.length === 0) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={`${field.label}: weitere Aktionen`}
        >
          <MoreVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>In Abschnitt verschieben</DropdownMenuLabel>
        {others.map((group) => (
          <DropdownMenuItem key={group.id} onSelect={() => onMove(group.id)}>
            <FolderInput />
            {group.title}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
