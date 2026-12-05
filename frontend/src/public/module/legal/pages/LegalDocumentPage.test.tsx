import { Suspense } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { LegalDocumentPage } from './LegalDocumentPage'
import { getPublicLegalDocument } from '@/public/module/legal/api/requests'
import type {
  LegalDocumentType,
  PublicLegalDocument,
} from '@/public/module/legal/api/types'

vi.mock('@/public/module/legal/api/requests', () => ({
  getPublicLegalDocument: vi.fn(),
}))

const getMock = vi.mocked(getPublicLegalDocument)
const replaceMock = vi.fn()
const originalLocation = window.location

async function renderPage(
  document: LegalDocumentType,
  response: PublicLegalDocument
) {
  getMock.mockResolvedValue(response)
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>
        <LegalDocumentPage document={document} />
      </Suspense>
    </QueryClientProvider>
  )
  await screen.findByRole('main')
}

describe('LegalDocumentPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, replace: replaceMock },
    })
  })

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation,
    })
  })

  it('shows the headline and the content', async () => {
    await renderPage('privacy', {
      mode: 'content',
      url: null,
      content: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Wir sind sparsam.' }],
          },
        ],
      },
    })

    expect(
      screen.getByRole('heading', { name: 'Datenschutzerklärung' })
    ).toBeInTheDocument()
    expect(screen.getByText('Wir sind sparsam.')).toBeInTheDocument()
    expect(replaceMock).not.toHaveBeenCalled()
  })

  it('shows the headline and a note when there is no content yet', async () => {
    await renderPage('imprint', { mode: 'content', url: null, content: null })

    expect(
      screen.getByRole('heading', { name: 'Impressum' })
    ).toBeInTheDocument()
    expect(screen.getByText('Noch nicht hinterlegt')).toBeInTheDocument()
  })

  it('redirects to the external url in link mode', async () => {
    await renderPage('privacy', {
      mode: 'link',
      url: 'https://example.org/datenschutz',
      content: null,
    })

    expect(replaceMock).toHaveBeenCalledWith('https://example.org/datenschutz')
  })

  it('does not redirect to an unsafe url', async () => {
    await renderPage('privacy', {
      mode: 'link',
      url: 'javascript:alert(1)',
      content: null,
    })

    expect(replaceMock).not.toHaveBeenCalled()
    expect(screen.getByText('Noch nicht hinterlegt')).toBeInTheDocument()
  })
})
