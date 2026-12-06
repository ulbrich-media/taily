import { useState, type ReactElement } from 'react'
import { cn } from '@/shadcn/lib/utils'
import { useEditorState, type Editor } from '@tiptap/react'
import {
  Bold,
  ChevronDown,
  Code,
  Highlighter,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Redo2,
  Strikethrough,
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
import type { RichTextFeature } from '@/lib/richText.ts'
import {
  applyLink,
  getLinkTarget,
  removeLink,
  type LinkTarget,
} from './richTextLinkCommands.ts'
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
  const [linkTarget, setLinkTarget] = useState<LinkTarget | null>(null)
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'),
      highlight: e.isActive('highlight'),
      italic: e.isActive('italic'),
      strike: e.isActive('strike'),
      code: e.isActive('code'),
      blockquote: e.isActive('blockquote'),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      bulletList: e.isActive('bulletList'),
      orderedList: e.isActive('orderedList'),
      heading: e.isActive('heading'),
      link: e.isActive('link'),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  })
  const has = (feature: RichTextFeature) => features.includes(feature)

  const textStyles = [
    has('bold'),
    has('italic'),
    has('highlight'),
    has('strike'),
    has('code'),
  ].some(Boolean)

  const marks = [
    active.bold && 'bold',
    active.italic && 'italic',
    active.highlight && 'highlight',
    active.strike && 'strike',
    active.code && 'code',
  ].filter((m): m is string => typeof m === 'string')
  const list = active.bulletList
    ? 'bulletList'
    : active.orderedList
      ? 'orderedList'
      : ''
  const blockLabel = active.blockquote
    ? 'Zitat'
    : active.h2
      ? 'Überschrift'
      : active.h3
        ? 'Zwischenüberschrift'
        : 'Absatz'

  const closeLinkPopover = () => {
    setLinkOpen(false)
    editor.commands.focus()
  }

  const openLinkPopover = () => {
    setLinkTarget(getLinkTarget(editor))
    setLinkOpen(true)
  }

  const sections: ReactElement[] = []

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

  if (has('heading') || has('blockquote')) {
    // One choice per block: a paragraph or heading leaves a quote, and the
    // quote wraps the current block.
    const toTextBlock = () => {
      const chain = editor.chain().focus()
      return active.blockquote ? chain.lift('blockquote') : chain
    }
    sections.push(
      <DropdownMenu key="block">
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label="Absatzformat"
            title="Absatzformat"
            className="w-full justify-between sm:w-48"
          >
            {blockLabel}
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onSelect={() => toTextBlock().setParagraph().run()}>
            Absatz
          </DropdownMenuItem>
          {has('heading') && (
            <DropdownMenuItem
              className="text-xl font-semibold"
              onSelect={() => toTextBlock().setHeading({ level: 2 }).run()}
            >
              Überschrift
            </DropdownMenuItem>
          )}
          {has('heading') && (
            <DropdownMenuItem
              className="text-lg font-semibold"
              onSelect={() => toTextBlock().setHeading({ level: 3 }).run()}
            >
              Zwischenüberschrift
            </DropdownMenuItem>
          )}
          {has('blockquote') && (
            <DropdownMenuItem
              onSelect={() => editor.chain().focus().setBlockquote().run()}
            >
              Zitat
            </DropdownMenuItem>
          )}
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
        {has('highlight') && (
          <ToggleGroupItem
            value="highlight"
            aria-label="Markieren"
            title="Markieren"
            disabled={active.heading}
            onClick={() => editor.chain().focus().toggleHighlight().run()}
          >
            <Highlighter />
          </ToggleGroupItem>
        )}
        {has('strike') && (
          <ToggleGroupItem
            value="strike"
            aria-label="Durchgestrichen"
            title="Durchgestrichen"
            disabled={active.heading}
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <Strikethrough />
          </ToggleGroupItem>
        )}
        {has('code') && (
          <ToggleGroupItem
            value="code"
            aria-label="Code"
            title="Code"
            disabled={active.heading}
            onClick={() => editor.chain().focus().toggleCode().run()}
          >
            <Code />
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
          initialHref={linkTarget?.href ?? ''}
          initialText={linkTarget?.text ?? ''}
          onOpenChange={(open) =>
            open ? setLinkOpen(true) : closeLinkPopover()
          }
          onSubmit={(href, text) => {
            if (linkTarget) {
              applyLink(editor, linkTarget, href, text)
            }
            setLinkOpen(false)
          }}
          onRemove={() => {
            if (linkTarget) {
              removeLink(editor, linkTarget)
            }
            setLinkOpen(false)
          }}
        >
          <ToggleGroupItem
            value="link"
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

  if (has('horizontalRule')) {
    sections.push(
      <ButtonGroup key="blocks" aria-label="Blöcke">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="Trennlinie"
          title="Trennlinie"
          // The sanitizer drops a rule nested in a quote or list item.
          disabled={
            active.blockquote || active.bulletList || active.orderedList
          }
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        >
          <Minus />
        </Button>
      </ButtonGroup>
    )
  }

  return (
    <div
      role="toolbar"
      aria-label="Textformatierung"
      className="flex flex-wrap items-center gap-2 py-1 sticky top-[5.5rem] z-40"
    >
      {sections.map((section) => (
        // Opaque backing in the card colour: translucent or disabled (opacity)
        // controls would otherwise show the content scrolling underneath the
        // sticky toolbar. Every section is an attached group, so the backing
        // has exactly the group's shape and never shows between controls.
        <div
          key={section.key}
          className={cn(
            'rounded-md bg-card',
            section.key === 'block' && 'w-full sm:w-auto'
          )}
        >
          {section}
        </div>
      ))}
    </div>
  )
}
