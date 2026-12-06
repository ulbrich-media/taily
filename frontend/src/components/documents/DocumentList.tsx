import { useRef, useState, type ChangeEvent } from 'react'
import { Button } from '@/shadcn/components/ui/button.tsx'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/shadcn/components/ui/alert-dialog.tsx'
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  File,
  FileText,
  Image,
  Loader2,
  Maximize2,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'
import type { AnimalDocument } from '@/api/types/animals'
import { formatApiDate } from '@/lib/dates.utils'
import { formatFileSize } from './format-file-size'

const DOCUMENT_ACCEPT = 'application/pdf,image/*'

function DocumentIcon({ mimeType }: { mimeType: string }) {
  if (mimeType === 'application/pdf') return <FileText className="size-5" />
  if (mimeType.startsWith('image/')) return <Image className="size-5" />
  return <File className="size-5" />
}

export interface DocumentListProps {
  documents: AnimalDocument[]
  onUpload: (files: File[]) => void
  onDelete: (documentId: string) => void
  isUploading?: boolean
  isDeleting?: boolean
}

export function DocumentList({
  documents,
  onUpload,
  onDelete,
  isUploading = false,
  isDeleting = false,
}: DocumentListProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [lightboxIndex, setLightboxIndex] = useState(-1)

  const imageDocuments = documents.filter((d) =>
    d.mime_type.startsWith('image/')
  )
  const slides = imageDocuments.map((d) => ({
    src: d.url,
    alt: d.name,
    download: d.download_url,
  }))

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length > 0) {
      onUpload(files)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept={DOCUMENT_ACCEPT}
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          aria-label="Dokumente auswählen"
          onChange={handleFileChange}
          disabled={isUploading}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? (
            <>
              <Loader2 className="animate-spin" />
              Wird hochgeladen...
            </>
          ) : (
            <>
              <Upload />
              Dokumente hochladen
            </>
          )}
        </Button>
      </div>

      {documents.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Noch keine Dokumente vorhanden.
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {documents.map((document) => (
            <li
              key={document.id}
              className="flex flex-wrap items-center gap-3 p-3"
            >
              <div className="text-muted-foreground">
                <DocumentIcon mimeType={document.mime_type} />
              </div>
              <div className="min-w-0 flex-1 basis-40">
                <p className="truncate text-sm font-medium">{document.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(document.size)} ·{' '}
                  {formatApiDate(document.created_at)}
                </p>
              </div>
              <div className="flex gap-2">
                {document.mime_type.startsWith('image/') ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Ansehen: ${document.name}`}
                    onClick={() =>
                      setLightboxIndex(
                        imageDocuments.findIndex((d) => d.id === document.id)
                      )
                    }
                  >
                    <Maximize2 />
                  </Button>
                ) : (
                  <Button type="button" variant="outline" size="icon" asChild>
                    <a
                      href={document.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Öffnen: ${document.name} (neuer Tab)`}
                    >
                      <ExternalLink />
                    </a>
                  </Button>
                )}
                <Button type="button" variant="outline" size="icon" asChild>
                  <a
                    href={document.download_url}
                    aria-label={`Herunterladen: ${document.name}`}
                  >
                    <Download />
                  </a>
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      aria-label={`Dokument löschen: ${document.name}`}
                      disabled={isDeleting}
                    >
                      {isDeleting ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <Trash2 />
                      )}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent size="sm">
                    <AlertDialogHeader>
                      <AlertDialogMedia>
                        <Trash2 />
                      </AlertDialogMedia>
                      <AlertDialogTitle>Dokument löschen?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Dieses Dokument wird unwiderruflich gelöscht.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        onClick={() => onDelete(document.id)}
                      >
                        Löschen
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={slides}
        controller={{ closeOnPullDown: true, closeOnBackdropClick: true }}
        render={{
          iconClose: () => <X className="size-6" />,
          iconPrev: () => <ChevronLeft className="size-6" />,
          iconNext: () => <ChevronRight className="size-6" />,
          iconLoading: () => <Loader2 className="size-6 animate-spin" />,
        }}
      />
    </div>
  )
}
