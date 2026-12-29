# Validation records

No publication, hosted CI, live Pages deployment or release GO is established here. See [the release policy](release.md) and [compatibility matrix](compatibility.md).

## Reference candidate verification

Implementation revision `1e58d2677973200681278b649bacfdc103a2494d` was exercised as follows:

| Check | Recorded result |
|---|---|
| Windows Node v26.15.1 | 11 deterministic tests; Pages artifact; project-base link check; fresh adopter with an added receipt visible on the same listener. |
| Linux Node v26.13.1 | Clean clone from a Git bundle in an existing read-only container, with network disabled, no host mounts, and empty credential home. The 11 tests, adopter, Pages build, exact synthetic NO-GO reconciliation, durable resume, and audit passed. A disposable branch changed an onboarding document, committed the change, then repeated tests/build/adoption. |
| Pi | Installed Pi resource loader discovered the project skill in a fresh Windows adopter without diagnostics or model calls. Pi's skill parser also discovered it in the isolated Linux clean-clone adopter with no host mounts or network. Linux full agent invocation was not tested. |
| Chrome 159.0.8154.113 | Isolated 390×844 browser, keyboard skip, requirement stage tooltip and accessible label, rendered/raw Markdown, automatically visible receipt via polling, activity-to-task deep link, and Pages demo at `/mission-control/`; zero page errors. |
| Content check | Index, working files, reachable Git objects and built static output scanned; manual privacy review still applies. The audit does not establish licensing or appoint maintainers; see the separately approved [rights record](RELEASE-AUTHORIZATION.json). |

Core commands: `npm run check`, `node scripts/clean-smoke.mjs`, `npm run audit`. For browser verification set `MC_BROWSER_MODULE` to a trusted existing Playwright module entry and `MC_BROWSER_EXECUTABLE` to an existing browser binary, then run `node scripts/browser-smoke.mjs` after the build. No project dependency is installed. No independent live deployment, production adapter, macOS, screen reader or hosted CI result is asserted.
