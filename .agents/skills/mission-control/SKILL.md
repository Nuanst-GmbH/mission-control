---
name: mission-control
description: Define durable project goals and execution loops, adopt or maintain a read-only Mission Control dashboard, normalize source-backed evidence and usage, verify closeout, or contribute to the Mission Control framework.
---

# Mission Control

In the framework checkout, read `AGENTS.md`, `specs/mission-control-v1.1.md`, `specs/goal-and-loop-v1.0.md`, `docs/adoption.md`, and `docs/adapters.md`. In a project installed with the adopter, the standards and adapter guide are in this skill's `references/`; follow the active project `AGENTS.md`. Repository documentation is canonical. Verify the skill is discoverable in the active workspace, or use `AGENTS.md` without a skill mechanism.

1. Establish authorized scope, canonical sources, stable identifiers, owner, exact acceptance and finite cumulative budget. Freeze the goal contract and protect completed work. Do not start a system, external action or worker by assuming authority from a receipt or capability.
2. Persist each significant transition through existing tooling. Select eligible work deterministically, execute only within authority, verify, reconcile and continue independent branches. On a failed approach retain the evidence; retry only with a materially different authorized hypothesis. Never infer success from a missing receipt or temporary service outage.
3. Normalize evidence conservatively. Keep scope, execution, verification, delivery and release independent. Cite exact candidate and source freshness. Unknown usage is not zero; observed estimates are not bills. Preserve fixtures and stale sources as labeled data. No credentials, account IDs, raw prompts or sensitive logs in evidence.
4. Verify exact outcome and current dashboard visibility before handoff. Report a precise gap and next executable command if blocked. Record remaining allowances; do not renew them on resume. Never replay a run merely to update visibility. Only owner-authorized and verified external publication can count as a release.
5. For framework contributions, read `CONTRIBUTING.md` and `docs/adr/MC-ADR-007.md`, update schema/contracts/tests together, use synthetic fixtures, run `npm run check` and the clean-clone procedure. Keep build and contributor onboarding independent of private sources. Follow the public release gates and do not merge external contributions until the CLA and contributor assent are verified.
