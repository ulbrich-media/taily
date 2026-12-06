import { useEffect, useMemo, useState } from 'react'
import { useFormState, useWatch, type UseFormReturn } from 'react-hook-form'
import { Trash2 } from 'lucide-react'
import { Button } from '@/shadcn/components/ui/button'
import type { LetterheadFormData } from './letterheadForm'

interface LogoFieldProps {
  form: UseFormReturn<LetterheadFormData>
  storedLogoUrl: string | null
}

export function LogoField({ form, storedLogoUrl }: LogoFieldProps) {
  const logo = useWatch({ control: form.control, name: 'logo' })
  const removeLogo = useWatch({ control: form.control, name: 'removeLogo' })
  const { errors } = useFormState({ control: form.control })
  const error = errors.logo?.message

  const chosenUrl = useMemo(
    () => (logo ? URL.createObjectURL(logo) : null),
    [logo]
  )
  useEffect(
    () => () => {
      if (chosenUrl) {
        URL.revokeObjectURL(chosenUrl)
      }
    },
    [chosenUrl]
  )

  const shownUrl = chosenUrl ?? (removeLogo ? null : storedLogoUrl)
  const [status, setStatus] = useState('')

  // Clear the native file input whenever the form drops the chosen file
  // (remove, reset after save).
  useEffect(() => {
    if (!logo) {
      const input = document.getElementById(
        'letterhead-logo'
      ) as HTMLInputElement | null
      if (input) {
        input.value = ''
      }
    }
  }, [logo])

  return (
    <div className="grid gap-2">
      <label htmlFor="letterhead-logo" className="text-sm font-medium">
        Logo
      </label>
      {shownUrl && (
        <img
          src={shownUrl}
          alt="Logo des Briefkopfs"
          className="max-h-24 max-w-full self-start rounded border border-border bg-white object-contain p-2"
        />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <input
          id="letterhead-logo"
          type="file"
          accept="image/png,image/jpeg"
          aria-invalid={Boolean(error)}
          className="max-w-full text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-background file:px-3 file:py-1.5 file:text-sm"
          onChange={(event) => {
            form.setValue('logo', event.target.files?.[0] ?? null, {
              shouldDirty: true,
              shouldValidate: true,
            })
            form.setValue('removeLogo', false, { shouldDirty: true })
          }}
        />
        {shownUrl && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              form.setValue('logo', null, { shouldDirty: true })
              form.setValue('removeLogo', true, { shouldDirty: true })
              setStatus('Logo entfernt')
              // The button unmounts with the logo; keep focus in the field.
              document.getElementById('letterhead-logo')?.focus()
            }}
          >
            <Trash2 />
            Logo entfernen
          </Button>
        )}
      </div>
      <p role="status" className="sr-only">
        {status}
      </p>
      <p className="text-sm text-muted-foreground">
        PNG oder JPG, höchstens 2 MB. Das Logo wird links im Kopf der Verträge
        angezeigt.
      </p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
