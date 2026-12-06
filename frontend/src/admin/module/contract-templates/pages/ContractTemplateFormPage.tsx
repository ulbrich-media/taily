import { FormFloatingActions } from '@/components/form/FormFloatingActions'
import { BackButton } from '@/components/layout/BackButton'
import type { ReactNode } from 'react'
import { FormProvider, useForm, type Path } from 'react-hook-form'
import {
  CONTRACT_SECTIONS,
  type ContractFieldOptions,
  type ContractTemplateResource,
} from '@/api/types/contract-templates'
import { PageHeader } from '@/components/layout/PageHeader'
import { Mark } from '@/components/typo/mark'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shadcn/components/ui/card'
import { FieldGroup } from '@/shadcn/components/ui/field'
import { FormBlocker } from '@/components/form/FormBlocker'
import { TextInput } from '@/components/field/TextInput'
import { RichTextEditor } from '@/components/field/RichTextEditor'
import { richTextProfiles } from '@/lib/richText'
import { ApiValidationError } from '@/lib/api'
import { FileText } from 'lucide-react'
import { Button } from '@/shadcn/components/ui/button'
import { Spinner } from '@/shadcn/components/ui/spinner'
import { usePdfPreview } from '@/lib/usePdfPreview'
import {
  createContractTemplate,
  getContractTemplatePreview,
  updateContractTemplate,
} from '../api/requests'
import {
  SECTION_DESCRIPTIONS,
  SECTION_LABELS,
  adopterOptions,
  toFormData,
  type ContractTemplateFormData,
} from '../contract-templates.utils'
import { SectionFieldsEditor } from '../components/SectionFieldsEditor'
import { useContractTemplateMutation } from '../useContractTemplateMutation'

interface ContractTemplateFormPageProps {
  // Absent when creating a new template.
  template?: ContractTemplateResource
  // The animal type the template belongs to; it comes from the URL.
  animalTypeId: string
  options: ContractFieldOptions
  // Leaves the form (back button, cancel).
  onDone: () => void
  // After a new template was saved: the page continues on its edit form.
  onCreated?: (template: ContractTemplateResource) => void
  // Users who aren't admins see the template, but can't change it.
  readOnly?: boolean
  /** Buttons in the header, e.g. archive. */
  headerActions?: ReactNode
}

/**
 * A contract template (ADR-017): a printed title, three data sections and
 * the wording, for one animal type. Required fields become requirements of
 * the contract step for every adoption of that type.
 */
export function ContractTemplateFormPage({
  template,
  animalTypeId,
  options,
  onDone,
  onCreated,
  readOnly = false,
  headerActions,
}: ContractTemplateFormPageProps) {
  const form = useForm<ContractTemplateFormData>({
    defaultValues: toFormData(animalTypeId, template),
  })

  const preview = usePdfPreview(() =>
    getContractTemplatePreview(template?.id ?? '')
  )

  const mutation = useContractTemplateMutation(
    (data: ContractTemplateFormData) =>
      template
        ? updateContractTemplate(template.id, data)
        : createContractTemplate(data)
  )

  const onError = (error: unknown) => {
    if (!(error instanceof ApiValidationError) || !error.errors) return
    for (const [key, messages] of Object.entries(error.errors)) {
      form.setError(key as Path<ContractTemplateFormData>, {
        message: messages[0],
      })
    }
  }

  const available = {
    animal: options.animal,
    mediator: options.mediator,
    adopter: adopterOptions(options, animalTypeId),
  }

  return (
    <div className="space-y-6">
      <PageHeader
        variant="section"
        title={
          <>
            <BackButton
              onClick={onDone}
              label="Zurück zu den Vorlagen"
              disabled={mutation.isPending}
            />
            {!template ? (
              'Neue Vertragsvorlage'
            ) : readOnly ? (
              // The name alone is the title; Mark only sets it apart from text around it.
              template.name
            ) : (
              <span>
                <Mark>{template.name}</Mark> bearbeiten
              </span>
            )}
          </>
        }
        actions={headerActions}
        description="Pflichtfelder fehlen auf der Checkliste jeder Vermittlung dieser Tierart, bis sie ausgefüllt sind – vorher kann der Vertrag nicht erzeugt werden."
      />

      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(async (data) => {
            // Saving keeps the user on the page, so the preview can show the
            // result. A new template moves on to its edit form instead.
            // Awaited, so the form is reset (clean) before navigating and
            // FormBlocker lets it pass.
            try {
              const response = await mutation.mutateAsync(data)
              form.reset(toFormData(animalTypeId, response.data))
              onCreated?.(response.data)
            } catch (error) {
              onError(error)
            }
          })}
          // flex gap, not space-y: the fieldset is display:contents and drops margins
          className="flex flex-col gap-6"
        >
          <FormBlocker />

          <fieldset disabled={readOnly} className="contents">
            <Card>
              <CardHeader>
                <CardTitle>Vorlage</CardTitle>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <TextInput
                    name="name"
                    control={form.control}
                    label="Name"
                    description="Unter diesem Namen wählt die Vermittlung die Vorlage aus."
                    required
                  />
                  <TextInput
                    name="title"
                    control={form.control}
                    label="Titel"
                    description="Steht oben auf dem Vertrag."
                    required
                  />
                </FieldGroup>
              </CardContent>
            </Card>

            {CONTRACT_SECTIONS.map((section) => (
              <Card key={section}>
                <CardHeader>
                  <CardTitle>{SECTION_LABELS[section]}</CardTitle>
                  <CardDescription>
                    {SECTION_DESCRIPTIONS[section]}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <SectionFieldsEditor
                    section={section}
                    available={available[section]}
                    options={options}
                    readOnly={readOnly}
                  />
                </CardContent>
              </Card>
            ))}

            <Card>
              <CardHeader>
                <CardTitle>Vertragstext</CardTitle>
              </CardHeader>
              <CardContent>
                <RichTextEditor
                  name="body"
                  control={form.control}
                  label="Text"
                  features={richTextProfiles.print}
                />
              </CardContent>
            </Card>
          </fieldset>

          {template && !readOnly && (
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={preview.isPending}
                onClick={preview.open}
              >
                {preview.isPending ? <Spinner /> : <FileText />}
                Vorschau-PDF
              </Button>
              <p className="text-sm text-muted-foreground">
                Die Vorschau zeigt den gespeicherten Stand. Speichere zuerst, um
                Änderungen zu sehen.
              </p>
            </div>
          )}

          {/* Read-only has nothing to save; the back button in the header leads out. */}
          {!readOnly && (
            <FormFloatingActions
              onCancel={onDone}
              isPending={mutation.isPending}
            />
          )}
        </form>
      </FormProvider>
    </div>
  )
}
