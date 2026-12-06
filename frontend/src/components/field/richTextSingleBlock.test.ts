import { describe, expect, it } from 'vitest'
import { Fragment, Schema, Slice } from '@tiptap/pm/model'
import { mergeSliceIntoLines } from './richTextSingleBlock'

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'inline*' },
    text: { group: 'inline' },
    hardBreak: { group: 'inline', inline: true, selectable: false },
  },
})

const p = (...parts: (string | 'br')[]) =>
  schema.nodes.paragraph.create(
    null,
    parts.map((part) =>
      part === 'br' ? schema.nodes.hardBreak.create() : schema.text(part)
    )
  )

function merge(blocks: ReturnType<typeof p>[], room: number): string[] {
  const slice = new Slice(Fragment.from(blocks), 0, 0)
  const merged = mergeSliceIntoLines(slice, room, schema)
  const out: string[] = []
  merged.content.forEach((node) =>
    out.push(node.isText ? (node.text ?? '') : '<br>')
  )
  return out
}

describe('mergeSliceIntoLines', () => {
  it('joins paragraphs with a hard break', () => {
    expect(merge([p('eins'), p('zwei')], 5)).toEqual(['eins', '<br>', 'zwei'])
  })

  it('keeps hard breaks inside a paragraph', () => {
    expect(merge([p('a', 'br', 'b')], 5)).toEqual(['a', '<br>', 'b'])
  })

  it('collapses empty paragraphs and drops leading and trailing breaks', () => {
    expect(
      merge([p(), p('a'), p(), p('b'), p()], 5).filter((x) => x === '<br>')
    ).toHaveLength(1)
    expect(merge([p('br', 'a'), p()], 5)).toEqual(['a'])
  })

  it('cuts the paste at the line limit', () => {
    expect(merge([p('1'), p('2'), p('3'), p('4')], 1)).toEqual([
      '1',
      '<br>',
      '2',
    ])
  })

  it('keeps a single line when there is no room', () => {
    expect(merge([p('1'), p('2')], 0)).toEqual(['1'])
  })
})
