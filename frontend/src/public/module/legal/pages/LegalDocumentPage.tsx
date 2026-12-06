import { useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { Card, CardContent } from '@/shadcn/components/ui/card'
import { RichTextView } from '@/components/field/RichTextView'
import { isRichTextEmpty, safeHref } from '@/lib/richText'
import type {
  LegalDocumentType,
  PublicLegalDocument,
} from '@/public/module/legal/api/types'

const TITLES: Record<LegalDocumentType, string> = {
  privacy: 'Datenschutzerklärung',
  imprint: 'Impressum',
}

interface LegalDocumentPageProps {
  document: LegalDocumentType
  data: PublicLegalDocument
}

/** Only validated http(s) URLs are followed; the API checks this too. */
function externalUrl(url: string | null): string | null {
  const href = safeHref(url)
  return href !== null && /^https?:/i.test(href) ? href : null
}

export function LegalDocumentPage({ document, data }: LegalDocumentPageProps) {
  const redirectUrl = data.mode === 'link' ? externalUrl(data.url) : null

  useEffect(() => {
    if (redirectUrl) {
      window.location.replace(redirectUrl)
    }
  }, [redirectUrl])

  const title = TITLES[document]

  if (data.mode === 'link' && redirectUrl) {
    return (
      <main className="min-h-screen py-8 px-4">
        <div className="mx-auto max-w-3xl">
          <Card>
            <CardContent className="flex items-center gap-3">
              <Loader2 className="size-5 shrink-0 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                Du wirst zur {title} weitergeleitet. Falls nichts passiert,
                öffne{' '}
                <a href={redirectUrl} className="underline">
                  diesen Link
                </a>
                .
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    )
  }

  const hasContent = data.mode === 'content' && !isRichTextEmpty(data.content)

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-3xl font-bold text-foreground">{title}</h1>
        {hasContent ? (
          <RichTextView value={data.content} />
        ) : (
          <p className="text-sm text-muted-foreground">Noch nicht hinterlegt</p>
        )}
      </div>
    </main>
  )
}
