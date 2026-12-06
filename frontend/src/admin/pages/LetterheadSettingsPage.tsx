import { useEffect, useMemo, type ReactNode } from 'react'
import {
  FormProvider,
  useFieldArray,
  useForm,
  useFormState,
  useWatch,
  type Control,
  type UseFormReturn,
} from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FileText, Plus, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { FormFloatingActions } from '@/components/form/FormFloatingActions'
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/shadcn/components/ui/alert'
import { Button } from '@/shadcn/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shadcn/components/ui/card'
import { FieldGroup } from '@/shadcn/components/ui/field'
import { Spinner } from '@/shadcn/components/ui/spinner'
import { InfoRow } from '@/shadcn/components/common/info-row'
import { RichTextEditor } from '@/components/field/RichTextEditor'
import { RichTextView } from '@/components/field/RichTextView'
import { TextInput } from '@/components/field/TextInput'
import {
  LETTERHEAD_MAX_LINES,
  isRichTextEmpty,
  richTextFeatures,
  toRichTextValue,
  zRichText,
} from '@/lib/richText'
import type {
  LetterheadSettingsResponse,
  UpdateLetterheadSettingsRequest,
} from '@/admin/module/letterhead-settings/api/types'

const MAX_COLUMNS = 3
const NAME_MAX_LENGTH = 100
const LOGO_MAX_BYTES = 2 * 1024 * 1024
const LOGO_TYPES = ['image/png', 'image/jpeg']

const schema = z.object({
  name: z
    .string()
    .max(NAME_MAX_LENGTH, `Höchstens ${NAME_MAX_LENGTH} Zeichen.`),
  columns: z
    .array(z.object({ content: zRichText() }))
    .max(MAX_COLUMNS, 'Höchstens drei Spalten.'),
  logo: z
    .custom<File | null>(
      (value) =>
        value === null ||
        (value instanceof File &&
          LOGO_TYPES.includes(value.type) &&
          value.size <= LOGO_MAX_BYTES),
      'Das Logo muss eine PNG- oder JPG-Datei bis 2 MB sein.'
    )
    .nullable(),
  removeLogo: z.boolean(),
})

type LetterheadFormData = z.infer<typeof schema>

function toFormValues(settings: LetterheadSettingsResponse) {
  return {
    name: settings.name,
    columns: settings.columns.map((column) => ({
      content: toRichTextValue(column),
    })),
    logo: null,
    removeLogo: false,
  } satisfies LetterheadFormData
}

interface LogoFieldProps {
  form: UseFormReturn<LetterheadFormData>
  storedLogoUrl: string | null
}

function LogoField({ form, storedLogoUrl }: LogoFieldProps) {
  const logo = useWatch({ control: form.control, name: 'logo' })
  const removeLogo = useWatch({ control: form.control, name: 'removeLogo' })
  const { errors } = useFormState({ control: form.control })
  const error = errors.logo?.message

  const chosenUrl = useMemo(
    () => (logo ? URL.createObjectURL(logo) : null),
    [logo]
  )
  useEffect(
    () => () => {
      if (chosenUrl) {
        URL.revokeObjectURL(chosenUrl)
      }
    },
    [chosenUrl]
  )

  const shownUrl = chosenUrl ?? (removeLogo ? null : storedLogoUrl)

  return (
    <div className="grid gap-2">
      <label htmlFor="letterhead-logo" className="text-sm font-medium">
        Logo
      </label>
      {shownUrl && (
        <img
          src={shownUrl}
          alt="Logo des Briefkopfs"
          className="max-h-24 max-w-full self-start rounded border border-border bg-white object-contain p-2"
        />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <input
          id="letterhead-logo"
          type="file"
          accept="image/png,image/jpeg"
          aria-invalid={Boolean(error)}
          className="max-w-full text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-background file:px-3 file:py-1.5 file:text-sm"
          onChange={(event) => {
            form.setValue('logo', event.target.files?.[0] ?? null, {
              shouldDirty: true,
              shouldValidate: true,
            })
            form.setValue('removeLogo', false, { shouldDirty: true })
          }}
        />
        {shownUrl && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              form.setValue('logo', null, { shouldDirty: true })
              form.setValue('removeLogo', true, { shouldDirty: true })
              const input = document.getElementById(
                'letterhead-logo'
              ) as HTMLInputElement | null
              if (input) {
                input.value = ''
              }
            }}
          >
            <Trash2 />
            Logo entfernen
          </Button>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        PNG oder JPG, höchstens 2 MB. Das Logo wird links im Kopf der Verträge
        angezeigt.
      </p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

function FooterColumns({ control }: { control: Control<LetterheadFormData> }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'columns',
  })

  return (
    <div className="grid gap-4">
      {fields.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Noch keine Spalte. Ohne Spalten bleibt die Fußzeile leer.
        </p>
      )}
      {fields.map((field, index) => (
        <div key={field.id} className="grid gap-2 rounded-md border p-3">
          <RichTextEditor
            name={`columns.${index}.content`}
            control={control}
            label={`Spalte ${index + 1}`}
            features={richTextFeatures.letterheadColumn}
            maxLines={LETTERHEAD_MAX_LINES}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => remove(index)}
          >
            <Trash2 />
            Spalte {index + 1} entfernen
          </Button>
        </div>
      ))}
      {fields.length < MAX_COLUMNS && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => append({ content: '' })}
        >
          <Plus />
          Spalte hinzufügen
        </Button>
      )}
    </div>
  )
}

