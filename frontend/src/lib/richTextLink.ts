import { safeHref } from '@/lib/richText.ts'

/** What a rich text link points to, as the link form offers it. */
export type LinkKind = 'web' | 'email' | 'phone'

export const LINK_KIND_ORDER: readonly LinkKind[] = ['web', 'email', 'phone']

/** An address as the user types it, together with its kind. */
export interface LinkAddress {
  kind: LinkKind
  value: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:/i
// "beispiel.de:8443/pfad" reads like a scheme, but is a host with a port.
const HOST_PORT_PATTERN = /^[\w-]+(\.[\w-]+)+:\d+([/?#]|$)/
const PHONE_PATTERN = /^\+?[\d\s()/-]+$/

function buildWebHref(input: string): string | null {
  const hasScheme = SCHEME_PATTERN.test(input) && !HOST_PORT_PATTERN.test(input)
  const href = safeHref(hasScheme ? input : `https://${input}`)
  if (!href) {
    return null
  }
  const url = new URL(href)
  const isWeb = url.protocol === 'http:' || url.protocol === 'https:'
  return isWeb && url.hostname.includes('.') ? href : null
}

function buildEmailHref(input: string): string | null {
  return EMAIL_PATTERN.test(input) ? `mailto:${input}` : null
}

function buildPhoneHref(input: string): string | null {
  if (!PHONE_PATTERN.test(input)) {
    return null
  }
  // "+49 (0)123" is written for people; dialled, the "(0)" is left out.
  const international = input.startsWith('+')
  const withoutTrunk = international ? input.replace(/\(0\)/g, '') : input
  const digits = withoutTrunk.replace(/\D/g, '')
  if (digits.length < 3) {
    return null
  }
  return `tel:${international ? '+' : ''}${digits}`
}

/** Builds the href for what the user typed, or null when it is invalid. */
export function buildLinkHref(kind: LinkKind, input: string): string | null {
  const trimmed = input.trim()
  switch (kind) {
    case 'web':
      return buildWebHref(trimmed)
    case 'email':
      return buildEmailHref(trimmed)
    case 'phone':
      return buildPhoneHref(trimmed)
  }
}

/** Splits a stored href into its kind and the address the user would type. */
export function parseLinkHref(href: string): LinkAddress {
  if (/^mailto:/i.test(href)) {
    return { kind: 'email', value: href.replace(/^mailto:/i, '') }
  }
  if (/^tel:/i.test(href)) {
    return { kind: 'phone', value: href.replace(/^tel:/i, '') }
  }
  return { kind: 'web', value: href }
}

/**
 * Recognises a full link with its prefix, such as a pasted
 * "mailto:name@beispiel.de", so it can land in the right field.
 */
export function recognizeFullLink(input: string): LinkAddress | null {
  const trimmed = input.trim()
  return /^(mailto:|tel:|https?:\/\/)/i.test(trimmed)
    ? parseLinkHref(trimmed)
    : null
}

/**
 * Reads plain text as an address, such as a selected "name@beispiel.de" or a
 * link text "www.beispiel.de". Returns null for ordinary words.
 */
export function recognizeAddress(input: string): LinkAddress | null {
  const trimmed = input.trim()
  const full = recognizeFullLink(trimmed)
  if (full) {
    return full
  }
  if (EMAIL_PATTERN.test(trimmed)) {
    return { kind: 'email', value: trimmed }
  }
  if (PHONE_PATTERN.test(trimmed) && trimmed.replace(/\D/g, '').length >= 6) {
    return { kind: 'phone', value: trimmed }
  }
  if (/^([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(trimmed)) {
    return { kind: 'web', value: trimmed }
  }
  return null
}

/**
 * Normalises an href for comparison. Web addresses compare their scheme and
 * host case-insensitively, but not their path, which may be case-sensitive.
 */
function normalizeHref(href: string): string {
  if (/^mailto:/i.test(href)) {
    return href.toLowerCase()
  }
  if (/^https?:/i.test(href)) {
    // URL lowercases scheme and host and keeps the rest as written.
    return new URL(href).href.replace(/\/$/, '')
  }
  return href
}

/**
 * True when the visible text reads like an address other than the one the
 * link goes to, e.g. a renamed e-mail address whose link was left behind.
 */
export function linkTextDrifts(text: string, href: string | null): boolean {
  const address = recognizeAddress(text)
  if (!href || !address) {
    return false
  }
  const textHref = buildLinkHref(address.kind, address.value)
  return textHref !== null && normalizeHref(textHref) !== normalizeHref(href)
}
