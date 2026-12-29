# Adopt in a clean project

Requires Node.js 22+ and Git; no global installation, account, model, or mounted store. From the framework clone, choose an empty destination: `npm run adopt -- /path/to/empty-project`. It installs the synthetic starter, project-local skill and references, local state ignore and AGENTS fallback. For existing projects, merge reviewed instructions manually; do not overwrite project policy. Launch using `npm start -- /path/to/project/project/mission-control.json 8787` from the framework clone. Serve only synthetic or explicitly enrolled shareable evidence.

In Pi start from that destination and inspect `/skill:mission-control`; reload if already running. Tools without skill discovery should read project AGENTS.md. No global setting changes. Uninstall by stopping this listener and removing only the installed files you no longer need; preserve your own source receipts and committed records.

Verify one new permitted receipt appears on refresh. For the starter, copy `project/pi-export.json` to a new scratch file and set its `observed_at` to current UTC; run `node adapters/pi.mjs INPUT_JSON DESTINATION/project/receipts orchard-demo`. Do not modify the original examples or convert fixture labels to verified. A stale historical example is expected before new evidence.

Use `npm run goal -- init CONTRACT STATE`, then `next`, `start … TASK`, and `finish … TASK passed EVIDENCE_ID` or `finish … TASK failed remediable`. Persist in ignored local state; never reset to gain new allowance. Retry only with `requeue … TASK NEW_HYPOTHESIS_ID`. `record-owner-evidence … TASK EVIDENCE_ID` only records an externally verified owner decision and does not authorize or execute it. A blocker on one branch does not stop independent work. If the checkpoint lock is left after an interruption, reconcile owner process and state before removing it; never run two writers.

Use `npm run reconcile -- http://127.0.0.1:8787/ orchard-demo REL-001 release no_go` after fresh source evidence. A stale or last-good projection is not a pass. Optional exact commit and evidence ID arguments refine the check.
