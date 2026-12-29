# Developer guide

Use Node.js 22+ and Git. `npm run check` runs deterministic tests and builds `dist/`. No npm packages are required. The observer reads a project config and emits a bounded snapshot; see `reference-dashboard/contracts.mjs`, `files.mjs`, `model.mjs`, and `server.mjs`. Static browser files are under `reference-dashboard/ui/`. Pages reuses that UI only with a synthetic snapshot. Goal and adoption CLIs are in `scripts/`.

For a clean clone run `node scripts/clean-smoke.mjs` after `npm run check`. To prove isolation, feed a git bundle to a clean container with Git and Node, no host mounts, no credentials and disabled networking; clone the bundle inside, then run those two commands there. Use an already approved runtime. Running a test on a personal browser profile is not needed; use isolated browser contexts.

Use `npm run audit` on the exact candidate before external actions. It checks tracked files, reachable Git blobs and the built site for known credential/path patterns and unsuitable payloads. It complements manual rights and privacy review; it cannot grant licensing. The optional publication flag requires the release authorization record and LICENSE.
