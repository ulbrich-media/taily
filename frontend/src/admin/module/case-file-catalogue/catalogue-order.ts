// The draft of the order page (CatalogueOrderPage): groups with their active
// fields, sorted on the page and sent at once.
import type {
  CatalogueField,
  CatalogueResource,
} from '@/api/types/case-file-catalogue'

/** A group of the draft order. Archived fields are not sorted, so they are left out. */
export interface DraftGroup {
  id: string
  title: string
  fields: CatalogueField[]
}

export function toDraft(catalogue: CatalogueResource): DraftGroup[] {
  return catalogue.groups.map((group) => ({
    id: group.id,
    title: group.title,
    fields: group.fields.filter((field) => !field.archived_at),
  }))
}

/**
 * The request body: every group with every one of its fields. Archived fields
 * keep their place at the end of the group they were in.
 */
export function toOrderRequest(
  draft: DraftGroup[],
  catalogue: CatalogueResource
): { id: string; field_ids: string[] }[] {
  return draft.map((group) => ({
    id: group.id,
    field_ids: [
      ...group.fields.map((field) => field.id),
      ...(catalogue.groups
        .find((original) => original.id === group.id)
        ?.fields.filter((field) => field.archived_at)
        .map((field) => field.id) ?? []),
    ],
  }))
}

/**
 * Moves a field into a group, at an index of that group's fields (without the
 * field itself), or to its end.
 */
export function moveField(
  draft: DraftGroup[],
  fieldId: string,
  toGroupId: string,
  toIndex?: number
): DraftGroup[] {
  const field = draft
    .flatMap((group) => group.fields)
    .find((f) => f.id === fieldId)
  if (!field) return draft

  return draft.map((group) => {
    let fields = group.fields.filter((f) => f.id !== fieldId)
    if (group.id === toGroupId) {
      const index = toIndex ?? fields.length
      fields = [...fields.slice(0, index), field, ...fields.slice(index)]
    }
    return { ...group, fields }
  })
}

/**
 * Fields whose condition depends on a field that is not above them, mapped to
 * the label of that field. The server refuses such an order. Checked against
 * the order that is sent, as the server does: archived fields keep their
 * place and can still be what a condition depends on, but their own
 * conditions don't count.
 */
export function conditionViolations(
  draft: DraftGroup[],
  catalogue: CatalogueResource
): Map<string, string> {
  const byId = new Map(
    catalogue.groups.flatMap((group) => group.fields).map((f) => [f.id, f])
  )
  const flat = toOrderRequest(draft, catalogue)
    .flatMap((group) => group.field_ids)
    .flatMap((id) => byId.get(id) ?? [])
  const indexOfKey = new Map(flat.map((field, index) => [field.key, index]))
  const violations = new Map<string, string>()

  flat.forEach((field, index) => {
    const key = field.condition?.field
    if (!key || field.archived_at) return
    const controllerIndex = indexOfKey.get(key)
    if (controllerIndex === undefined || controllerIndex >= index) {
      violations.set(field.id, flat[controllerIndex ?? -1]?.label ?? key)
    }
  })

  return violations
}

/** Prefixes of the drag and drop ids, so groups, fields and drop areas don't clash. */
export const DND_GROUP = 'g:'
export const DND_FIELD = 'f:'
export const DND_CONTAINER = 'c:'

/**
 * Whether a drop target counts while `activeId` is dragged. A dragged group
 * only meets groups. A dragged field meets fields, and the drop area of a
 * group without fields; not the group cards, whose center lies among their
 * fields and would win over the field there.
 */
export function isDropTarget(
  activeId: string,
  targetId: string,
  draft: DraftGroup[]
): boolean {
  if (activeId.startsWith(DND_GROUP)) return targetId.startsWith(DND_GROUP)
  if (targetId.startsWith(DND_FIELD)) return true
  if (!targetId.startsWith(DND_CONTAINER)) return false
  const group = draft.find((g) => g.id === targetId.slice(DND_CONTAINER.length))
  return group?.fields.length === 0
}
