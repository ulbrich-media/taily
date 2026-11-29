import { describe, expect, it } from 'vitest'
import { returnFocusTo } from './return-focus'

describe('returnFocusTo', () => {
  it('focuses the element and keeps Radix from focusing the body', () => {
    const button = document.createElement('button')
    document.body.append(button)
    const event = new Event('focus', { cancelable: true })

    returnFocusTo({ current: button })(event)

    expect(document.activeElement).toBe(button)
    expect(event.defaultPrevented).toBe(true)
    button.remove()
  })

  it('leaves the default when the element is gone', () => {
    const event = new Event('focus', { cancelable: true })
    returnFocusTo({ current: document.createElement('button') })(event)
    expect(event.defaultPrevented).toBe(false)
  })
})
