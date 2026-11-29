import type { Editor } from '@tiptap/react'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import type { RichTextMark } from '@/lib/richText.ts'

/** The text a link popover edits, captured when it opens. */
export interface LinkTarget {
  from: number
  to: number
  /** The visible text of the link, or the selected text for a new one. */
  text: string
  href: string
  /** Text styles a replaced link text takes over, such as bold. */
  marks: RichTextMark[]
  /** The document the positions belong to. */
  doc: ProseMirrorNode
}

/**
 * The whole link under the cursor, or the selection for a new link. A
 * selection across paragraphs is cut at the end of the first one, as a link
 * stays within one paragraph.
 */
export function getLinkTarget(editor: Editor): LinkTarget {
  if (editor.isActive('link')) {
    editor.commands.extendMarkRange('link')
  }
  const { doc, selection, storedMarks } = editor.state
  const { $from, $to, from } = selection
  const to = $from.parent === $to.parent ? selection.to : $from.end()
  const marks =
    storedMarks ??
    (from === to ? $from.marks() : (doc.nodeAt(from)?.marks ?? []))

  return {
    from,
    to,
    text: doc.textBetween(from, to, ' '),
    href: (editor.getAttributes('link').href as string | undefined) ?? '',
    marks: marks
      .filter((mark) => mark.type.name !== 'link')
      .map((mark) => mark.toJSON() as RichTextMark),
    doc,
  }
}

/** Whether the target still points into the editor's current document. */
function isCurrent(editor: Editor, target: LinkTarget): boolean {
  return editor.state.doc === target.doc
}

/**
 * Links the target to `href`, showing `text`. Unchanged text only gets the
 * link, keeping its styles; changed text replaces the target. Does nothing,
 * and returns false, when the document changed since the target was taken.
 */
export function applyLink(
  editor: Editor,
  target: LinkTarget,
  href: string,
  text: string
): boolean {
  if (!isCurrent(editor, target)) {
    return false
  }
  const { from, to } = target
  const chain = editor.chain().focus()
  if (from !== to && text === target.text) {
    return chain.setTextSelection({ from, to }).setLink({ href }).run()
  }
  return chain
    .insertContentAt(
      { from, to },
      {
        type: 'text',
        text,
        marks: [...target.marks, { type: 'link', attrs: { href } }],
      }
    )
    .run()
}

/** Removes the link from the target; see `applyLink` for a changed document. */
export function removeLink(editor: Editor, target: LinkTarget): boolean {
  if (!isCurrent(editor, target)) {
    return false
  }
  return editor
    .chain()
    .focus()
    .setTextSelection({ from: target.from, to: target.to })
    .unsetLink()
    .run()
}
