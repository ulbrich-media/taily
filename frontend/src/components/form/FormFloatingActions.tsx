import type { ReactNode } from 'react'
import { useFormContext, useFormState } from 'react-hook-form'
import { Save, Undo2, X } from 'lucide-react'
import { Button } from '@/shadcn/components/ui/button'
import { Spinner } from '@/shadcn/components/ui/spinner'
import { cn } from '@/shadcn/lib/utils'

interface FormFloatingActionsProps {
  /** Leaves the form without saving. Omit when there is nowhere to go back to. */
  onCancel?: () => void
  isPending: boolean
  /** More buttons in front of save, e.g. "Speichern und Neu". Give them className="shadow-md". */
  extraActions?: ReactNode
}

/**
 * Reset, cancel and save of a form, floating at the bottom of the viewport.
 * Reset slides in while the form has unsaved changes. Must be rendered inside
 * the form's FormProvider, as a direct child of a flex column form.
 */
export function FormFloatingActions({
  onCancel,
  isPending,
  extraActions,
}: FormFloatingActionsProps) {
  const form = useFormContext()
  // Subscribes this component itself, so it updates without the form re-rendering.
  const { isDirty } = useFormState()

  return (
    // The row itself lets clicks through; only the buttons catch them.
    // px-6 lines the buttons up with the content inside the cards.
    <div className="sticky bottom-4 z-10 flex items-end justify-between gap-4 px-6 pointer-events-none">
      {/* Kept mounted, so it can slide out again; inert takes it out of
          tab order and the accessibility tree while hidden. */}
      <div
        inert={!isDirty}
        className={cn(
          'flex items-center gap-2 transition-[translate,opacity,visibility] duration-200 ease-out',
          isDirty ? 'pointer-events-auto' : 'invisible translate-y-4 opacity-0'
        )}
      >
        <Button
          type="button"
          variant="secondary"
          className="shadow-md"
          onClick={() => form.reset()}
          disabled={isPending}
          title="Zurücksetzen"
        >
          <Undo2 />
          {/* Icon only on small screens, so the row fits. */}
          <span className="max-sm:sr-only">Zurücksetzen</span>
        </Button>
      </div>
      {/* Wraps when the buttons don't fit, keeping save in view. */}
      <div className="flex min-w-0 flex-wrap items-center justify-end gap-2 pointer-events-auto">
        {onCancel && (
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="shadow-md"
            onClick={onCancel}
            disabled={isPending}
            aria-label="Abbrechen"
            title="Abbrechen"
          >
            <X />
          </Button>
        )}
        {extraActions}
        <Button type="submit" className="shadow-md" disabled={isPending}>
          {isPending ? <Spinner aria-label="Wird gespeichert" /> : <Save />}
          Speichern
        </Button>
      </div>
    </div>
  )
}
