import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { animalTypeQueryKeys } from '@/admin/module/animal-types/api/queries'
import { updateAnimalType } from '@/admin/module/animal-types/api/requests'
import type { AnimalTypeResource } from '@/api/types/animal-types'
import { Card, CardContent } from '@/shadcn/components/ui/card'
import { FormFloatingActions } from '@/components/form/FormFloatingActions'
import { FieldGroup } from '@/shadcn/components/ui/field'
import { toast } from 'sonner'
import { FormBlocker } from '@/components/form/FormBlocker'
import { TextInput } from '@/components/field/TextInput'
import { zFieldString } from '@/components/field/TextInput.utils.ts'
import { SelectInput } from '@/components/field/SelectInput'
import { FormGrid } from '@/components/form/FormGrid'
import {
  fromSpeciesFormValue,
  TIERVERMITTLUNG_SPECIES_FORM_VALUES,
  TIERVERMITTLUNG_SPECIES_OPTIONS,
  toSpeciesFormValue,
} from '@/admin/module/animal-types/tiervermittlung-species'
import {
  ANIMAL_TYPE_ICON_FORM_VALUES,
  ANIMAL_TYPE_ICON_OPTIONS,
  fromIconFormValue,
  toIconFormValue,
} from '@/admin/module/animal-types/animal-type-icon-options'

const updateAnimalTypeSchema = z.object({
  title: zFieldString({ required: true }),
  tiervermittlung_species: z.enum(TIERVERMITTLUNG_SPECIES_FORM_VALUES),
  icon: z.enum(ANIMAL_TYPE_ICON_FORM_VALUES),
})

type UpdateAnimalTypeFormData = z.infer<typeof updateAnimalTypeSchema>

interface AnimalTypeEditPageProps {
  animalType: AnimalTypeResource
  /** Non-admins see the values but cannot change them. */
  readOnly?: boolean
}

export function AnimalTypeEditPage({
  animalType,
  readOnly = false,
}: AnimalTypeEditPageProps) {
  const queryClient = useQueryClient()

  const form = useForm<UpdateAnimalTypeFormData>({
    resolver: zodResolver(updateAnimalTypeSchema),
    defaultValues: {
      title: animalType.title,
      tiervermittlung_species: toSpeciesFormValue(
        animalType.tiervermittlung_species
      ),
      icon: toIconFormValue(animalType.icon),
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: UpdateAnimalTypeFormData) =>
      updateAnimalType(animalType.id, {
        title: data.title,
        tiervermittlung_species: fromSpeciesFormValue(
          data.tiervermittlung_species
        ),
        icon: fromIconFormValue(data.icon),
      }),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: animalTypeQueryKeys.list })
      queryClient.invalidateQueries({
        queryKey: animalTypeQueryKeys.detail(animalType.id),
      })
      toast.success(data.message)
      // The page stays open, so the saved values become the new baseline.
      form.reset(variables)
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Fehler beim Aktualisieren der Tierart.'
      )
    },
  })

  const onSubmit = async (data: UpdateAnimalTypeFormData) => {
    await updateMutation.mutateAsync(data)
  }

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        // flex gap, not space-y: the fieldset is display:contents and drops margins
        className="flex flex-col gap-6"
      >
        <FormBlocker />

        <fieldset disabled={readOnly} className="contents">
          <Card>
            <CardContent>
              <FieldGroup>
                <FormGrid>
                  <TextInput
                    name="title"
                    control={form.control}
                    label="Name"
                    required
                  />

                  <SelectInput
                    name="icon"
                    control={form.control}
                    label="Icon"
                    info="Wird bei der Tierart angezeigt und als Platzhalter für Tiere ohne Bild."
                    options={ANIMAL_TYPE_ICON_OPTIONS}
                    disabled={readOnly}
                  />

                  <SelectInput
                    name="tiervermittlung_species"
                    control={form.control}
                    label="Tierart auf Tiervermittlung.de"
                    info="Tiere dieser Art werden unter dieser Tierart an Tiervermittlung.de exportiert, sofern der Export aktiviert ist."
                    options={TIERVERMITTLUNG_SPECIES_OPTIONS}
                    // Explicit: Radix opens on pointerdown despite the disabled fieldset
                    disabled={readOnly}
                  />
                </FormGrid>
              </FieldGroup>
            </CardContent>
          </Card>
        </fieldset>

        {/* The tab is the page itself, so there is nothing to cancel to. */}
        {!readOnly && (
          <FormFloatingActions isPending={updateMutation.isPending} />
        )}
      </form>
    </FormProvider>
  )
}
