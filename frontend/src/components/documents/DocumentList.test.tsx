import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AnimalDocument } from '@/api/types/animals'
import { DocumentList } from './DocumentList'
import { formatFileSize } from './format-file-size'

const document: AnimalDocument = {
  id: 'doc-1',
  name: 'impfpass.pdf',
  mime_type: 'application/pdf',
  size: 2048,
  created_at: '2026-01-15T10:00:00Z',
  url: 'https://example.test/open',
  download_url: 'https://example.test/download',
}

describe('DocumentList', () => {
  it('shows an empty state', () => {
    render(
      <DocumentList documents={[]} onUpload={vi.fn()} onDelete={vi.fn()} />
    )

    expect(screen.getByText('Noch keine Dokumente vorhanden.')).toBeVisible()
  })

  it('lists documents with open and download links', () => {
    render(
      <DocumentList
        documents={[document]}
        onUpload={vi.fn()}
        onDelete={vi.fn()}
      />
    )

    expect(screen.getByText('impfpass.pdf')).toBeVisible()
    expect(
      screen.getByRole('link', { name: 'Öffnen: impfpass.pdf (neuer Tab)' })
    ).toHaveAttribute('href', document.url)
    expect(
      screen.getByRole('link', { name: 'Herunterladen: impfpass.pdf' })
    ).toHaveAttribute('href', document.download_url)
  })

  it('opens images in the lightbox and PDFs in a new tab', async () => {
    const png: AnimalDocument = {
      ...document,
      id: 'doc-2',
      name: 'foto.png',
      mime_type: 'image/png',
      url: 'https://example.test/foto.png',
    }
    const jpg: AnimalDocument = {
      ...document,
      id: 'doc-3',
      name: 'bild.jpg',
      mime_type: 'image/jpeg',
      url: 'https://example.test/bild.jpg',
    }
    render(
      <DocumentList
        documents={[document, png, jpg]}
        onUpload={vi.fn()}
        onDelete={vi.fn()}
      />
    )

    expect(
      screen.getByRole('link', { name: 'Öffnen: impfpass.pdf (neuer Tab)' })
    ).toBeVisible()
    expect(
      screen.queryByRole('button', { name: 'Ansehen: impfpass.pdf' })
    ).not.toBeInTheDocument()
    for (const name of ['foto.png', 'bild.jpg']) {
      expect(
        screen.getByRole('button', { name: `Ansehen: ${name}` })
      ).toBeVisible()
      expect(
        screen.queryByRole('link', { name: `Öffnen: ${name} (neuer Tab)` })
      ).not.toBeInTheDocument()
    }

    await userEvent.click(
      screen.getByRole('button', { name: 'Ansehen: bild.jpg' })
    )

    const image = await screen.findByRole('img', { name: 'bild.jpg' })
    expect(image).toHaveAttribute('src', jpg.url)
  })

  it('deletes only after confirmation', async () => {
    const onDelete = vi.fn()
    render(
      <DocumentList
        documents={[document]}
        onUpload={vi.fn()}
        onDelete={onDelete}
      />
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'Dokument löschen: impfpass.pdf' })
    )
    expect(onDelete).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', { name: 'Löschen' }))
    expect(onDelete).toHaveBeenCalledWith('doc-1')
  })

  it('passes selected files to onUpload', async () => {
    const onUpload = vi.fn()
    render(
      <DocumentList documents={[]} onUpload={onUpload} onDelete={vi.fn()} />
    )
    const file = new File(['%PDF'], 'a.pdf', { type: 'application/pdf' })

    await userEvent.upload(
      screen.getByLabelText('Dokumente auswählen', { selector: 'input' }),
      file
    )

    expect(onUpload).toHaveBeenCalledWith([file])
  })
})

describe('formatFileSize', () => {
  it('formats bytes, kilobytes and megabytes', () => {
    expect(formatFileSize(500)).toBe('500 B')
    expect(formatFileSize(2048)).toBe('2 KB')
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5,0 MB')
  })
})
