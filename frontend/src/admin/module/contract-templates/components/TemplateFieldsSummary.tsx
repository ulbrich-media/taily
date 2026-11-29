import {
  CONTRACT_SECTIONS,
  type ContractTemplateResource,
} from '@/api/types/contract-templates'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shadcn/components/ui/tooltip'
import { SECTION_LABELS, fieldSummary } from '../contract-templates.utils'

/** All fields of a template as one count; the sections in a tooltip. */
export function TemplateFieldsSummary({
  template,
}: {
  template: ContractTemplateResource
}) {
  const sections = CONTRACT_SECTIONS.map((section) => ({
    section,
    fields: template[`${section}_fields`],
  }))
  const all = sections.flatMap((s) => s.fields)
  const breakdown = sections
    .map((s) => `${SECTION_LABELS[s.section]}: ${fieldSummary(s.fields)}`)
    .join(', ')

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            tabIndex={0}
            aria-label={`${fieldSummary(all)} (${breakdown})`}
            className="cursor-default underline decoration-dotted decoration-muted-foreground/50 underline-offset-4 rounded-sm focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-none"
          >
            {fieldSummary(all)}
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={6}>
          {/* One grid, so labels, field counts and required counts each form a column. */}
          <dl className="grid grid-cols-[auto_auto_auto] gap-x-4 gap-y-1 tabular-nums">
            {sections.map(({ section, fields }) => {
              const required = fields.filter((f) => f.required).length
              return (
                <div key={section} className="contents">
                  <dt>{SECTION_LABELS[section]}</dt>
                  <dd className="font-medium text-right">
                    {fields.length} {fields.length === 1 ? 'Feld' : 'Felder'}
                  </dd>
                  <dd className="font-medium text-right">
                    {required > 0 ? `${required} Pflicht` : ''}
                  </dd>
                </div>
              )
            })}
          </dl>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
