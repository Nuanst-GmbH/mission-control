# Mission Control

A read-only, evidence-driven dashboard and portable operating rules for human and agentic work. Track goals, requirements, delivery, verification and exact release gates without turning task completion into a release claim. No model calls, cloud account, network dependency or extra task database required to run the reference.

Licensed under [MIT](LICENSE) and maintained by **Nuanst One GmbH**. Example data are synthetic. See [release policy](docs/release.md) and [external contribution rules](CONTRIBUTING.md).

## Release roadmap

Mission Control evolves through three successive releases: **Observer**, **Companion** and **Coordinator**. The first is our current focus, building on v0.1.0; the latter two are planned, not current capabilities. See [roadmap](docs/roadmap.md) and [Observer scope](docs/observer.md).

## Quick start

Requires Git and Node.js 22 or newer. No package install is needed.

```sh
npm run check
npm start -- examples/synthetic/mission-control.json 8787
```

Open the printed loopback address. Stop the foreground server with Ctrl+C. The example's old record timestamps intentionally demonstrate stale data; an appended current synthetic receipt demonstrates automatic refresh. See [adoption and uninstall](docs/adoption.md), [supported environments](docs/compatibility.md) and [contribution](CONTRIBUTING.md).

## What is here

- [Mission Control standard](specs/mission-control-v1.1.md) and [goal and loop standard](specs/goal-and-loop-v1.0.md)
- [ADR register](docs/adr/README.md), [requirements](docs/requirements.md) and [roadmap/release gates](docs/release.md)
- [Project skill](.agents/skills/mission-control/SKILL.md) and [AGENTS.md fallback](AGENTS.md)
- [Schema documentation](schemas/README.md), [Pi and manual adapters](docs/adapters.md), [legacy migration](docs/migration.md)
- [Developer instructions](docs/development.md), [verification status](docs/validation.md), [security](SECURITY.md) and [governance](GOVERNANCE.md)

Git is the sole canonical authority for Mission Control. The website is a static build of this repository, with a synthetic browser demo, not a hosted observer. Adopters retain their own source and release authority.
