import { Controller, useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from '@/shadcn/components/ui/field.tsx'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/shadcn/components/ui/input-group.tsx'
import { CopyButton } from '@/components/field/CopyButton.tsx'
import { Switch as SwitchComponent } from '@/shadcn/components/ui/switch.tsx'
import type { AnimalDetailResource } from '@/api/types/animals'
import { FormSection } from '@/components/form/FormSection'
import { FormGrid } from '@/components/form/FormGrid'
import { FormCard, type FormCardHeading } from '@/components/form/FormCard'
import { FormFloatingActions } from '@/components/form/FormFloatingActions'
import { FormBlocker } from '@/components/form/FormBlocker'
import { TextInput } from '@/components/field/TextInput.tsx'
import { RichTextEditor } from '@/components/field/RichTextEditor.tsx'
import { richTextFeatures, toRichTextValue, zRichText } from '@/lib/richText.ts'
import { Switch } from '@/components/field/Switch.tsx'
import { DateInput } from '@/components/field/DateInput.tsx'
import {
  zFieldDate,
  toDateFieldValue,
} from '@/components/field/DateInput.utils.ts'
import { zFieldString } from '@/components/field/TextInput.utils.ts'
import { TraitInput } from '@/components/field/TraitInput.tsx'

const animalFormStatusSchema = z.object({
  alternate_transport_trace: zFieldString(),
  alternate_arrival_location: zFieldString(),
  do_publish: z.boolean(),
  is_reserved: z.boolean(),
  publish_title: zFieldString({ maxLength: 60 }),
  publish_description: zRichText(),
  compatibilities: z
    .array(z.string())
    .refine((arr) => new Set(arr).size === arr.length, {
      message: 'Einträge müssen eindeutig sein',
    }),
  personality_traits: z
    .array(z.string())
    .refine((arr) => new Set(arr).size === arr.length, {
      message: 'Einträge müssen eindeutig sein',
    }),
  application_url: z
    .string()
    .trim()
    .max(2048, 'Darf maximal 2048 Zeichen lang sein')
    .refine((val) => {
      if (!val) return true
      try {
        const u = new URL(val)
        return u.protocol === 'http:' || u.protocol === 'https:'
      } catch {
        return false
      }
    }, 'Muss eine gültige URL sein (z.B. https://...)'),
  is_deceased: z.boolean(),
  date_of_death: zFieldDate,
})

export type AnimalFormStatusData = z.infer<typeof animalFormStatusSchema>

interface AnimalFormStatusProps {
  heading: FormCardHeading
  defaultValues?: Partial<AnimalDetailResource>
  animalTypeId: string
  onSubmit: (data: AnimalFormStatusData) => Promise<void>
  onCancel?: () => void
  isSubmitting?: boolean
}

export function AnimalFormStatus({
  heading,
  defaultValues,
  animalTypeId,
  onSubmit,
  onCancel,
  isSubmitting = false,
}: AnimalFormStatusProps) {
  const form = useForm<AnimalFormStatusData>({
    resolver: zodResolver(animalFormStatusSchema),
    defaultValues: {
      alternate_transport_trace: defaultValues?.alternate_transport_trace || '',
      alternate_arrival_location:
        defaultValues?.alternate_arrival_location || '',
      do_publish: defaultValues?.do_publish || false,
      is_reserved: defaultValues?.is_reserved || false,
      publish_title: defaultValues?.publish_title || '',
      publish_description: toRichTextValue(defaultValues?.publish_description),
      compatibilities: defaultValues?.compatibilities ?? [],
      personality_traits: defaultValues?.personality_traits ?? [],
      application_url: defaultValues?.application_url || '',
      is_deceased: defaultValues?.is_deceased || false,
      date_of_death: toDateFieldValue(defaultValues?.date_of_death),
    },
  })

  const handleFormSubmit = async (data: AnimalFormStatusData) => {
    await onSubmit(data)
    form.reset(data)
  }

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(handleFormSubmit)}
        className="flex flex-col gap-6"
      >
        <FormBlocker />

        <FormCard heading={heading}>
          <FieldGroup>
            <FormSection
              title="Veröffentlichung"
              description="Informationen zur Veröffentlichung und Bewerbung dieses Tieres."
            >
              <Controller
                name="do_publish"
                control={form.control}
                render={({ field }) => (
                  <Field orientation="horizontal">
                    <SwitchComponent
                      id={field.name}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                    <FieldContent>
                      <FieldLabel htmlFor={field.name}>
                        Soll gepostet werden
                      </FieldLabel>
                      <FieldDescription>
                        Soll dieses Tier auf der Website/in sozialen Medien
                        veröffentlicht werden?
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                )}
              />

              <Controller
                name="is_reserved"
                control={form.control}
                render={({ field }) => (
                  <Field orientation="horizontal">
                    <SwitchComponent
                      id={field.name}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                    <FieldContent>
                      <FieldLabel htmlFor={field.name}>Reserviert</FieldLabel>
                      <FieldDescription>
                        Ist dieses Tier bereits für eine laufende Adoption
                        reserviert? Es bleibt weiterhin auf der Website
                        sichtbar, wird aber als reserviert gekennzeichnet.
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                )}
              />

              <FormGrid columns={1}>
                <TextInput
                  name="publish_title"
                  control={form.control}
                  label="Titel"
                  info="Kurzer Titel über dem Beschreibungstext, z.B. auf der Website oder bei Tiervermittlung.de (max. 60 Zeichen)."
                />

                <RichTextEditor
                  name="publish_description"
                  control={form.control}
                  features={richTextFeatures.animalDescription}
                  label="Beschreibungstext"
                  info="Dieser Text wird als Beschreibung auf der Website oder in sozialen Medien verwendet."
                  description="Beim Export zu Tiervermittlung.de wird nur der reine Text übernommen, ohne Formatierungen wie Fett, Überschriften, Listen oder Links."
                />

                <TraitInput
                  name="compatibilities"
                  control={form.control}
                  label="Verträglichkeiten"
                  animalTypeId={animalTypeId}
                  traitField="compatibilities"
                />

                <TraitInput
                  name="personality_traits"
                  control={form.control}
                  label="Persönlichkeit"
                  animalTypeId={animalTypeId}
                  traitField="personality_traits"
                />

                <TextInput
                  name="application_url"
                  control={form.control}
                  label="Bewerbungs-URL"
                  info="Link zum Bewerbungsformular zur Adoption dieses Tieres. Muss eine vollständige URL sein (z.B. https://...)."
                  copyable={{
                    label: 'Bewerbungs-URL kopieren',
                    successMessage: 'Bewerbungs-URL kopiert',
                  }}
                />

                <Field>
                  <FieldLabel htmlFor="website_url">Website-URL</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id="website_url"
                      readOnly
                      value={defaultValues?.website_url ?? ''}
                      placeholder="Noch nicht von der Website gemeldet"
                    />
                    <InputGroupAddon align="inline-end">
                      <CopyButton
                        value={defaultValues?.website_url}
                        label="Website-URL kopieren"
                        successMessage="Website-URL kopiert"
                      />
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldDescription>
                    Link zu diesem Tier auf der Website. Wird von der Website
                    automatisch gemeldet.
                  </FieldDescription>
                </Field>
              </FormGrid>
            </FormSection>

            <FieldSeparator />

            <FormSection
              title="Transport"
              description="Für den Transport relevante Informationen."
            >
              <FormGrid>
                <TextInput
                  name="alternate_transport_trace"
                  control={form.control}
                  label="Abweichende Traces"
                  info="Alternative Transport-Traces-Nummer"
                />

                <TextInput
                  name="alternate_arrival_location"
                  control={form.control}
                  label="Abweichender Ankunftsort"
                  info="Falls das Tier an einem anderen Ort ankommt"
                />
              </FormGrid>
            </FormSection>

            <FieldSeparator />

            <FormSection title="Verstorben" titleHidden>
              <FormGrid columns={2}>
                <Switch
                  name="is_deceased"
                  control={form.control}
                  label="Verstorben"
                  switchLabel="Ist verstorben"
                />
                <DateInput
                  name="date_of_death"
                  control={form.control}
                  label="Todesdatum"
                />
              </FormGrid>
            </FormSection>
          </FieldGroup>
        </FormCard>

        <FormFloatingActions onCancel={onCancel} isPending={isSubmitting} />
      </form>
    </FormProvider>
  )
}
