# NETFLOW local API specification

Proposed base path is `/api`. One local workspace supplies all resources. JSON timestamps use ISO 8601 UTC and include an offset on input. IDs are opaque strings except record IDs and IP protocol numbers. Report bytes as integers and rates as bit/s. Limit accepted totals to JavaScript's safe integer range across a dataset or session so stored and displayed counters agree. Format units at the presentation boundary.

## Phase 3 implementation

The running service exposes health, preference read/patch/reset, dataset and import lists/details, session listing and terminal session/dataset deletion. See the [run instructions](../README.md). Later-phase routes below are design contracts. The frontend on Vercel is static.

The preference response includes `effective_retention_days`, currently zero because the service has no approved live adapter. Dataset detail includes `can_delete`, evaluated again inside the deletion transaction. The dataset and session DELETE calls are explicit removal commands. The later UI confirms the user's choice before sending one. Successful deletions return 204 with an empty body.

## Common query and response contracts

Dataset analytics require `dataset_id`. Optional `from` inclusive and `to` exclusive filter record start time. Validate `from < to` when both are set. Optional `protocol` is an integer 0–255. Canonicalize `src_ip`, `dst_ip` and `host` as IPv4/IPv6, with host matching either side. Combine conditions with AND. Unsupported fields or malformed values return 422. Optional `replay_id` and `snapshot` must appear together and belong to that dataset. A replay snapshot freezes virtual time and visible prefix at the same revision for every query.

Use `page` ≥ 1, `page_size` 1–100 (default 25) and allowlisted `sort`, prefixed with `-` for descending. Tie-break by ID or canonical group key. Return `items, page, page_size, total`, including empty items beyond the last page. Hosts allow address, sent_bytes, received_bytes, peers. Records and conversations allow start_time, end_time, bytes, packets. Host search `q` matches canonical address text on the filtered host result. Table view state affects list endpoints only.

Analytics envelopes contain `context` (source ID/label, mode, underlying origin, applied filters, effective observation span, byte_basis, snapshot if applicable), `data` and `unavailable` (field → reason). Null denotes undefined or unavailable numeric measures. A measured zero is numeric. Management objects carry their own status and identifiers. Responses contain only allowlisted fields.

## Dataset lifecycle

| Method and path | Request | Success |
|---|---|---|
| POST /datasets/import | Multipart `file`, one CSV or classic PCAP. Enforce size while reading | 202 with import_id and status URL after upload. Poll while parsing |
| GET /imports/{id} | Import ID | 200 with status, format, bytes_read, file_bytes, valid_count, rejected_count, bounded warnings, dataset_id on success, safe error on failure |
| GET /datasets/sample.csv | None | 200 downloadable normalized synthetic example with required header row |
| POST /datasets/demo | Empty object, uses versioned fixed seed | 201 dataset descriptor, or 200 same existing demo for this version |
| GET /datasets | Page options | 200 ready datasets with source label/type, format, counts, observation span, byte basis and capabilities |
| GET /imports | Page options | 200 recent import outcomes, including failed attempts and warning counts |
| GET /datasets/{id} | Dataset ID | 200 descriptor and available actions |
| DELETE /datasets/{id} | User confirms selected dataset in UI | 204 after transactional cascade. 409 while an active replay uses it |

Import states are queued, parsing, ready or failed. An unknown-length upload shows an indeterminate indicator. Count rejected rows by reason with row/packet ordinal. Reject a bad file header, unsupported file type or cap breach as a file failure. A recoverable bad row can coexist with a published dataset of valid rows. Header-only CSV is a valid empty dataset. A nonempty file with all invalid records fails with counts. Immediate validation can return a 4xx. Errors discovered after 202 appear on the import resource. Refreshing the progress view reads the existing job.

## Dataset analytics

Each route below is GET under `/analytics`. Filters, units and replay context follow the common contract.

