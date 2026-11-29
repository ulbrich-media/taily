import type { ReactNode } from 'react'

/**
 * "12 von 48 noch nicht vermittelt": animals not adopted yet out of all animals of a type,
 * wrapped in a link to the animal list of that type.
 */
export function AnimalCounts({
  notAdopted,
  total,
  renderLink,
}: {
  /** Undefined while loading. */
  notAdopted: number | undefined
  total: number | undefined
  renderLink: (children: ReactNode) => ReactNode
}) {
  return renderLink(
    <>
      {notAdopted ?? '–'}
      <span className="text-muted-foreground font-normal">
        {' '}
        von {total ?? '–'} noch nicht vermittelt
      </span>
    </>
  )
}
