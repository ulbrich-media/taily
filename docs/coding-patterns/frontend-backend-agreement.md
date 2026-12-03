# Frontend and Backend Agree

Every value the frontend can produce must be accepted by the backend, and the other way round. This covers link schemes, enum values, maximum lengths and validation rules.

- Example: the rich text editor accepts links via `safeHref` (`frontend/src/lib/richText.ts`). If the backend validates or sanitizes the same content, it must allow exactly those schemes.
- When a list is mirrored on both sides (an enum, a set of allowed schemes, field types), keep one side as the reference and **guard the mirror with a test** that fails when they diverge: a PHPUnit test in `api/tests/` or a Vitest test next to the frontend code that compares against the same list.
- A new validation rule in a FormRequest needs the matching zod rule in the form, and vice versa.
- Frontend types mirror the backend Resources, see [API Type Handling](api-type-handling.md).
- When adding a value on one side, grep the other side for the old list and update it in the same PR.
