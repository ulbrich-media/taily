import type { ReactNode } from 'react'
import { FileSignature } from 'lucide-react'
import type { ContractTemplateResource } from '@/api/types/contract-templates'
import { TableCard } from '@/components/card/TableCard'
import { ListToolbar } from '@/components/list/ListToolbar'
import { ListCount } from '@/components/list/ListPagination'
import { ListViewToggle } from '@/components/list/ListViewToggle'
import { ListCard, ListCardGrid } from '@/components/list/ListCardGrid'
import { useListView } from '@/components/list/list-view'
import { listViewVisibility } from '@/components/list/list-search'
import { InfoRow } from '@/shadcn/components/common/info-row'
import { Badge } from '@/shadcn/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shadcn/components/ui/table'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shadcn/components/ui/empty'
import { TemplateFieldsSummary } from '../components/TemplateFieldsSummary'

interface ContractTemplateListPageProps {
  templates: ContractTemplateResource[]
  createAction: ReactNode
  renderActions: (template: ContractTemplateResource) => ReactNode
}

/**
 * The contract templates of one animal type. Archived templates are no
 * longer offered and require nothing, but stay for the contracts made with
 * them.
 */
export function ContractTemplateListPage({
  templates,
  createAction,
  renderActions,
}: ContractTemplateListPageProps) {
  const listView = useListView('contract-templates')
  const visibility = listViewVisibility(listView.view)

  return (
    <div className="space-y-4">
      <ListToolbar
        label="Vertragsvorlagen"
        filters={[]}
        trailing={
          <>
            <ListViewToggle value={listView.view} onChange={listView.setView} />
            {createAction}
          </>
        }
      />

      {templates.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileSignature />
            </EmptyMedia>
            <EmptyTitle>Keine Vertragsvorlage</EmptyTitle>
            <EmptyDescription>
              Ohne Vorlage kann kein Vertrag erzeugt werden.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <TableCard className={visibility.table}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Titel</TableHead>
                  <TableHead>Felder</TableHead>
                  <TableHead className="th-contain"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {templates.map((template) => (
                  <TableRow key={template.id}>
                    <TableCell className="font-medium">
                      {template.name}
                    </TableCell>
                    <TableCell>
                      <TemplateStatus template={template} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {template.title}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <TemplateFieldsSummary template={template} />
                    </TableCell>
                    <TableCell className="text-right">
                      {renderActions(template)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableCard>

          <div className={visibility.cards}>
            <ListCardGrid items={templates} getKey={(template) => template.id}>
              {(template) => (
                <ListCard
                  header={<p className="font-medium">{template.name}</p>}
                  footer={renderActions(template)}
                >
                  <InfoRow label="Status">
                    <TemplateStatus template={template} />
                  </InfoRow>
                  <InfoRow label="Titel">{template.title}</InfoRow>
                  <InfoRow label="Felder">
                    <TemplateFieldsSummary template={template} />
                  </InfoRow>
                </ListCard>
              )}
            </ListCardGrid>
          </div>
        </>
      )}

      {/* Not paginated, but the same summary line as the other lists. */}
      <ListCount total={templates.length} itemLabel="Vorlagen" />
    </div>
  )
}

/** Active templates are offered for new contracts; archived ones only stay for the record. */
function TemplateStatus({ template }: { template: ContractTemplateResource }) {
  return template.archived_at ? (
    <Badge variant="outline" className="text-muted-foreground">
      Archiviert
    </Badge>
  ) : (
    <Badge>Aktiv</Badge>
  )
}
