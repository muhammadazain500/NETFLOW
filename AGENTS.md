# Working on NETFLOW

NETFLOW is a local university Computer Networks project. A student should be able to follow one imported record from validation through storage to a chart, explain its byte basis, and reproduce the displayed result by hand.

## Start here

1. Read [the v2 requirements](docs/NETFLOW_Project_Requirements.docx) for functionality and [Academic Telemetry Interface](stitch-designs/academic_telemetry_interface/DESIGN.md) for visual direction. Preserve every original Stitch asset.
2. Read the [roadmap and decisions](docs/IMPLEMENTATION_PLAN.md) and [dependency checklist](docs/TASKS.md). Phase 1 is planning only. Begin Phase 2 only after the project owner explicitly approves it. A checked planning task confers no implementation approval.
3. Follow the [architecture](docs/ARCHITECTURE.md), [API](docs/API_SPECIFICATION.md), [schema](docs/DATABASE_SCHEMA.md), [design system](docs/DESIGN_SYSTEM.md), [export review](docs/DESIGN_REVIEW.md) and [test strategy](docs/TESTING_STRATEGY.md). Update the affected contract, checklist and evidence together when a decision changes.

## Engineering instructions

- Build for local, unprivileged macOS Apple Silicon. Pin dependencies and commit lockfiles when setup begins. Keep one frontend, one Python service, one SQLite database. Serve fonts, icons and logo locally.
- Implement historical CSV/classic PCAP and seeded demo first. Replay those records with a virtual clock. Connect a live adapter only after the administrator confirms the source, fields and retention. Accept only supplied aggregate windows. Exclude capture, scanning, payload access, credential collection and identifiable live endpoint data from every layer.
- Use one validated filter definition for charts, tables, drill-downs and exports. Calculate metrics in the backend. Keep source identity, mode, byte basis, interval and units visible. Unknown, unavailable, observed zero and stale values have different meanings.
- Keep raw uploads temporary. Limit file size, normalized rows, pagination, graph size and session history. Use parameterized SQL, transactional imports, local-only binding and explicit trusted origins. Reject undeclared live fields before logging or persistence.
- Use all ten approved screen compositions and a shared shell. Treat prototype literals, static SVG chart values and script timers as design evidence. Use labeled deterministic fixtures for development and tests. Never present a fixture as current telemetry.
- Work in small vertical slices. Run relevant Pytest, Vitest and Playwright checks after each milestone. Record the command, environment, actual result and remaining limitations. Mark checklist items complete only against their acceptance evidence.
- Keep the submission free of real private captures, raw uploads, runtime databases, secrets and unverified claims. Use synthetic or explicitly authorized sample files with provenance. Preserve the distinction between a demonstrated feature and a dependency awaiting lab access.
