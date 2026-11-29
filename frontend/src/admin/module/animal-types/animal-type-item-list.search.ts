// Shared by the vaccination and the medical test list of one animal type
// (the Impfungen and Tests tabs). The items are ordered by title, so there is
// no sort and no search; the animal type comes from the route path, not the
// search params.
import { z } from 'zod'
import { buildListQuery, toListParams } from '@/components/list/list-query'
import { fixedOrderListSearchShape } from '@/components/list/list-schema'

export const ANIMAL_TYPE_ITEMS_PER_PAGE = 25

/** The list's state in the URL. Defaults are stripped from the URL by the route. */
export const animalTypeItemListSearchSchema = z.object(
  fixedOrderListSearchShape()
)

export type AnimalTypeItemListSearch = z.output<
  typeof animalTypeItemListSearchSchema
>

export const animalTypeItemListSearchDefaults: AnimalTypeItemListSearch = {
  page: 1,
  sort: '',
  search: '',
}

/** What the request depends on: the search params and the animal type. */
export type AnimalTypeItemListParams = AnimalTypeItemListSearch & {
  animal_type_id: string
}

export const toAnimalTypeItemListParams = (
  search: AnimalTypeItemListSearch,
  animalTypeId: string
): AnimalTypeItemListParams => ({
  ...toListParams(search),
  animal_type_id: animalTypeId,
})

/** Query string of the list endpoint, see docs/coding-patterns/list-views.md. */
export const buildAnimalTypeItemListQuery = (
  params: AnimalTypeItemListParams
): string =>
  buildListQuery(params, ANIMAL_TYPE_ITEMS_PER_PAGE, {
    multi: [],
    single: ['animal_type_id'],
  })
