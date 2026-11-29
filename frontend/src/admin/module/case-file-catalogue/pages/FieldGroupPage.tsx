import type { ReactNode } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { CatalogueGroup } from '@/api/types/case-file-catalogue'
import { PageHeader } from '@/components/layout/PageHeader'
import { Mark } from '@/components/typo/mark'
import { BackButton } from '@/components/layout/BackButton'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shadcn/components/ui/card'
import { FieldGroup } from '@/shadcn/components/ui/field'
import { FormBlocker } from '@/components/form/FormBlocker'
import { FormFloatingActions } from '@/components/form/FormFloatingActions'
import { TextInput } from '@/components/field/TextInput'
import { Textarea } from '@/components/field/Textarea'
import { zFieldString } from '@/components/field/TextInput.utils'
import { createFieldGroup, updateFieldGroup } from '../api/requests'
import { useCatalogueMutation } from '../useCatalogueMutation'

const schema = z.object({
  title: zFieldString({ required: true }),
  intro: zFieldString({ maxLength: 2000 }),
})

type FormData = z.infer<typeof schema>

interface FieldGroupPageProps {
  animalTypeId: string
  // Absent when creating a new group.
  group?: CatalogueGroup
  onDone: () => void
  /** Buttons in the header, e.g. delete. */
  headerActions?: ReactNode
}

export function FieldGroupPage({
  animalTypeId,
  group,
  onDone,
  headerActions,
}: FieldGroupPageProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { title: group?.title ?? '', intro: group?.intro ?? '' },
  })

  const mutation = useCatalogueMutation(
    animalTypeId,
    (data: FormData) =>
      group
        ? updateFieldGroup(group.id, data)
        : createFieldGroup(animalTypeId, data),
    onDone
  )

  return (
    <div className="space-y-6">
      <PageHeader
        variant="section"
        actions={headerActions}
        title={
          <>
            <BackButton
              onClick={onDone}
              label="Zurück zu den Angaben"
              disabled={mutation.isPending}
            />
            {group ? (
              <span>
                <Mark>{group.title}</Mark> bearbeiten
              </span>
            ) : (
              'Neuer Abschnitt'
            )}
          </>
        }
      />

      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(async (data) => {
            // Awaited, so FormBlocker lets the closing navigation pass.
            try {
              await mutation.mutateAsync(data)
              form.reset(data)
            } catch {
              // Shown as a toast by the mutation.
            }
          })}
          className="flex flex-col gap-6"
        >
          <FormBlocker />

          <Card>
            <CardHeader>
              <CardTitle>Abschnitt</CardTitle>
              <CardDescription>
                Abschnitte bestimmen, wo ein Feld erscheint – in Formularen, im
                Bewerberportal und auf der Vermittlung.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <TextInput
                  name="title"
                  control={form.control}
                  label="Titel"
                  required
                />
                <Textarea
                  name="intro"
                  control={form.control}
                  label="Einleitung"
                  description="Optional. Wird über den Feldern des Abschnitts angezeigt."
                  rows={10}
                />
              </FieldGroup>
            </CardContent>
          </Card>

          <FormFloatingActions
            onCancel={onDone}
            isPending={mutation.isPending}
          />
        </form>
      </FormProvider>
    </div>
  )
}
