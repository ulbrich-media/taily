import { useEffect } from 'react'
import { beforeAll, describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm, useWatch, type Control } from 'react-hook-form'
import { RichTextEditor } from './RichTextEditor'
import { richTextProfiles, type RichTextValue } from '@/lib/richText'
import type { RichTextFeature } from '@/lib/richText'

// jsdom lacks the layout APIs ProseMirror asks for.
beforeAll(() => {
  const rect = {
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: 0,
    height: 0,
    toJSON: () => ({}),
  }
  Range.prototype.getClientRects = () =>
    ({
      length: 0,
      item: () => null,
      [Symbol.iterator]: [][Symbol.iterator],
    }) as unknown as DOMRectList
  Range.prototype.getBoundingClientRect = () => rect as DOMRect
  Element.prototype.getClientRects = () =>
    ({
      length: 0,
      item: () => null,
      [Symbol.iterator]: [][Symbol.iterator],
    }) as unknown as DOMRectList
  document.elementFromPoint = () => null
  // Radix popovers measure themselves.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

interface FormData {
  text: RichTextValue
}

let latest: RichTextValue | undefined

function Harness({
  features,
  initial = '',
}: {
  features: readonly RichTextFeature[]
  initial?: RichTextValue
}) {
  const form = useForm<FormData>({ defaultValues: { text: initial } })
  return (
    <>
      <RichTextEditor
        name="text"
        control={form.control}
        label="Text"
        features={features}
      />
      <Observer control={form.control} />
    </>
  )
}

// The editor may append an empty paragraph, so tests look at the first block.
const firstBlock = () =>
  typeof latest === 'object' ? latest.content?.[0] : undefined

function Observer({ control }: { control: Control<FormData> }) {
  const value = useWatch({ control, name: 'text' })
  useEffect(() => {
    latest = value
  }, [value])
  return null
}

describe('RichTextEditor', () => {
  it('shows only the toolbar buttons of the given features', async () => {
    const { unmount } = render(<Harness features={richTextProfiles.print} />)
    await screen.findByRole('toolbar')

    expect(screen.getByRole('button', { name: 'Fett' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Kursiv' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Absatzformat' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Rückgängig' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Aufzählung' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Nummerierte Liste' })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Link' })).toBeInTheDocument()
    for (const name of ['Durchgestrichen', 'Code', 'Trennlinie']) {
      expect(screen.queryByRole('button', { name })).toBeNull()
    }
    unmount()

    render(<Harness features={richTextProfiles.embedded} />)
    await screen.findByRole('toolbar')
    expect(screen.getByRole('button', { name: 'Link' })).toBeInTheDocument()
    for (const name of ['Durchgestrichen', 'Code', 'Trennlinie']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument()
    }
    // Without headings the block menu only offers paragraph and quote.
    await userEvent.click(screen.getByRole('button', { name: 'Absatzformat' }))
    expect(screen.getByRole('menuitem', { name: 'Absatz' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Zitat' })).toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: 'Überschrift' })).toBeNull()
  })

  it('disables the rule button inside a quote or list', async () => {
    const para = (text: string) => ({
      type: 'paragraph',
      content: [{ type: 'text', text }],
    })
    const { unmount } = render(
      <Harness
        features={richTextProfiles.embedded}
        initial={{
          type: 'doc',
          content: [{ type: 'blockquote', content: [para('Zitat')] }],
        }}
      />
    )
    await screen.findByRole('toolbar')
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Trennlinie' })).toBeDisabled()
    )
    unmount()

    render(
      <Harness
        features={richTextProfiles.embedded}
        initial={{ type: 'doc', content: [para('Text')] }}
      />
    )
    await screen.findByRole('toolbar')
    expect(screen.getByRole('button', { name: 'Trennlinie' })).toBeEnabled()
  })

  it('turns a paragraph into a quote and back via the block menu', async () => {
    const user = userEvent.setup()
    render(
      <Harness
        features={richTextProfiles.document}
        initial={{
          type: 'doc',
          content: [
            { type: 'paragraph', content: [{ type: 'text', text: 'Hallo' }] },
          ],
        }}
      />
    )
    await screen.findByText('Hallo')
    const menu = screen.getByRole('button', { name: 'Absatzformat' })

    await user.click(menu)
    await user.click(screen.getByRole('menuitem', { name: 'Zitat' }))
    await waitFor(() => expect(menu).toHaveTextContent('Zitat'))
    expect(firstBlock()).toMatchObject({
      type: 'blockquote',
      content: [{ type: 'paragraph' }],
    })

    await user.click(menu)
    await user.click(screen.getByRole('menuitem', { name: 'Überschrift' }))
    await waitFor(() => expect(menu).toHaveTextContent('Überschrift'))
    expect(firstBlock()).toMatchObject({
      type: 'heading',
      attrs: { level: 2 },
    })
  })

  it('renders the initial document', async () => {
    render(
      <Harness
        features={richTextProfiles.page}
        initial={{
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'Hallo Welt' }],
            },
          ],
        }}
      />
    )

    expect(await screen.findByText('Hallo Welt')).toBeInTheDocument()
    expect(latest).toMatchObject({ type: 'doc' })
  })

  it('writes the document to the form and "" when empty', async () => {
    const { container } = render(<Harness features={richTextProfiles.page} />)
    await screen.findByRole('toolbar')
    expect(latest).toBe('')

    const editable = container.querySelector('.ProseMirror') as HTMLElement
    expect(editable).not.toBeNull()
    expect(editable).toHaveAttribute('id', 'text')
  })
})

