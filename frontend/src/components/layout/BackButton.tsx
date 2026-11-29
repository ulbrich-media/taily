import { ArrowLeft } from 'lucide-react'
import { Button } from '@/shadcn/components/ui/button'

/** Leads from a sub page back to its list; sits in front of the page title. */
export function BackButton({
  onClick,
  label,
  disabled,
}: {
  onClick: () => void
  label: string
  /** While saving: leaving then would navigate a second time once it's done. */
  disabled?: boolean
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
    >
      <ArrowLeft />
    </Button>
  )
}
