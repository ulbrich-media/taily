import { useEffect, useMemo } from 'react'
import type { FieldPath, FieldValues } from 'react-hook-form'
import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
} from '@tiptap/react'
import Heading from '@tiptap/extension-heading'
import StarterKit from '@tiptap/starter-kit'
import {
  FormFieldWrapper,
  type FormFieldWrapperProps,
} from '@/components/form/FormFieldWrapper.tsx'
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
import { RichTextToolbar } from './RichTextToolbar.tsx'
import { Highlight } from './richTextHighlight.ts'
import {
  SingleBlockDocument,
  countLines,
  singleBlockBehavior,
} from './richTextSingleBlock.ts'

export interface RichTextEditorProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
> extends Omit<
  FormFieldWrapperProps<TFieldValues, TName, TTransformedValues>,
  'render'
> {
  features: readonly RichTextFeature[]
  /**
   * Restricted mode (letterhead columns): one block, Enter adds a line break
   * and no more than this many lines can be entered.
   */
  maxLines?: number
}

/**
 * Headings carry no marks: they are bold already, and links belong in the
 * text. The schema enforces this for typing, paste and block changes alike.
 */
const PlainHeading = Heading.extend({ marks: '' })

function buildExtensions(
  features: readonly RichTextFeature[],
  maxLines: number | undefined
) {
  const has = (feature: RichTextFeature) => features.includes(feature)
  const singleBlock = maxLines !== undefined

  return [
    ...(singleBlock
      ? [SingleBlockDocument, singleBlockBehavior(maxLines)]
      : []),
    StarterKit.configure({
      ...(singleBlock ? { document: false as const } : {}),
      bold: has('bold') ? {} : false,
      italic: has('italic') ? {} : false,
      heading: false,
      bulletList: has('list') ? {} : false,
      orderedList: has('list') ? {} : false,
      listItem: has('list') ? {} : false,
      listKeymap: has('list') ? {} : false,
      link: has('link')
        ? {
            openOnClick: false,
            autolink: false,
            defaultProtocol: 'https',
            protocols: ['http', 'https', 'mailto', 'tel'],
            isAllowedUri: (url: string) => safeHref(url) !== null,
          }
        : false,
      blockquote: has('blockquote') ? {} : false,
      code: has('code') ? {} : false,
      codeBlock: false,
      horizontalRule: has('horizontalRule') ? {} : false,
      strike: has('strike') ? {} : false,
      underline: false,
    }),
    ...(has('highlight') ? [Highlight] : []),
    ...(has('heading')
      ? [PlainHeading.configure({ levels: [...RICH_TEXT_HEADING_LEVELS] })]
      : []),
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

interface EditorBodyProps {
  id: string
  value: unknown
  features: readonly RichTextFeature[]
  maxLines?: number
  invalid: boolean
  onChange: (value: RichTextValue) => void
  onBlur: () => void
}

function LineCounter({
  editor,
  maxLines,
}: {
  editor: Editor
  maxLines: number
}) {
  const lines = useEditorState({
    editor,
    selector: ({ editor: e }) => countLines(e.state.doc),
  })

  return (
    <p
      className="text-xs text-muted-foreground"
      aria-live="polite"
      data-testid="line-counter"
    >
      {lines} von {maxLines} Zeilen
    </p>
  )
}

function EditorBody({
  id,
  value,
  features,
  maxLines,
  invalid,
  onChange,
  onBlur,
}: EditorBodyProps) {
  const extensions = useMemo(
    () => buildExtensions(features, maxLines),
    [features, maxLines]
  )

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
          maxLines === undefined ? 'min-h-80' : 'min-h-28',
          'px-3 py-2 text-base outline-none [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_li_p]:my-0 [&_li+li]:mt-1 [&_a]:underline [&_s]:line-through [&_mark]:bg-inherit [&_mark]:underline [&_mark]:decoration-primary [&_mark]:decoration-2 [&_mark]:decoration-solid [&_mark]:text-current/75 [&_code]:rounded [&_code]:bg-foreground/10 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.9em] [&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-foreground/30 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_hr]:my-4 [&_hr]:border-foreground/30 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0'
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
    <div className="grid w-full gap-2">
      <div className="grid gap-1">
        <RichTextToolbar editor={editor} features={features} />
        <div
          className={cn(
            'w-full rounded-md border border-border bg-input shadow-xs transition-[color,box-shadow] dark:bg-input/30 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50',
            invalid &&
              'border-destructive focus-within:border-destructive focus-within:ring-destructive/20 dark:focus-within:ring-destructive/40'
          )}
        >
          <EditorContent editor={editor} />
        </div>
      </div>
      {maxLines !== undefined && (
        <LineCounter editor={editor} maxLines={maxLines} />
      )}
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
  maxLines,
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
          maxLines={maxLines}
          invalid={fieldState.invalid}
          onChange={field.onChange}
          onBlur={field.onBlur}
        />
      )}
    />
  )
}