describe('RichTextEditor highlight', () => {
  it('toggles the highlight mark on selected text', async () => {
    const user = userEvent.setup()
    render(
      <Harness
        features={richTextProfiles.page}
        initial={{
          type: 'doc',
          content: [
            { type: 'paragraph', content: [{ type: 'text', text: 'Hallo' }] },
          ],
        }}
      />
    )
    const editable = await screen.findByRole('textbox')
    await user.click(editable)
    await user.keyboard('{Control>}a{/Control}')

    await user.click(screen.getByRole('button', { name: 'Markieren' }))
    await waitFor(() =>
      expect(JSON.stringify(latest)).toContain('"type":"highlight"')
    )

    await user.click(screen.getByRole('button', { name: 'Markieren' }))
    await waitFor(() =>
      expect(JSON.stringify(latest)).not.toContain('highlight')
    )
  })

  it('disables the button inside a heading', async () => {
    render(
      <Harness
        features={richTextProfiles.page}
        initial={{
          type: 'doc',
          content: [
            {
              type: 'heading',
              attrs: { level: 2 },
              content: [{ type: 'text', text: 'Titel' }],
            },
          ],
        }}
      />
    )
    await screen.findByRole('toolbar')
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Markieren' })).toBeDisabled()
    )
  })
})

describe('RichTextEditor round trip', () => {
  it('keeps the value when the document is only bold text', async () => {
    const doc: RichTextValue = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'fett', marks: [{ type: 'bold' }] }],
        },
      ],
    }
    render(<Harness features={['bold']} initial={doc} />)
    await waitFor(() =>
      expect(screen.getByText('fett').closest('strong')).not.toBeNull()
    )
    expect(latest).toEqual(doc)
  })
})

describe('RichTextEditor headings', () => {
  it('disables text styles and links inside a heading', async () => {
    render(
      <Harness
        features={richTextProfiles.page}
        initial={{
          type: 'doc',
          content: [
            {
              type: 'heading',
              attrs: { level: 2 },
              content: [{ type: 'text', text: 'Über mich' }],
            },
          ],
        }}
      />
    )
    await screen.findByText('Über mich')

    expect(screen.getByRole('button', { name: 'Fett' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Kursiv' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Link' })).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Absatzformat' })
    ).toHaveTextContent('Überschrift')
  })
})

