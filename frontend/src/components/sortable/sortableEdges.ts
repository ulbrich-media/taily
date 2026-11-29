import type { useSortable } from '@dnd-kit/sortable'

type Sortable = Pick<
  ReturnType<typeof useSortable>,
  'index' | 'activeIndex' | 'overIndex' | 'items'
>

/**
 * Whether an item is shown first or last of its list right now. While an item
 * of the same list is dragged, the others shift before it is dropped, so this
 * follows where they are drawn, not their order in the DOM.
 */
export function sortableEdges({
  index,
  activeIndex,
  overIndex,
  items,
}: Sortable): { first: boolean; last: boolean } {
  let shown = index
  if (activeIndex !== -1 && overIndex !== -1) {
    if (index === activeIndex) shown = overIndex
    else if (activeIndex < index && index <= overIndex) shown = index - 1
    else if (overIndex <= index && index < activeIndex) shown = index + 1
  }
  return { first: shown === 0, last: shown === items.length - 1 }
}
