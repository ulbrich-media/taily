import { AlertCircle } from 'lucide-react'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardTitleIcon,
} from '@/shadcn/components/ui/card'

export function LegalErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full sm:max-w-md">
        <CardHeader>
          <CardTitle variant="destructive">Seite nicht verfügbar</CardTitle>
          <CardTitleIcon icon={AlertCircle} />
          <CardDescription>
            Diese Seite konnte gerade nicht geladen werden. Bitte versuche es
            später noch einmal.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
