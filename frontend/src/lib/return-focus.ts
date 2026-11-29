import type { RefObject } from 'react'

/**
 * An `onCloseAutoFocus` for a dialog that is opened by a button which isn't
 * its trigger, e.g. one that mounts the dialog. Radix only returns focus to
 * a trigger, and would leave it on the body; this puts it back on `ref`, if
 * that is still on the page.
 */
export function returnFocusTo(ref: RefObject<HTMLElement | null> | undefined) {
  return (event: Event) => {
    const element = ref?.current
    if (!element?.isConnected) return
    event.preventDefault()
    element.focus()
  }
}
