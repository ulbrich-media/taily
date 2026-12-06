# Taily: goal

The project's purpose and intended behaviour, for the agents that find work or decide on the owner's behalf (Dispatch's scout, judge and merge triage) and for every other role. Read it before proposing or deciding anything the task itself does not settle.

## Purpose
Taily helps animal welfare organizations run adoptions from the first application to the handover: animals, people, the adoption case file, pre-inspections, contracts, transport, the public application and the applicant portal. The organization's members should spend their time finding good homes, not keeping track of the process.

## Users
- **Members of an animal welfare organization** (mediators, inspectors, admins): use the admin SPA every day. Mostly volunteers, not technical, often on a phone. The UI is German.
- **Applicants and adopters**: use the public application form and the applicant portal (magic-link login). They are members of the public; their data is personal data.
- **Operators**: install and update Taily on their own, often shared, hosting via Composer.
- **The owner**, a single developer, builds Taily mostly through Dispatch.

## Intended behaviour
Described in these docs; they win over this summary:
- What Taily is and the roadmap: [README](../README.md)
- Domain terms: [glossary](../docs/glossary.md), [context map](../CONTEXT-MAP.md)
- Features: [docs/features](../docs/features)
- Architecture decisions: [docs/ADRs](../docs/ADRs)
- How code is written: [AGENTS.md](../AGENTS.md), [docs/coding-patterns](../docs/coding-patterns), [CONTRIBUTING.md](../CONTRIBUTING.md)
- Releases and distribution: [release architecture](../docs/release-architecture.md)

## What good looks like
- A member finishes each step of an adoption without help and without looking up where things are.
- Applicants' personal data is collected only where needed, protected, and never shown to people who should not see it.
- Installing and updating on shared hosting keeps working (no new server requirements).
- Errors that operators' Sentry reports get fixed, and the same error does not come back.
- Pages feel fast on a phone.

## Non-goals
- No hosted or SaaS version, no telemetry to the project: Taily never receives operators' data.
- No new server requirements beyond shared PHP hosting (no Node at runtime, no required queue workers or extra services).
- No features for other kinds of organizations than animal welfare.
- No new packages without the owner's approval ([dependency approval](../docs/agents/dependency-approval.md)).
- No unplanned new features.

## Constraints
- Taily is in beta: data structures may change, but migrations must still run safely on existing installations.
- The repository is public: proposals, plans and PR texts never quote data from Sentry or other outside sources (no URLs with IDs, IPs, personal data, breadcrumbs, replay content). Refer to the Sentry short ID.
- UI copy is German; code, comments, commits and PR texts are English.

## Ambitious goals
*Draft: the owner replaces or confirms these.*
- **Phase 1 done**: inspection, contract, transport and the applicant portal finished as described in the roadmap.
- **Hardened**: All existing features are properly tested and hardened, so they work properly in the wild. 
- **No recurring errors in Sentry**: every unresolved Sentry issue of the taily projects is either fixed or knowingly ignored.
- **Fast on a phone**: the admin SPA and the application form become interactive in under a second on a mid-range phone.

## Ask the owner
The judge and merge triage always hold these for the owner:
- Anything that changes how applicants' personal data is stored, shown, exported or deleted (GDPR).
- Contract wording and legal texts.
- Database changes that transform or delete existing data.
- Changes to the release pipeline, the Composer package layout or the public API for websites.
- Product direction: new features beyond the roadmap and open issues, or removing a feature.
