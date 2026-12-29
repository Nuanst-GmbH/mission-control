# MC-ADR-001 — Naming and portability

Status: Accepted.

## Decision

Use Mission Control, repository/skill `mission-control` and MC identifiers. Legacy names and IDs remain aliases; historical adopters do not have to rewrite records. Project-specific configuration belongs outside framework defaults.

## Consequences

Reject project-specific branding as the portable default; see [migration](../migration.md).