| Path | Extra arguments | Data returned |
|---|---|---|
| /overview | — | bytes, packets, record_count, endpoint_count, observation_seconds, average_bps, top source/destination rankings, recent normalized rows |
| /timeline | bucket = auto, 1s, 1m, 5m, 15m, 1h or 1d. Default auto | Ordered bucket start/end, bytes, packets, records, rate_bps and per-protocol byte totals, peak interval |
| /traffic | timezone, default UTC | Weekday/hour byte cells, packet-size histogram bins and counts for individual packets, weighted mean size when defined |
| /protocols | — | IP protocol rows (number, label, bytes, packets, records, byte_share_pct), separate inferred destination port/service groups |
| /hosts | q, sort, pagination | IP, bytes/packets sent and received, peer count and contributing record count |
| /hosts/{ip} | Canonical address, URL-encoded | First/last observation, directional totals, peer and protocol breakdown, bounded host timeline. 404 for absent host in selected scope |
| /records | sort, pagination | Record ID, timestamps, addresses, nullable ports, protocol, bytes, packets and duration |
| /records/{id} | Same dataset and filters | One visible normalized record with inferred service if available. 404 outside scope |
| /conversations | sort, pagination | Directional five-tuple, first/last times, bytes, packets, record count |
| /topology | max_nodes = 1–50 (default 25) | Ranked nodes, directed weighted edges, node/edge counts before truncation, omitted counts and legend units |

Timeline auto resolution selects a width producing ≤1,000 buckets, extending to whole-day multiples for long captures. Reject an explicit interval producing more points and return a suggested width. Topology table uses the exact returned edges. Protocol charts share one denominator and disclose any grouping under Other.

Hand fixture example for an unfiltered 10-second observation (selected overview fields):

```json
{"bytes":2000,"packets":4,"record_count":3,"endpoint_count":3,"observation_seconds":10,"average_bps":1600}
```

## Session and replay lifecycle

| Method and path | Request | Success |
|---|---|---|
| GET /sessions | Page, optional mode | 200 available local sessions, including saved summaries still within retention |
| POST /sessions/replay | dataset_id, speed (0.5, 1, 2 or 4, default 1) | 201 ready session with origin, empty snapshot and virtual-time bounds |
| POST /sessions/{id}/control | action = start, pause, resume, reset or set_speed. Speed required for set_speed | 200 replay status, progress and snapshot. Repeated state-setting action keeps position. Illegal transition returns 409 |
| GET /sessions/{id}/status | Session ID | 200 mode, source identity, lifecycle state, last update, freshness. Replay adds speed, progress, virtual_time, snapshot and visible_records |
| GET /sessions/{id}/summary | Live accepts optional from/to for fully contained windows and optional protocol when the approved breakdown covers them | 200 session totals, coverage, bounded recent windows, peak and availability. Replay uses shared analytics at the requested snapshot (current if omitted) |
| GET /live/sources | None | 200 list of locally configured, approved sources, with allowed fields, byte basis, cadence, retention/export permissions and availability. May be empty |
| POST /sessions/live | source_id from that list | 201 waiting session, or 200 existing open session for that source. 409 if unconfigured/unavailable |
| POST /sessions/{id}/end | Explicitly end local live collection or close a replay | 200 terminal summary. A replay stopped early retains its actual progress. Repeating after closure returns the same result while available |
| DELETE /sessions/{id} | Confirmed removal | 204 for a terminal session. 409 for active collection or playback |

Replay start anchors the virtual clock. A valid snapshot represents empty, a visible ordered prefix, or complete for its session generation. Validate it against the issued position and dataset, including after reset. Return 409 for an obsolete generation and refresh the view. An empty dataset completes with zero records and unavailable rate. Multiple records at one instant complete together. Progress spans 0–1, reaching 1 on completion. Returning to an imported or demo source requires explicit selection.

The ready, playing and paused replay states reserve the source dataset. Ending playback releases the reservation. Completion by reaching the final record also releases it. Reopening a closed replay starts a new session.

## Live aggregate channel

