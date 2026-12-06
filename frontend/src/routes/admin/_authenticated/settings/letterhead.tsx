import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import { toast } from 'sonner'
import { LetterheadSettingsPage } from '@/admin/pages/LetterheadSettingsPage'
import { letterheadSettingsQuery } from '@/admin/module/letterhead-settings/api/queries'
import {
  getLetterheadPreview,
  updateLetterheadSettings,
} from '@/admin/module/letterhead-settings/api/requests'
import { queryClient } from '@/lib/queryClient'
import { useAuth } from '@/lib/auth.hook'
import { usePdfPreview } from '@/lib/usePdfPreview'
import { useBreadcrumbs } from '@/router/useBreadcrumbs'
import { BreadcrumbNav } from '@/router/BreadcrumbNav'

export const Route = createFileRoute(
  '/admin/_authenticated/settings/letterhead'
)({
  staticData: { breadcrumb: 'Briefkopf' },
  loader: async () => {
    await queryClient.ensureQueryData(letterheadSettingsQuery)
  },
  component: RouteComponent,
})

function RouteComponent() {
  const breadcrumbs = useBreadcrumbs()
  const { isAdmin } = useAuth()
  const client = useQueryClient()
  const { data } = useSuspenseQuery(letterheadSettingsQuery)

  const [formResetKey, setFormResetKey] = useState(0)

  const saveMutation = useMutation({
    mutationFn: updateLetterheadSettings,
    onSuccess: ({ message, ...settings }) => {
      client.setQueryData(letterheadSettingsQuery.queryKey, settings)
      setFormResetKey((key) => key + 1)
      toast.success(message)
    },
  })

  const preview = usePdfPreview(getLetterheadPreview)

  return (
    <LetterheadSettingsPage
      settings={data}
      isAdmin={isAdmin}
      isSaving={saveMutation.isPending}
      isPreviewing={preview.isPending}
      formResetKey={formResetKey}
      onSave={(values) => saveMutation.mutate(values)}
      onPreview={preview.open}
      breadcrumb={<BreadcrumbNav items={breadcrumbs} />}
    />
  )
}
