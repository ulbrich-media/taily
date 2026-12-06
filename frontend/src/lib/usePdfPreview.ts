import { useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

/**
 * Opens a rendered PDF in a new tab. Call `open()` from a click handler: the
 * tab is opened right there so popup blockers allow it, and the PDF is
 * loaded into it once rendered.
 */
export function usePdfPreview(fetchPdf: () => Promise<Blob>) {
  const previewTab = useRef<Window | null>(null)

  const mutation = useMutation({
    mutationFn: fetchPdf,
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

  return {
    isPending: mutation.isPending,
    open: () => {
      previewTab.current = window.open('', '_blank')
      mutation.mutate()
    },
  }
}