describe('RichTextEditor links', () => {
  it('inserts an e-mail link showing the address when no text is given', async () => {
    const user = userEvent.setup()
    render(<Harness features={richTextProfiles.embedded} />)
    await screen.findByRole('toolbar')

    await user.click(screen.getByRole('button', { name: 'Link' }))
    await user.click(await screen.findByRole('radio', { name: 'E-Mail' }))
    await user.type(screen.getByLabelText('E-Mail-Adresse'), 'info@tierheim.de')
    await user.click(screen.getByRole('button', { name: 'Übernehmen' }))

    await waitFor(() =>
      expect(latest).toEqual({
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'info@tierheim.de',
                marks: [
                  {
                    type: 'link',
                    attrs: expect.objectContaining({
                      href: 'mailto:info@tierheim.de',
                    }),
                  },
                ],
              },
            ],
          },
        ],
      })
    )
  })

  it('switches the kind when a full link is pasted', async () => {
    const user = userEvent.setup()
    render(<Harness features={richTextProfiles.embedded} />)
    await screen.findByRole('toolbar')

    await user.click(screen.getByRole('button', { name: 'Link' }))
    await user.click(await screen.findByLabelText('Adresse der Webseite'))
    await user.paste('mailto:info@tierheim.de')

    expect(screen.getByLabelText('E-Mail-Adresse')).toHaveValue(
      'info@tierheim.de'
    )
  })

  it('warns when the link text shows another address', async () => {
    const user = userEvent.setup()
    render(<Harness features={richTextProfiles.embedded} />)
    await screen.findByRole('toolbar')

    await user.click(screen.getByRole('button', { name: 'Link' }))
    await user.click(await screen.findByRole('radio', { name: 'E-Mail' }))
    await user.type(screen.getByLabelText('E-Mail-Adresse'), 'neu@tierheim.de')
    await user.type(screen.getByLabelText('Linktext'), 'alt@tierheim.de')

    expect(screen.getByRole('status')).toHaveTextContent(
      'Der Linktext zeigt eine andere Adresse'
    )
  })
})

describe('RichTextEditor restricted single-block mode', () => {
  function renderRestricted(maxLines = 3) {
    function RestrictedHarness() {
      const form = useForm<FormData>({ defaultValues: { text: '' } })
      return (
        <>
          <RichTextEditor
            name="text"
            control={form.control}
            label="Text"
            features={richTextProfiles.letterhead_column}
            maxLines={maxLines}
          />
          <Observer control={form.control} />
        </>
      )
    }
    return render(<RestrictedHarness />)
  }

  it('offers only bold, highlight, italic and link', async () => {
    renderRestricted()
    await screen.findByRole('toolbar')

    expect(screen.getByRole('button', { name: 'Fett' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Markieren' })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Kursiv' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Link' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Aufzählung' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Absatzformat' })).toBeNull()
  })

  it('turns Enter into a line break and stops at the line limit', async () => {
    const user = userEvent.setup()
    renderRestricted(3)
    const editable = await screen.findByRole('textbox')

    await user.click(editable)
    await user.keyboard('a{Enter}b{Enter}c{Enter}d')

    await waitFor(() =>
      expect(screen.getByTestId('line-counter')).toHaveTextContent(
        '3 von 3 Zeilen'
      )
    )
    expect(latest).toMatchObject({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'a' },
            { type: 'hardBreak' },
            { type: 'text', text: 'b' },
            { type: 'hardBreak' },
            { type: 'text', text: 'cd' },
          ],
        },
      ],
    })
  })

  it('merges pasted paragraphs into one block with line breaks', async () => {
    const user = userEvent.setup()
    renderRestricted(6)
    const editable = await screen.findByRole('textbox')

    await user.click(editable)
    await user.paste('eins\n\nzwei')

    await waitFor(() => {
      expect(latest).toMatchObject({
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              { type: 'text', text: 'eins' },
              { type: 'hardBreak' },
              { type: 'text', text: 'zwei' },
            ],
          },
        ],
      })
    })
  })

  it('cuts a paste at the line limit', async () => {
    const user = userEvent.setup()
    renderRestricted(2)
    const editable = await screen.findByRole('textbox')

    await user.click(editable)
    await user.paste('1\n\n2\n\n3\n\n4')

    await waitFor(() =>
      expect(screen.getByTestId('line-counter')).toHaveTextContent(
        '2 von 2 Zeilen'
      )
    )
    expect(latest).toMatchObject({
      content: [
        {
          content: [
            { type: 'text', text: '1' },
            { type: 'hardBreak' },
            { type: 'text', text: '2' },
          ],
        },
      ],
    })
  })
})
