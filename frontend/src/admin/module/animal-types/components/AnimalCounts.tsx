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
  // The link comes bare from the route; the button styles it.
  return (
    // gap-1 spaces the parts on screen; the space in the text keeps them
    // apart for screen readers.
    <Button asChild variant="link_subtle" className="h-auto gap-1 p-0">
      {renderLink(
        <>
          {notAdopted ?? '–'}
          <span className="text-muted-foreground font-normal">
            {' '}
            von {total ?? '–'} noch nicht vermittelt
          </span>
        </>
      )}
    </Button>
  )
}
