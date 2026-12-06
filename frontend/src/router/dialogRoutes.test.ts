import { describe, expect, it } from 'vitest'

const routeFiles = import.meta.glob('../routes/**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

// Routes that render a dialog only as component state (opened from a button
// on the page), so the page itself is not a dialog route.
const COMPONENT_STATE_DIALOGS = [
  'settings/animal-types/$animalTypeId/contracts/$templateId.tsx',
  'settings/animal-types/$animalTypeId/case-file/group.$groupId.edit.tsx',
]

const importsDialog = (source: string) =>
  /import\s+\{[^}]*\b\w*Dialog\w*\b[^}]*\}\s+from/.test(source)

describe('dialog routes', () => {
  it('finds the route files', () => {
    expect(Object.keys(routeFiles).length).toBeGreaterThan(20)
  })

  it('sets staticData.dialog on every route that renders a dialog route', () => {
    const missing = Object.entries(routeFiles)
      .filter(([, source]) => importsDialog(source))
      .filter(
        ([path]) => !COMPONENT_STATE_DIALOGS.some((p) => path.endsWith(p))
      )
      .filter(([, source]) => !/\bdialog:\s*true\b/.test(source))
      .map(([path]) => path)

    expect(missing).toEqual([])
  })

  it('keeps the component-state allow-list free of stale entries', () => {
    for (const entry of COMPONENT_STATE_DIALOGS) {
      const file = Object.entries(routeFiles).find(([path]) =>
        path.endsWith(entry)
      )
      expect(file, entry).toBeDefined()
      expect(importsDialog(file![1])).toBe(true)
      expect(file![1]).not.toMatch(/\bdialog:\s*true\b/)
    }
  })
})
