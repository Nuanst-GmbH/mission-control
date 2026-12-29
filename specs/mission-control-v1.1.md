# Mission Control standard V1.1

Portable contract for software, research, infrastructure, data and scheduled work. This repository is canonical for the framework. An adopter retains authority over its own project records. The observer never grants approval, dispatches work, merges, publishes, spends or writes source records.

## MC-001 — Source authority and isolation

Link scope to approved project records, implementation to exact repository and revision, execution to receipts, and release to exact approval and deployment evidence. Register project IDs, roots, permitted file types, discovery bounds and refresh limits. Do not scan unrelated repositories, working histories, agent sessions, or arbitrary drives. Do not introduce a second product or task database.

## MC-002 — Normalized records

Use `schema_version`, `project_id`, stable entity/source IDs, observed UTC and evidence UTC when known, named repository/revision/version/environment, evidence keys, and confidence level. Receipts capture run/attempt, actor, task/goal, timestamps, independent outcome axes, exact gates and optional usage. Scheduled occurrence identity includes project, source, schedule, batch, scheduled time and attempt. Deduplicate equivalent receipts; flag conflicts without replacing original evidence. Use atomic or equivalent conditional writes and bounded validation. Omit unknown measurements or use null, not zero.

## MC-003 — Independent axes and reconciliation

Scope, execution, verification, delivery and release verdict are separate. A local commit is not a PR, a PR is not merged, a merge is not a deployment. Generated is not delivered; mock is not production verification. An explicit NO-GO is not overridden by a later unrelated pass. Match gates against exact version, environment, commit and repository. Surface absence, conflict, staleness and per-source evidence limits; label the last good snapshot when serving it. Never calculate an overall progress percentage from agent task counts.

## MC-004 — Views and visible evidence

Default to Overview. Keep Roadmap/Releases, Requirements, Delivery, Testing/Compatibility, Architecture/Risks and Agent Operations distinguishable. Use stable IDs, meaningful task names, accessible text labels, responsive layouts, evidence links and source health. Requirements progress is ordinal, not a percent. A verified or integrated slice does not establish full release readiness; reserved green requires explicit requirement and exact release evidence. Status indicators have textual tooltips and equivalent accessible descriptions. Blockers use recorded summary and stage where available, not guessed causes.

## MC-005 — Adapter profiles

Deterministic adapters can link accepted project Markdown, Git/CI facts, agent outputs, schedules, manual and periodic consolidated receipts. Measure support on actual environments; unsupported or fixture-only routes are labeled. No extra inference on refresh. Pi uses the explicit project-local export adapter in this reference, not a global worker/controller integration. Local polling is bounded, nonoverlapping and paused when the tab is hidden. Remote attachments need separate approved access and an honest synchronization-delay model.

## MC-006 — Permanent operating rule

At meaningful transitions persist authorized state, receipt and evidence before advancing. Before reporting completion or a blocker reconcile the exact task, commit/PR, requirement and release as applicable. Report gap and last known source when unavailable; continue independent eligible work. Do not replay actions just to restore visibility. Install the rule into actual project-scoped agent instructions; verify discovery.

## MC-007 — Security and runtime

Loopback only, expected Host and Origin, read-only GET/HEAD, bounded paths/reads and request limits, no user-controlled shell commands, no path traversal or symlink/junction/reparse escape. Serve explicitly registered evidence IDs, not arbitrary paths. Escape untrusted input, enforce CSP and keep assets local. Do not serve raw prompts, personal data, secrets, account tokens or sensitive logs. No telemetry, embedded provider access, embeddings or model calls. Hosted multi-user deployment requires separate ACL, authentication and TLS design.

## MC-008 — Adoption and evidence

Record scope, adapter sources and gaps, acceptance, resource authorization, startup and closeout commands. Independently validate a clean setup, exact receipt visibility without restarts, last-good recovery, conflict handling and security tests; show real vs fixture results explicitly. Keep product status separate from agent status. Use [the adoption guide](../docs/adoption.md), [schemas](../schemas/README.md) and [requirements](../docs/requirements.md).

## MC-009 — Goal and loop interplay

Apply [the goal and loop standard](goal-and-loop-v1.0.md). Goal, loop, task and attempt are distinct. Resume from cumulative accounting, pending evidence and a materially justified next action; execution authority remains with the owner and existing orchestrator.

`PMC-001` through `PMC-008` are legacy aliases for `MC-001` through `MC-008`. Keep original evidence and use explicit translation; see [migration](../docs/migration.md).
