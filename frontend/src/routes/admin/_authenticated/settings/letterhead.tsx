import { useRef, useState } from 'react'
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

  // The tab is opened inside the click handler (see onPreview) so popup
  // blockers allow it; the PDF is loaded into it once rendered.
  const previewTab = useRef<Window | null>(null)

  const previewMutation = useMutation({
    mutationFn: getLetterheadPreview,
    onSuccess: (pdf) => {
      const url = URL.createObjectURL(pdf)
      const tab = previewTab.current
      previewTab.current = null
      if (tab && !tab.closed) {
        tab.location.href = url
      } else if (!window.open(url, '_blank')) {
        toast.error(
          'Die Vorschau wurde vom Browser blockiert. Erlaube Pop-ups für diese Seite.'
        )
      }
      // The new tab needs the object URL for a moment.
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
    },
    onError: (error) => {
      previewTab.current?.close()
      previewTab.current = null
      toast.error(error.message)
    },
  })

  return (
    <LetterheadSettingsPage
      settings={data}
      isAdmin={isAdmin}
      isSaving={saveMutation.isPending}
      isPreviewing={previewMutation.isPending}
      formResetKey={formResetKey}
      onSave={(values) => saveMutation.mutate(values)}
      onPreview={() => {
        previewTab.current = window.open('', '_blank')
        previewMutation.mutate()
      }}
      breadcrumb={<BreadcrumbNav items={breadcrumbs} />}
    />
  )
}
