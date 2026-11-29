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
import { Separator } from '@/shadcn/components/ui/separator.tsx'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/shadcn/components/ui/toggle-group.tsx'
import type { RichTextFeature } from '@/lib/richText.ts'
import { RichTextLinkDialog } from './RichTextLinkDialog.tsx'

function ToolbarDivider() {
  return (
    <Separator
      orientation="vertical"
      className="mx-1 data-[orientation=vertical]:h-6"
    />
  )
}

export function RichTextToolbar({
  editor,
  features,
}: {
  editor: Editor
  features: readonly RichTextFeature[]
}) {
  const [linkOpen, setLinkOpen] = useState(false)
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      bulletList: e.isActive('bulletList'),
      orderedList: e.isActive('orderedList'),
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
    ? 'Überschrift 2'
    : active.h3
      ? 'Überschrift 3'
      : 'Paragraph'

  const sections: ReactNode[] = []

  sections.push(
    <div key="history" className="flex items-center gap-0.5">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted"
        aria-label="Rückgängig"
        title="Rückgängig"
        disabled={!active.canUndo}
        onClick={() => editor.chain().focus().undo().run()}
      >
        <Undo2 />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted"
        aria-label="Wiederholen"
        title="Wiederholen"
        disabled={!active.canRedo}
        onClick={() => editor.chain().focus().redo().run()}
      >
        <Redo2 />
      </Button>
    </div>
  )

  if (has('heading')) {
    sections.push(
      <DropdownMenu key="block">
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Absatzformat"
            title="Absatzformat"
            className="w-36 justify-between hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted"
          >
            {blockLabel}
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem
            onSelect={() => editor.chain().focus().setParagraph().run()}
          >
            Paragraph
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() =>
              editor.chain().focus().setHeading({ level: 2 }).run()
            }
          >
            Überschrift 2
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() =>
              editor.chain().focus().setHeading({ level: 3 }).run()
            }
          >
            Überschrift 3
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
        size="sm"
        value={marks}
        aria-label="Textstil"
      >
        {has('bold') && (
          <ToggleGroupItem
            value="bold"
            aria-label="Fett"
            title="Fett"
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
        size="sm"
        value={active.link ? ['link'] : []}
        aria-label="Link"
      >
        <ToggleGroupItem
          value="link"
          aria-label="Link"
          title="Link"
          onClick={() => setLinkOpen(true)}
        >
          <LinkIcon />
        </ToggleGroupItem>
      </ToggleGroup>
    )
  }

  const closeLinkDialog = () => {
    setLinkOpen(false)
    editor.commands.focus()
  }

  return (
    <div
      role="toolbar"
      aria-label="Textformatierung"
      className="flex flex-wrap items-center gap-1 border-b border-border p-1"
    >
      {sections.map((section, index) => (
        <div key={index} className="flex items-center gap-1">
          {index > 0 && <ToolbarDivider />}
          {section}
        </div>
      ))}
      {has('link') && (
        <RichTextLinkDialog
          open={linkOpen}
          initialHref={active.linkHref}
          onOpenChange={(open) =>
            open ? setLinkOpen(true) : closeLinkDialog()
          }
          onSubmit={(href) => {
            editor
              .chain()
              .focus()
              .extendMarkRange('link')
              .setLink({ href })
              .run()
            setLinkOpen(false)
          }}
          onRemove={() => {
            editor.chain().focus().extendMarkRange('link').unsetLink().run()
            setLinkOpen(false)
          }}
        />
      )}
    </div>
  )
}