The configured adapter supplies a session-bound window with `window_start, window_end, bytes, packets`. Optional approved fields are `protocol_totals` (unique IP protocol, bytes and packets that reconcile to the window totals) and `endpoint_count` for that interval. Reject extra fields, nonfinite or negative counters, excessive timestamps, nonpositive duration, overlap or conflicting duplicates. An exact repeat is a no-op. The v1 adapter accepts chronological windows and rejects out-of-order arrivals with a reason count. Missing intervals remain gaps. No public HTTP/WS endpoint accepts raw source traffic.

`WS /api/sessions/{id}/stream` subscribes to an existing live session. Validate loopback origin and session before upgrade. Send a complete bounded snapshot on subscribe, then snapshots on accepted updates and lifecycle changes. Each envelope has `type, session_id, sequence, source_label, state, emitted_at, last_update, data`. Snapshot data contains the approved recent windows, coverage, cumulative totals and availability. Status/heartbeat events may carry empty data. Heartbeats never advance the last measurement time. A slow subscriber receives the latest complete snapshot via a bounded one-item outbound queue. Ignore prior sequence numbers. On disconnect reconnect with backoff, obtain the current snapshot and replace local state. Stop viewing unsubscribes. It does not stop the producer.

Display pause belongs to each client. Status/summary remain available over REST after disconnect. Compute staleness from last accepted measurement and agreed cadence (proposed three missed intervals). Snapshot history is bounded, e.g. latest 300 windows. An unfiltered summary may use session-wide counters. Filtered summaries and CSV require complete retained detail for the requested range. Return 409 DETAIL_EXPIRED if older detail was evicted, include the earliest available boundary, and let the user select the shorter range. An actual source gap inside the retained range remains unknown and is reported as a coverage gap. Session-wide totals can outlive the chart ring. Endpoint filters, record exports and per-host drill-down are unsupported. A protocol filter requires complete per-window subtotals and disables endpoint counts for that filtered scope.

## Reports and settings

| Method and path | Contract |
|---|---|
| GET /reports/summary | Dataset filter contract or live session_id and allowed range. Replay pins its snapshot. Return source, mode, origin, filters, effective window, units, timezone, byte basis, coverage, formulas, available metrics and insights. Requires live export permission for real live report generation |
| GET /reports/export?format=csv | Same source selection. Dataset exports the complete filtered normalized record set in start/ID order. Approved live export contains one row per retained selected window. Dataset_id and live session_id are mutually exclusive. Never apply UI page limits to export |
| GET /preferences | Return persisted preferences and effective retention constraint |
| PATCH /preferences | Validate only supplied fields against the schema, save atomically and return effective preferences |
| POST /preferences/reset | Restore display and retention defaults and return effective state. Dataset deletion is a separate action |
| GET /health | 200 status and database readiness, 503 when storage is unavailable |

A4 preview uses frozen summary JSON and local print CSS. Print/PDF uses the browser print dialog. CSV includes source label, mode, underlying origin, requested/effective interval, byte basis and explicit UTC/unit columns alongside row data. Include a methodology column describing start-time attribution or whole-window aggregation. An empty export retains the schema header and has zero data rows. Return its scope and methodology in download response headers and show them in the accompanying preview, since a header-only CSV has nowhere to store per-row values. Sanitize download names and neutralize spreadsheet formula prefixes in free-text cells.

For a live report freeze the latest accepted window end at preview time and pass it as `to` on export. Return a coverage error if required detail has since expired. A completed summary may remain printable within permission even when individual windows have expired. Indicate that distinction before enabling CSV.

## Error responses and recovery

```json
{"code":"INVALID_RANGE","message":"Choose an end time after the start time.","field":"to"}
```

Use 400 for malformed input, 403 for disallowed origin or live permission, 404 for missing resources, 409 for busy workers, incompatible source/state or expired snapshots, 413 for size or row caps, 415 for unsupported format, 422 for field/schema errors and 503 for a temporarily unavailable dependency. Preserve code/message for framework validation and internal failures. Never include raw file rows, telemetry bodies, local paths or stack traces. Keep previous good values visibly stale during transport failure. A successful request with zero rows remains a valid result.
