# Coding Patterns

This folder documents patterns defined during the development of this application.

A coding pattern is some structural guide about how to achieve some functionality. They can apply to both the frontend 
and backend. 

A pattern doesn't necessarily fit for every use-case and may be challenged in the future. As long as 
there are no reasons against it, it should be enforced as documented. 

These patterns ensure maintainability through similar approaches and can keep code clean. 

**Changes to the patterns here (new, changed or removed) must also be considered for the CodeRabbit config in `.coderabbit.yml`, which carries the review rules for these patterns.**

## Patterns

- [AlertDialog vs. Dialog vs. Page](alert-dialog-dialog-page.md) — When to confirm, when to use a dialog, when to use a page
- [Dialog routes](dialog-routes.md) — Always-open dialog routes set `staticData.dialog: true`; route vs. component state
- [API IDs](api-ids.md) — UUID models, `format: uuid` in OpenAPI
- [API Type Handling](api-type-handling.md) — Resources, type safety, frontend type locations
- [Empty Strings](empty-strings.md) — Non-nullable string columns, empty-string defaults
- [Decoupled Route and Page](decoupled-route-and-page.md) — Route/page separation
- [File Storage](file-storage.md) — One disk per file type, disk naming, cloud migration path
- [Form Reset After Submit](form-reset-after-submit.md) — Form state after mutation
- [Frontend and Backend Agree](frontend-backend-agreement.md) — Mirrored values accepted on both sides, guarded by a test
- [Frontend Links](frontend-links.md) — Backend-generated frontend URLs via `FrontendUriBuilder`
- [List Views](list-views.md) — Server-side pagination, sorting, filtering, search; URL state
- [Media URLs](media-urls.md) — Signed temporary URLs vs. direct UUID access
- [Phone Widths](phone-widths.md) — Wrapping action rows, visible primary actions at 320–390 px
- [Prefer the Library](prefer-the-library.md) — Use what the library does; shared config in one place
- [Public API Spec](public-api-spec.md) — Hand-maintained `openapi.yaml` follows every API change
- [Remove What a Change Replaces](remove-what-a-change-replaces.md) — Delete unused pages, props, helpers, routes in the same PR
- [Reuse UI Building Blocks](reuse-ui-building-blocks.md) — Existing components and helpers, with paths
- [Route Hooks and Components](route-hooks-and-components.md) — Data loading patterns
- [Self-contained Migrations](self-contained-migrations.md) — Only `Schema`, `DB::table()` and literals; released migrations are never edited
- [shadcn As They Are](shadcn-as-is.md) — No custom styles on shadcn components; check overrides apply
- [Tokens](tokens.md) — `HasAccessToken` trait vs. self-contained token models

## Introducing new coding patterns

A new pattern should be documented every time something was done in a similar way or was noted multiple times during a 
code review. 

Follow this process to add the new pattern: 
- Write down the pattern in a new Markdown file in this directory 
  - Concentrate on the how and why 
  - Try to keep example code minimal and prefer linking to real implementations
- Add the pattern to [.coderabbit.yml](../../.coderabbit.yml)
- Think about whether a second factor could help enforcing the new pattern 
  - Custom Linting Rule 
  - Unit Test
