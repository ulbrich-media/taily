import { describe, expect, it } from 'vitest'
import {
  isRichTextEmpty,
  richTextFeatures,
  safeHref,
  toRichTextValue,
} from './richText'

describe('richText helpers', () => {
  it('detects empty values', () => {
    expect(isRichTextEmpty(null)).toBe(true)
    expect(isRichTextEmpty('')).toBe(true)
    expect(isRichTextEmpty({ type: 'doc' })).toBe(true)
    expect(
      isRichTextEmpty({ type: 'doc', content: [{ type: 'paragraph' }] })
    ).toBe(true)
    expect(
      isRichTextEmpty({
        type: 'doc',
        content: [
          { type: 'paragraph', content: [{ type: 'text', text: 'Hallo' }] },
        ],
      })
    ).toBe(false)
  })

  it('turns empty documents into empty strings for forms', () => {
    expect(toRichTextValue(null)).toBe('')
    expect(toRichTextValue({ type: 'doc', content: [] })).toBe('')
  })

  it('only allows http, https, mailto and tel hrefs', () => {
    expect(safeHref('tel:+4930123456')).toBe('tel:+4930123456')
    expect(safeHref('https://example.org')).toBe('https://example.org')
    expect(safeHref('mailto:a@example.org')).toBe('mailto:a@example.org')
    expect(safeHref('javascript:alert(1)')).toBeNull()
    expect(safeHref('data:text/html,x')).toBeNull()
    expect(safeHref('/relative')).toBeNull()
  })

  it('allows links in contract bodies but no headings in group intros', () => {
    expect(richTextFeatures.contractBody).toContain('link')
    expect(richTextFeatures.groupIntro).not.toContain('heading')
  })
})
