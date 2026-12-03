# API IDs

- Models use UUID primary keys with the `HasUuids` trait, e.g. `api/src/Models/Animal.php`. Do not expose auto-increment ids.
- In `api/public/openapi.yaml`, path parameters and id properties are `type: string` with `format: uuid`.
- Frontend id types are `string`.
