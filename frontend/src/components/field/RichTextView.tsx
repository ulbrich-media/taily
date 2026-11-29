import type { ReactNode } from 'react'
import { cn } from '@/shadcn/lib/utils'
import {
  isRichTextDoc,
  isRichTextEmpty,
  safeHref,
  type RichTextDoc,
  type RichTextMark,
  type RichTextNode,
} from '@/lib/richText'

function renderMarks(text: string, marks: RichTextMark[] = []): ReactNode {
  return marks.reduce<ReactNode>((children, mark, index) => {
    switch (mark.type) {
      case 'bold':
        return <strong key={index}>{children}</strong>
      case 'italic':
        return <em key={index}>{children}</em>
      case 'link': {
        const href = safeHref(mark.attrs?.href)
        return href ? (
          <a
            key={index}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            {children}
          </a>
        ) : (
          children
        )
      }
      default:
        return children
    }
  }, text)
}

function renderChildren(nodes: RichTextNode[] | undefined): ReactNode {
  return (nodes ?? []).map((node, index) => renderNode(node, index))
}

function renderNode(node: RichTextNode, key: number): ReactNode {
  switch (node.type) {
    case 'text':
      return <span key={key}>{renderMarks(node.text ?? '', node.marks)}</span>
    case 'paragraph':
      return <p key={key}>{renderChildren(node.content)}</p>
    case 'heading': {
      const level = node.attrs?.level
      return level === 3 ? (
        <h3 key={key}>{renderChildren(node.content)}</h3>
      ) : (
        <h2 key={key}>{renderChildren(node.content)}</h2>
      )
    }
    case 'bulletList':
      return <ul key={key}>{renderChildren(node.content)}</ul>
    case 'orderedList':
      return <ol key={key}>{renderChildren(node.content)}</ol>
    case 'listItem':
      return <li key={key}>{renderChildren(node.content)}</li>
    case 'hardBreak':
      return <br key={key} />
    default:
      // Unknown nodes are unwrapped to their content, never rendered as-is.
      return <span key={key}>{renderChildren(node.content)}</span>
  }
}

export interface RichTextViewProps {
  value: RichTextDoc | string | null | undefined
  className?: string
}

/**
 * Read-only rendering of a rich text document built from React elements.
 * No HTML is injected; links only allow http(s), mailto and tel.
 */
export function RichTextView({ value, className }: RichTextViewProps) {
  if (isRichTextEmpty(value) || !isRichTextDoc(value)) {
    return null
  }

  return (
    <div
      data-slot="rich-text-view"
      className={cn(
        'space-y-2 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5',
        className
      )}
    >
      {renderChildren(value.content)}
    </div>
  )
}
