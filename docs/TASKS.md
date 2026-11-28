# NETFLOW implementation checklist

Each item states its prerequisite and the evidence needed to check it off. Phases 1 through 3 are complete. The [setup and verification record](../README.md) covers the frontend shell, local API and SQLite foundation. Later milestones remain open.

## Phase 1 · Requirements and architecture

- [x] P1.1 · Inventory inputs. No prerequisite. Read v2 and review 10 HTML screens, 7 screenshots and 5 design documents. Evidence is the per-screen and per-spec [review](DESIGN_REVIEW.md).
- [x] P1.2 · Specify the application. Depends on P1.1. Deliver AGENTS.md and eight planning documents covering FR-01–14, all four modes, ten routes, schema, API and verification.
- [x] G2 · Owner approval. Depends on P1.2. An explicit instruction to begin Phase 2 is recorded before initialization.

## Phase 2 · Initialization and frontend foundation

- [x] P2.1 · Establish local toolchain. Depends on G2. Pin Node and Python 3.11+ compatible dependencies, provide lockfiles, ignore runtime files and document loopback startup on Apple Silicon.
- [x] P2.2 · Build visual foundations. Depends on P2.1. Tailwind theme, shadcn/ui primitives, local Inter, logo, Lucide icons, tabular figures and numeric formatting match the approved tokens with network access disabled at runtime.
- [x] P2.3 · Build shell and routes. Depends on P2.2. All ten routes resolve through one grouped sidebar and source header. Narrow screens have accessible navigation and table overflow.
- [x] P2.4 · Define typed state. Depends on P2.3. Unit tests cover mode badges, capability reasons, filter serialization, reset on source change and cancellation of obsolete requests.

## Phase 3 · Backend foundation and database

- [x] P3.1 · Create local FastAPI service. Depends on P2.1. Health, Pydantic validation, trusted hosts/origins, sanitized errors and local startup work without elevation.
- [x] P3.2 · Add SQLite migrations. Depends on P3.1. New and existing databases can start. Foreign keys, indexes, uniqueness and transactional rollback are exercised.
- [x] P3.3 · Add preferences and lifecycle operations. Depends on P3.2. Persistence/reset, history listing, active-use checks, confirmed deletion and expiry have integration coverage.

## Phase 4 · Offline processing and analytics

- [ ] P4.1 · Import normalized CSV. Depends on P3.2. Provide example CSV. Asynchronous progress and counts reconcile for valid, partially valid and failed input. Enforce both caps and cleanup.
- [ ] P4.2 · Import classic PCAP. Depends on P4.1. Supported IP packets normalize to one row each with consistent IP-layer bytes. Non-IP, bad headers, fragments and unsupported formats have explicit outcomes.
- [ ] P4.3 · Load fixed-seed demo. Depends on P4.1. Regeneration with the same seed/version produces identical record values. Provenance survives reload and replay.
- [ ] P4.4 · Implement common filters, totals and time series. Depends on P4.1–P4.3. Exact hand fixture, empty result, zero duration, explicit upper bound, zero-filled historical gaps and packet-size capability checks pass.
- [ ] P4.5 · Implement detailed analytics. Depends on P4.4. Host peers, IP shares, inferred services, directional conversations and bounded graph/edge table reconcile against filtered rows. Test sorting and pagination.

## Phase 5 · Implement all ten screens

Use clearly labeled synthetic development fixtures until the corresponding real service is connected. Each item depends on P2.4 and the contracts established in Phase 1.

- [ ] P5.1 · Overview Dashboard. KPI row, timeline, donut, ranked hosts, heatmap and recent records expose measure, units and source.
- [ ] P5.2 · Live Monitoring. Status strip and rolling chart show waiting, active, stale, paused display, disconnected, completed and error with capability-aware summary panels.
- [ ] P5.3 · Traffic Analytics. Bucket controls, heatmap, peak, one interval table and packet-vs-flow size treatment match the review.
- [ ] P5.4 · Host Analytics. Keyboard-selectable searchable/sortable inventory opens peer detail and filtered flow drill-down.
- [ ] P5.5 · Protocol Analysis. Byte shares and protocol numbers are distinct from inferred port services. Unknown protocols remain inspectable.
- [ ] P5.6 · Network Topology. React Flow graph, bounded nodes, labeled weights, legend, inspector and accessible edge table show the same communication set.
- [ ] P5.7 · Flow Explorer. Record and conversation views support stable sorting, pagination, nullable ports, details and visible active filters.
- [ ] P5.8 · Dataset Management. Upload/drop, progress, errors, sample download, demo selection, saved summaries and confirmed deletion are usable.
- [ ] P5.9 · Reports & Export. Scope controls and A4 preview adapt to the selected source. CSV and print actions indicate the applicable scope.
- [ ] P5.10 · Settings. Units, timezone, refresh, density, retention and reset have accessible labels and distinct saving, success and error states.

