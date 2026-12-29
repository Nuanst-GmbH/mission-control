# Adapter author guide

Adapters translate existing approved evidence to [version 1.0 receipts](../schemas/README.md). Provide a stable source ID and project ID, unique immutable run/attempt identity, exact observations and evidence pointers. Match candidates by repository, commit, version and environment. Limit exported text to short reviewable summaries. Do not ingest transcripts, authentication, private browser data or raw tool logs. Export only approved, bounded files.

## Pi

Pi skill installation is project scoped. The reference adapter maps a compact, explicitly prepared project-local export (see `examples/synthetic/pi-export.json`), not a daemon or undocumented provider integration. Example: `node adapters/pi.mjs INPUT_JSON RECEIPT_DIR PROJECT_ID`. It writes a new uniquely identified receipt atomically; it refuses replacement. A Pi accepted/committed phase is execution completion only in this mapping; it is not release verification. Report actual verification in a separately authorized receipt.

## Manual, CI, scheduled and other agents

Any authorized lead or job can write conforming receipts via existing artifact mechanisms. A completed schedule may be no-change; retain scheduled time, batch ID and attempt. Codex, Cursor, remote agents and CI need their own validated adapter or manual export. The reference does not query vendor APIs, provider usage, schedulers or agent accounts. State this limitation when onboarding.

## Conformance

Test scope rejection, candidate mismatch, conflicting IDs, no-change occurrences, missing measurements, stale and corrupt sources, and live versus fixture distinctions. No model calls to translate each refresh. Keep compatibility boundaries in [compatibility](compatibility.md).
