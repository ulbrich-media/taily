import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RichTextView } from './RichTextView'
import type { RichTextDoc } from '@/lib/richText'

const doc = (content: RichTextDoc['content']): RichTextDoc => ({
  type: 'doc',
  content,
})

describe('RichTextView', () => {
  it('renders nothing for empty values', () => {
    const { container } = render(<RichTextView value={null} />)
    expect(container).toBeEmptyDOMElement()
    const { container: second } = render(
      <RichTextView value={doc([{ type: 'paragraph' }])} />
    )
    expect(second).toBeEmptyDOMElement()
  })

  it('renders a highlight as the body text mark', () => {
    const { container } = render(
      <RichTextView
        value={doc([
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'markiert',
                marks: [{ type: 'highlight' }],
              },
            ],
          },
        ])}
      />
    )

    const mark = container.querySelector('mark')
    expect(mark).toHaveTextContent('markiert')
    expect(mark).toHaveClass('underline', 'decoration-primary')
  })

  it('renders formatting, headings and lists', () => {
    render(
      <RichTextView
        value={doc([
          {
            type: 'heading',
            attrs: { level: 2 },
            content: [{ type: 'text', text: 'Titel' }],
          },
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'fett',
                marks: [{ type: 'bold' }],
              },
              { type: 'hardBreak' },
              { type: 'text', text: 'kursiv', marks: [{ type: 'italic' }] },
            ],
          },
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Eins' }],
                  },
                ],
              },
            ],
          },
        ])}
      />
    )

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Titel')
    expect(screen.getByText('fett').closest('strong')).not.toBeNull()
    expect(screen.getByText('kursiv').closest('em')).not.toBeNull()
    expect(screen.getByRole('listitem')).toHaveTextContent('Eins')
  })

  describe('headings', () => {
    const headings = doc([
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [{ type: 'text', text: 'Zwei' }],
      },
      {
        type: 'heading',
        attrs: { level: 3 },
        content: [{ type: 'text', text: 'Drei' }],
      },
    ])

    it('renders larger h2/h3 in the page variant', () => {
      render(<RichTextView value={headings} />)
      expect(screen.getByRole('heading', { level: 2 })).toHaveClass('text-2xl')
      expect(screen.getByRole('heading', { level: 3 })).toHaveClass('text-xl')
    })

    it('shifts levels and shrinks sizes in the card variant', () => {
      render(<RichTextView value={headings} variant="card" />)
      expect(screen.queryByRole('heading', { level: 2 })).toBeNull()
      expect(screen.getByRole('heading', { level: 3 })).toHaveClass('text-base')
      expect(screen.getByRole('heading', { level: 4 })).toHaveClass('text-sm')
    })

    it('clamps the level at 6', () => {
      render(<RichTextView value={headings} headingLevelOffset={9} />)
      expect(screen.getAllByRole('heading', { level: 6 })).toHaveLength(2)
    })
  })

  it('renders strike, code, quotes and rules', () => {
    const { container } = render(
      <RichTextView
        value={doc([
          {
            type: 'paragraph',
            content: [
              { type: 'text', text: 'alt', marks: [{ type: 'strike' }] },
              { type: 'text', text: 'DE12', marks: [{ type: 'code' }] },
            ],
          },
          {
            type: 'blockquote',
            content: [
              { type: 'paragraph', content: [{ type: 'text', text: 'Zitat' }] },
            ],
          },
          { type: 'horizontalRule' },
        ])}
      />
    )

    expect(screen.getByText('alt').closest('s')).not.toBeNull()
    expect(screen.getByText('DE12').closest('code')).not.toBeNull()
    expect(screen.getByText('Zitat').closest('blockquote')).not.toBeNull()
    expect(container.querySelector('hr')).not.toBeNull()
  })

  it('renders safe links with rel noopener noreferrer', () => {
    render(
      <RichTextView
        value={doc([
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'Mail',
                marks: [
                  { type: 'link', attrs: { href: 'mailto:a@example.org' } },
                ],
              },
            ],
          },
        ])}
      />
    )

    const link = screen.getByRole('link', { name: 'Mail' })
    expect(link).toHaveAttribute('href', 'mailto:a@example.org')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('does not render unsafe hrefs, scripts or HTML', () => {
    const { container } = render(
      <RichTextView
        value={doc([
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'böse',
                marks: [
                  { type: 'link', attrs: { href: 'javascript:alert(1)' } },
                ],
              },
              { type: 'text', text: '<script>alert(1)</script>' },
            ],
          },
          {
            type: 'script',
            content: [{ type: 'text', text: 'unwrapped' }],
          },
        ])}
      />
    )

    expect(screen.queryByRole('link')).toBeNull()
    expect(container.querySelector('script')).toBeNull()
    expect(container.querySelector('a')).toBeNull()
    expect(container).toHaveTextContent('<script>alert(1)</script>')
    expect(container).toHaveTextContent('unwrapped')
  })
})
