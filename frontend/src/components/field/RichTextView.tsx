import type { ReactNode } from 'react'
import { cn } from '@/shadcn/lib/utils'
import { Mark } from '@/components/typo/mark'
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
      case 'highlight':
        return <Mark key={index}>{children}</Mark>
      case 'italic':
        return <em key={index}>{children}</em>
      case 'strike':
        return <s key={index}>{children}</s>
      case 'code':
        return <code key={index}>{children}</code>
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

export type RichTextViewVariant = 'page' | 'card'

interface RenderContext {
  variant: RichTextViewVariant
  headingLevelOffset: number
}

const HEADING_BASE = 'font-semibold first:mt-0 print:break-after-avoid'

const HEADING_CLASSES: Record<RichTextViewVariant, Record<2 | 3, string>> = {
  page: {
    2: cn(HEADING_BASE, 'mt-5 mb-2 text-2xl'),
    3: cn(HEADING_BASE, 'mt-4 mb-2 text-xl'),
  },
  card: {
    2: cn(HEADING_BASE, 'mt-3 mb-1 text-base'),
    3: cn(HEADING_BASE, 'mt-3 mb-1 text-sm'),
  },
}

const DEFAULT_OFFSET: Record<RichTextViewVariant, number> = { page: 0, card: 1 }

function renderChildren(
  nodes: RichTextNode[] | undefined,
  ctx: RenderContext
): ReactNode {
  return (nodes ?? []).map((node, index) => renderNode(node, index, ctx))
}

function renderNode(
  node: RichTextNode,
  key: number,
  ctx: RenderContext
): ReactNode {
  switch (node.type) {
    case 'text':
      return <span key={key}>{renderMarks(node.text ?? '', node.marks)}</span>
    case 'paragraph':
      return <p key={key}>{renderChildren(node.content, ctx)}</p>
    case 'heading': {
      const level = node.attrs?.level === 3 ? 3 : 2
      const Tag = `h${Math.min(6, level + ctx.headingLevelOffset)}` as
        'h2' | 'h3' | 'h4' | 'h5' | 'h6'
      return (
        <Tag key={key} className={HEADING_CLASSES[ctx.variant][level]}>
          {renderChildren(node.content, ctx)}
        </Tag>
      )
    }
    case 'bulletList':
      return <ul key={key}>{renderChildren(node.content, ctx)}</ul>
    case 'orderedList':
      return <ol key={key}>{renderChildren(node.content, ctx)}</ol>
    case 'listItem':
      return <li key={key}>{renderChildren(node.content, ctx)}</li>
    case 'blockquote':
      return (
        <blockquote key={key}>{renderChildren(node.content, ctx)}</blockquote>
      )
    case 'horizontalRule':
      return <hr key={key} />
    case 'hardBreak':
      return <br key={key} />
    default:
      // Unknown nodes are unwrapped to their content, never rendered as-is.
      return <span key={key}>{renderChildren(node.content, ctx)}</span>
  }
}

export interface RichTextViewProps {
  value: RichTextDoc | string | null | undefined
  className?: string
  /** `page` for full pages, `card` for compact contexts such as cards and dialogs. */
  variant?: RichTextViewVariant
  /** Added to the stored heading level (2/3) to get the rendered tag; clamped to h6. */
  headingLevelOffset?: number
}

/**
 * Read-only rendering of a rich text document built from React elements.
 * No HTML is injected; links only allow http(s), mailto and tel.
 */
export function RichTextView({
  value,
  className,
  variant = 'page',
  headingLevelOffset,
}: RichTextViewProps) {
  if (isRichTextEmpty(value) || !isRichTextDoc(value)) {
    return null
  }

  const ctx: RenderContext = {
    variant,
    headingLevelOffset: headingLevelOffset ?? DEFAULT_OFFSET[variant],
  }

  return (
    <div
      data-slot="rich-text-view"
      className={cn(
        'space-y-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:space-y-0 [&_li+li]:mt-1 [&_s]:line-through [&_code]:rounded [&_code]:bg-foreground/10 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.9em] [&_blockquote]:border-l-4 [&_blockquote]:border-foreground/30 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_blockquote]:space-y-2 [&_hr]:my-4 [&_hr]:border-foreground/30',
        className
      )}
    >
      {renderChildren(value.content, ctx)}
    </div>
  )
}
