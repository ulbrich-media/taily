import type { ReactNode } from 'react'
import { useForm, useWatch, type Control } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/shadcn/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shadcn/components/ui/card'
import { FieldGroup } from '@/shadcn/components/ui/field'
import { InfoRow, InfoRowValue } from '@/shadcn/components/common/info-row'
import { RichTextEditor } from '@/components/field/RichTextEditor'
import { RichTextView } from '@/components/field/RichTextView'
import { SelectInput } from '@/components/field/SelectInput'
import { TextInput } from '@/components/field/TextInput'
import {
  isRichTextEmpty,
  richTextFeatures,
  safeHref,
  toRichTextValue,
  zRichText,
} from '@/lib/richText'
import type {
  LegalDocumentSetting,
  LegalSettingsResponse,
  UpdateLegalSettingsRequest,
} from '@/admin/module/legal-settings/api/types'

const MODE_OPTIONS = [
  { value: 'content', label: 'Inhalt in Taily' },
  { value: 'link', label: 'Externer Link' },
]

const documentSchema = z
  .object({
    mode: z.enum(['content', 'link']),
    url: z.string(),
    content: zRichText(),
  })
  .superRefine((value, ctx) => {
    if (value.mode !== 'link') {
      return
    }
    const url = value.url.trim()
    if (url === '') {
      ctx.addIssue({
        code: 'custom',
        path: ['url'],
        message: 'Bitte gib eine URL an.',
      })
    } else if (!/^https?:\/\//i.test(url) || safeHref(url) === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['url'],
        message:
          'Bitte gib eine gültige URL an, die mit http:// oder https:// beginnt.',
      })
    }
  })

const schema = z.object({
  privacy: documentSchema,
  imprint: documentSchema,
})

type LegalFormData = z.infer<typeof schema>

function toFormValues(setting: LegalDocumentSetting) {
  return {
    mode: setting.mode,
    url: setting.url ?? '',
    content: toRichTextValue(setting.content),
  }
}

interface LegalDocumentCardProps {
  name: 'privacy' | 'imprint'
  title: string
  description: string
  setting: LegalDocumentSetting
  control: Control<LegalFormData>
  readOnly: boolean
}

function LegalDocumentCard({
  name,
  title,
  description,
  setting,
  control,
  readOnly,
}: LegalDocumentCardProps) {
  const mode = useWatch({ control, name: `${name}.mode` })

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {readOnly ? (
          <ReadOnlyDocument setting={setting} />
        ) : (
          <FieldGroup>
            <SelectInput
              name={`${name}.mode`}
              control={control}
              label="Quelle"
              options={MODE_OPTIONS}
            />
            {mode === 'link' ? (
              <TextInput
                name={`${name}.url`}
                control={control}
                label="Externe URL"
                description="Die öffentliche Seite leitet auf diese Adresse weiter."
                type="url"
                inputMode="url"
                required
              />
            ) : (
              <RichTextEditor
                name={`${name}.content`}
                control={control}
                label="Inhalt"
                features={richTextFeatures.legalDocument}
              />
            )}
          </FieldGroup>
        )}
      </CardContent>
    </Card>
  )
}

function ReadOnlyDocument({ setting }: { setting: LegalDocumentSetting }) {
  if (setting.mode === 'link') {
    return (
      <InfoRow label="Externer Link">
        <InfoRowValue>{setting.url ?? '–'}</InfoRowValue>
      </InfoRow>
    )
  }

  if (isRichTextEmpty(setting.content)) {
    return (
      <p className="text-sm text-muted-foreground">Noch nicht hinterlegt</p>
    )
  }

  return <RichTextView value={setting.content} />
}

interface LegalSettingsPageProps {
  settings: LegalSettingsResponse
  isAdmin: boolean
  isSaving?: boolean
  /** Changes after a successful save to reload the form from the saved state. */
  formResetKey?: number
  onSave: (value: UpdateLegalSettingsRequest) => void
  breadcrumb?: ReactNode
}

type LegalSettingsFormProps = Pick<
  LegalSettingsPageProps,
  'settings' | 'isAdmin' | 'isSaving' | 'onSave'
>

function LegalSettingsForm({
  settings,
  isAdmin,
  isSaving,
  onSave,
}: LegalSettingsFormProps) {
  const form = useForm<LegalFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      privacy: toFormValues(settings.privacy),
      imprint: toFormValues(settings.imprint),
    },
  })

  return (
    <form
      className="space-y-6"
      onSubmit={form.handleSubmit((values) => onSave(values))}
    >
      <LegalDocumentCard
        name="privacy"
        title="Datenschutzerklärung"
        description="Öffentlich unter /datenschutz erreichbar und beim Unterschreiben des Vertrags verlinkt."
        setting={settings.privacy}
        control={form.control}
        readOnly={!isAdmin}
      />
      <LegalDocumentCard
        name="imprint"
        title="Impressum"
        description="Öffentlich unter /impressum erreichbar."
        setting={settings.imprint}
        control={form.control}
        readOnly={!isAdmin}
      />
      {isAdmin && (
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Speichere...' : 'Speichern'}
        </Button>
      )}
    </form>
  )
}

export function LegalSettingsPage({
  formResetKey = 0,
  breadcrumb,
  ...formProps
}: LegalSettingsPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Rechtliches"
        description="Datenschutzerklärung und Impressum deiner Taily-Instanz"
        breadcrumb={breadcrumb}
      />

      {/* Only a save resets the form; background refetches must not discard
          unsaved edits. */}
      <LegalSettingsForm key={formResetKey} {...formProps} />
    </div>
  )
}
