import type { useSortable } from '@dnd-kit/sortable'
import { GripVertical } from 'lucide-react'

type Sortable = ReturnType<typeof useSortable>

/**
 * The grip a sortable item is dragged by, with the pointer or with the
 * keyboard (space to pick up, arrows to move, space to drop).
 */
export function DragHandle({
  label,
  attributes,
  listeners,
}: {
  label: string
  attributes: Sortable['attributes']
  listeners: Sortable['listeners']
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex size-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      <GripVertical className="size-4" />
    </button>
  )
}
