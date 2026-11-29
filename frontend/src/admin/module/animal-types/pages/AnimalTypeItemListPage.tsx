import type { ComponentType, ReactNode } from 'react'
import type { PaginatedResponse } from '@/api/types/pagination'
import { ListPage } from '@/components/list/ListPage'
import { ListFiltersToolbar } from '@/components/list/ListFiltersToolbar'
import {
  AnimalTypeItemCardGrid,
  AnimalTypeItemList,
  type AnimalTypeItem,
} from '@/admin/module/animal-types/components/AnimalTypeItemList'
import type { AnimalTypeItemListSearch } from '@/admin/module/animal-types/animal-type-item-list.search'

interface AnimalTypeItemListPageProps<T extends AnimalTypeItem> {
  title: string
  /** Key the table/cards choice is remembered under. */
  viewKey: string
  /** Plural noun for the pagination, e.g. "Impfungen". */
  itemLabel: string
  icon: ComponentType
  emptyTitle: string
  emptyDescription: string
  items: PaginatedResponse<T>
  search: AnimalTypeItemListSearch
  /** True while the previous result is shown and the next one is loading. */
  isUpdating?: boolean
  onSearchChange: (patch: Partial<AnimalTypeItemListSearch>) => void
  createAction?: ReactNode
  renderRowActions?: (item: T) => ReactNode
}

/**
 * The vaccination and medical test list of one animal type, as a tab of the
 * animal type page: the tab is the title, so there is no header of its own,
 * and nothing to filter.
 */
export function AnimalTypeItemListPage<T extends AnimalTypeItem>({
  title,
  viewKey,
  itemLabel,
  icon,
  emptyTitle,
  emptyDescription,
  items,
  search,
  isUpdating = false,
  onSearchChange,
  createAction,
  renderRowActions,
}: AnimalTypeItemListPageProps<T>) {
  return (
    <ListPage
      title={title}
      description=""
      headerVariant="intro"
      toolbar={
        <ListFiltersToolbar
          search={search}
          onChange={onSearchChange}
          label={`${itemLabel} filtern`}
          actions={createAction}
        />
      }
      list={items}
      viewKey={viewKey}
      isUpdating={isUpdating}
      onPageChange={(page) => onSearchChange({ page })}
      itemLabel={itemLabel}
      empty={{
        icon,
        title: emptyTitle,
        // Never shown: there are no filters.
        descriptionFiltered: emptyDescription,
        descriptionEmpty: emptyDescription,
        filtered: false,
        onReset: () => {},
      }}
      renderTable={(rows) => (
        <AnimalTypeItemList items={rows} renderRowActions={renderRowActions} />
      )}
      renderCards={(rows, className) => (
        <AnimalTypeItemCardGrid
          items={rows}
          renderRowActions={renderRowActions}
          className={className}
        />
      )}
    />
  )
}
