import { Controller, type Control, type FieldValues } from 'react-hook-form'
import { Input } from '@/shadcn/components/ui/input'
import { Textarea } from '@/shadcn/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shadcn/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/shadcn/components/ui/radio-group'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/shadcn/components/ui/toggle-group'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/shadcn/components/ui/field'
import { Badge } from '@/shadcn/components/ui/badge'
import type { CaseFileAddress, CaseFileField } from '@/api/types/case-file'
import { isFileField } from '../case-file.utils'
import { RichTextView } from '@/components/field/RichTextView'
import { DatePickerControl } from '@/components/field/DateInput'
import { CountrySelectControl } from '@/components/field/CountrySelect'

// What the input needs of a field — the applicant's forms get no more.
export type CaseFileInputField = Pick<
  CaseFileField,
  | 'key'
  | 'label'
  | 'help'
  | 'content'
  | 'type'
  | 'options'
  | 'effective_required_for'
>

interface CaseFileFieldInputProps<F extends CaseFileInputField> {
  field: F
  control: Control<FieldValues>
  // The wording of the requirement badge.
  requirementText: (field: F) => string
}

// The parts in the usual German order; `span` places them in a 4-column grid
// (from `sm` on, PLZ narrow beside Ort; stacked on phones). `autoComplete` lets browsers fill them in.
const ADDRESS_PARTS: {
  key: keyof CaseFileAddress
  label: string
  autoComplete?: string
  span: string
}[] = [
  {
    key: 'street_line',
    label: 'Straße und Hausnummer',
    autoComplete: 'address-line1',
    span: 'col-span-4',
  },
  {
    key: 'street_line_additional',
    label: 'Adresszusatz (optional)',
    autoComplete: 'address-line2',
    span: 'col-span-4',
  },
  {
    key: 'postal_code',
    label: 'PLZ',
    autoComplete: 'postal-code',
    span: 'col-span-4 sm:col-span-1',
  },
  {
    key: 'city',
    label: 'Ort',
    autoComplete: 'address-level2',
    span: 'col-span-4 sm:col-span-3',
  },
  // A dropdown: browser autofill leaves it empty.
  { key: 'country_code', label: 'Land', span: 'col-span-4' },
]

/**
 * One Case File field as a form input, named `values.<key>` so server
 * validation errors (`values.<key>`) land on it directly.
 */
