# NETFLOW

NETFLOW is a local Computer Networks lab dashboard. Phase 2 provides the shared frontend shell, ten navigable routes and a three-record synthetic sample. The Overview preview displays the sample's verified totals and Flow Explorer shows its records. The other analytical pages identify the services they will need. Import, persistent settings, replay, reporting and approved live telemetry belong to later phases.

## Run on Apple Silicon

Use native Node 24.20.0 with npm 11.19.0. The root `.nvmrc` selects the Node version for version managers. From the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open [the local dashboard](http://127.0.0.1:5173). Both development and production preview bind to loopback. The frontend needs no environment variables, external accounts or backend process. Installation requires registry access. Runtime fonts, icons, logo and sample data are bundled locally.

Choose **Select source → Lab sample**. The sample spans ten seconds and contains 2,000 bytes, 4 packets and 3 observed endpoints. Open **Full range**, set IP protocol to **17**, then open **Flow Explorer**. The filter follows the route and survives a refresh. The table shows one UDP record of 500 bytes. The preview provides aggregate fixtures for the full sample only. A filtered view withholds those totals until the analytics service is available.

## Reproduce the Python environment

Phase 2 pins the future backend and testing dependencies. On Apple Silicon, use Python 3.11–3.14 and uv (verified with 0.13.10). From the repository root:

```sh
cd backend
uv sync --locked
uv run --locked python -c "import fastapi, numpy, pandas, pydantic, scapy, uvicorn, websockets"
```

This creates a project-local environment. The FastAPI service and SQLite schema are scheduled for Phase 3.

## Build and verify

From `frontend/`:

```sh
python3 tests/fixtures/build_sample.py --check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

With Google Chrome already installed, use `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` for the browser checks. Playwright starts the production preview on port 4173. To inspect the production build manually, use `npm run preview` after the tests.

### Phase 2 verification record

Recorded on 28 November 2026 on macOS 27.2.1 arm64 with Node 24.20.0, npm 11.19.0 and Python 3.14.8.

| Check | Observed result |
|---|---|
| Locked frontend install and production build | npm dependencies installed from the lockfile. TypeScript and Vite built the application |
| Synthetic fixture | Regeneration check matched the checked-in JSON derived from the three hand-check records |
| Vitest | 7 tests passed, covering source labels, capability resets, UTC filter round trips, filtered sample rows, numeric formatting and obsolete-request cancellation |
| Playwright using local Chrome | 6 tests passed across 1440 × 960 and 390 × 844. All ten direct routes loaded with external requests blocked. Source selection, route/filter persistence, keyboard focus and mobile table scrolling worked |
| Python dependency check | Locked sync, lock consistency check and package imports succeeded. Backend application tests begin with the service implementation |

## Repository guide

- [Implementation checklist](docs/TASKS.md) tracks milestones and current scope.
- [Architecture](docs/ARCHITECTURE.md) describes the ten routes, data paths and source capabilities.
- [Design system](docs/DESIGN_SYSTEM.md) and [screen review](docs/DESIGN_REVIEW.md) define the visual baseline.
- [Testing strategy](docs/TESTING_STRATEGY.md) contains the independent numeric expectations and future cross-mode acceptance checks.
