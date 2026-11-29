import { useMutation, useQueryClient } from '@tanstack/react-query'
import { animalQueryKeys } from '@/admin/module/animals/api/queries.ts'
import { updateAnimal } from '@/admin/module/animals/api/requests.ts'
import {
  AnimalFormStatus,
  type AnimalFormStatusData,
} from '@/admin/module/animals/components/AnimalFormStatus.tsx'
import { toast } from 'sonner'
import type { AnimalDetailResource } from '@/api/types/animals'
import type { UpdateAnimalRequest } from '@/admin/module/animals/api/types.ts'
import { toApiDate } from '@/components/field/DateInput.utils.ts'
import { AnimalTiervermittlungCard } from '@/admin/module/animals/components/AnimalTiervermittlungCard.tsx'

interface AnimalEditStatusPageProps {
  animal: AnimalDetailResource
}

export function AnimalEditStatusPage({ animal }: AnimalEditStatusPageProps) {
  const queryClient = useQueryClient()

  const updateMutation = useMutation({
    mutationFn: (data: Partial<UpdateAnimalRequest>) =>
      updateAnimal(animal.id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: animalQueryKeys.list() })
      queryClient.invalidateQueries({
        queryKey: animalQueryKeys.detail(animal.id),
      })
      toast.success(response.message || 'Tier erfolgreich aktualisiert')
    },
    onError: () => {
      toast.error('Fehler beim Aktualisieren des Tieres')
    },
  })

  const handleSubmit = async (data: AnimalFormStatusData) => {
    await updateMutation.mutateAsync({
      ...data,
      date_of_death: toApiDate(data.date_of_death),
    })
  }

  return (
    <div className="space-y-6">
      <AnimalFormStatus
        heading={{
          title: 'Organisation, Marketing & Status',
          titleHidden: true,
        }}
        defaultValues={animal}
        animalTypeId={animal.animal_type_id}
        onSubmit={handleSubmit}
        isSubmitting={updateMutation.isPending}
      />
      {animal.tiervermittlung && (
        <AnimalTiervermittlungCard tiervermittlung={animal.tiervermittlung} />
      )}
    </div>
  )
}
