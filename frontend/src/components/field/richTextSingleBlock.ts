import { Extension, Node } from '@tiptap/react'
import {
  Fragment,
  Slice,
  type Node as ProseNode,
  type Schema,
} from '@tiptap/pm/model'
import { Plugin, PluginKey } from '@tiptap/pm/state'

/** A document of exactly one paragraph: no further blocks, no lists. */
export const SingleBlockDocument = Node.create({
  name: 'doc',
  topNode: true,
  content: 'paragraph',
})

export function countHardBreaks(doc: ProseNode): number {
  let count = 0
  doc.descendants((node) => {
    if (node.type.name === 'hardBreak') {
      count += 1
    }
    return true
  })
  return count
}

/** The number of lines of a single-block document (hard breaks + 1). */
export function countLines(doc: ProseNode): number {
  return countHardBreaks(doc) + 1
}

/**
 * Merges the blocks of a pasted slice into one run of inline content, with a
 * hard break between blocks, and drops everything past `room` breaks.
 */
export function mergeSliceIntoLines(
  slice: Slice,
  room: number,
  schema: Schema
): Slice {
  const inline: ProseNode[] = []
  const hardBreak = schema.nodes.hardBreak.create()
  let pendingBreak = false
  let breaksUsed = 0
  let full = false

  const pushBreak = () => {
    if (breaksUsed >= room) {
      full = true
      return
    }
    breaksUsed += 1
    inline.push(hardBreak)
  }

  const visit = (node: ProseNode) => {
    if (full) {
      return
    }
    if (node.isText) {
      if (pendingBreak && inline.length > 0) {
        pushBreak()
      }
      pendingBreak = false
      if (!full) {
        inline.push(node)
      }
    } else if (node.type.name === 'hardBreak') {
      pendingBreak = false
      if (inline.length > 0) {
        pushBreak()
      }
    } else if (node.isTextblock) {
      if (inline.length > 0) {
        pendingBreak = true
      }
      node.forEach(visit)
    } else if (!node.isLeaf) {
      node.forEach(visit)
    }
  }

  slice.content.forEach(visit)

  return new Slice(Fragment.from(inline), 0, 0)
}

/**
 * Restricted editor mode: Enter inserts a line break, pasted blocks are merged
 * into one block, and no edit may add more than `maxLines` lines.
 */
export function singleBlockBehavior(maxLines: number) {
  return Extension.create({
    name: 'singleBlockBehavior',
    priority: 1000,

    addKeyboardShortcuts() {
      const lineBreak = () => {
        this.editor.commands.setHardBreak()
        return true
      }
      return {
        Enter: lineBreak,
        'Shift-Enter': lineBreak,
        'Mod-Enter': lineBreak,
      }
    },

    addProseMirrorPlugins() {
      return [
        new Plugin({
          key: new PluginKey('singleBlockLineLimit'),
          props: {
            transformPasted: (slice, view) => {
              const { selection, doc } = view.state
              const replaced = countHardBreaks(
                doc.cut(selection.from, selection.to)
              )
              const room = maxLines - 1 - (countHardBreaks(doc) - replaced)
              return mergeSliceIntoLines(
                slice,
                Math.max(0, room),
                view.state.schema
              )
            },
          },
          // Backstop for every other way of adding a break.
          filterTransaction: (tr, state) => {
            if (!tr.docChanged) {
              return true
            }
            const next = countHardBreaks(tr.doc)
            return next <= maxLines - 1 || next <= countHardBreaks(state.doc)
          },
        }),
      ]
    },
  })
}
