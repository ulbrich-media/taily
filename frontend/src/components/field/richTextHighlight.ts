import { Mark } from '@tiptap/react'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    highlight: {
      /** Toggles the highlight mark on the selection. */
      toggleHighlight: () => ReturnType
    }
  }
}

/**
 * A plain highlight mark without attributes (no colour). Stored as
 * `{"type":"highlight"}`; the backend renders it as `<mark>`.
 */
export const Highlight = Mark.create({
  name: 'highlight',

  parseHTML() {
    return [{ tag: 'mark' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['mark', HTMLAttributes, 0]
  },

  addCommands() {
    return {
      toggleHighlight:
        () =>
        ({ commands }) =>
          commands.toggleMark(this.name),
    }
  },

  addKeyboardShortcuts() {
    return {
      'Mod-Shift-h': () => this.editor.commands.toggleHighlight(),
    }
  },
})
