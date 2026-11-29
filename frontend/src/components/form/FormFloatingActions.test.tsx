import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormProvider, useForm } from 'react-hook-form'
import { TextInput } from '@/components/field/TextInput'
import { FormFloatingActions } from './FormFloatingActions'

function TestForm({
  onCancel,
  isPending = false,
}: {
  onCancel?: () => void
  isPending?: boolean
}) {
  const form = useForm({ defaultValues: { name: 'Bello' } })
  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(() => {})}>
        {/* Controlled, like the app's field components. */}
        <TextInput name="name" control={form.control} label="Name" />
        <FormFloatingActions onCancel={onCancel} isPending={isPending} />
      </form>
    </FormProvider>
  )
}

describe('FormFloatingActions', () => {
  it('makes reset reachable only while there are unsaved changes, and resets', async () => {
    const user = userEvent.setup()
    render(<TestForm onCancel={vi.fn()} />)

    // Hidden but mounted, so it can slide in and out; inert keeps it out
    // of reach. jsdom doesn't apply inert to roles, so check the attribute.
    const reset = () =>
      screen.getByText('Zurücksetzen').closest('[inert]') === null
    expect(reset()).toBe(false)

    await user.type(screen.getByLabelText('Name'), 'r')
    expect(reset()).toBe(true)
    await user.click(screen.getByRole('button', { name: 'Zurücksetzen' }))

    expect(screen.getByLabelText('Name')).toHaveValue('Bello')
    expect(reset()).toBe(false)
  })

  it('cancels, and leaves cancel out when there is nothing to go back to', async () => {
    const onCancel = vi.fn()
    const user = userEvent.setup()
    const { rerender } = render(<TestForm onCancel={onCancel} />)

    await user.click(screen.getByRole('button', { name: 'Abbrechen' }))
    expect(onCancel).toHaveBeenCalled()

    rerender(<TestForm />)
    expect(
      screen.queryByRole('button', { name: 'Abbrechen' })
    ).not.toBeInTheDocument()
  })

  it('shows a spinner and blocks the buttons while saving', () => {
    render(<TestForm onCancel={vi.fn()} isPending />)

    expect(screen.getByRole('button', { name: /Speichern/ })).toBeDisabled()
    expect(screen.getByLabelText('Wird gespeichert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abbrechen' })).toBeDisabled()
  })
})
