import { ArrowLeft } from 'lucide-react'
import { Button } from '@/shadcn/components/ui/button'

/** Leads from a sub page back to its list; sits in front of the page title. */
export function BackButton({
  onClick,
  label,
}: {
  onClick: () => void
  label: string
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <ArrowLeft />
    </Button>
  )
}
