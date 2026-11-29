import type { RefObject } from 'react'
import { returnFocusTo } from '@/lib/return-focus'
import { Mark } from '@/components/typo/mark'
import { Trash2Icon } from 'lucide-react'
import type { CatalogueGroup } from '@/api/types/case-file-catalogue'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/shadcn/components/ui/alert-dialog'
import { deleteFieldGroup } from '../api/requests'
import { useCatalogueMutation } from '../useCatalogueMutation'

interface FieldGroupDeleteDialogProps {
  animalTypeId: string
  group: CatalogueGroup
  onClose: () => void
  /** The button that opened the dialog, to get the focus back after it. */
  returnFocusRef?: RefObject<HTMLElement | null>
  /** Called instead of onClose once the group is deleted; defaults to onClose. */
  onDeleted?: () => void
}

/** Only empty groups can be deleted; fields have to be moved first. */
export function FieldGroupDeleteDialog({
  animalTypeId,
  group,
  onClose,
  onDeleted = onClose,
  returnFocusRef,
}: FieldGroupDeleteDialogProps) {
  const mutation = useCatalogueMutation(
    animalTypeId,
    () => deleteFieldGroup(group.id),
    onDeleted
  )
  const hasFields = group.fields.length > 0

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent onCloseAutoFocus={returnFocusTo(returnFocusRef)}>
        <AlertDialogHeader>
          <AlertDialogMedia className="text-destructive">
            <Trash2Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>
            <Mark>{group.title}</Mark> löschen
          </AlertDialogTitle>
          <AlertDialogDescription>
            {hasFields
              ? 'Der Abschnitt enthält noch Felder (auch archivierte). Verschiebe sie zuerst in einen anderen Abschnitt.'
              : 'Der leere Abschnitt wird entfernt.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>
            Abbrechen
          </AlertDialogCancel>
          {!hasFields && (
            <AlertDialogAction
              variant="destructive"
              disabled={mutation.isPending}
              onClick={(event) => {
                event.preventDefault()
                mutation.mutate(undefined)
              }}
            >
              {mutation.isPending ? 'Wird gelöscht...' : 'Ja, löschen'}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
