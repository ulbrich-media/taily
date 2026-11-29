import { describe, expect, it } from 'vitest'
import { sortableEdges } from './sortableEdges'

const items = ['a', 'b', 'c']
const edges = (index: number, activeIndex = -1, overIndex = -1) =>
  sortableEdges({ index, activeIndex, overIndex, items })

describe('sortableEdges', () => {
  it('follows the order while nothing is dragged', () => {
    expect(edges(0)).toEqual({ first: true, last: false })
    expect(edges(2)).toEqual({ first: false, last: true })
  })

  it('follows where items are drawn while one is dragged', () => {
    // The last item dragged up one row: the one above takes its place.
    expect(edges(1, 2, 1)).toEqual({ first: false, last: true })
    expect(edges(2, 2, 1)).toEqual({ first: false, last: false })
    // The first item dragged to the end.
    expect(edges(1, 0, 2)).toEqual({ first: true, last: false })
    expect(edges(0, 0, 2)).toEqual({ first: false, last: true })
  })
})
