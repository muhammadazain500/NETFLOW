# NETFLOW SQLite schema

Schema version 1 is implemented for one local workspace. SQLite is the durable source for normalized records, import outcomes and preferences. Real live data defaults to an in-memory store. Use the session tables for real aggregates only when the producer's permission explicitly covers local retention. Both stores expose the same aggregate model.

The [initial migration](../backend/app/migrations/001_workspace.sql) is the executable schema. SQLite `user_version` tracks ordered migrations. Startup serializes upgrades in a write transaction, rolls back failed changes and refuses a newer unsupported schema. Interrupted jobs retain an error code. Interrupted sessions retain an end reason. Expired retained sessions are purged at startup, on session access and every 60 seconds while the service runs.

## Relationships and keys

| Parent | Children | Ownership on removal |
|---|---|---|
| datasets.id | records.dataset_id, sessions.dataset_id for replay | Cascade record and associated replay removal in one transaction after active-use check |
| datasets.id | imports.dataset_id | Delete the associated successful import history with its dataset. Failed imports have a null dataset reference |
| sessions.id | session_metrics.session_id | Cascade retained windows and their optional breakdowns |
| preferences | One row with id = 1 | Reset only the preference values |

Store IDs as locally generated opaque text except integer record IDs and the preference singleton. Store timestamps as UTC integer microseconds under the field names below. Convert at API boundaries. Boolean columns accept 0 or 1. Use nonnegative integer counters, validate sums before commit, and represent unknown optional values with NULL. Enable foreign keys on every connection. [SQLite foreign-key documentation](https://www.sqlite.org/foreignkeys.html#fk_enable)

## Tables

| Table | Fields and constraints |
|---|---|
| datasets | id PK, name (safe display basename), source_type (offline/demo), format (csv/pcap/synthetic), imported_at, valid_count, rejected_count, start_time and end_time (both nullable for empty data), byte_basis (reported/IP-layer/synthetic-defined), record_kind (flow/packet), optional demo_version and seed. Unique demo_version for seeded datasets |
| records | id INTEGER PK, dataset_id FK, start_time, end_time ≥ start_time, src_ip, dst_ip (canonical text), nullable src_port/dst_port (0–65535), protocol (integer 0–255), bytes and packets. PCAP has packets = 1 and equal start/end times. A classic PCAP row represents one supported IP packet |
| imports | id PK, dataset_id nullable FK, display_name, format, created_at, finished_at nullable, status, file_bytes, bytes_read, valid_count, rejected_count, warning_counts and bounded warning_samples (validated JSON containing reasons and ordinal only), error_code nullable. Upload bytes and raw rows have no durable column |
| sessions | id PK, source_label, mode (live/replay), status, started_at, ended_at nullable, retention_until nullable, dataset_id nullable FK, byte_basis, origin, approved_policy_ref for live, summary JSON with totals/coverage/peak and optional approved fields. Replay requires a dataset. Live forbids a dataset link. Display pause is per viewer |
| session_metrics | session_id FK, window_start, window_end > window_start, bytes, packets, optional protocol_totals JSON and endpoint_count. Composite PK (session_id, window_start, window_end). Live aggregate rows only. Protocol totals use numeric IP protocol and counters. Schema validator rejects extra keys and mismatched totals |
| preferences | id PK CHECK id = 1, byte_units (SI/IEC), rate_units (bit/s or B/s), timezone (valid IANA name, default UTC), refresh_seconds (1, 2, 5 or 10), row_density (compact/comfortable), retention_days (integer ≥ 0). Defaults SI, bit/s, UTC, 2 s, comfortable, 0 days |

Refresh preference limits UI redraw or poll cadence. It never alters producer sampling or replay speed. Retention controls live saving within permission. Imports remain user-managed until confirmed deletion. Replay control anchors and generation live in process memory. On restart mark prior unfinished replay inactive and require a new playback session. Interrupted retained live sessions close at their last valid window with an interruption reason. Starting a new collection assigns a new session ID.

## CSV and packet contracts

Required CSV headers are `start_time,end_time,src_ip,dst_ip,src_port,dst_port,protocol,bytes,packets`. Read UTF-8 CSV, allow a BOM, reject duplicate or missing headers, ignore additional columns without retaining their contents and warn once about their presence. Parse integer protocol numbers or documented aliases TCP, UDP, ICMP and ICMPv6. Unknown numbers remain queryable. Each row needs offset-bearing ISO 8601 instants, canonicalizable addresses, start ≤ end, nonnegative decimal integer counters and valid ports. Require both ports for TCP/UDP flow CSV. Non-port protocols accept empty ports, and populated ports there cause a validation warning and row rejection. Offline fragments may have null ports. Use NULL for missing ports and preserve a real numeric port zero. Label CSV byte basis as reported and row kind as flow even if every packets value happens to equal one.

For classic PCAP, validate file header and supported link type once, and IP headers per packet. Mark skipped non-IP, malformed and unsupported packets by reason. If framing prevents safe resynchronization, fail the file. Header truncation that still leaves all required fields and a trustworthy IP length may contribute a packet with documented byte basis. Reject a record with insufficient headers for that calculation. Discard packet buffers after header extraction. Persist only the fields above. Seeded demo declares its byte basis and record kind explicitly.

## Indexes and queries

- records(dataset_id, start_time, id) supports range scans, replay ordering and stable record pagination.
- records(dataset_id, protocol, start_time), records(dataset_id, src_ip, start_time) and records(dataset_id, dst_ip, start_time) cover common filters and host lookups.
- Index sessions(dataset_id), sessions(retention_until), imports(dataset_id) and imports(created_at). The window PK supports per-session time scans and duplicate checks.
- Compute hosts, conversations, time buckets and graph edges from filtered records. Materialize extra aggregates only if Phase 9 measurements establish a specific bottleneck. Avoid interpolating sort names or filters into SQL without an allowlist.

## Publication, retention and limits

Cap each file at 25,000,000 bytes and 100,000 accepted normalized records. Reject record 100,001 as a file failure even when earlier rows are valid. A single import worker stages normalized rows privately in bounded batches. Final publication writes records, reconciled counts, min start/max end, completed history and dataset descriptor in one transaction. Readers see only published datasets. Crash recovery discards staging and records an interrupted outcome. Do not retain raw inputs for retry.

Serialize check/insert/summary-update per live session. Compare complete canonical window content on repeated keys, then check interval overlap before adding totals. New chronological windows update sums and coverage exactly once. Retain a last-window watermark even after chart eviction. Older events outside the deduplication horizon are discarded as late and can never inflate totals. Use a bounded rolling buffer (300 detail windows proposed) and separate constant-size cumulative totals. Session-wide protocol shares require complete optional coverage. Keep freshness, last approved endpoint count and interval separate from cumulative counters.

With retention_days = 0, keep real aggregate data in memory only during collection and a bounded post-completion viewing period (proposed 15 minutes, at most one active and five completed sessions). Shorter administrator limits win. If approved for persistence, compute retention_until from the approved deadline and the user's shorter policy. Enforce expiry before reads, at startup and periodically while running. Purge expired sessions, child windows and saved summaries atomically. Shortening retention applies to existing sessions. Increasing it cannot extend previously granted deadlines. Validate the administrator's permission for the in-memory viewing period too. If no duration is approved, keep the live adapter unavailable.

Confirmed dataset deletion removes normalized data, associated history and dependent inactive replays. Active replay blocks deletion until ended. A source disappearing in another tab clears the affected selection. User-downloaded files are independent copies. Cleanup guarantees cover application-managed files and logical database rows. Keep the local database, temporary staging and any SQLite sidecar files outside version control and warn about failed cleanup without exposing sensitive content.
