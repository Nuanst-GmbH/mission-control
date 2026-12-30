# Release roadmap

2026-12-30 | Owner-approved release sequencing. Version numbers and dates are not assigned here; use the release policy and candidate evidence. The published v0.1.0 is a technical foundation, not a claim that the full Observer release scope is complete.

One MIT-licensed, vendor-neutral framework, one shared core, three successive releases; no separate products or commercial editions. Preserve existing project history and support gradual adoption.

| Release | Purpose | Integration and authority |
|---|---|---|
| R1 — Observer | Trustworthy visibility of existing agentic work, from a single project to a simple registered project portfolio. | Project-scoped skills and instructions for evidence emission; optional read-only MCP (local and web-chat connector paths), CLI and adapters; human dashboard is an evidence projection. Never drives execution, approves decisions or alters source workflow. |
| R2 — Companion | Continuity for vibe coders, solo developers and people switching agents or sessions. | Lightweight project memory, goals, decisions and handoffs; scoped write operations only after an authority ADR. Progressive governance, not mandatory formal process. |
| R3 — Coordinator | Persistent goal-level coordination across existing coding agents and harnesses. | Goal contracts, dependencies, eligible-work selection, cumulative budgets and acceptance evidence; scoped workflow capabilities. Harnesses continue to execute and dispatch. |

## Current focus

Only R1 is in scope for the next implementation and release campaign. See [Observer scope](observer.md). R2–R3 are future roadmap direction, not implemented commitments. Existing optional goal/loop recording utilities remain compatible; their presence does not make R1 a coordinator or justify expanding execution authority.

## Shared guardrails

Project isolation, local-first operation, no required Google Drive/cloud service/vendor, deterministic reconciliation, no extra model calls for routine refresh, source ownership preserved, contribution and security policies unchanged. An individual project may run its own instance; a local installation may optionally observe multiple explicitly enrolled projects. No central hosted service, automatic project discovery, complex role system, cross-project coordination, or agent dispatch in R1.
