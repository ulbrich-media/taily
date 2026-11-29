import type { ReactNode } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shadcn/components/ui/card'

/** The heading of a form's card. */
export interface FormCardHeading {
  title: string
  description?: string
  /** Only for screen readers, e.g. when a tab already names the form. */
  titleHidden?: boolean
}

/**
 * The card around the fields of a single-card form. Rendered inside the
 * form, so FormFloatingActions can float below it, outside the card.
 */
export function FormCard({
  heading,
  children,
}: {
  heading: FormCardHeading
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader className={heading.titleHidden ? 'sr-only' : undefined}>
        <CardTitle>{heading.title}</CardTitle>
        {heading.description && (
          <CardDescription>{heading.description}</CardDescription>
        )}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
