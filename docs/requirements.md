# Requirements and evidence gates

| ID | Launch condition | Candidate evidence |
|---|---|---|
| MC-REQ-001 | Portable skill, instructions and verified agent discovery | Project-local skill, AGENTS fallback; see compatibility |
| MC-REQ-002 | Versioned schemas and deterministic adapters | schemas, adapters and contract tests |
| MC-REQ-003 | Reproducible observer, truthful axes, evidence and tooltips | reference dashboard and synthetic/browser checks |
| MC-REQ-004 | Clean adoption, automatic receipt visibility and durable resume | adoption guide and offline clone smoke |
| MC-REQ-005 | Candidate-bound checks, isolation and failure recovery | security, release and recovery tests |
| MC-REQ-006 | Approved license, maintainers, onboarding and CI | MIT and maintainer recorded; external merges blocked pending CLA approval |
| MC-REQ-007 | Static Pages build and verified live revision | local artifact only until live deployment is verified |
| MC-REQ-008 | Legacy mapping without rewriting history | migration guide |
| MC-REQ-009 | Canonical Git documentation and Drive-free build/adoption | ADR-007, clean clone without external sources |

Assumptions: development on Windows with isolated Linux test environment; intended Node-based portability beyond verified environments is not support evidence. Authors and maintainers need access to Git, not any private document store. The framework has no default external inference, data export or telemetry. The operator explicitly registers source data under their own permission model. Inbound contribution rights remain separate from the approved outbound license and maintainer appointment.

## Next release

The approved R1 scope and acceptance targets OBS-001–009 are maintained in [Observer scope](observer.md). Existing launch requirements remain binding. Companion and Coordinator are future releases described in the [roadmap](roadmap.md); they do not expand R1 authority.
