import { z } from 'zod'

// Mirrors: api/src/Support/RichText/RichTextProfile.php (features()).
// Guarded by api/tests/Unit/RichText/RichTextFeatureParityTest.php: keep the
// lists below in single-line, single-quoted form so the test can read them.
// The stored format is a Tiptap/ProseMirror JSON document; see
// docs/coding-patterns/api-type-handling.md for how API types are kept.

export const RICH_TEXT_FEATURES = [
  'bold',
  'highlight',
  'italic',
  'strike',
  'code',
  'heading',
  'list',
  'link',
  'blockquote',
  'horizontalRule',
] as const
export type RichTextFeature = (typeof RICH_TEXT_FEATURES)[number]

/** The heading levels the editor offers (and the backend allows). */
export const RICH_TEXT_HEADING_LEVELS = [2, 3] as const

/**
 * The most lines a letterhead column may have (hard breaks + 1). Mirrors
 * RichTextProfile::LETTERHEAD_MAX_LINES; guarded by RichTextFeatureParityTest.
 */
export const LETTERHEAD_MAX_LINES = 6

/** Profiles describe where a text is shown; a field picks one. */
export const richTextProfiles = {
  page: ['bold', 'highlight', 'italic', 'heading', 'list', 'link'],
  document: [
    'bold',
    'highlight',
    'italic',
    'strike',
    'code',
    'heading',
    'list',
    'link',
    'blockquote',
    'horizontalRule',
  ],
  embedded: [
    'bold',
    'highlight',
    'italic',
    'strike',
    'code',
    'list',
    'link',
    'blockquote',
    'horizontalRule',
  ],
  print: ['bold', 'highlight', 'italic', 'heading', 'list', 'link'],
  letterhead_column: ['bold', 'highlight', 'italic', 'link'],
} as const satisfies Record<string, readonly RichTextFeature[]>

export interface RichTextMark {
  type: string
  attrs?: Record<string, unknown>
}

export interface RichTextNode {
  type: string
  attrs?: Record<string, unknown>
  content?: RichTextNode[]
  marks?: RichTextMark[]
  text?: string
}

export interface RichTextDoc {
  type: 'doc'
  content?: RichTextNode[]
}

/** What the API accepts and what a form holds: a document, or '' for none. */
export type RichTextValue = RichTextDoc | ''

/** What the API returns: a document, or null when empty. */
export type RichTextResponse = RichTextDoc | null

export function isRichTextDoc(value: unknown): value is RichTextDoc {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { type?: unknown }).type === 'doc'
  )
}

function hasContent(node: RichTextNode): boolean {
  if (node.type === 'text') {
    return (node.text ?? '').trim() !== ''
  }
  if (node.type === 'hardBreak') {
    return false
  }
  if (node.content && node.content.length > 0) {
    return node.content.some(hasContent)
  }
  return false
}

/** True for null, '' and documents without any visible text. */
export function isRichTextEmpty(
  value: RichTextDoc | string | null | undefined
): boolean {
  if (!value) {
    return true
  }
  if (!isRichTextDoc(value)) {
    return value.trim() === ''
  }
  return !(value.content ?? []).some(hasContent)
}

/** The form value for a stored document: the document, or '' when empty. */
export function toRichTextValue(
  value: RichTextDoc | string | null | undefined
): RichTextValue {
  return isRichTextDoc(value) && !isRichTextEmpty(value) ? value : ''
}

/** Validates a form value; length limits are checked by the API. */
export const zRichText = () =>
  z.custom<RichTextValue>(
    (value) => value === '' || isRichTextDoc(value),
    'Ungültiger Text'
  )

const ALLOWED_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:']

/** Returns the href when it is http(s), mailto or tel, otherwise null. */
export function safeHref(href: unknown): string | null {
  if (typeof href !== 'string') {
    return null
  }
  const trimmed = href.trim()
  try {
    const url = new URL(trimmed)
    return ALLOWED_PROTOCOLS.includes(url.protocol) ? trimmed : null
  } catch {
    return null
  }
}
