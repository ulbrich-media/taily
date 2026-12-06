import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CountrySelectControl } from './CountrySelect'

function Harness() {
  const [value, setValue] = useState('AT')
  return (
    <CountrySelectControl
      id="country"
      value={value}
      onChange={setValue}
      label="Land"
    />
  )
}

describe('CountrySelectControl', () => {
  it('keeps keyboard focus in the field after clearing', async () => {
    render(<Harness />)
    const clear = screen.getByRole('button', { name: 'Land entfernen' })

    clear.focus()
    await userEvent.keyboard('{Enter}')

    expect(clear).toBeDisabled()
    expect(document.getElementById('country')).toHaveFocus()
  })
})
