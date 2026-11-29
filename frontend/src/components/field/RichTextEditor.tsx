import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { FieldPath, FieldValues } from 'react-hook-form'
import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
} from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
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
import {
  FormFieldWrapper,
  type FormFieldWrapperProps,
} from '@/components/form/FormFieldWrapper.tsx'
import { Button } from '@/shadcn/components/ui/button.tsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shadcn/components/ui/dialog.tsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shadcn/components/ui/dropdown-menu.tsx'
import { Input } from '@/shadcn/components/ui/input.tsx'
import { Field, FieldError, FieldLabel } from '@/shadcn/components/ui/field.tsx'
import { Separator } from '@/shadcn/components/ui/separator.tsx'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/shadcn/components/ui/toggle-group.tsx'
import { cn } from '@/shadcn/lib/utils.ts'
import {
  RICH_TEXT_HEADING_LEVELS,
  isRichTextDoc,
  isRichTextEmpty,
  safeHref,
  type RichTextDoc,
  type RichTextFeature,
  type RichTextValue,
} from '@/lib/richText.ts'

export interface RichTextEditorProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
> extends Omit<
  FormFieldWrapperProps<TFieldValues, TName, TTransformedValues>,
  'render'
> {
  features: readonly RichTextFeature[]
  // Minimum height of the writing area, as a Tailwind class.
  minHeightClass?: string
}

function buildExtensions(features: readonly RichTextFeature[]) {
  const has = (feature: RichTextFeature) => features.includes(feature)

  return [
    StarterKit.configure({
      bold: has('bold') ? {} : false,
      italic: has('italic') ? {} : false,
      heading: has('heading')
        ? { levels: [...RICH_TEXT_HEADING_LEVELS] }
        : false,
      bulletList: has('list') ? {} : false,
      orderedList: has('list') ? {} : false,
      listItem: has('list') ? {} : false,
      listKeymap: has('list') ? {} : false,
      link: has('link')
        ? {
            openOnClick: false,
            autolink: false,
            defaultProtocol: 'https',
            protocols: ['http', 'https', 'mailto'],
            isAllowedUri: (url: string) => safeHref(url) !== null,
          }
        : false,
      blockquote: false,
      code: false,
      codeBlock: false,
      horizontalRule: false,
      strike: false,
      underline: false,
    }),
  ]
}

function toContent(value: unknown): RichTextDoc | '' {
  return isRichTextDoc(value) ? value : ''
}

/** The form value for the editor's current content. */
function toFormValue(editor: Editor): RichTextValue {
  return editor.isEmpty || isRichTextEmpty(editor.getJSON() as RichTextDoc)
    ? ''
    : (editor.getJSON() as RichTextDoc)
}

function ToolbarDivider() {
  return (
    <Separator
      orientation="vertical"
      className="mx-1 data-[orientation=vertical]:h-6"
    />
  )
}

function LinkDialog({
  open,
  initialHref,
  onOpenChange,
  onSubmit,
  onRemove,
}: {
  open: boolean
  initialHref: string
  onOpenChange: (open: boolean) => void
  onSubmit: (href: string) => void
  onRemove: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <LinkForm
          initialHref={initialHref}
          onCancel={() => onOpenChange(false)}
          onSubmit={onSubmit}
          onRemove={onRemove}
        />
      </DialogContent>
    </Dialog>
  )
}

// Mounted anew each time the dialog opens, so its state starts fresh.
function LinkForm({
  initialHref,
  onCancel,
  onSubmit,
  onRemove,
}: {
  initialHref: string
  onCancel: () => void
  onSubmit: (href: string) => void
  onRemove: () => void
}) {
  const [value, setValue] = useState(initialHref)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // The dialog is portaled, but React still bubbles events to the outer form.
    event.stopPropagation()
    const href = safeHref(value)
    if (!href) {
      setError('Bitte eine gültige Adresse (https://… oder mailto:…) eingeben.')
      return
    }
    onSubmit(href)
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
        <DialogHeader>
          <DialogTitle>Link</DialogTitle>
          <DialogDescription>
            Adresse des Links (https://… oder mailto:…)
          </DialogDescription>
        </DialogHeader>
        <Field data-invalid={error !== null}>
          <FieldLabel htmlFor="rich-text-link-href">Adresse</FieldLabel>
          <Input
            id="rich-text-link-href"
            type="text"
            inputMode="url"
            autoComplete="off"
            value={value}
            aria-invalid={error !== null}
            onChange={(e) => {
              setValue(e.target.value)
              setError(null)
            }}
          />
          {error && <FieldError errors={[{ message: error }]} />}
        </Field>
        <DialogFooter>
          {initialHref && (
            <Button
              type="button"
              variant="outline"
              className="sm:mr-auto"
              onClick={onRemove}
            >
              Link entfernen
            </Button>
          )}
          <Button type="button" variant="outline" onClick={onCancel}>
            Abbrechen
          </Button>
          <Button type="submit">Übernehmen</Button>
        </DialogFooter>
      </form>
    </>
  )
}

function Toolbar({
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
      : 'Absatz'

  const sections: React.ReactNode[] = []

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
            Absatz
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
        <LinkDialog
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

interface EditorBodyProps {
  id: string
  value: unknown
  features: readonly RichTextFeature[]
  invalid: boolean
  minHeightClass: string
  onChange: (value: RichTextValue) => void
  onBlur: () => void
}

function EditorBody({
  id,
  value,
  features,
  invalid,
  minHeightClass,
  onChange,
  onBlur,
}: EditorBodyProps) {
  const extensions = useMemo(() => buildExtensions(features), [features])

  const editor = useEditor({
    extensions,
    content: toContent(value),
    editorProps: {
      attributes: {
        id,
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-invalid': String(invalid),
        class: cn(
          'px-3 py-2 text-base outline-none [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline [&>*:first-child]:mt-0 [&>*:last-child]:mb-0',
          minHeightClass
        ),
      },
    },
    onUpdate: ({ editor: e }) => onChange(toFormValue(e)),
    onBlur,
  })

  // Follow outside changes, such as a form reset.
  useEffect(() => {
    if (!editor) {
      return
    }
    const current = toFormValue(editor)
    const next = toContent(value)
    if (JSON.stringify(current) !== JSON.stringify(next)) {
      editor.commands.setContent(next, { emitUpdate: false })
    }
  }, [editor, value])

  if (!editor) {
    return null
  }

  return (
    <div
      className={cn(
        'w-full rounded-md border border-border bg-input dark:bg-input/30 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
        invalid && 'border-destructive'
      )}
    >
      <Toolbar editor={editor} features={features} />
      <EditorContent editor={editor} />
    </div>
  )
}

/**
 * A rich text field. The form value is the Tiptap JSON document, or '' when
 * the editor is empty. `features` limits both the toolbar and what can be
 * typed; it must match the feature set the API allows for the field.
 */
export function RichTextEditor<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
>({
  features,
  minHeightClass = 'min-h-32',
  ...props
}: RichTextEditorProps<TFieldValues, TName, TTransformedValues>) {
  return (
    <FormFieldWrapper
      {...props}
      render={({ field, fieldState }) => (
        <EditorBody
          id={field.name}
          value={field.value}
          features={features}
          invalid={fieldState.invalid}
          minHeightClass={minHeightClass}
          onChange={field.onChange}
          onBlur={field.onBlur}
        />
      )}
    />
  )
}
