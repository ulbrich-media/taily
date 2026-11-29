import { AnimalTypeIcon } from '@/admin/module/animal-types/animal-type-icon'
import { Badge } from '@/shadcn/components/ui/badge.tsx'
import { Card, CardContent } from '@/shadcn/components/ui/card.tsx'
import type { AnimalDetailResource } from '@/api/types/animals'
import { AnimalExportChip } from '@/admin/module/animals/components/AnimalExportChip'
import { hasExportChip } from '@/admin/module/animals/tiervermittlung-status'

interface AnimalSidebarProps {
  animal: AnimalDetailResource
}

export function AnimalSidebar({ animal }: AnimalSidebarProps) {
  const profilePicture = animal.pictures?.find((p) => p.type === 'image')

  return (
    <aside>
      <Card>
        <CardContent>
          {/* Profile Picture */}
          <div className="w-full aspect-square bg-muted rounded-lg flex items-center justify-center mb-6 overflow-hidden">
            {profilePicture ? (
              <img
                src={profilePicture.url}
                alt={animal.name}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <AnimalTypeIcon
                icon={animal.animal_type?.icon}
                className="h-20 w-20 text-muted-foreground"
              />
            )}
          </div>

          {/* Important Information */}
          <div className="space-y-4">
            <div>
              <span className="text-xs text-muted-foreground uppercase tracking-wide">
                Tiernummer
              </span>
              <p className="text-sm font-medium mt-1">{animal.animal_number}</p>
            </div>

            <div>
              <span className="text-xs text-muted-foreground uppercase tracking-wide">
                Geschlecht
              </span>
              <p className="text-sm font-medium mt-1">
                {animal.gender === 'male' ? 'Männlich' : 'Weiblich'}
              </p>
            </div>

            {animal.breed && (
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wide">
                  Rasse
                </span>
                <p className="text-sm font-medium mt-1">{animal.breed}</p>
              </div>
            )}

            {animal.color && (
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wide">
                  Farbe
                </span>
                <p className="text-sm font-medium mt-1">{animal.color}</p>
              </div>
            )}

            {animal.date_of_birth && (
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wide">
                  Geburtsdatum
                </span>
                <p className="text-sm font-medium mt-1">
                  {new Date(animal.date_of_birth).toLocaleDateString('de-DE')}
                </p>
              </div>
            )}

            {/* Badges */}
            {(animal.is_neutered || hasExportChip(animal)) && (
              <div className="pt-2 border-t">
                <span className="text-xs text-muted-foreground uppercase tracking-wide block mb-2">
                  Status
                </span>
                <div className="flex flex-wrap gap-2">
                  {animal.is_neutered && (
                    <Badge variant="outline">Kastriert</Badge>
                  )}
                  <AnimalExportChip animal={animal} />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </aside>
  )
}
