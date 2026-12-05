import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  useForm,
  useWatch,
  type Control,
  type FieldValues,
} from 'react-hook-form'
import {
  CaseFileFieldInput,
  type CaseFileInputField,
} from './CaseFileFieldInput'

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Element.prototype.scrollIntoView = vi.fn()

const field = (overrides: Partial<CaseFileInputField>): CaseFileInputField => ({
  key: 'field',
  label: 'Feld',
  help: '',
  content: null,
  type: 'text',
  options: null,
  effective_required_for: null,
  ...overrides,
})

function Harness({ input }: { input: CaseFileInputField }) {
  const form = useForm({ defaultValues: { values: {} } })
  const values = useWatch({ control: form.control, name: 'values' })
  return (
    <>
      <CaseFileFieldInput
        field={input}
        control={form.control as unknown as Control<FieldValues>}
        requirementText={() => 'Pflicht'}
      />
      <output>{JSON.stringify(values)}</output>
    </>
  )
}

const output = () => JSON.parse(screen.getByRole('status').textContent ?? '{}')

describe('CaseFileFieldInput', () => {
  it('groups the address under its label, each part with a visible label', async () => {
    render(
      <Harness
        input={field({ key: 'address', label: 'Anschrift', type: 'address' })}
      />
    )

    const address = screen.getByRole('group', { name: 'Anschrift' })
    for (const part of [
      'Straße und Hausnummer',
      'Adresszusatz (optional)',
      'PLZ',
      'Ort',
    ]) {
      expect(within(address).getByLabelText(part)).toBeVisible()
    }

    await userEvent.type(within(address).getByLabelText('PLZ'), '50667')
    await userEvent.click(within(address).getByRole('button', { name: 'Land' }))
    await userEvent.type(screen.getByPlaceholderText('Suchen…'), 'Österr')
    await userEvent.click(screen.getByRole('option', { name: 'Österreich' }))

    expect(output()).toEqual({
      address: { postal_code: '50667', country_code: 'AT' },
    })

    await userEvent.click(
      screen.getByRole('button', { name: 'Land entfernen' })
    )
    expect(output().address.country_code).toBe('')
  })

  it('names the yes/no choice by its label and starts unanswered', async () => {
    render(
      <Harness
        input={field({ key: 'has_garden', label: 'Garten', type: 'boolean' })}
      />
    )

    const choice = screen.getByRole('radiogroup', { name: 'Garten' })
    expect(within(choice).getByRole('radio', { name: 'Ja' })).not.toBeChecked()
    expect(
      within(choice).getByRole('radio', { name: 'Nein' })
    ).not.toBeChecked()

    await userEvent.click(within(choice).getByRole('radio', { name: 'Nein' }))
    expect(output()).toEqual({ has_garden: false })
  })
})
