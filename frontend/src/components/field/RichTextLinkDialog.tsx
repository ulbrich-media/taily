import { useState, type FormEvent } from 'react'
import { Button } from '@/shadcn/components/ui/button.tsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shadcn/components/ui/dialog.tsx'
import { Input } from '@/shadcn/components/ui/input.tsx'
import { Field, FieldError, FieldLabel } from '@/shadcn/components/ui/field.tsx'
import { safeHref } from '@/lib/richText.ts'

export function RichTextLinkDialog({
  open,
  initialHref,
  onOpenChange,
  onSubmit,
  onRemove,
}: {
  open: boolean
  initialHref: string
  onOpenChange: (open: boolean) => void
  onSubmit: (href: string) => void
  onRemove: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <LinkForm
          initialHref={initialHref}
          onCancel={() => onOpenChange(false)}
          onSubmit={onSubmit}
          onRemove={onRemove}
        />
      </DialogContent>
    </Dialog>
  )
}

// Mounted anew each time the dialog opens, so its state starts fresh.
function LinkForm({
  initialHref,
  onCancel,
  onSubmit,
  onRemove,
}: {
  initialHref: string
  onCancel: () => void
  onSubmit: (href: string) => void
  onRemove: () => void
}) {
  const [value, setValue] = useState(initialHref)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // The dialog is portaled, but React still bubbles events to the outer form.
    event.stopPropagation()
    const href = safeHref(value)
    if (!href) {
      setError(
        'Bitte eine gültige Adresse (https://…, mailto:… oder tel:…) eingeben.'
      )
      return
    }
    onSubmit(href)
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
      <DialogHeader>
        <DialogTitle>Link</DialogTitle>
        <DialogDescription>
          Adresse des Links (https://…, mailto:… oder tel:…)
        </DialogDescription>
      </DialogHeader>
      <Field data-invalid={error !== null}>
        <FieldLabel htmlFor="rich-text-link-href">Adresse</FieldLabel>
        <Input
          id="rich-text-link-href"
          type="text"
          inputMode="url"
          autoComplete="off"
          value={value}
          aria-invalid={error !== null}
          onChange={(e) => {
            setValue(e.target.value)
            setError(null)
          }}
        />
        {error && <FieldError errors={[{ message: error }]} />}
      </Field>
      <DialogFooter>
        {initialHref && (
          <Button
            type="button"
            variant="outline"
            className="sm:mr-auto"
            onClick={onRemove}
          >
            Link entfernen
          </Button>
        )}
        <Button type="button" variant="outline" onClick={onCancel}>
          Abbrechen
        </Button>
        <Button type="submit">Übernehmen</Button>
      </DialogFooter>
    </form>
  )
}
