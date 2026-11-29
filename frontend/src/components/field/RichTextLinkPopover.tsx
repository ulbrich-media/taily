import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  Globe,
  Mail,
  Phone,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import { Alert, AlertDescription } from '@/shadcn/components/ui/alert.tsx'
import { Button } from '@/shadcn/components/ui/button.tsx'
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from '@/shadcn/components/ui/popover.tsx'
import { Input } from '@/shadcn/components/ui/input.tsx'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/shadcn/components/ui/field.tsx'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/shadcn/components/ui/toggle-group.tsx'
import {
  LINK_KIND_ORDER,
  buildLinkHref,
  linkTextDrifts,
  parseLinkHref,
  recognizeAddress,
  recognizeFullLink,
  type LinkAddress,
  type LinkKind,
} from '@/lib/richTextLink.ts'

/** The wording and input settings of each kind of link. */
const LINK_KINDS: Record<
  LinkKind,
  {
    label: string
    icon: LucideIcon
    fieldLabel: string
    placeholder: string
    hint: string
    error: string
    inputType: 'text' | 'email' | 'tel'
    inputMode: 'url' | 'email' | 'tel'
  }
> = {
  web: {
    label: 'Webseite',
    icon: Globe,
    fieldLabel: 'Adresse der Webseite',
    placeholder: 'www.beispiel.de',
    hint: 'Beim Klick öffnet sich die Webseite in einem neuen Tab.',
    error: 'Bitte eine gültige Webadresse eingeben, z. B. www.beispiel.de',
    inputType: 'text',
    inputMode: 'url',
  },
  email: {
    label: 'E-Mail',
    icon: Mail,
    fieldLabel: 'E-Mail-Adresse',
    placeholder: 'name@beispiel.de',
    hint: 'Beim Klick öffnet sich das E-Mail-Programm mit dieser Adresse.',
    error: 'Bitte eine gültige E-Mail-Adresse eingeben, z. B. name@beispiel.de',
    inputType: 'email',
    inputMode: 'email',
  },
  phone: {
    label: 'Telefon',
    icon: Phone,
    fieldLabel: 'Telefonnummer',
    placeholder: '+49 123 456789',
    hint: 'Beim Klick auf dem Smartphone wird diese Nummer angerufen.',
    error: 'Bitte eine gültige Telefonnummer eingeben, z. B. +49 123 456789',
    inputType: 'tel',
    inputMode: 'tel',
  },
}

/** A popover with the link form, anchored to `children`. */
export function RichTextLinkPopover({
  open,
  initialHref,
  initialText,
  onOpenChange,
  onSubmit,
  onRemove,
  children,
}: {
  open: boolean
  initialHref: string
  /** The visible text of the link, or the selected text for a new one. */
  initialText: string
  onOpenChange: (open: boolean) => void
  onSubmit: (href: string, text: string) => void
  onRemove: () => void
  children: ReactNode
}) {
  // Typed as Radix types the anchor; with asChild it is the given button.
  const anchorRef = useRef<HTMLDivElement>(null)
  const titleId = useId()

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      {/* An anchor, not a trigger: a trigger would overwrite the toggle's
          data-state="on" with its own open/closed state. */}
      <PopoverAnchor asChild ref={anchorRef}>
        {children}
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-96 max-w-[calc(100vw-2rem)]"
        // Focus goes back to the editor, not to the link button.
        onCloseAutoFocus={(event) => event.preventDefault()}
        aria-labelledby={titleId}
        // The anchor toggles the popover itself; without this, clicking it
        // would close the popover on pointerdown and reopen it on click.
        onInteractOutside={(event) => {
          if (anchorRef.current?.contains(event.target as Node)) {
            event.preventDefault()
          }
        }}
      >
        <LinkForm
          titleId={titleId}
          initialHref={initialHref}
          initialText={initialText}
          onCancel={() => onOpenChange(false)}
          onSubmit={onSubmit}
          onRemove={onRemove}
        />
      </PopoverContent>
    </Popover>
  )
}

