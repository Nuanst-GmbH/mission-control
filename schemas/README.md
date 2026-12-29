# Records and versions

The checked-in JSON Schema files describe `project`, `entity` and `receipt` version `1.0`. Runtime validators in `reference-dashboard/contracts.mjs` also enforce project identity, uniqueness, allowed enums and exact candidate evidence. The config `entities` points to a document with `schema_version`, `project_id` and an `entities` array of entity records. Its `receipts` points to the one registered direct JSON directory. Evidence paths are only relative to the config directory and must be explicitly `shareable`; URLs or paths from receipt data never become file access. Enroll curated sources only.

Use stable IDs, UTC observations, immutable run/attempt identity, exact candidate repository/revision/version/environment, and explicit verification level. `usage` represents a single bounded snapshot with token units, cutoff, partitions and optional observed submission count. Unknown is `null`. Samples carry fixture labels. Release and requirement readiness are derived from the exact gates, not from task phases.

Changes incompatible with `1.0` require a new version, an explicit mapping and migration fixtures; do not silently repair historical records at read time. Other adapters can use the schema without running the observer or goal utility.
