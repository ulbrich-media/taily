import { useEffect } from 'react'
import { beforeAll, describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { useForm, useWatch, type Control } from 'react-hook-form'
import { RichTextEditor } from './RichTextEditor'
import { richTextFeatures, type RichTextValue } from '@/lib/richText'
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

function Observer({ control }: { control: Control<FormData> }) {
  const value = useWatch({ control, name: 'text' })
  useEffect(() => {
    latest = value
  }, [value])
  return null
}

describe('RichTextEditor', () => {
  it('shows only the toolbar buttons of the given features', async () => {
    const { unmount } = render(
      <Harness features={richTextFeatures.contractBody} />
    )
    await screen.findByRole('toolbar')

    expect(screen.getByRole('button', { name: 'Fett' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Kursiv' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Überschrift 2' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Überschrift 3' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Aufzählung' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Nummerierte Liste' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Link' })).toBeNull()
    unmount()

    render(<Harness features={richTextFeatures.groupIntro} />)
    await screen.findByRole('toolbar')
    expect(screen.getByRole('button', { name: 'Link' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Überschrift 2' })).toBeNull()
  })

  it('renders the initial document', async () => {
    render(
      <Harness
        features={richTextFeatures.animalDescription}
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
    const { container } = render(
      <Harness features={richTextFeatures.animalDescription} />
    )
    await screen.findByRole('toolbar')
    expect(latest).toBe('')

    const editable = container.querySelector('.ProseMirror') as HTMLElement
    expect(editable).not.toBeNull()
    expect(editable).toHaveAttribute('id', 'text')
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
