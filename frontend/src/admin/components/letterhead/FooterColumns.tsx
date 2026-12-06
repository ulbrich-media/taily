import type { Control } from 'react-hook-form'
import { RichTextEditor } from '@/components/field/RichTextEditor'
import { LETTERHEAD_MAX_LINES, richTextProfiles } from '@/lib/richText'
import { FOOTER_COLUMN_COUNT, type LetterheadFormData } from './letterheadForm'

const COLUMN_LABELS = ['Links', 'Mitte', 'Rechts']

/** The three footer columns, always shown; an unused one stays empty. */
export function FooterColumns({
  control,
}: {
  control: Control<LetterheadFormData>
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {Array.from({ length: FOOTER_COLUMN_COUNT }, (_, index) => (
        <RichTextEditor
          key={index}
          name={`columns.${index}.content`}
          control={control}
          label={`Spalte ${index + 1} (${COLUMN_LABELS[index]})`}
          features={richTextProfiles.letterhead_column}
          maxLines={LETTERHEAD_MAX_LINES}
        />
      ))}
    </div>
  )
}
