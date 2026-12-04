# Documentation guide

What each part of Taily's documentation is for, and how detailed it should be.

| Where | What it holds |
| --- | --- |
| [features/](features/) | User-visible behaviour per feature: what members, applicants and operators can do and see. Not implementation. |
| [ADRs/](ADRs/) | Architecture decisions. Accepted ADRs are not rewritten; a changed decision gets a new ADR that supersedes the old one. Start from [the template](ADRs/ADR-000-template.md). |
| [coding-patterns/](coding-patterns/README.md) | How code is written. Reviewers enforce these. |
| [glossary.md](glossary.md), [CONTEXT-MAP.md](../CONTEXT-MAP.md), [api/CONTEXT.md](../api/CONTEXT.md), [frontend/CONTEXT.md](../frontend/CONTEXT.md) | Canonical domain terms. |
| [data-scheme.md](data-scheme.md) | The data model. |
| [release-architecture.md](release-architecture.md) | Distribution and releases. |
| [ai-development-process.md](ai-development-process.md) | The AI-assisted development workflow (GitHub Issues, CodeRabbit, Claude Code). |
| [agents/](agents/) | Rules for agents: [dependency approval](agents/dependency-approval.md), [issue tracker](agents/issue-tracker.md), [triage labels](agents/triage-labels.md), [domain docs](agents/domain.md). |
| [openapi.yaml](../api/public/openapi.yaml) | The public API contract, maintained by hand. |
| [api/README.md](../api/README.md), [frontend/README.md](../frontend/README.md) | Setup. |

## The rule

A change that alters behaviour described in these docs updates the page in the same PR. A new user-visible behaviour in an area that has a page is added to that page.

Implementation details stay in the code and its comments; don't document them in `docs/`.
