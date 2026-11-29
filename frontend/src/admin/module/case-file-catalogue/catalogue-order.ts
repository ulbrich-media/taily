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
 * the label of that field. The server refuses such an order.
 */
export function conditionViolations(draft: DraftGroup[]): Map<string, string> {
  const flat = draft.flatMap((group) => group.fields)
  const indexOfKey = new Map(flat.map((field, index) => [field.key, index]))
  const violations = new Map<string, string>()

  flat.forEach((field, index) => {
    const key = field.condition?.field
    if (!key) return
    const controllerIndex = indexOfKey.get(key)
    if (controllerIndex === undefined || controllerIndex >= index) {
      violations.set(field.id, flat[controllerIndex ?? -1]?.label ?? key)
    }
  })

  return violations
}
