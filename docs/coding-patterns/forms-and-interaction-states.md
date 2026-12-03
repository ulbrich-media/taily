# Forms and Interaction States

Related: [Form Reset After Submit](form-reset-after-submit.md), [AlertDialog vs. Dialog vs. Page](alert-dialog-dialog-page.md).

- **Pending save blocks leaving.** Disable back/navigation while a save is pending: `BackButton` has a `disabled` prop (`frontend/src/components/layout/BackButton.tsx`), `FormFloatingActions` takes `isPending`. Otherwise the user navigates twice once the save finishes.
- **Cancel restores the draft.** A cancelled drag (sortable lists using `components/sortable/`) or a closed/cancelled dialog puts the previous draft back; it never leaves half-applied state.
- **Drop stale state.** When the underlying data is replaced (refetch, other record, new filter result), reset positions, ranges and selections that referred to the old data.
- **Return focus.** After a dialog or popover closes, focus returns to the control that opened it. Radix does this when the trigger is used; if you open a dialog programmatically, restore focus yourself.
- **Accessible names.** Every dialog, alert dialog and popover has a title (`DialogTitle`/`AlertDialogTitle`, visually hidden if needed) or an `aria-label`. Icon-only buttons have `aria-label`, as `BackButton` does.
- **Errors via `FormFieldWrapper`** so label, description and error stay linked, see [Reuse UI Building Blocks](reuse-ui-building-blocks.md).
