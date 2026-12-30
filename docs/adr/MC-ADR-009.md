# MC-ADR-009 — Optional web-chat connectors

Date: 2026-12-30. Status: accepted owner direction; exact transport, auth provider and connector configuration are implementation decisions to verify.

## Context

Planning and research happen in web chats as well as local coding harnesses. Observer must make the same project evidence available to eligible web chat clients without creating a separate integration core or forcing local users onto a hosted service.

## Decision

Support ChatGPT plugins, Claude custom connectors and Gemini Connected Apps via one read-only MCP capability surface. Provide platform-specific configuration and documentation. Current platform capabilities, account/plan requirements, transport and directory publication rules must be verified against official docs and actual eligible clients. Local-only is default; optional user-authorized authenticated remote transport or a secure tunnel/bridge is a separate access boundary, not public exposure of the local dashboard. Use project-scoped access, TLS, bounded sanitized data, expiry/revocation and access audit. Never expose raw logs, prompts, arbitrary files, credentials or other project data. No write-capable MCP, task dispatch, approval or workflow authoring in Observer.

## Alternatives

Separate vendor plugins with duplicate tool implementations; mandatory hosted dashboard; unauthenticated public tunnel; or no chat integration. Rejected for duplication, privacy, dependency and adoption reasons. Official platform listing is an optional future distribution channel subject to platform approvals, not a prerequisite for custom connector configuration.

## Consequences

OBS-009 adds end-to-end connector validation, isolation and user-facing setup to the complete Observer release. Ship only verified support claims; report unavailable platform eligibility precisely. No new spend or external private-data exposure without the relevant authorization. R2/R3 remain deferred.
