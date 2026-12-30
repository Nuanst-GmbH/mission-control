# MC-ADR-008 — Three successive releases and Observer-first scope

Date: 2026-12-30. Status: Accepted (owner direction).

## Context

The initial distribution proves the portable observation foundation. The broader agentic workflow vision includes lightweight continuity and goal-level coordination, but implementing all of them at once would duplicate harness capabilities and create unnecessary scope.

## Decision

One framework with three successive releases: Observer, Companion, Coordinator. Start with Observer; defer the other two. Preserve MC-ADR-003's separation from execution for R1. Skills and optional read-only MCP/CLI expose shared evidence contracts. Existing agent tools and project sources remain authoritative. Simple multiple-project registration and switching are allowed; no forced central runtime or cross-project writes. Later releases require additional ADRs covering authority and state transitions.

## Alternatives and trade-offs

Separate products, simultaneous full workflow engine, or a dashboard-only tool without agent integrations. Rejected: fragmentation, premature complexity, or poor developer fit. Progressive delivery validates adoption and preserves future extensibility.

## Consequences

The [roadmap](../roadmap.md) and [Observer scope](../observer.md) define release boundaries. Release version and dates follow evidence and release policy. Existing v0.1.0, MIT license, CLA gate, security and Git-canonical governance remain unchanged.
