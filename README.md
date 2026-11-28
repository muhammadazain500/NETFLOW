# NETFLOW

NETFLOW is a local Computer Networks lab dashboard. The frontend provides ten navigable routes and a three-record synthetic sample. The local FastAPI service stores workspace preferences and manages dataset, import and session history in SQLite. The Overview preview displays the sample's verified totals and Flow Explorer shows its records. The other analytical pages identify the services they will need. The Settings screen currently displays defaults. Its API integration, file import, replay, reporting and live-source integration belong to later phases.

## Run on Apple Silicon

Use native Node 24.20.0 with npm 11.19.0. The root `.nvmrc` selects the Node version for version managers. From the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open [the local dashboard](http://127.0.0.1:5173). Both development and production preview bind to loopback. The frontend needs no environment variables, external accounts or backend process. Installation requires registry access. Runtime fonts, icons, logo and sample data are bundled locally.

Choose **Select source → Lab sample**. The sample spans ten seconds and contains 2,000 bytes, 4 packets and 3 observed endpoints. Open **Full range**, set IP protocol to **17**, then open **Flow Explorer**. The filter follows the route and survives a refresh. The table shows one UDP record of 500 bytes. The preview provides aggregate fixtures for the full sample only. A filtered view withholds those totals until the analytics service is available.

## Run the local API

In a second terminal, use Python 3.11–3.14 with SQLite 3.38+ and uv (verified with 0.13.10). From the repository root:

```sh
cd backend
uv sync --locked
uv run --locked python -m app
```

Startup applies ordered migrations to `data/runtime/netflow.sqlite3` and recovers interrupted jobs. Set `NETFLOW_DATABASE` in the process environment to use a different local file. Keep a single service worker per database. A new workspace starts empty with UTC, SI units, a two-second refresh preference and zero live retention.

[Local API health](http://127.0.0.1:8000/api/health) returns `{"status":"ok","database":"ready"}` when storage is ready. The local Vite dev server also proxies `/api` to this service. Vercel serves the Phase 2 static frontend. The database stays on the computer running the backend.

| Available in Phase 3 | Calls under `/api` |
|---|---|
| Read, change or reset preferences | GET or PATCH `/preferences`, POST `/preferences/reset` |
| List and inspect dataset and import history | GET `/datasets`, `/datasets/{id}`, `/imports`, `/imports/{id}` |
| List sessions or remove a resource | GET `/sessions`, DELETE `/sessions/{id}` or `/datasets/{id}` |

For example, PATCH a preference with `curl -X PATCH http://127.0.0.1:8000/api/preferences -H 'Content-Type: application/json' -d '{"timezone":"Asia/Karachi"}'`. It persists across restarts. Setting a retention preference cannot authorize collecting or saving real traffic.

### Phase 3 verification record

On 28 November 2026, macOS arm64, Python 3.14.8 and SQLite 3.50.4:

- From `backend/`, `uv run --locked python -m pytest -q` passed all 20 backend tests. The suite uses temporary SQLite files and synthetic records to check upgrades and rollback, constraints, restart recovery, preference validation and persistence, deletion guards, retention deadlines, idle cleanup and local access.
- The running API and the Vite proxy both returned a ready database. The backend listener bound to `127.0.0.1:8000`.
- From `frontend/`, `npm test` passed 7 tests, `npm run build` succeeded, and `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` passed all 6 desktop and narrow-screen checks.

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
