import {
  Controller,
  useFieldArray,
  useFormContext,
  useWatch,
} from 'react-hook-form'
import type { CSSProperties, ReactNode } from 'react'
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Lock, Trash2 } from 'lucide-react'
import type {
  ContractFieldOption,
  ContractFieldOptions,
  ContractSection,
} from '@/api/types/contract-templates'
import { DragHandle } from '@/components/sortable/DragHandle'
import { sortableEdges } from '@/components/sortable/sortableEdges'
import { cn } from '@/shadcn/lib/utils'
import { Badge } from '@/shadcn/components/ui/badge'
import { Button } from '@/shadcn/components/ui/button'
import { Label } from '@/shadcn/components/ui/label'
import { Switch } from '@/shadcn/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shadcn/components/ui/select'
import {
  fieldLabel,
  type ContractTemplateFormData,
} from '../contract-templates.utils'

interface SectionFieldsEditorProps {
  section: ContractSection
  // What the section can print right now.
  available: ContractFieldOption[]
  options: ContractFieldOptions
  /** Shows the fields without the controls to add, move or remove them. */
  readOnly?: boolean
}

/**
 * The ordered fields of one contract section. The fixed fields come first
 * and can't be changed; each configured one is required (blocks generation
 * while missing) or printed only when it has a value. Read-only keeps the
 * required switch, disabled, as it tells how the field is printed.
 */
export function SectionFieldsEditor({
  section,
  available,
  options,
  readOnly = false,
}: SectionFieldsEditorProps) {
  const name = `${section}_fields` as const
  const { control, formState } = useFormContext<ContractTemplateFormData>()
  const fields = useFieldArray({ control, name })
  const chosen = useWatch({ control, name })
  const addable = available.filter(
    (option) => !chosen.some((field) => field.key === option.key)
  )
  const errors = formState.errors[name]

  const fixed = options.fixed[section]

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const index = (id: unknown) => fields.fields.findIndex((f) => f.id === id)
    fields.move(index(active.id), index(over.id))
  }

  return (
    <div className="space-y-3">
      {fixed.length > 0 && (
        <ul
          className="divide-y rounded-md border bg-muted/40"
          aria-label="Felder in jedem Vertrag"
        >
          {fixed.map((field) => (
            <li
              key={field.key}
              className="flex flex-wrap items-center gap-2 p-3 text-sm"
            >
              <Lock className="size-4 text-muted-foreground" aria-hidden />
              <span className="font-medium">{field.label}</span>
              <Badge variant="outline">
                {field.required ? 'Pflicht' : 'Wenn vorhanden'}
              </Badge>
              <span className="text-muted-foreground">
                Steht in jedem Vertrag
              </span>
            </li>
          ))}
        </ul>
      )}
      {fields.fields.length === 0 ? (
        <p className="text-sm text-muted-foreground">Keine weiteren Felder.</p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={onDragEnd}
        >
          <SortableContext
            items={fields.fields.map((field) => field.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="divide-y rounded-md border">
              {fields.fields.map((field, index) => {
                const label = fieldLabel(options, section, field.key)
                const unavailable = !available.some((o) => o.key === field.key)
                const error = errors?.[index]?.key?.message
                const switchId = `${name}-${index}-required`

                return (
                  <SortableRow
                    key={field.id}
                    id={field.id}
                    disabled={readOnly}
                    handleLabel={`${label ?? field.key} verschieben`}
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">
                            {label ?? field.key}
                          </span>
                          {unavailable && (
                            <Badge variant="destructive">Nicht verfügbar</Badge>
                          )}
                        </div>
                        <span className="font-mono text-xs break-all text-muted-foreground">
                          {field.key}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
                        <Controller
                          control={control}
                          name={`${name}.${index}.required`}
                          render={({ field: required }) => (
                            <div className="mr-2 flex items-center gap-2">
                              <Switch
                                id={switchId}
                                checked={required.value}
                                onCheckedChange={required.onChange}
                                // Explicit: Radix ignores the disabled fieldset
                                disabled={readOnly}
                              />
                              <Label htmlFor={switchId}>Pflicht</Label>
                            </div>
                          )}
                        />
                        {!readOnly && (
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => fields.remove(index)}
                            aria-label={`${label ?? field.key} entfernen`}
                          >
                            <Trash2 />
                          </Button>
                        )}
                      </div>
                    </div>
                    {error && (
                      <p className="text-sm text-destructive">{error}</p>
                    )}
                  </SortableRow>
                )
              })}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      {!readOnly && addable.length > 0 && (
        // Remounted after each addition so it shows its placeholder again.
        <Select
          key={chosen.length}
          onValueChange={(key) => fields.append({ key, required: true })}
        >
          <SelectTrigger
            className="w-full sm:w-72"
            aria-label={`Feld zum Abschnitt hinzufügen`}
          >
            <SelectValue placeholder="Feld hinzufügen …" />
          </SelectTrigger>
          <SelectContent>
            {addable.map((option) => (
              <SelectItem key={option.key} value={option.key}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  )
}

/** A field row with its drag handle in front; without one when read-only. */
function SortableRow({
  id,
  disabled,
  handleLabel,
  children,
}: {
  id: string
  disabled: boolean
  handleLabel: string
  children: ReactNode
}) {
  const sortable = useSortable({ id, disabled })
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = sortable
  const edges = sortableEdges(sortable)
  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        // Rounded like the list instead of clipped by it, so a dragged row
        // can leave it. The dragged row keeps a square bottom.
        'flex items-start gap-2 bg-card p-3',
        edges.first && 'rounded-t-[inherit]',
        edges.last && !isDragging && 'rounded-b-[inherit]',
        isDragging && 'relative z-10 shadow-lg'
      )}
    >
      {!disabled && (
        <DragHandle
          label={handleLabel}
          attributes={attributes}
          listeners={listeners}
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2">{children}</div>
    </li>
  )
}