function initialAddress(initialHref: string, initialText: string): LinkAddress {
  if (initialHref) {
    return parseLinkHref(initialHref)
  }
  return recognizeAddress(initialText) ?? { kind: 'web', value: '' }
}

// Mounted anew each time the popover opens, so its state starts fresh.
function LinkForm({
  titleId,
  initialHref,
  initialText,
  onCancel,
  onSubmit,
  onRemove,
}: {
  titleId: string
  initialHref: string
  initialText: string
  onCancel: () => void
  onSubmit: (href: string, text: string) => void
  onRemove: () => void
}) {
  const [initial] = useState(() => initialAddress(initialHref, initialText))
  const [kind, setKind] = useState<LinkKind>(initial.kind)
  const [values, setValues] = useState<Record<LinkKind, string>>({
    web: '',
    email: '',
    phone: '',
    [initial.kind]: initial.value,
  })
  const [text, setText] = useState(initialText)
  const [error, setError] = useState<string | null>(null)

  const config = LINK_KINDS[kind]
  const inputId = `rich-text-link-${kind}`
  const address = values[kind].trim()
  const href = buildLinkHref(kind, address)
  const drift = linkTextDrifts(text, href)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // The popover is portaled, but React still bubbles events to the outer form.
    event.stopPropagation()
    if (!href) {
      setError(config.error)
      return
    }
    // Blank text falls back to the address; other text is kept as typed,
    // including spaces at its ends that separate it from the words around.
    onSubmit(href, text.trim() ? text : address)
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
      <PopoverHeader>
        <PopoverTitle id={titleId}>
          {initialHref ? 'Link bearbeiten' : 'Link einfügen'}
        </PopoverTitle>
        <PopoverDescription>Wohin soll der Link führen?</PopoverDescription>
      </PopoverHeader>
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        className="w-full"
        value={kind}
        aria-label="Art des Links"
        onValueChange={(next) => {
          if (next) {
            setKind(next as LinkKind)
            setError(null)
          }
        }}
      >
        {LINK_KIND_ORDER.map((key) => {
          const { label, icon: Icon } = LINK_KINDS[key]
          return (
            <ToggleGroupItem key={key} value={key} className="flex-1">
              <Icon />
              {label}
            </ToggleGroupItem>
          )
        })}
      </ToggleGroup>
      <Field data-invalid={error !== null}>
        <FieldLabel htmlFor={inputId}>{config.fieldLabel}</FieldLabel>
        <Input
          key={kind}
          id={inputId}
          type={config.inputType}
          inputMode={config.inputMode}
          autoComplete="off"
          autoFocus
          placeholder={config.placeholder}
          value={values[kind]}
          aria-invalid={error !== null}
          onChange={(e) => {
            const recognized = recognizeFullLink(e.target.value)
            const target = recognized?.kind ?? kind
            const value = recognized?.value ?? e.target.value
            setValues((current) => ({ ...current, [target]: value }))
            setKind(target)
            setError(null)
          }}
        />
        {error ? (
          <FieldError errors={[{ message: error }]} />
        ) : (
          <FieldDescription>{config.hint}</FieldDescription>
        )}
      </Field>
      <Field>
        <FieldLabel htmlFor="rich-text-link-text">Linktext</FieldLabel>
        <Input
          id="rich-text-link-text"
          autoComplete="off"
          placeholder={address || config.placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <FieldDescription>
          Dieser Text ist im Dokument zu sehen. Leer lassen, um die Adresse
          anzuzeigen.
        </FieldDescription>
      </Field>
      {drift && (
        // "status", not "alert": it changes while typing and shouldn't interrupt.
        <Alert role="status">
          <TriangleAlert />
          <AlertDescription>
            Der Linktext zeigt eine andere Adresse als die, auf die der Link
            führt.
          </AlertDescription>
        </Alert>
      )}
      <div className="flex justify-end gap-2">
        {initialHref && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mr-auto text-destructive"
            onClick={onRemove}
          >
            Link entfernen
          </Button>
        )}
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Abbrechen
        </Button>
        <Button type="submit" size="sm">
          Übernehmen
        </Button>
      </div>
    </form>
  )
}
