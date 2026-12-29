# Compatibility

| Environment | Scope | Status source |
|---|---|---|
| Windows and Node 22+ | local dashboard, source adapter, tests, static build | Actual versions tested in [validation](validation.md) |
| Linux and Node 22+ | local CLI/observer and no-mount clean clone | Actual version in validation when proven |
| macOS | Node portability intended | Not verified |
| Pi CLI | workspace skill discovery plus explicit export adapter | Discovery and export tests; no native scheduler claim |
| Codex / Cursor / other agents | AGENTS fallback and manually prepared receipts | Not verified as native integrations |
| Chrome | isolated browser UI | Actual smoke in validation when available |
| Other browsers / screen readers | standards-based markup intended | Not independently verified |
| GitHub Actions / Pages | checked-in workflow and static artifact | Hosted verification pending first public release |

Synthetic examples do not establish production verification.
