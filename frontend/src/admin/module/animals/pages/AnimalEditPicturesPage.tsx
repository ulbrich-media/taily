import { useMutation, useQueryClient } from '@tanstack/react-query'
import { animalQueryKeys } from '@/admin/module/animals/api/queries.ts'
import {
  uploadAnimalPicture,
  deleteAnimalPicture,
  reorderAnimalPictures,
  uploadAnimalDocument,
  deleteAnimalDocument,
} from '@/admin/module/animals/api/requests.ts'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shadcn/components/ui/card.tsx'
import { PictureGallery } from '@/components/pictures/PictureGallery.tsx'
import { DocumentList } from '@/components/documents/DocumentList.tsx'
import { ApiValidationError } from '@/lib/api'
import { toast } from 'sonner'
import type { AnimalDetailResource } from '@/api/types/animals'

interface AnimalEditPicturesPageProps {
  animal: AnimalDetailResource
}

export function AnimalEditPicturesPage({
  animal,
}: AnimalEditPicturesPageProps) {
  const queryClient = useQueryClient()

  const invalidate = () =>
    queryClient.invalidateQueries({
      queryKey: animalQueryKeys.detail(animal.id),
    })

  const uploadMutation = useMutation({
    mutationFn: (files: File[]) =>
      Promise.all(files.map((file) => uploadAnimalPicture(animal.id, file))),
    onSuccess: async (responses) => {
      await invalidate()
      const count = responses.length
      toast.success(
        count === 1
          ? 'Medium erfolgreich hochgeladen.'
          : `${count} Medien erfolgreich hochgeladen.`
      )
    },
    onError: () => {
      toast.error('Fehler beim Hochladen der Bilder.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (pictureId: string) =>
      deleteAnimalPicture(animal.id, pictureId),
    onSuccess: async (response) => {
      await invalidate()
      toast.success(response.message || 'Bild erfolgreich gelöscht.')
    },
    onError: () => {
      toast.error('Fehler beim Löschen des Bildes.')
    },
  })

  const reorderMutation = useMutation({
    mutationFn: (ids: string[]) => reorderAnimalPictures(animal.id, ids),
    onSuccess: () => invalidate(),
    onError: async () => {
      await invalidate()
      toast.error('Fehler beim Speichern der Reihenfolge.')
    },
  })

  const uploadDocumentMutation = useMutation({
    mutationFn: (files: File[]) =>
      Promise.all(files.map((file) => uploadAnimalDocument(animal.id, file))),
    onSuccess: async (responses) => {
      await invalidate()
      const count = responses.length
      toast.success(
        count === 1
          ? 'Dokument erfolgreich hochgeladen.'
          : `${count} Dokumente erfolgreich hochgeladen.`
      )
    },
    onError: async (error) => {
      await invalidate()
      toast.error(
        error instanceof ApiValidationError && error.status === 422
          ? 'Ungültige Datei: erlaubt sind PDF und Bilder bis 20 MB.'
          : 'Fehler beim Hochladen der Dokumente.'
      )
    },
  })

  const deleteDocumentMutation = useMutation({
    mutationFn: (documentId: string) =>
      deleteAnimalDocument(animal.id, documentId),
    onSuccess: async (response) => {
      await invalidate()
      toast.success(response.message || 'Dokument erfolgreich gelöscht.')
    },
    onError: () => {
      toast.error('Fehler beim Löschen des Dokuments.')
    },
  })

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Medien</CardTitle>
        </CardHeader>
        <CardContent>
          <PictureGallery
            pictures={animal.pictures ?? []}
            onUpload={(files) => uploadMutation.mutate(files)}
            onDelete={(id) => deleteMutation.mutate(id)}
            onReorder={(ids) => reorderMutation.mutate(ids)}
            isUploading={uploadMutation.isPending}
            isDeleting={deleteMutation.isPending}
            acceptVideo
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Dokumente</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentList
            documents={animal.documents ?? []}
            onUpload={(files) => uploadDocumentMutation.mutate(files)}
            onDelete={(id) => deleteDocumentMutation.mutate(id)}
            isUploading={uploadDocumentMutation.isPending}
            isDeleting={deleteDocumentMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  )
}
