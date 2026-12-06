# Reuse UI Building Blocks

Before writing a new component or helper, search `frontend/src/components/`, `frontend/src/lib/` and `frontend/src/shadcn/` for an existing one. A second copy of the same thing drifts and gets reviewed twice.

## Existing building blocks

| Need | Use | Path |
| --- | --- | --- |
| Label/value pair on a detail page (handles empty values) | `InfoRow` | `frontend/src/shadcn/components/common/info-row.tsx` |
| Show an API date or date-time | `formatApiDate`, `formatApiDateTime` | `frontend/src/lib/dates.utils.ts` |
| Date field validation and conversion | `zFieldDate`, `zFieldDateNoFuture`, `zFieldDateNoPast`, `toApiDate`, `parseGermanDate`, `toDateFieldValue` | `frontend/src/components/field/DateInput.utils.ts` |
| Any input that can show an error | `FormFieldWrapper` (renders `Field`, label, description, `FieldError`); never hand-build the `Field` structure | `frontend/src/components/form/FormFieldWrapper.tsx`, `frontend/src/shadcn/components/ui/field.tsx` |
| Text input, optionally with copy button | `TextInput` with the `copyable` prop | `frontend/src/components/field/TextInput.tsx` |
| Copy a value to the clipboard | `CopyButton` | `frontend/src/components/field/CopyButton.tsx` |
| Date input | `DateInput`; `DatePickerControl` where the label and error come from elsewhere | `frontend/src/components/field/DateInput.tsx` |
| Country dropdown (searchable, ISO code, clear button) | `CountryInput`; `CountrySelectControl` where the label and error come from elsewhere | `frontend/src/components/field/CountrySelect.tsx` |
| Country names and options | `countryName`, `COUNTRY_OPTIONS` | `frontend/src/lib/countries.ts` |
| 2-column grid of the base forms | `FormGrid` | `frontend/src/components/form/FormGrid.tsx` |
| Reset / cancel / save of a form | `FormFloatingActions` | `frontend/src/components/form/FormFloatingActions.tsx` |
| Filterable list page (`description` is optional) | `ListPage` | `frontend/src/components/list/ListPage.tsx` |
| Drag handle of a sortable list | `DragHandle` | `frontend/src/components/sortable/DragHandle.tsx` |
| Back to the list from a sub page | `BackButton`; pass `disabled` while saving | `frontend/src/components/layout/BackButton.tsx` |
| Buttons and links styled as buttons | `Button` with a `variant` | `frontend/src/shadcn/components/ui/button.tsx`, `button-variants.ts` |

Real usage to copy from: `frontend/src/admin/module/animals/components/AnimalFormBasic.tsx` (form, grid, floating actions).

## Links

Do not hand-style links. Use `<Button asChild variant="link">` or `variant="link_subtle"` (foreground colour, underline on hover), see `frontend/src/admin/module/animal-types/components/AnimalCounts.tsx`. Do not use the gold accent (`text-primary`/`link` variant) in sidebars; use `link_subtle` or the sidebar components.

## If nothing fits

Extend the existing block (a prop, a variant) instead of forking it. If you add a new reusable block, add it to the table above.
