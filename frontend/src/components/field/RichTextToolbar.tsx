import { useState, type ReactNode } from 'react'
import { useEditorState, type Editor } from '@tiptap/react'
import {
  Bold,
  ChevronDown,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Redo2,
  Undo2,
} from 'lucide-react'
import { Button } from '@/shadcn/components/ui/button.tsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shadcn/components/ui/dropdown-menu.tsx'
import { ButtonGroup } from '@/shadcn/components/ui/button-group.tsx'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/shadcn/components/ui/toggle-group.tsx'
import type { RichTextFeature, RichTextMark } from '@/lib/richText.ts'
import { RichTextLinkPopover } from './RichTextLinkPopover.tsx'

export function RichTextToolbar({
  editor,
  features,
}: {
  editor: Editor
  features: readonly RichTextFeature[]
}) {
  const [linkOpen, setLinkOpen] = useState(false)
  // The range the popover edits: the whole link under the cursor, or the
  // selection for a new link. Captured on open, as focus moves to the form.
  const [linkRange, setLinkRange] = useState<{
    from: number
    to: number
    text: string
    /** Text styles the new link text takes over, such as bold. */
    marks: RichTextMark[]
  }>({ from: 0, to: 0, text: '', marks: [] })
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      bulletList: e.isActive('bulletList'),
      orderedList: e.isActive('orderedList'),
      heading: e.isActive('heading'),
      link: e.isActive('link'),
      linkHref: (e.getAttributes('link').href as string | undefined) ?? '',
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  })
  const has = (feature: RichTextFeature) => features.includes(feature)

  const textStyles = [has('bold'), has('italic')].some(Boolean)

  const marks = [active.bold && 'bold', active.italic && 'italic'].filter(
    (m): m is string => typeof m === 'string'
  )
  const list = active.bulletList
    ? 'bulletList'
    : active.orderedList
      ? 'orderedList'
      : ''
  const blockLabel = active.h2
    ? 'Überschrift'
    : active.h3
      ? 'Zwischenüberschrift'
      : 'Absatz'

  const closeLinkPopover = () => {
    setLinkOpen(false)
    editor.commands.focus()
  }

  const openLinkPopover = () => {
    if (editor.isActive('link')) {
      editor.commands.extendMarkRange('link')
    }
    const { doc, selection, storedMarks } = editor.state
    const { $from, $to, from } = selection
    // A link stays within one paragraph; a wider selection is cut at its end.
    const to = $from.parent === $to.parent ? selection.to : $from.end()
    const marks =
      storedMarks ??
      (from === to ? $from.marks() : (doc.nodeAt(from)?.marks ?? []))
    setLinkRange({
      from,
      to,
      text: doc.textBetween(from, to, ' '),
      marks: marks
        .filter((mark) => mark.type.name !== 'link')
        .map((mark) => mark.toJSON() as RichTextMark),
    })
    setLinkOpen(true)
  }

  const sections: ReactNode[] = []

  sections.push(
    <ButtonGroup key="history" aria-label="Verlauf">
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label="Rückgängig"
        title="Rückgängig"
        disabled={!active.canUndo}
        onClick={() => editor.chain().focus().undo().run()}
      >
        <Undo2 />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label="Wiederholen"
        title="Wiederholen"
        disabled={!active.canRedo}
        onClick={() => editor.chain().focus().redo().run()}
      >
        <Redo2 />
      </Button>
    </ButtonGroup>
  )

  if (has('heading')) {
    sections.push(
      <DropdownMenu key="block">
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label="Absatzformat"
            title="Absatzformat"
            className="w-48 justify-between"
          >
            {blockLabel}
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem
            onSelect={() => editor.chain().focus().setParagraph().run()}
          >
            Absatz
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-xl font-semibold"
            onSelect={() =>
              editor.chain().focus().setHeading({ level: 2 }).run()
            }
          >
            Überschrift
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-lg font-semibold"
            onSelect={() =>
              editor.chain().focus().setHeading({ level: 3 }).run()
            }
          >
            Zwischenüberschrift
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  if (textStyles) {
    sections.push(
      <ToggleGroup
        key="marks"
        type="multiple"
        role="group"
        variant="outline"
        size="sm"
        spacing={1}
        value={marks}
        aria-label="Textstil"
      >
        {has('bold') && (
          <ToggleGroupItem
            value="bold"
            aria-label="Fett"
            title="Fett"
            disabled={active.heading}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold />
          </ToggleGroupItem>
        )}
        {has('italic') && (
          <ToggleGroupItem
            value="italic"
            aria-label="Kursiv"
            title="Kursiv"
            disabled={active.heading}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic />
          </ToggleGroupItem>
        )}
      </ToggleGroup>
    )
  }

  if (has('list')) {
    sections.push(
      <ToggleGroup
        key="lists"
        type="multiple"
        role="group"
        variant="outline"
        size="sm"
        value={list ? [list] : []}
        aria-label="Listen"
      >
        <ToggleGroupItem
          value="bulletList"
          aria-label="Aufzählung"
          title="Aufzählung"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List />
        </ToggleGroupItem>
        <ToggleGroupItem
          value="orderedList"
          aria-label="Nummerierte Liste"
          title="Nummerierte Liste"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered />
        </ToggleGroupItem>
      </ToggleGroup>
    )
  }

  if (has('link')) {
    sections.push(
      <ToggleGroup
        key="link"
        type="multiple"
        role="group"
        variant="outline"
        size="sm"
        value={active.link ? ['link'] : []}
        aria-label="Link"
      >
        <RichTextLinkPopover
          open={linkOpen}
          initialHref={active.linkHref}
          onOpenChange={(open) =>
            open ? setLinkOpen(true) : closeLinkPopover()
          }
          initialText={linkRange.text}
          onSubmit={(href, text) => {
            const { from, to } = linkRange
            const chain = editor.chain().focus()
            if (from !== to && text === linkRange.text) {
              // Same text: only set the link, keeping marks such as bold.
              chain.setTextSelection({ from, to }).setLink({ href }).run()
            } else {
              chain
                .insertContentAt(
                  { from, to },
                  {
                    type: 'text',
                    text,
                    marks: [
                      ...linkRange.marks,
                      { type: 'link', attrs: { href } },
                    ],
                  }
                )
                .run()
            }
            setLinkOpen(false)
          }}
          onRemove={() => {
            editor
              .chain()
              .focus()
              .setTextSelection({ from: linkRange.from, to: linkRange.to })
              .unsetLink()
              .run()
            setLinkOpen(false)
          }}
        >
          <ToggleGroupItem
            value="link"
            data-rich-text-link-button
            disabled={active.heading}
            aria-label="Link"
            title="Link"
            onClick={() => (linkOpen ? closeLinkPopover() : openLinkPopover())}
          >
            <LinkIcon />
          </ToggleGroupItem>
        </RichTextLinkPopover>
      </ToggleGroup>
    )
  }

  return (
    <div
      role="toolbar"
      aria-label="Textformatierung"
      className="flex flex-wrap items-center gap-2"
    >
      {sections}
    </div>
  )
}
