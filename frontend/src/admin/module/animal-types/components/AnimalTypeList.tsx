import type { ReactNode } from 'react'
import type { AnimalTypeResource } from '@/api/types/animal-types'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shadcn/components/ui/table'
import { InfoRow } from '@/shadcn/components/common/info-row'
import { ListCard, ListCardGrid } from '@/components/list/ListCardGrid'
import { AnimalCounts } from '@/admin/module/animal-types/components/AnimalCounts'

interface AnimalTypeViewProps {
  animalTypes: AnimalTypeResource[]
  renderRowActions?: (animalType: AnimalTypeResource) => ReactNode
  /** Wraps the animal counts in a link to the animal list of the type. */
  renderAnimalsLink: (
    animalType: AnimalTypeResource,
    children: ReactNode
  ) => ReactNode
}

export function AnimalTypeList({
  animalTypes,
  renderRowActions,
  renderAnimalsLink,
}: AnimalTypeViewProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Tiere</TableHead>
          {renderRowActions && <TableHead aria-label="Aktionen"></TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {animalTypes.map((animalType) => (
          <TableRow key={animalType.id}>
            <TableCell className="font-medium">{animalType.title}</TableCell>
            <TableCell>
              {animalType.counts && (
                <AnimalCounts
                  notAdopted={animalType.counts.not_adopted_animals}
                  total={animalType.counts.animals}
                  renderLink={(children) =>
                    renderAnimalsLink(animalType, children)
                  }
                />
              )}
            </TableCell>
            {renderRowActions && (
              <TableCell className="text-right">
                {renderRowActions(animalType)}
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export function AnimalTypeCardGrid({
  animalTypes,
  renderRowActions,
  renderAnimalsLink,
  className,
}: AnimalTypeViewProps & { className?: string }) {
  return (
    <ListCardGrid
      items={animalTypes}
      getKey={(animalType) => animalType.id}
      className={className}
    >
      {(animalType) => (
        <ListCard
          header={<p className="font-medium">{animalType.title}</p>}
          footer={renderRowActions?.(animalType)}
        >
          {animalType.counts && (
            <InfoRow label="Tiere">
              <AnimalCounts
                notAdopted={animalType.counts.not_adopted_animals}
                total={animalType.counts.animals}
                renderLink={(children) =>
                  renderAnimalsLink(animalType, children)
                }
              />
            </InfoRow>
          )}
        </ListCard>
      )}
    </ListCardGrid>
  )
}
