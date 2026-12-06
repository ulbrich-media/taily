import type { FieldPath, FieldValues } from 'react-hook-form'
import { XIcon } from 'lucide-react'
import {
  FormFieldWrapper,
  type FormFieldWrapperProps,
} from '@/components/form/FormFieldWrapper.tsx'
import { ComboSelect } from '@/shadcn/components/ui/combo-select'
import { ButtonGroup } from '@/shadcn/components/ui/button-group.tsx'
import { Button } from '@/shadcn/components/ui/button.tsx'
import { COUNTRY_OPTIONS } from '@/lib/countries'

interface CountrySelectControlProps {
  id: string
  // An ISO 3166-1 alpha-2 code, '' when none is chosen.
  value: string
  onChange: (code: string) => void
  // Names the clear button, e.g. "Land entfernen".
  label: string
  invalid?: boolean
}

/** A searchable country dropdown with a button to clear the choice. */
export function CountrySelectControl({
  id,
  value,
  onChange,
  label,
  invalid,
}: CountrySelectControlProps) {
  return (
    <ButtonGroup className="w-full">
      <ComboSelect
        id={id}
        aria-invalid={invalid}
        items={COUNTRY_OPTIONS}
        value={value || null}
        onValueChange={(code) => onChange(code ?? '')}
        getItemValue={(option) => option.value}
        getItemSearchText={(option) => option.label}
        renderListItem={(option) => option.label}
        renderButtonItem={(option) => option.label}
        placeholder="Land wählen …"
        className="min-w-0 flex-1"
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={`${label} entfernen`}
        disabled={!value}
        onClick={() => {
          onChange('')
          // The button disables itself; keep keyboard focus in the field.
          document.getElementById(id)?.focus()
        }}
      >
        <XIcon />
      </Button>
    </ButtonGroup>
  )
}

export function CountryInput<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
>(
  props: Omit<
    FormFieldWrapperProps<TFieldValues, TName, TTransformedValues>,
    'render'
  >
) {
  return (
    <FormFieldWrapper
      {...props}
      render={({ field, fieldState }) => (
        <CountrySelectControl
          id={field.name}
          value={field.value ?? ''}
          onChange={field.onChange}
          label={props.label}
          invalid={fieldState.invalid}
        />
      )}
    />
  )
}
