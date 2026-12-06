# Self-contained migrations

A migration is frozen the day it is released, but it keeps running: on every fresh install and on every installation that has not migrated yet. The application code around it keeps changing. A migration that uses application code breaks, or silently does something else, when that code changes.

## The rule

**Migrations use only `Schema`, `DB::table()` and literal values.** No models, enums, casts, services, or constants from `api/src/`.

- Name tables, columns and values as plain strings: `->where('type', 'info')`, not `FieldType::INFO`.
- Write rows with `DB::table()`, not with models: model casts, events and default attributes change over time.
- A data migration that needs real logic carries a small, frozen copy of it as private methods.
- If the logic is too large to copy, don't convert in a migration: handle the old format when reading it, or provide a one-off artisan command. If the data isn't in use yet, consider not converting it at all.

## Released migrations are never edited

A migration that is on `development` is never changed, not even to fix a reference to a renamed class. An edit never reaches databases that already ran it, so installations would differ. Change things with a new migration. Migrations that exist only on your branch may still change.

## Older migrations that use application code

Some released migrations predate this rule. For example, [`2026_11_28_000000_convert_rich_text_fields_to_json.php`](../../api/database/migrations/2026_11_28_000000_convert_rich_text_fields_to_json.php) uses `RichTextProfile` and the rich text converter. Keep what they reference resolvable: renaming or removing a referenced class, case or method breaks a fresh install. Once every installation has run them, such migrations can be squashed with `ddev artisan schema:dump --prune` (run in `api/`). `--prune` deletes the migration files, so first rewrite or remove the tests that `require` them (such as `RichTextFieldsTest`).
