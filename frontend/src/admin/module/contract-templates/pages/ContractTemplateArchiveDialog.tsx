import type { RefObject } from 'react'
import { returnFocusTo } from '@/lib/return-focus'
import { Archive, ArchiveRestore } from 'lucide-react'
import type { ContractTemplateResource } from '@/api/types/contract-templates'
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
import {
  archiveContractTemplate,
  restoreContractTemplate,
} from '../api/requests'
import { Mark } from '@/components/typo/mark'
import { useContractTemplateMutation } from '../useContractTemplateMutation'

interface ContractTemplateArchiveDialogProps {
  template: ContractTemplateResource
  onClose: () => void
  /** The button that opened the dialog, to get the focus back after it. */
  returnFocusRef?: RefObject<HTMLElement | null>
}

/**
 * Templates are archived, never deleted: contracts made with them stay
 * traceable.
 */
export function ContractTemplateArchiveDialog({
  template,
  onClose,
  returnFocusRef,
}: ContractTemplateArchiveDialogProps) {
  const archived = !!template.archived_at
  const mutation = useContractTemplateMutation(
    () =>
      archived
        ? restoreContractTemplate(template.id)
        : archiveContractTemplate(template.id),
    onClose
  )

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent onCloseAutoFocus={returnFocusTo(returnFocusRef)}>
        <AlertDialogHeader>
          <AlertDialogMedia>
            {archived ? <ArchiveRestore /> : <Archive />}
          </AlertDialogMedia>
          <AlertDialogTitle>
            <Mark>{template.name}</Mark>{' '}
            {archived ? 'wiederherstellen' : 'archivieren'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {archived
              ? 'Die Vorlage wird wieder angeboten, und ihre Pflichtfelder gelten sofort für alle laufenden Vermittlungen der Tierarten.'
              : 'Die Vorlage wird nicht mehr angeboten und verlangt keine Felder mehr. Bereits erzeugte Verträge bleiben unverändert.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>
            Abbrechen
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={mutation.isPending}
            onClick={(event) => {
              event.preventDefault()
              mutation.mutate(undefined)
            }}
          >
            {archived ? 'Wiederherstellen' : 'Archivieren'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
