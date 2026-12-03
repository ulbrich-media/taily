# Remove What a Change Replaces

A change that replaces behaviour deletes the old behaviour in the same PR. Do not keep it alive "just in case".

- Old pages, routes (including the entry in the route tree and links to them), components, props, helpers, types, translations and tests that the change made unused are removed.
- Props that no caller passes any more are removed from the component and its tests.
- Old API endpoints, resource fields and their `api/public/openapi.yaml` entries go too, unless an external consumer still needs them; then say so in the PR.
- Before finishing, `grep` for the names you replaced. Anything that is only referenced by itself or by its own test is dead.
- No compatibility shims or fallbacks to the old behaviour. The app has one behaviour at a time.
