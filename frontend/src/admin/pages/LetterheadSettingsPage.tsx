import { useEffect, useRef, type ReactNode } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FileText } from 'lucide-react'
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
import { TextInput } from '@/components/field/TextInput'
import { LETTERHEAD_MAX_LINES } from '@/lib/richText'
import { FooterColumns } from '@/admin/components/letterhead/FooterColumns'
import { LogoField } from '@/admin/components/letterhead/LogoField'
import { ReadOnlyLetterhead } from '@/admin/components/letterhead/ReadOnlyLetterhead'
import {
  letterheadSchema,
  toFormValues,
  type LetterheadFormData,
} from '@/admin/components/letterhead/letterheadForm'
import type {
  LetterheadSettingsResponse,
  UpdateLetterheadSettingsRequest,
} from '@/admin/module/letterhead-settings/api/types'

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
  | 'settings'
  | 'isAdmin'
  | 'isSaving'
  | 'isPreviewing'
  | 'formResetKey'
  | 'onSave'
  | 'onPreview'
>

function LetterheadSettingsForm({
  settings,
  isAdmin,
  isSaving,
  isPreviewing,
  formResetKey = 0,
  onSave,
  onPreview,
}: LetterheadSettingsFormProps) {
  const form = useForm<LetterheadFormData>({
    resolver: zodResolver(letterheadSchema),
    defaultValues: toFormValues(settings),
  })

  // Reset in place after a save instead of remounting, so keyboard focus on
  // the save button survives. Background refetches must not discard edits.
  const lastResetKey = useRef(formResetKey)
  useEffect(() => {
    if (lastResetKey.current !== formResetKey) {
      lastResetKey.current = formResetKey
      form.reset(toFormValues(settings))
    }
  }, [formResetKey, form, settings])

  return (
    <FormProvider {...form}>
      <form
        className="flex flex-col gap-6"
        onSubmit={form.handleSubmit((values) =>
          onSave({
            name: values.name.trim(),
            subtitle: values.subtitle.trim(),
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
            Änderungen am Briefkopf gelten nur für Verträge, die danach erzeugt
            werden. Bereits erzeugte PDFs behalten ihren alten Briefkopf.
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextInput
                    name="name"
                    control={form.control}
                    label="Name der Organisation"
                  />
                  <TextInput
                    name="subtitle"
                    control={form.control}
                    label="Untertitel"
                    description="Zum Beispiel ein Slogan oder eine Gruppenangabe. Steht unter dem Namen."
                  />
                </div>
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
                Drei Spalten mit je höchstens {LETTERHEAD_MAX_LINES} Zeilen.
                Eine nicht benötigte Spalte bleibt einfach leer.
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

      <LetterheadSettingsForm {...formProps} />
    </div>
  )
}
