import type { ComponentType } from 'react'
import { Bird, Cat, Dog, Fish, PawPrint, Rabbit, Turtle } from 'lucide-react'
import type { AnimalTypeIcon as AnimalTypeIconName } from '@/api/types/animal-types'

const ANIMAL_TYPE_ICON_COMPONENTS: Record<
  AnimalTypeIconName,
  ComponentType<{ className?: string }>
> = {
  dog: Dog,
  cat: Cat,
  small: Rabbit,
  bird: Bird,
  reptile: Turtle,
  horse: PawPrint,
  fish: Fish,
  other: PawPrint,
}

/** The icon of an animal type; a paw when none is set. */
export function AnimalTypeIcon({
  icon,
  className,
}: {
  icon: AnimalTypeIconName | null | undefined
  className?: string
}) {
  const Icon = icon ? ANIMAL_TYPE_ICON_COMPONENTS[icon] : PawPrint
  return <Icon className={className} />
}