## Phase 6 · Frontend and backend integration

- [ ] P6.1 · Wire import and source selection. Depends on P3.3, P4.1–P4.3, P5.8 and P5.10. Refresh/restart preserves datasets and settings. Deletion refreshes affected tabs without leaking the prior selection.
- [ ] P6.2 · Connect the record-level routes. Depends on P4.4–P4.5, P5.1, P5.3–P5.7 and P6.1. Every chart and drill-down uses one scope. Rapid source switching never shows another dataset's response.
- [ ] P6.3 · Exercise errors and integration states. Depends on P6.2. Valid empty data, failed import, unsupported capabilities, disk errors and missing sources have distinct recovery paths.

## Phase 7 · Replay and approved aggregate live telemetry

- [ ] P7.1 · Replay controller and UI. Depends on P6.2. Start/pause/resume/reset, speed, virtual cutoff, progress and final parity pass, including equal timestamps and demo provenance.
- [ ] P7.2 · Aggregate validator, store and synthetic adapter tests. Depends on P7.1, P3.3 and P5.2. Exact duplicates are harmless, conflicts/overlaps are rejected, gaps stay unknown, and retained fields pass the allowlist.
- [ ] P7.3 · Connect session REST and WebSocket. Depends on P7.2. Slow/reconnecting viewers get a bounded fresh snapshot. Pause/resume/stop viewing and upstream completion have independent outcomes.
- [ ] P7.4 · Verify real source permissions and integration. Depends on P7.3 and administrator confirmation. Record source identity, allowed fields, cadence, retention/export scope and actual observation results. While unavailable, keep this item open and document the dependency.

## Phase 8 · Reports, exports and advanced analytics

- [ ] P8.1 · Implement filtered CSV. Depends on P6.2 and P7.1. Parsed download rows, totals, duration, origin and units match the frozen scope across pages. Live CSV also requires P7.3 and export permission for real data.
- [ ] P8.2 · A4 summary and insights. Depends on P5.9 and P8.1. Browser print/PDF shows source, filters, effective interval, unit basis, coverage, formulas and supported peak/dominant/top-host insights. Preview and exported values reconcile.

## Phase 9 · Testing, debugging and optimization

- [ ] P9.1 · Execute correctness and privacy suite. Depends on P6.3, P7.3 and P8.2. Run Pytest and Vitest, check payload sentinel, cleanup, authorization boundaries, expiry and session isolation. Report real-feed coverage separately.
- [ ] P9.2 · Exercise all routes end to end. Depends on P9.1. Playwright covers essential flows and desktop/narrow keyboard use. Capture actual screenshots and review against the ten export compositions.
- [ ] P9.3 · Measure performance and fix regressions. Depends on P9.1. Benchmark fixed-seed 50,000-record queries on named hardware. Report timings against <2 s, caps, repeat runs and any remaining misses.

## Phase 10 · Documentation and academic submission

- [ ] P10.1 · Rehearse clean setup. Depends on P9.2 and P9.3. A second team member installs from the README on Apple Silicon, runs tests and explains the fixture and mode boundaries.
- [ ] P10.2 · Assemble submission. Depends on P10.1. Include code, locks, approved/synthetic sample CSV and PCAP, provenance, running screenshots, measured results, architecture diagram, methodology, report and slides. Record P7.4 status and any institutional requirements.
- [ ] P10.3 · Rehearse the demonstration. Depends on P10.2. Run demo, apply filters, import, replay, show approved live data if available and export. Every member can explain a limitation and reproduce a metric.
