import { useEffect, useMemo } from 'react'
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
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
} from 'lucide-react'
import {
  FormFieldWrapper,
  type FormFieldWrapperProps,
} from '@/components/form/FormFieldWrapper.tsx'
import { Toggle } from '@/shadcn/components/ui/toggle.tsx'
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

function ToolbarButton({
  label,
  pressed,
  disabled,
  onPressedChange,
  children,
}: {
  label: string
  pressed: boolean
  disabled?: boolean
  onPressedChange: () => void
  children: React.ReactNode
}) {
  return (
    <Toggle
      type="button"
      size="sm"
      aria-label={label}
      title={label}
      pressed={pressed}
      disabled={disabled}
      onPressedChange={onPressedChange}
    >
      {children}
    </Toggle>
  )
}

function Toolbar({
  editor,
  features,
}: {
  editor: Editor
  features: readonly RichTextFeature[]
}) {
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
    }),
  })
  const has = (feature: RichTextFeature) => features.includes(feature)

  const toggleLink = () => {
    if (editor.isActive('link')) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    const input = window.prompt('Adresse des Links (https://… oder mailto:…)')
    const href = input === null ? null : safeHref(input)
    if (href) {
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
    }
  }

  return (
    <div
      role="toolbar"
      aria-label="Textformatierung"
      className="flex flex-wrap gap-1 border-b border-border p-1"
    >
      {has('bold') && (
        <ToolbarButton
          label="Fett"
          pressed={active.bold}
          onPressedChange={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold />
        </ToolbarButton>
      )}
      {has('italic') && (
        <ToolbarButton
          label="Kursiv"
          pressed={active.italic}
          onPressedChange={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic />
        </ToolbarButton>
      )}
      {has('heading') && (
        <>
          <ToolbarButton
            label="Überschrift 2"
            pressed={active.h2}
            onPressedChange={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <Heading2 />
          </ToolbarButton>
          <ToolbarButton
            label="Überschrift 3"
            pressed={active.h3}
            onPressedChange={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            <Heading3 />
          </ToolbarButton>
        </>
      )}
      {has('list') && (
        <>
          <ToolbarButton
            label="Aufzählung"
            pressed={active.bulletList}
            onPressedChange={() =>
              editor.chain().focus().toggleBulletList().run()
            }
          >
            <List />
          </ToolbarButton>
          <ToolbarButton
            label="Nummerierte Liste"
            pressed={active.orderedList}
            onPressedChange={() =>
              editor.chain().focus().toggleOrderedList().run()
            }
          >
            <ListOrdered />
          </ToolbarButton>
        </>
      )}
      {has('link') && (
        <ToolbarButton
          label="Link"
          pressed={active.link}
          onPressedChange={toggleLink}
        >
          <LinkIcon />
        </ToolbarButton>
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
          'px-3 py-2 text-base outline-none md:text-sm [&_h2]:text-base [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline',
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