function ReadOnlyLetterhead({
  settings,
}: {
  settings: LetterheadSettingsResponse
}) {
  const columns = settings.columns.filter((column) => !isRichTextEmpty(column))

  return (
    <div className="grid gap-4">
      {settings.logo_url && (
        <img
          src={settings.logo_url}
          alt="Logo des Briefkopfs"
          className="max-h-24 max-w-full self-start object-contain"
        />
      )}
      <InfoRow label="Name der Organisation">{settings.name || null}</InfoRow>
      {columns.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Noch keine Fußzeile hinterlegt
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          {columns.map((column, index) => (
            <RichTextView key={index} value={column} />
          ))}
        </div>
      )}
    </div>
  )
}

interface LetterheadSettingsPageProps {
  settings: LetterheadSettingsResponse
  isAdmin: boolean
  isSaving?: boolean
  isPreviewing?: boolean
  /** Changes after a successful save to reload the form from the saved state. */
  formResetKey?: number
  onSave: (value: UpdateLetterheadSettingsRequest) => void
  onPreview?: () => void
  breadcrumb?: ReactNode
}

type LetterheadSettingsFormProps = Pick<
  LetterheadSettingsPageProps,
  'settings' | 'isAdmin' | 'isSaving' | 'isPreviewing' | 'onSave' | 'onPreview'
>

function LetterheadSettingsForm({
  settings,
  isAdmin,
  isSaving,
  isPreviewing,
  onSave,
  onPreview,
}: LetterheadSettingsFormProps) {
  const form = useForm<LetterheadFormData>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(settings),
  })

  return (
    <FormProvider {...form}>
      <form
        className="flex flex-col gap-6"
        onSubmit={form.handleSubmit((values) =>
          onSave({
            name: values.name.trim(),
            columns: values.columns.map((column) => column.content),
            logo: values.logo,
            removeLogo: values.removeLogo,
          })
        )}
      >
        <Alert>
          <FileText />
          <AlertTitle>Bereits erzeugte Verträge bleiben unverändert</AlertTitle>
          <AlertDescription>
            Der Briefkopf wird beim Erzeugen eines Vertrags festgeschrieben.
            Änderungen gelten nur für Verträge, die danach erstellt werden;
            bereits erzeugte PDFs behalten ihren alten Briefkopf. Links in der
            Fußzeile sind im PDF erst klickbar, sobald die zugehörige
            Erweiterung (#401) umgesetzt ist.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Kopfzeile</CardTitle>
            <CardDescription>
              Logo und Name stehen links, der Titel des Dokuments rechts.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isAdmin ? (
              <FieldGroup>
                <LogoField form={form} storedLogoUrl={settings.logo_url} />
                <TextInput
                  name="name"
                  control={form.control}
                  label="Name der Organisation"
                />
              </FieldGroup>
            ) : (
              <ReadOnlyLetterhead settings={settings} />
            )}
          </CardContent>
        </Card>

        {isAdmin && (
          <Card>
            <CardHeader>
              <CardTitle>Fußzeile</CardTitle>
              <CardDescription>
                Ein bis drei Spalten mit je höchstens {LETTERHEAD_MAX_LINES}{' '}
                Zeilen. Mit der Eingabetaste beginnst du eine neue Zeile.
                Erlaubt sind fett, kursiv und Links.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FooterColumns control={form.control} />
            </CardContent>
          </Card>
        )}

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isPreviewing}
              onClick={onPreview}
            >
              {isPreviewing ? <Spinner /> : <FileText />}
              Vorschau-PDF
            </Button>
            <p className="text-sm text-muted-foreground">
              Die Vorschau zeigt den gespeicherten Stand. Speichere zuerst, um
              Änderungen zu sehen.
            </p>
          </div>
        )}

        {isAdmin && <FormFloatingActions isPending={Boolean(isSaving)} />}
      </form>
    </FormProvider>
  )
}

export function LetterheadSettingsPage({
  formResetKey = 0,
  breadcrumb,
  ...formProps
}: LetterheadSettingsPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Briefkopf"
        description="Logo, Name und Fußzeile aller Vertrags-PDFs"
        breadcrumb={breadcrumb}
      />

      {/* Only a save resets the form; background refetches must not discard
          unsaved edits. */}
      <LetterheadSettingsForm key={formResetKey} {...formProps} />
    </div>
  )
}
