import { useEffect } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shadcn/components/ui/card'
import { RichTextView } from '@/components/field/RichTextView'
import { isRichTextEmpty, safeHref } from '@/lib/richText'
import { getPublicLegalDocumentQuery } from '@/public/module/legal/api/queries'
import type { LegalDocumentType } from '@/public/module/legal/api/types'

const TITLES: Record<LegalDocumentType, string> = {
  privacy: 'Datenschutzerklärung',
  imprint: 'Impressum',
}

interface LegalDocumentPageProps {
  document: LegalDocumentType
}

/** Only validated http(s) URLs are followed; the API checks this too. */
function externalUrl(url: string | null): string | null {
  const href = safeHref(url)
  return href !== null && /^https?:/i.test(href) ? href : null
}

export function LegalDocumentPage({ document }: LegalDocumentPageProps) {
  const { data } = useSuspenseQuery(getPublicLegalDocumentQuery(document))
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
        <p className="mx-auto max-w-3xl text-sm text-muted-foreground">
          Du wirst zur {title} weitergeleitet. Falls nichts passiert, öffne{' '}
          <a href={redirectUrl} className="underline">
            diesen Link
          </a>
          .
        </p>
      </main>
    )
  }

  const hasContent = data.mode === 'content' && !isRichTextEmpty(data.content)

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>
              <h1>{title}</h1>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {hasContent ? (
              <RichTextView value={data.content} />
            ) : (
              <p className="text-sm text-muted-foreground">
                Noch nicht hinterlegt
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
