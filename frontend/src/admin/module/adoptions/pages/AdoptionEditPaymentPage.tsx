import { type ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogBreadcrumb,
} from '@/shadcn/components/ui/dialog.tsx'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { adoptionQueryKeys } from '@/admin/module/adoptions/api/queries.ts'
import { updateAdoption } from '@/admin/module/adoptions/api/requests.ts'
import { toast } from 'sonner'
import { Button } from '@/shadcn/components/ui/button.tsx'
import { Textarea } from '@/components/field/Textarea.tsx'
import { Switch } from '@/components/field/Switch.tsx'
import { CurrencyInput } from '@/components/field/CurrencyInput.tsx'
import { FormBlocker } from '@/components/form/FormBlocker.tsx'
import { FieldGroup } from '@/shadcn/components/ui/field.tsx'
import type { AdoptionDetailResource } from '@/api/types/adoptions'
import {
  STRING_LENGTH_TEXTAREA,
  zFieldString,
} from '@/components/field/TextInput.utils.ts'

const schema = z.object({
  payment_received: z.boolean(),
  payment_amount: z
    .string()
    .regex(/^\d{1,8}(\.\d{1,2})?$/, 'Bitte gib einen gültigen Betrag ein')
    .nullable(),
  payment_notes: zFieldString({
    maxLength: STRING_LENGTH_TEXTAREA,
  }),
})

type FormData = z.infer<typeof schema>

interface AdoptionEditPaymentPageProps {
  adoption: AdoptionDetailResource
  onClose: () => void
  breadcrumb?: ReactNode
}

export function AdoptionEditPaymentPage({
  adoption,
  onClose,
  breadcrumb,
}: AdoptionEditPaymentPageProps) {
  const queryClient = useQueryClient()

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      payment_received: adoption.payment_received,
      payment_amount:
        adoption.payment_amount === null
          ? null
          : adoption.payment_amount.toFixed(2),
      payment_notes: adoption.payment_notes,
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: FormData) =>
      updateAdoption(adoption.id, {
        payment_received: data.payment_received,
        payment_amount:
          data.payment_amount === null || data.payment_amount === ''
            ? null
            : Number(data.payment_amount),
        payment_notes: data.payment_notes.trim(),
      }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: adoptionQueryKeys.list() })
      queryClient.invalidateQueries({
        queryKey: adoptionQueryKeys.detail(adoption.id),
      })
      toast.success(response.message || 'Zahlung erfolgreich aktualisiert')
      onClose()
    },
    onError: () => {
      toast.error('Fehler beim Aktualisieren der Zahlung')
    },
  })

  const handleSubmit = form.handleSubmit(async (data) => {
    await updateMutation.mutateAsync(data)
    form.reset(data)
  })

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Zahlung bearbeiten</DialogTitle>
          <DialogDescription>
            Schutzgebühr erfassen: Zahlungseingang, Betrag und Notizen.
          </DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <FieldGroup>
              <Switch
                name="payment_received"
                control={form.control}
                label="Status"
                switchLabel="Bezahlt"
              />
              <CurrencyInput
                name="payment_amount"
                control={form.control}
                label="Betrag"
              />
              <Textarea
                name="payment_notes"
                control={form.control}
                label="Notizen"
                description="Zum Beispiel Zahlungsreferenz oder weitere Hinweise."
                rows={4}
              />
            </FieldGroup>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={updateMutation.isPending}
              >
                Abbrechen
              </Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? 'Speichern...' : 'Speichern'}
              </Button>
            </DialogFooter>
            <DialogBreadcrumb>{breadcrumb}</DialogBreadcrumb>
            <FormBlocker />
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  )
}
