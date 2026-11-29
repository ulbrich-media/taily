import type { ReactNode } from 'react'
import { Button } from '@/shadcn/components/ui/button'

/**
 * "12 von 48 noch nicht vermittelt": animals not adopted yet out of all animals of a type,
 * as a link to the animal list of that type.
 */
export function AnimalCounts({
  notAdopted,
  total,
  renderLink,
}: {
  /** Undefined while loading. */
  notAdopted: number | undefined
  total: number | undefined
  /** The bare link element; it gets its styling here. */
  renderLink: (children: ReactNode) => ReactNode
}) {
  // The link comes bare from the route; the button styles it. One span
  // inside, so the parts are plain text with a real space and one underline,
  // not flex items with a gap.
  return (
    <Button asChild variant="link_subtle" className="h-auto p-0">
      {renderLink(
        <span>
          {notAdopted ?? '–'}{' '}
          <span className="text-muted-foreground font-normal">
            von {total ?? '–'} noch nicht vermittelt
          </span>
        </span>
      )}
    </Button>
  )
}
