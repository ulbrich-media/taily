import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import { toast } from 'sonner'
import { LegalSettingsPage } from '@/admin/pages/LegalSettingsPage'
import { legalSettingsQuery } from '@/admin/module/legal-settings/api/queries'
import { updateLegalSettings } from '@/admin/module/legal-settings/api/requests'
import { queryClient } from '@/lib/queryClient'
import { useAuth } from '@/lib/auth.hook'
import { useBreadcrumbs } from '@/router/useBreadcrumbs'
import { BreadcrumbNav } from '@/router/BreadcrumbNav'

export const Route = createFileRoute('/admin/_authenticated/settings/legal')({
  staticData: { breadcrumb: 'Rechtliches' },
  loader: async () => {
    await queryClient.ensureQueryData(legalSettingsQuery)
  },
  component: RouteComponent,
})

function RouteComponent() {
  const breadcrumbs = useBreadcrumbs()
  const { isAdmin } = useAuth()
  const client = useQueryClient()
  const { data } = useSuspenseQuery(legalSettingsQuery)

  const [formResetKey, setFormResetKey] = useState(0)

  const saveMutation = useMutation({
    mutationFn: updateLegalSettings,
    onSuccess: ({ message, ...settings }) => {
      client.setQueryData(legalSettingsQuery.queryKey, settings)
      // The public pages show the saved state, so drop their cached copies.
      void client.invalidateQueries({ queryKey: ['public-legal'] })
      setFormResetKey((key) => key + 1)
      toast.success(message)
    },
  })

  return (
    <LegalSettingsPage
      settings={data}
      isAdmin={isAdmin}
      isSaving={saveMutation.isPending}
      formResetKey={formResetKey}
      onSave={(values) => saveMutation.mutate(values)}
      breadcrumb={<BreadcrumbNav items={breadcrumbs} />}
    />
  )
}
