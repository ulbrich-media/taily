# Agents Guide

Quick reference for AI agents working on this project.

## Project Overview

Taily system built with Laravel. Supports the adoption process from applicant assessment through legal contracts and handover.

## Repository Structure

```
.
├── api/        # Laravel app - all DDEV commands run here
├── docs/       # Project documentation 
├── docs/ADRs/  # Architecture decisions
├── frontend/   # React based SPA
└── agents.md   # This file
```

## Key Technical Decisions

1. **Laravel 13** with Blade templates (ADR-001, ADR-002)
2. **TailwindCSS + Shadcn/ui** for styling
3. **Laravel Fortify** for authentication (ADR-008)
4. **DDEV** runs in `api/` folder only

## Development Workflow

- All Laravel code lives in `api/`
- Run `cd api` before any `ddev` commands
- Always use `ddev` commands:
  - `ddev artisan` instead of `php artisan`
  - `ddev composer` instead of `composer`
  - `ddev php` instead of `php`
- Database: MySQL 8.4
- PHP: 8.3

## Important Notes

- Keep solutions simple - avoid over-engineering
- Follow existing Laravel conventions
- ADRs document architectural decisions - reference them for context
- docs folder contains Markdown files about knowledge and defined features
- UI language is hardcoded German for now; code based language is always English 

## Testing Requirements

Follow the patterns described in `development-process.md` for all testing work.

### Backend

- PHPUnit tests live in `api/tests/Unit/` (pure business logic, no framework dependencies) or `api/tests/Feature/` (HTTP-level integration tests).
- Run the backend test suite before completing any backend work:
  ```bash
  composer test
  ```

### Frontend

- Vitest + React Testing Library tests live alongside the source files as `*.test.ts` / `*.test.tsx`, or in `frontend/src/test/`.
- Write Vitest + RTL tests for critical frontend interactions (form behaviour, data transformations, key UI flows).
- Run the frontend test suite before completing any frontend work:
  ```bash
  npm run test
  ```

### Linting & formatting

Run all quality checks before finishing:
```bash
# Backend
./vendor/bin/pint

# Frontend
npm run lint
npm run format
```

## Coding Patterns

**Read `docs/coding-patterns/` (start with its [README](docs/coding-patterns/README.md)) before any frontend or API work.** Reviewers check changes against these pages.

**Read [`docs/README.md`](docs/README.md) for what is documented where; update the docs a change makes wrong in the same PR.**

- **Reuse UI building blocks** — Look for an existing component or helper before writing one. → [reuse-ui-building-blocks](docs/coding-patterns/reuse-ui-building-blocks.md)
- **shadcn as is** — No custom hover/opacity styles on shadcn components; check overriding classes apply. → [shadcn-as-is](docs/coding-patterns/shadcn-as-is.md)
- **Remove what a change replaces** — Delete what the change made unused in the same PR. → [remove-what-a-change-replaces](docs/coding-patterns/remove-what-a-change-replaces.md)
- **Prefer the library** — Use what a library already does before hand-building. → [prefer-the-library](docs/coding-patterns/prefer-the-library.md)
- **Frontend and backend agree** — Mirrored values are accepted on both sides and guarded by a test. → [frontend-backend-agreement](docs/coding-patterns/frontend-backend-agreement.md)
- **Phone widths** — Usable at 320–390 px. → [phone-widths](docs/coding-patterns/phone-widths.md)
- **Self-contained migrations** — Migrations use only `Schema`, `DB::table()` and literal values, no app classes; released migrations are never edited. → [self-contained-migrations](docs/coding-patterns/self-contained-migrations.md)
- **API IDs** — UUID models; `string, format: uuid` in OpenAPI. → [api-ids](docs/coding-patterns/api-ids.md)
- **Public API spec** — Hand-edit `openapi.yaml` with every API change. → [public-api-spec](docs/coding-patterns/public-api-spec.md)
- **AlertDialog vs. Dialog vs. Page** → [alert-dialog-dialog-page](docs/coding-patterns/alert-dialog-dialog-page.md)
- **Dialog routes** (`staticData.dialog: true`) → [dialog-routes](docs/coding-patterns/dialog-routes.md)
- **API type handling** → [api-type-handling](docs/coding-patterns/api-type-handling.md)
- **File storage** → [file-storage](docs/coding-patterns/file-storage.md)
- **Media URLs** → [media-urls](docs/coding-patterns/media-urls.md)
- **Route-specific hooks and links** — Use `Route.useParams()`, `Route.Link`, and imported `Route.useNavigate()` instead of generic router hooks. → [route-hooks-and-components](docs/coding-patterns/route-hooks-and-components.md)
- **Decoupled routes and page components** — Route files own data fetching and navigation; page components own UI and mutations, communicating via callback props. → [decoupled-route-and-page](docs/coding-patterns/decoupled-route-and-page.md)
- **Frontend links via callback** — All backend-generated frontend URLs must go through `FrontendUriBuilder`; never build callback URLs inline. → [frontend-links](docs/coding-patterns/frontend-links.md)
- **Token patterns** — Use the `HasAccessToken` trait to gate access to an existing record; use a self-contained token model when the token record is the business object. → [tokens](docs/coding-patterns/tokens.md)
- **Empty strings** — String fields default to `''` (set via `$attributes` in the model), never `null`, unless `null` carries distinct semantic meaning. → [empty-strings](docs/coding-patterns/empty-strings.md)
- **List views** — Large lists (adoptions, animals, people) are paginated, sorted, filtered and searched on the server via query params; state lives in the URL; no client-side data tables. → [list-views](docs/coding-patterns/list-views.md)

## Public API

The public API is documented via a static OpenAPI spec at `api/public/openapi.yaml`, served at `{baseUrl}/openapi.yaml`.

**When changing any public API endpoint** (routes in `api/routes/api.php`, controllers in `api/src/Http/Controllers/Api/`, or resources in `api/src/Http/Resources/Api/`), update `api/public/openapi.yaml` to reflect the change. There is no auto-generation — the file is the source of truth for external consumers.

## Restrictions

- You are not allowed to add packages on your own. You can consider them but have to ask for consent before installation. See `docs/agents/dependency-approval.md` for the procedure once a dependency is approved.

## Agent skills

### Issue tracker

Issues live in GitHub Issues (`ulbrich-media/taily`); external PRs are not a triage surface. See `docs/agents/issue-tracker.md`.

### Triage labels

Default label strings: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Multi-context repo — `CONTEXT-MAP.md` at the root points to per-context `CONTEXT.md` files (one for `api/`, one for `frontend/`); system-wide decisions live in `docs/ADRs/`. See `docs/agents/domain.md`.
