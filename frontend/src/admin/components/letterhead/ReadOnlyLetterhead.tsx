import { InfoRow } from '@/shadcn/components/common/info-row'
import { RichTextView } from '@/components/field/RichTextView'
import { isRichTextEmpty } from '@/lib/richText'
import type { LetterheadSettingsResponse } from '@/admin/module/letterhead-settings/api/types'

export function ReadOnlyLetterhead({
  settings,
}: {
  settings: LetterheadSettingsResponse
}) {
  const hasColumns = settings.columns.some((column) => !isRichTextEmpty(column))

  return (
    <div className="grid gap-4">
      {settings.logo_url && (
        <img
          src={settings.logo_url}
          alt="Logo des Briefkopfs"
          className="max-h-24 max-w-full self-start object-contain"
        />
      )}
      <InfoRow label="Name der Organisation">{settings.name || null}</InfoRow>
      <InfoRow label="Untertitel">{settings.subtitle || null}</InfoRow>
      {hasColumns ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {settings.columns.map((column, index) => (
            <div key={index}>
              {isRichTextEmpty(column) ? null : <RichTextView value={column} />}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Noch keine Fußzeile hinterlegt
        </p>
      )}
    </div>
  )
}
