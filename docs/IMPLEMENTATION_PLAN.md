# NETFLOW implementation plan

Phase 1 delivers a build plan for the v2 Network Traffic Summary and Usage Dashboard. The two inputs have different levels of detail. Historical records can answer who communicated with whom. An approved live window can answer how much traffic its source reported during an interval. Every later milestone must preserve that distinction.

## Requirement coverage

| Requirement | Deliverable | Evidence at acceptance |
|---|---|---|
| FR-01, FR-02 | Classic offline PCAP and normalized CSV upload, example CSV, validation progress and counts | Valid, partially valid, unsupported and oversized fixtures produce the specified outcomes |
| FR-03, FR-04 | Overview and Traffic with totals, endpoints, rates, protocol mix, time buckets, peaks and heatmap | Hand-calculated totals, bucket edges and missing-data cases agree |
| FR-05, FR-06 | IP protocol shares, separate inferred services, searchable and sortable host inventory with peer detail | Unknown protocols survive import. Host totals match directional records |
| FR-07, FR-08 | Paginated records and directional conversations, bounded observed graph with equivalent edge table | Reverse traffic remains separate. The graph and table show the same selected edges |
| FR-09 | Shared source, half-open time interval, protocol and endpoint filters | Chart, drill-down and exported rows reconcile for the same scope |
| FR-10, FR-11 | Approved aggregate session display and deterministic record replay | Duplicate windows have no effect. Final replay totals equal offline results |
| FR-12 | Import history, selected source, explicit demo, saved session summaries, confirmed deletion | Reload, failure, expiration and deletion have observable outcomes |
| FR-13, FR-14 | Filtered CSV, A4 summary, persisted display and retention preferences | Print and CSV disclose scope and units. Preferences survive a restart |

## Ten phases and exit conditions

| Phase | Work | Exit evidence |
|---|---|---|
| 1. Requirements and architecture | Reconcile v2 and the ten exports, specify contracts and acceptance criteria | Nine planning files reviewed. Explicit owner approval unlocks Phase 2 |
| 2. Initialization and frontend foundation | Pin tools, establish native Apple Silicon setup, theme and ten-route shell | Local build and route smoke checks, keyboard navigation and responsive shell |
| 3. Backend foundation and database | FastAPI, schemas, SQLite migrations, local configuration and preferences | Migration, constraints, health, error and origin tests |
| 4. Offline processing and analytics | CSV, classic PCAP, example data, deterministic demo, shared filters and calculations | Import boundaries and hand fixture pass against SQLite |
| 5. All ten screens | Implement each export composition against typed, clearly labeled fixtures | Desktop and narrow layouts reviewed with all screen states |
| 6. Integration | Replace development fixtures with API data and share source/filter state | Import → explore → drill down workflow and filter parity verified |
| 7. Authorized aggregate telemetry and replay | First finish replay. Then validate the aggregate contract and connect an approved adapter when available | Replay parity and lifecycle tests. Record actual live source evidence or the outstanding dependency |
| 8. Reports, exports and advanced analytics | Filtered downloads, A4 preview, peak interval, dominant protocol and top host | CSV and printed summary agree with the selected view |
| 9. Testing, debugging and performance | Run cross-mode acceptance, regression, privacy and timing checks | Measured 50,000-record results, failures and fixes documented |
| 10. Documentation and submission | Reproduce installation, collect evidence, assemble academic materials and rehearse | A second team member can run and explain the demo from the README |

Suggested responsibilities from v2 are ingestion/storage (A), analytics/API/session handling (B), and frontend/integration (C). Everyone verifies the shared fixture and explains one data path during the viva. The [task list](TASKS.md) gives dependencies independent of team size.

## Proposed decisions and external dependencies

| Decision | Proposed treatment | When it matters |
|---|---|---|
| Phase authorization | Owner explicitly approves starting Phase 2 | Before scaffolding or installing anything |
| Exact lab source and permission | Team obtains administrator confirmation of the approved lab feed or team-owned test application, source identity, measurement window, byte definition, permitted optional fields and read access | Before real live integration in Phase 7 |
| Live retention and export | Start with memory-only aggregate windows. Enable saving and exporting summaries only within the approved scope. A preference may shorten an approved duration | Confirm with administrator before storing or exporting real telemetry |
| Replay scope | “Recorded session” means a playback session over an existing imported or seeded record dataset. Live summaries are readable as summaries. Playback of aggregate-only archives would need a separate contract | Proposed v2 interpretation for owner review |
| Input scope | Normalized CSV may originate from NetFlow/IPFIX. Native binary NetFlow/IPFIX and PCAPNG are optional future formats. Start PCAP with Ethernet (including VLAN) and raw IP link types | Publish this compatibility matrix alongside upload controls |
| Project defaults | Decimal 25 MB, 100,000 normalized records, 25 rows/page, 25 graph nodes, UTC, SI and bit/s. Browser print dialog supplies PDF. Specific caps and replay speeds appear in the API | Reversible engineering choices for the local build |
| Academic submission | Confirm any departmental report template, presentation length, attribution, approved sample provenance and live demo expectations | Before assembling Phase 10 materials |

If the lab source is unavailable, finish the offline/demo/replay paths and exercise the aggregate display with explicitly synthetic test windows. Report real-feed integration as outstanding. Forecasting and expanded campus analysis belong to future work.

## Academic handoff

Package source and dependency locks, setup instructions, sample CSV and PCAP with provenance, a system diagram, methodology and limitations, actual test and timing results, screenshots from the running app, written report and presentation. Rehearse demo → shared filters → import → replay → approved live view if available → export. Save the expected hand calculation beside test evidence for viva questions.
