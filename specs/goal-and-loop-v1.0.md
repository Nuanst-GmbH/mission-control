# Goal and loop standard V1.0

## MC-G01 — Contract

Record goal ID, owner, outcome, scope/exclusions, authority, dependency map, frozen acceptance evidence, wall and active budget, stop conditions and handoff. A ceiling is not a target. Use [the starter contract](../templates/goal.json).

## MC-G02 — Persistent loop

Persist transition and evidence before advancing. Re-evaluate the exact outcome, choose eligible work, run within authorizations, verify, reconcile and repeat. Keep independent branches moving when another branch is blocked. Separate goal, loop, task and individual attempts. An irreversible action or model retry is not authorized by a status transition. Preserve failed receipts and require materially changed hypotheses for retry.

## MC-G03 — Stop and consent

Genuine stops: outcome satisfied, no eligible paths, owner-only evidence gate, exhausted cumulative budget, safety/permission stop or cancellation. Identify the specific blocker, not a generic request for approval. `awaiting_owner` is not `complete`. Resumption uses original elapsed time and accounted active occupancy without reset. Reserve time for closeout.

## MC-G04 — Handoff

Capture durable phase, remaining allowance, attempted work and evidence, unresolved authority, and exact next command. Use the existing orchestrator to dispatch; this reference CLI only records and selects. Trusted owner authority is external to the tool; an evidence pointer is not approval by itself.

## MC-G05 — Verify

Show that completion of one task does not close the goal; failed work can yield to independent work; a changed hypothesis is required to requeue; owner-blocked and exhausted paths remain distinct; persisted checkpoints preserve cumulative accounting; exact outcome evidence, not task count, closes the goal. Compare actual visibility against observer receipts without a model call.
