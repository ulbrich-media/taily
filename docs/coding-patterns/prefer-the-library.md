# Prefer the Library Over Hand-Built Code

If a library in use already does the job, use it before writing your own walker, parser or sanitizer.

- **Rich text**: Tiptap renders and parses its own document model; use that round trip instead of walking the JSON yourself. For link validation use Tiptap's `isAllowedUri` option, as `frontend/src/components/field/RichTextEditor.tsx` does (with `safeHref` from `frontend/src/lib/richText.ts`).
- **Shared configuration lives in one place.** If the editor, the renderer and a converter need the same extension list, build it once and import it; do not repeat it per consumer.
- **Forms**: validation belongs in the zod schema (see `frontend/src/components/form/jsonSchemaToZod.ts` and the `zFieldDate*` helpers), not in ad-hoc checks in submit handlers.
- **Backend**: use Laravel's validation rules, Resources, policies and `HasUuids` rather than hand-written equivalents.

Before adding a utility, check the library's docs and the packages already in `package.json` / `composer.json`. Adding a package needs approval, see `docs/agents/dependency-approval.md`.
