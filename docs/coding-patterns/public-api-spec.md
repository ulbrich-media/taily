# Public API Spec

`api/public/openapi.yaml` is a hand-maintained OpenAPI 3.0 spec. There is no auto-generation, and it is the source of truth for external consumers.

- A change to `api/routes/api.php`, `api/src/Http/Controllers/Api/` or `api/src/Http/Resources/Api/` needs a matching edit to `api/public/openapi.yaml` in the same PR.
- Ids are `string` with `format: uuid`, see [API IDs](api-ids.md).
- Response shapes mirror the Resources, see [API Type Handling](api-type-handling.md).
