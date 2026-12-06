import { z } from 'zod'
import { toRichTextValue, zRichText } from '@/lib/richText'
import type { LetterheadSettingsResponse } from '@/admin/module/letterhead-settings/api/types'

export const FOOTER_COLUMN_COUNT = 3
export const NAME_MAX_LENGTH = 100
export const SUBTITLE_MAX_LENGTH = 100
const LOGO_MAX_BYTES = 2 * 1024 * 1024
const LOGO_TYPES = ['image/png', 'image/jpeg']

export const letterheadSchema = z.object({
  name: z
    .string()
    .max(NAME_MAX_LENGTH, `Höchstens ${NAME_MAX_LENGTH} Zeichen.`),
  subtitle: z
    .string()
    .max(SUBTITLE_MAX_LENGTH, `Höchstens ${SUBTITLE_MAX_LENGTH} Zeichen.`),
  columns: z
    .array(z.object({ content: zRichText() }))
    .length(FOOTER_COLUMN_COUNT),
  logo: z
    .custom<File | null>(
      (value) =>
        value === null ||
        (value instanceof File &&
          LOGO_TYPES.includes(value.type) &&
          value.size <= LOGO_MAX_BYTES),
      'Das Logo muss eine PNG- oder JPG-Datei bis 2 MB sein.'
    )
    .nullable(),
  removeLogo: z.boolean(),
})

export type LetterheadFormData = z.infer<typeof letterheadSchema>

/** The footer always has three slots; unused ones are empty. */
export function toFormValues(settings: LetterheadSettingsResponse) {
  return {
    name: settings.name,
    subtitle: settings.subtitle,
    columns: Array.from({ length: FOOTER_COLUMN_COUNT }, (_, index) => ({
      content: toRichTextValue(settings.columns[index]),
    })),
    logo: null,
    removeLogo: false,
  } satisfies LetterheadFormData
}
