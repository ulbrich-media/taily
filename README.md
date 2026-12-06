# Taily

Animal adoption is a process, not just a moment. Taily keeps your animal welfare organization on top of every step, so you can focus on finding loving homes instead of staying organized.

Self-hosted. Runs on shared hosting. Installs best via Composer.

> [!WARNING]
> Taily is in active beta development. The API and data structures will change without notice. Do not use in production.

## Roadmap

**Phase 0 — Foundation** `released`  
Basic setup, user management, and core data management (animals, people).

**Phase 1 — Adoption Process** `in progress`
- Inspection `in progress`
- Contract `in progress`
- Transport management `in progress`
- Applicant portal `in progress`
- Public API for websites `released`
- Tiervermittlung.de export `released`

**Phase 2 — Ecosystem** `planned`  
Tasso export, public APIs, audit trails, GDPR-compliance and the production v1 release.

**Considering for the future**  
Follow-up inspections · Social media manager · AI support

## Installation

Taily is distributed as a Composer package. New installations start from the [`taily-app`](https://github.com/ulbrich-media/taily-app) scaffold. Other installation methods will follow.

## Development

- Backend setup (DDEV): [api/README.md](api/README.md)
- Frontend setup: [frontend/README.md](frontend/README.md)
- Commit conventions and process: [CONTRIBUTING.md](CONTRIBUTING.md)

## Project Structure

```
.
├── api/       # Laravel application with DDEV
├── docs/      # Project documentation, features and ADRs
├── frontend/  # React based SPA
└── README.md  # This file
```

## Technology Stack

- **Backend**: Laravel 13 (PHP 8.3), MySQL 8.4, Laravel Fortify
- **Frontend**: React 19, TypeScript, Vite, TailwindCSS 4 with Shadcn/ui components, TanStack Query, TanStack Router, react-hook-form, zod

See [docs/ADRs](docs/ADRs) for architecture decisions and [docs/coding-patterns](docs/coding-patterns/README.md) for coding patterns, e.g. [dialog routes](docs/coding-patterns/dialog-routes.md).

## License

[AGPL-3.0](LICENSE)