export function CaseFileFieldInput<F extends CaseFileInputField>({
  field,
  control,
  requirementText,
}: CaseFileFieldInputProps<F>) {
  const name = `values.${field.key}`
  const required = !!field.effective_required_for
  const label = (
    <>
      {field.label}
      {required && <Badge variant="secondary">{requirementText(field)}</Badge>}
    </>
  )

  if (field.type === 'info') {
    return (
      <RichTextView
        value={field.content}
        className="text-sm text-muted-foreground"
      />
    )
  }

  if (isFileField(field)) {
    return (
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <FieldDescription>
          Datei-Uploads sind im Prototyp noch nicht verfügbar.
        </FieldDescription>
      </Field>
    )
  }

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: input, fieldState }) => {
        const description = field.help ? (
          <FieldDescription>{field.help}</FieldDescription>
        ) : null
        const error = <FieldError errors={[fieldState.error]} />

        switch (field.type) {
          case 'boolean':
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel id={`${name}-label`}>{label}</FieldLabel>
                <ToggleGroup
                  aria-labelledby={`${name}-label`}
                  type="single"
                  variant="outline"
                  aria-invalid={fieldState.invalid}
                  value={
                    input.value === true
                      ? 'yes'
                      : input.value === false
                        ? 'no'
                        : ''
                  }
                  // Clicking the chosen answer again clears it: unanswered.
                  onValueChange={(value) =>
                    input.onChange(value === '' ? '' : value === 'yes')
                  }
                >
                  <ToggleGroupItem value="yes" className="min-w-20">
                    Ja
                  </ToggleGroupItem>
                  <ToggleGroupItem value="no" className="min-w-20">
                    Nein
                  </ToggleGroupItem>
                </ToggleGroup>
                {description}
                {error}
              </Field>
            )

          case 'select':
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={name}>{label}</FieldLabel>
                <Select
                  value={(input.value as string) ?? ''}
                  onValueChange={input.onChange}
                >
                  <SelectTrigger id={name} aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Bitte wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {(field.options?.choices ?? []).map((choice) => (
                      <SelectItem key={choice.value} value={choice.value}>
                        {choice.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {description}
                {error}
              </Field>
            )

          case 'radio':
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel id={`${name}-label`}>{label}</FieldLabel>
                <RadioGroup
                  aria-labelledby={`${name}-label`}
                  aria-invalid={fieldState.invalid}
                  value={(input.value as string) ?? ''}
                  onValueChange={input.onChange}
                >
                  {(field.options?.choices ?? []).map((choice) => (
                    <Field key={choice.value} orientation="horizontal">
                      <RadioGroupItem
                        value={choice.value}
                        id={`${name}-${choice.value}`}
                      />
                      <FieldLabel htmlFor={`${name}-${choice.value}`}>
                        {choice.label}
                      </FieldLabel>
                    </Field>
                  ))}
                </RadioGroup>
                {description}
                {error}
              </Field>
            )

          case 'textarea':
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={name}>{label}</FieldLabel>
                <Textarea
                  id={name}
                  rows={4}
                  value={(input.value as string) ?? ''}
                  onChange={input.onChange}
                  onBlur={input.onBlur}
                  aria-invalid={fieldState.invalid}
                />
                {description}
                {error}
              </Field>
            )

          case 'address': {
            const address = (input.value ?? {}) as Partial<CaseFileAddress>
            // The server reports a part as `values.address.<part>`; the form
            // keeps it nested under the field's error.
            const partErrors = (fieldState.error ?? {}) as Partial<
              Record<keyof CaseFileAddress, { message?: string }>
            >
            const wholeInvalid = !!fieldState.error?.message
            const partInvalid = (part: keyof CaseFileAddress) =>
              wholeInvalid || !!partErrors[part]?.message
            return (
              <FieldSet data-invalid={fieldState.invalid} className="gap-3">
                <FieldLegend
                  variant="label"
                  className="flex items-center gap-2 font-medium"
                >
                  {label}
                </FieldLegend>
                {description}
                <div className="grid grid-cols-4 gap-3">
                  {ADDRESS_PARTS.map((part) => (
                    <Field key={part.key} className={part.span}>
                      <FieldLabel
                        htmlFor={`${name}-${part.key}`}
                        className="font-normal text-muted-foreground"
                      >
                        {part.label}
                      </FieldLabel>
                      {part.key === 'country_code' ? (
                        <CountrySelectControl
                          id={`${name}-${part.key}`}
                          label={part.label}
                          invalid={partInvalid(part.key)}
                          value={address.country_code ?? ''}
                          onChange={(code) =>
                            input.onChange({ ...address, country_code: code })
                          }
                        />
                      ) : (
                        <Input
                          id={`${name}-${part.key}`}
                          autoComplete={part.autoComplete}
                          aria-invalid={partInvalid(part.key)}
                          value={address[part.key] ?? ''}
                          onChange={(event) =>
                            input.onChange({
                              ...address,
                              [part.key]: event.target.value,
                            })
                          }
                        />
                      )}
                    </Field>
                  ))}
                </div>
                <FieldError
                  errors={[
                    fieldState.error,
                    ...ADDRESS_PARTS.map((part) => partErrors[part.key]),
                  ].filter((e) => e?.message)}
                />
              </FieldSet>
            )
          }

          case 'date':
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={name}>{label}</FieldLabel>
                <DatePickerControl
                  field={{
                    name,
                    value: (input.value as string | null) || null,
                    onChange: input.onChange,
                  }}
                  fieldState={fieldState}
                />
                {description}
                {error}
              </Field>
            )

          default: {
            const type =
              field.type === 'integer' || field.type === 'number'
                ? 'number'
                : field.type === 'email'
                  ? 'email'
                  : field.type === 'phone'
                    ? 'tel'
                    : 'text'
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={name}>{label}</FieldLabel>
                <Input
                  id={name}
                  type={type}
                  step={field.type === 'integer' ? 1 : undefined}
                  min={field.options?.min}
                  max={field.options?.max}
                  value={(input.value as string | number | null) ?? ''}
                  onChange={input.onChange}
                  onBlur={input.onBlur}
                  aria-invalid={fieldState.invalid}
                />
                {description}
                {error}
              </Field>
            )
          }
        }
      }}
    />
  )
}
