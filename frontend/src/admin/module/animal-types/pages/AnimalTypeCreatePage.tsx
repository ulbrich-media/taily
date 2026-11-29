import { type ReactNode } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { animalTypeQueryKeys } from '@/admin/module/animal-types/api/queries'
import { createAnimalType } from '@/admin/module/animal-types/api/requests'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogBreadcrumb,
} from '@/shadcn/components/ui/dialog'
import { Button } from '@/shadcn/components/ui/button'
import { FieldGroup } from '@/shadcn/components/ui/field'
import { toast } from 'sonner'
import { FormBlocker } from '@/components/form/FormBlocker'
import { TextInput } from '@/components/field/TextInput'
import { zFieldString } from '@/components/field/TextInput.utils.ts'
import { SelectInput } from '@/components/field/SelectInput'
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

const createAnimalTypeSchema = z.object({
  title: zFieldString({ required: true }),
  tiervermittlung_species: z.enum(TIERVERMITTLUNG_SPECIES_FORM_VALUES),
  icon: z.enum(ANIMAL_TYPE_ICON_FORM_VALUES),
})

type CreateAnimalTypeFormData = z.infer<typeof createAnimalTypeSchema>

interface AnimalTypeCreatePageProps {
  onClose: () => void
  breadcrumb?: ReactNode
}

export function AnimalTypeCreatePage({
  onClose,
  breadcrumb,
}: AnimalTypeCreatePageProps) {
  const queryClient = useQueryClient()

  const form = useForm<CreateAnimalTypeFormData>({
    resolver: zodResolver(createAnimalTypeSchema),
    defaultValues: {
      title: '',
      tiervermittlung_species: toSpeciesFormValue(null),
      icon: toIconFormValue(null),
    },
  })

  const createMutation = useMutation({
    mutationFn: createAnimalType,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: animalTypeQueryKeys.list })
      toast.success(data.message)
      onClose()
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Fehler beim Erstellen der Tierart.'
      )
    },
  })

  const onSubmit = async (data: CreateAnimalTypeFormData) => {
    await createMutation.mutateAsync({
      title: data.title,
      tiervermittlung_species: fromSpeciesFormValue(
        data.tiervermittlung_species
      ),
      icon: fromIconFormValue(data.icon),
    })
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Neue Tierart erstellen</DialogTitle>
          <DialogDescription>Erstelle eine neue Tierart.</DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormBlocker />

            <FieldGroup>
              <TextInput
                name="title"
                control={form.control}
                label="Name"
                required
              />

              <SelectInput
                name="tiervermittlung_species"
                control={form.control}
                label="Tierart auf Tiervermittlung.de"
                info="Tiere dieser Art werden unter dieser Tierart an Tiervermittlung.de exportiert, sofern der Export aktiviert ist."
                options={TIERVERMITTLUNG_SPECIES_OPTIONS}
              />

              <SelectInput
                name="icon"
                control={form.control}
                label="Icon"
                info="Wird bei der Tierart angezeigt und als Platzhalter für Tiere ohne Bild."
                options={ANIMAL_TYPE_ICON_OPTIONS}
              />
            </FieldGroup>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={createMutation.isPending}
              >
                Abbrechen
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Erstelle...' : 'Speichern'}
              </Button>
            </DialogFooter>
            <DialogBreadcrumb>{breadcrumb}</DialogBreadcrumb>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  )
}
