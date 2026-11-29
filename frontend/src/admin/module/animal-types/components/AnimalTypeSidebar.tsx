import type { ComponentType, ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bird, Cat, Dog, Fish, PawPrint, Rabbit, Turtle } from 'lucide-react'
import type {
  AnimalTypeResource,
  TiervermittlungSpecies,
} from '@/api/types/animal-types'
import { Card, CardContent } from '@/shadcn/components/ui/card'
import { Badge } from '@/shadcn/components/ui/badge'
import { TIERVERMITTLUNG_SPECIES_LABELS } from '@/admin/module/animal-types/tiervermittlung-species'
import { listVaccinationsPageQuery } from '@/admin/module/vaccinations/api/queries'
import { listMedicalTestsPageQuery } from '@/admin/module/medical-tests/api/queries'
import { listContractTemplatesQuery } from '@/admin/module/contract-templates/api/queries'
import { getCatalogueQuery } from '@/admin/module/case-file-catalogue/api/queries'
import { listAnimalsPageQuery } from '@/admin/module/animals/api/queries'
import {
  animalTypeItemListSearchDefaults,
  toAnimalTypeItemListParams,
} from '@/admin/module/animal-types/animal-type-item-list.search'
import {
  animalListSearchDefaults,
  toAnimalListParams,
} from '@/admin/module/animals/animal-list.search'

const SPECIES_ICONS: Record<
  TiervermittlungSpecies,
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

interface AnimalTypeSidebarProps {
  animalType: AnimalTypeResource
  /** Wraps the animal counts in a link to the animal list of this type. */
  renderAnimalsLink: (children: ReactNode) => ReactNode
}

export function AnimalTypeSidebar({
  animalType,
  renderAnimalsLink,
}: AnimalTypeSidebarProps) {
  const id = animalType.id
  const Icon = animalType.tiervermittlung_species
    ? SPECIES_ICONS[animalType.tiervermittlung_species]
    : PawPrint

  // The tabs' first page, so the counts share their cache.
  const itemParams = toAnimalTypeItemListParams(
    animalTypeItemListSearchDefaults,
    id
  )
  const vaccinations = useQuery(listVaccinationsPageQuery(itemParams))
  const medicalTests = useQuery(listMedicalTestsPageQuery(itemParams))
  const contracts = useQuery(listContractTemplatesQuery(id))
  const catalogue = useQuery(getCatalogueQuery(id))

  const animalSearch = { ...animalListSearchDefaults, animal_type_id: id }
  const allAnimals = useQuery(
    listAnimalsPageQuery(toAnimalListParams(animalSearch), 1)
  )
  const activeAnimals = useQuery(
    listAnimalsPageQuery(
      toAnimalListParams({
        ...animalSearch,
        status: ['open', 'in_progress'],
      }),
      1
    )
  )

  const activeContracts = contracts.data?.filter((t) => !t.archived_at).length
  const fields = catalogue.data?.groups.flatMap((g) =>
    g.fields.filter((f) => !f.archived_at)
  )

  return (
    <aside>
      <Card>
        <CardContent>
          <div className="w-full aspect-video bg-muted rounded-lg flex items-center justify-center mb-6">
            <Icon className="h-16 w-16 text-muted-foreground" />
          </div>

          <div className="space-y-4">
            <SidebarItem label="Tiervermittlung.de">
              {animalType.tiervermittlung_species ? (
                TIERVERMITTLUNG_SPECIES_LABELS[
                  animalType.tiervermittlung_species
                ]
              ) : (
                <Badge variant="outline">Nicht exportiert</Badge>
              )}
            </SidebarItem>

            <SidebarItem label="Tiere">
              {renderAnimalsLink(
                <>
                  {activeAnimals.data?.meta.total ?? '–'} aktiv
                  <span className="text-muted-foreground font-normal">
                    {' '}
                    · {allAnimals.data?.meta.total ?? '–'} gesamt
                  </span>
                </>
              )}
            </SidebarItem>

            <div className="pt-4 border-t">
              <span className="text-xs text-muted-foreground uppercase tracking-wide block mb-2">
                Konfiguration
              </span>
              <dl className="space-y-1.5 text-sm">
                <CountRow
                  label="Impfungen"
                  value={vaccinations.data?.meta.total}
                />
                <CountRow label="Tests" value={medicalTests.data?.meta.total} />
                <CountRow label="Vertragsvorlagen" value={activeContracts} />
                <CountRow
                  label="Angaben"
                  value={
                    fields &&
                    `${fields.length} in ${catalogue.data?.groups.length} Abschnitten`
                  }
                />
              </dl>
            </div>

            <div className="pt-4 border-t space-y-4">
              <SidebarItem label="Angelegt">
                {new Date(animalType.created_at).toLocaleDateString('de-DE')}
              </SidebarItem>
              <SidebarItem label="Zuletzt geändert">
                {new Date(animalType.updated_at).toLocaleDateString('de-DE')}
              </SidebarItem>
            </div>
          </div>
        </CardContent>
      </Card>
    </aside>
  )
}

function SidebarItem({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div>
      <span className="text-xs text-muted-foreground uppercase tracking-wide">
        {label}
      </span>
      <div className="text-sm font-medium mt-1">{children}</div>
    </div>
  )
}

function CountRow({
  label,
  value,
}: {
  label: string
  value: number | string | undefined
}) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium tabular-nums">{value ?? '–'}</dd>
    </div>
  )
}
