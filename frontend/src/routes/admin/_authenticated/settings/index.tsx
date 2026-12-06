import { createFileRoute } from '@tanstack/react-router'
import { SettingsPage } from '@/admin/pages/SettingsPage'
import { useBreadcrumbs } from '@/router/useBreadcrumbs'
import { BreadcrumbNav } from '@/router/BreadcrumbNav'
import { Route as UsersRoute } from '@/routes/admin/_authenticated/settings/users/route'
import { Route as AnimalTypesRoute } from '@/routes/admin/_authenticated/settings/animal-types/route'
import { Route as OrganizationsRoute } from '@/routes/admin/_authenticated/settings/organizations/index'
import { Route as FormTemplatesRoute } from '@/routes/admin/_authenticated/settings/form-templates/index'
import { Route as ExportRoute } from '@/routes/admin/_authenticated/settings/export'
import { Route as LegalRoute } from '@/routes/admin/_authenticated/settings/legal'
import { Route as LetterheadRoute } from '@/routes/admin/_authenticated/settings/letterhead'
import { Button } from '@/shadcn/components/ui/button'

export const Route = createFileRoute('/admin/_authenticated/settings/')({
  component: RouteComponent,
})

function RouteComponent() {
  const breadcrumbs = useBreadcrumbs()
  return (
    <SettingsPage
      breadcrumb={<BreadcrumbNav items={breadcrumbs} />}
      usersAction={
        <Button variant="default_outline" asChild>
          <UsersRoute.Link aria-label="Benutzerverwaltung öffnen">
            Öffnen
          </UsersRoute.Link>
        </Button>
      }
      animalTypesAction={
        <Button variant="default_outline" asChild>
          <AnimalTypesRoute.Link aria-label="Tierarten und ihre Konfiguration öffnen">
            Öffnen
          </AnimalTypesRoute.Link>
        </Button>
      }
      organizationsAction={
        <Button variant="default_outline" asChild>
          <OrganizationsRoute.Link aria-label="Organisationen öffnen">
            Öffnen
          </OrganizationsRoute.Link>
        </Button>
      }
      formTemplatesAction={
        <Button variant="default_outline" asChild>
          <FormTemplatesRoute.Link aria-label="Formularvorlagen öffnen">
            Öffnen
          </FormTemplatesRoute.Link>
        </Button>
      }
      exportAction={
        <Button variant="default_outline" asChild>
          <ExportRoute.Link aria-label="Export öffnen">Öffnen</ExportRoute.Link>
        </Button>
      }
      letterheadAction={
        <Button variant="default_outline" asChild>
          <LetterheadRoute.Link aria-label="Briefkopf öffnen">
            Öffnen
          </LetterheadRoute.Link>
        </Button>
      }
      legalAction={
        <Button variant="default_outline" asChild>
          <LegalRoute.Link aria-label="Rechtliches öffnen">
            Öffnen
          </LegalRoute.Link>
        </Button>
      }
    />
  )
}
