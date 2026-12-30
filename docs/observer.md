# R1 — Observer

Status: approved release focus; implementation and candidate validation pending. Existing v0.1.0 is the baseline. This scope extends its established observer architecture; it does not change authorizing workflows.

## Audience and experience

A developer works normally in their preferred coding harness, while a second-screen dashboard automatically surfaces progress, goals, blockers, decisions, testing, delivery and release evidence. A single-screen user can query the same facts via CLI or read-only MCP. The framework must be useful to vibe coders without forcing them to learn ADRs or fill out forms. Start with existing artifacts and a small project-scoped skill; unsupported integrations use a labeled manual receipt fallback.

## Scope and acceptance targets

- OBS-001 — Project enrollment: minimally configure a project ID, approved roots, source ownership and adapters. Respect all existing policies. Register at least two independent synthetic projects; switch from a single dashboard and optionally view a compact portfolio. Prove no cross-project read or write leakage; no implicit scanning or shared task database.
- OBS-002 — Agent integration: install the project skill or AGENTS fallback in a clean workspace; observe real documented agent outputs or authorized receipts. Provide the straightforward skill/CLI/MCP installation and uninstall path for each verified environment. Test Pi and at least one other available compatible harness where practical; do not claim native integration without evidence. If unavailable, explicitly record the unverified route.
- OBS-003 — Read-only MCP: expose project-scoped overview, goals, tasks, blockers, evidence, freshness and release verdict through shared deterministic core. No write, dispatch, approval, budget expansion or release tools. Verify discovery and actual queries from at least one compatible MCP client; reject unauthorized project access. Local transport preferred; optional, no MCP/server required to use dashboard or skills/CLI.
- OBS-004 — Automatic evidence: use existing Git, test, CI/job, run receipts and canonical document facts, not an independent editable backlog. Demonstrate a newly emitted authorized receipt is shown automatically; stale/missing/conflicting data and last-good recovery; distinguish unknown from zero, mock from live, execution from verification and delivery. Usage estimates distinct from actual charges. Preserve project-level evidence and exact revision/gate semantics.
- OBS-005 — Dashboard: readable responsive second-screen project overview with goals and loops as observed facts, requirement status, blockers, delivery/testing/release evidence, activity and source freshness. Filter or drill to evidence; avoid progress bars implying completion percentages. Show local/synthetic source identity, last update and coverage clearly; use project switcher, keyboard and text labels. No control to execute, approve, pause or cancel work.
- OBS-006 — Public experience: modern Observer-first landing page, prominent GitHub link and install/start commands; step-by-step agent-oriented onboarding, support matrix, security/privacy and documentation navigation; realistic synthetic multi-agent scenario demonstrating completed task versus open goal and release NO-GO. Website and demo use repo-local content only. Roadmap identifies Companion/Coordinator as future without implying availability.
- OBS-007 — Release quality: exact candidate Windows/Linux CI, clean clone without Drive/account/mount, offline runtime, real browser smoke (desktop and mobile layouts), skill loading, MCP conformance and isolation/failure/recovery tests. Verify supported platforms, reproducible artifact, candidate-bound evidence, licensing, CLA intake and security audit. Keep unverified platforms and adapters explicitly labeled. Release and Pages publication require the existing authorization gates; no rewriting v0.1.0 or changing branch protection.

## Explicit non-goals

No new task/goal authoring workflow, write-capable MCP, central agent dispatch, scheduling, role authorization service, paid provider, hosted multi-user service, cross-project goal/dependency coordination or automated approvals. Do not remove existing compatibility APIs merely to narrow scope. Do not modify adopter production repos or releases without their own authorization.

## Definition of done

A fresh external developer can clone, adopt an existing workflow non-invasively, observe two isolated synthetic projects, retrieve scoped facts via real supported integrations and inspect source-backed updates in the dashboard. The website explains and demonstrates this experience. All required gates are recorded against the same candidate and known gaps remain visible. A build or task completion is not a release.
