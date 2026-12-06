import {
  ADOPTION_STEP_LABELS,
  stepReached,
  type AdoptionStep,
} from '@/api/types/case-file'
import type { ApplicantField } from './api/types'

/**
 * "Pflicht" for what is needed now, "Für den Vertrag nötig" for what is
 * asked early but needed later.
 */
export function applicantRequirement(
  field: ApplicantField,
  currentStep: AdoptionStep
): string {
  const step = field.effective_required_for
  if (!step) return ''
  return stepReached(currentStep, step)
    ? 'Pflicht'
    : `Nötig für: ${ADOPTION_STEP_LABELS[step]}`
}

const FOCUSABLE = 'input, textarea, select, button, [tabindex]'

/**
 * Scrolls the first invalid input into view and focuses it. Uses the DOM
 * (`aria-invalid`) because the inputs are not registered with refs, and
 * some (yes/no, address) mark a wrapper rather than the control.
 */
export function focusFirstInvalid(form: HTMLFormElement) {
  const invalid = form.querySelector<HTMLElement>('[aria-invalid="true"]')
  if (!invalid) return
  const target = invalid.matches(FOCUSABLE)
    ? invalid
    : (invalid.querySelector<HTMLElement>(FOCUSABLE) ?? invalid)
  invalid.scrollIntoView({ block: 'center', behavior: 'smooth' })
  target.focus({ preventScroll: true })
}
