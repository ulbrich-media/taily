import { afterEach, describe, expect, it } from 'vitest'
import { Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import type { RichTextDoc } from '@/lib/richText'
import { applyLink, getLinkTarget, removeLink } from './richTextLinkCommands'

let editor: Editor | undefined

function createEditor(content: RichTextDoc): Editor {
  editor = new Editor({
    extensions: [StarterKit.configure({ link: { openOnClick: false } })],
    content,
  })
  return editor
}

afterEach(() => {
  editor?.destroy()
  editor = undefined
})

const paragraph = (
  ...content: RichTextDoc['content'] & object
): RichTextDoc => ({
  type: 'doc',
  content: [{ type: 'paragraph', content }],
})

const link = (href: string) => ({ type: 'link', attrs: { href } })

/**
 * The text nodes of the first paragraph: marks sorted by type, links without
 * their extra attributes.
 */
function texts(e: Editor) {
  const content = (e.getJSON() as RichTextDoc).content?.[0]?.content ?? []
  return content.map((node) => ({
    text: node.text,
    marks: node.marks
      ?.map((mark) =>
        mark.type === 'link'
          ? { type: 'link', attrs: { href: mark.attrs?.href } }
          : { type: mark.type }
      )
      .sort((a, b) => a.type.localeCompare(b.type)),
  }))
}

describe('getLinkTarget', () => {
  it('takes the whole link under the cursor', () => {
    const e = createEditor(
      paragraph(
        { type: 'text', text: 'Mehr ' },
        { type: 'text', text: 'Infos', marks: [link('https://a.de')] }
      )
    )
    e.commands.setTextSelection(8)

    expect(getLinkTarget(e)).toMatchObject({
      from: 6,
      to: 11,
      text: 'Infos',
      href: 'https://a.de',
    })
  })

  it('cuts a selection across paragraphs at the end of the first one', () => {
    const e = createEditor({
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'Eins' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Zwei' }] },
      ],
    })
    e.commands.setTextSelection({ from: 2, to: 9 })

    expect(getLinkTarget(e)).toMatchObject({ from: 2, to: 5, text: 'ins' })
  })
})

describe('applyLink', () => {
  it('links unchanged text and keeps its styles', () => {
    const e = createEditor(
      paragraph({ type: 'text', text: 'fett', marks: [{ type: 'bold' }] })
    )
    e.commands.setTextSelection({ from: 1, to: 5 })

    applyLink(e, getLinkTarget(e), 'https://a.de', 'fett')

    expect(texts(e)).toEqual([
      { text: 'fett', marks: [{ type: 'bold' }, link('https://a.de')] },
    ])
  })

  it('replaces changed text, keeping its styles and spaces', () => {
    const e = createEditor(
      paragraph(
        { type: 'text', text: 'Besuch ' },
        { type: 'text', text: 'uns ', marks: [{ type: 'italic' }] },
        { type: 'text', text: 'heute' }
      )
    )
    e.commands.setTextSelection({ from: 8, to: 12 })

    applyLink(e, getLinkTarget(e), 'https://a.de', 'das Tierheim ')

    // The trailing space stays, outside the link, as Tiptap keeps links
    // from ending in whitespace.
    expect(e.getText()).toBe('Besuch das Tierheim heute')
    expect(texts(e)[1]).toEqual({
      text: 'das Tierheim',
      marks: [{ type: 'italic' }, link('https://a.de')],
    })
  })

  it('changes nothing when the document was replaced in the meantime', () => {
    const e = createEditor(paragraph({ type: 'text', text: 'Alter Text' }))
    e.commands.setTextSelection({ from: 1, to: 6 })
    const target = getLinkTarget(e)

    e.commands.setContent(paragraph({ type: 'text', text: 'Neuer Inhalt' }))

    expect(applyLink(e, target, 'https://a.de', 'Alter')).toBe(false)
    expect(removeLink(e, target)).toBe(false)
    expect(texts(e)).toEqual([{ text: 'Neuer Inhalt', marks: undefined }])
  })
})

describe('removeLink', () => {
  it('removes the link and keeps the text', () => {
    const e = createEditor(
      paragraph({ type: 'text', text: 'Infos', marks: [link('https://a.de')] })
    )
    e.commands.setTextSelection(3)

    removeLink(e, getLinkTarget(e))

    expect(texts(e)).toEqual([{ text: 'Infos', marks: undefined }])
  })
})
