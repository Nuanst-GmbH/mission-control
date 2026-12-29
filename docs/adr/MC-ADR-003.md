# MC-ADR-003 — Observer separated from execution

Status: Proposed baseline, implemented as a candidate.

## Decision

Separate contracts, bounded read-only observer and optional adapters from the authorizing orchestrator. Local goal CLI records checkpoints and selects eligible work; it does not dispatch. Use Node built-ins and static HTML/CSS/JS.

## Consequences

A single centralized task database or compulsory execution service would override existing authority and add dependencies.
