import { Suspense } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ContractSignPage } from './ContractSignPage'
import { getPublicContract } from '@/public/module/contracts/api/requests'
import type { PublicContract } from '@/public/module/contracts/api/types'

vi.mock('@/public/module/contracts/api/requests', () => ({
  getPublicContract: vi.fn(),
  submitPublicContractSignature: vi.fn(),
  contractDocumentUrl: () => 'http://localhost/contract.pdf',
}))
vi.mock('@/components/form/FormBlocker', () => ({ FormBlocker: () => null }))
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
)

async function renderPage() {
  vi.mocked(getPublicContract).mockResolvedValue({
    role: 'adopter',
    animal: { name: 'Bello', animal_type: 'Hund' },
    other_signer: null,
  } as unknown as PublicContract)
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>
        <ContractSignPage
          token="abc"
          renderPrivacyLink={(children) => (
            <a
              href="/data-protection"
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          )}
        />
      </Suspense>
    </QueryClientProvider>
  )
  await screen.findByText('Schutzvertrag unterschreiben')
}

describe('ContractSignPage legal links', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('links the data protection page outside of the checkbox label', async () => {
    await renderPage()

    const link = screen.getByRole('link', {
      name: /Datenschutzerklärung lesen/,
    })
    expect(link).toHaveAttribute('href', '/data-protection')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))

    const checkbox = screen.getByRole('checkbox', {
      name: 'Ich akzeptiere die Datenschutzerklärung.',
    })
    expect(checkbox).toHaveAttribute('id', 'privacy_policy_accepted')
    expect(
      document.querySelector('label[for="privacy_policy_accepted"]')
    ).not.toContainElement(link)
  })

  it('keeps the checkbox toggling', async () => {
    await renderPage()

    const checkbox = screen.getByRole('checkbox', {
      name: 'Ich akzeptiere die Datenschutzerklärung.',
    })
    await userEvent.click(checkbox)
    expect(checkbox).toBeChecked()
  })

  it('still requires the consent on submit', async () => {
    await renderPage()

    await userEvent.click(
      screen.getByRole('button', { name: 'Unterschreiben' })
    )

    expect(
      (await screen.findAllByText('Diese Bestätigung ist erforderlich')).length
    ).toBe(3)
  })
})
