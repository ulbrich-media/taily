import { describe, expect, it } from 'vitest'

const sources = import.meta.glob('../**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const routeFiles = Object.fromEntries(
  Object.entries(sources).filter(([path]) => path.startsWith('../routes/'))
)

// Routes that render a dialog only as component state (opened from a button
// on the page), so the page itself is not a dialog route.
const COMPONENT_STATE_DIALOGS = [
  'settings/animal-types/$animalTypeId/contracts/$templateId.tsx',
  'settings/animal-types/$animalTypeId/case-file/group.$groupId.edit.tsx',
]

// `<Dialog open ...>` / `<AlertDialog open ...>` (bare `open`): an always-open
// dialog. Controlled dialogs (`open={state}`) are component state.
const DIALOG_JSX = /<(Alert)?Dialog\s+open(?![\w=])/

const importsDialog = (source: string) =>
  /import\s+\{[^}]*\b\w*Dialog\w*\b[^}]*\}\s+from/.test(source)

// Resolves `@/...` imports to the raw source of the imported file (one level).
const importedSources = (source: string): string[] => {
  const result: string[] = []
  for (const match of source.matchAll(/from\s+'@\/([^']+)'/g)) {
    // Other routes (e.g. a layout linking to its dialog children) are checked
    // on their own.
    if (match[1].startsWith('routes/')) continue
    const base = `../${match[1]}`
    const found = [`${base}.tsx`, `${base}/index.tsx`].find((p) => p in sources)
    if (found) result.push(sources[found])
  }
  return result
}

// A route renders a dialog when it, or a component it imports directly, imports
// a `*Dialog` component or renders `<Dialog>` / `<AlertDialog>` itself.
// Limitation: dialogs nested deeper than one import level are not detected.
// A `<Dialog>` next to a `DialogTrigger` opens from a button, so it is not one.
const hasAlwaysOpenDialog = (source: string) =>
  DIALOG_JSX.test(source) && !/\b\w*DialogTrigger\b/.test(source)

const rendersDialog = (source: string) =>
  importsDialog(source) ||
  hasAlwaysOpenDialog(source) ||
  importedSources(source).some(hasAlwaysOpenDialog)

const isAllowListed = (path: string) =>
  COMPONENT_STATE_DIALOGS.some((p) => path.endsWith(p))

describe('dialog routes', () => {
  it('finds the route files', () => {
    expect(Object.keys(routeFiles).length).toBeGreaterThan(20)
  })

  it('sets staticData.dialog on every route that renders a dialog route', () => {
    const missing = Object.entries(routeFiles)
      .filter(([, source]) => rendersDialog(source))
      .filter(([path]) => !isAllowListed(path))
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
      expect(rendersDialog(file![1])).toBe(true)
      expect(file![1]).not.toMatch(/\bdialog:\s*true\b/)
    }
  })
})
