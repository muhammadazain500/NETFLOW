# NETFLOW testing strategy

Use independent numeric expectations, observable UI behavior and direct inspection of local storage. The cases below specify future tests. Phase 1 reviews the plan and reference assets only.

## A hand calculation that crosses every layer

Use synthetic documentation addresses A = 192.0.2.1, B = 192.0.2.2 and C = 192.0.2.3. The proposed timestamps instantiate the 10-second example in v2. Use a fixed UTC date and treat offsets as seconds after midnight.

| Start → end | Direction | Protocol and ports | Bytes | Packets |
|---|---|---|---:|---:|
| 0 → 2 | A → B | TCP 50000 → 443 | 1000 | 2 |
| 4 → 5 | B → A | TCP 443 → 50000 | 500 | 1 |
| 8 → 10 | A → C | UDP 51000 → 53 | 500 | 1 |

Expected totals are **2,000 B, 4 packets, 3 records, 3 observed endpoints and 1,600 bit/s**. TCP carries 75% of bytes, UDP 25%. A sends 1,500 B and receives 500 B. The record set contains three directional conversations. Ports suggest HTTPS and DNS on two rows. All three rows are aggregate CSV records, so mean packet size is 500 B and the packet-size histogram is unavailable.

For [0 s, 8 s), expect 1,500 B, 3 packets, two endpoints and 1,500 bit/s. The record starting at 8 s is excluded. With 1-second buckets its 500 bytes land entirely in the bucket beginning at 8 s. Replay at completion, a filtered CSV re-read and the printed summary must reproduce the appropriate totals. A second dataset with the same addresses must leave all these answers unchanged.

## Backend tests with Pytest

| Area | Cases and pass condition |
|---|---|
| CSV and PCAP | Valid headers/rows, UTF-8 BOM, IPv4/IPv6 and timezone offsets, unknown protocol, null ports, zero counters. Classic PCAP lengths agree with known IP header lengths and count once per packet. Verify VLAN, fragments, truncated headers, non-IP, unsupported link type, PCAPNG and corrupt file framing |
| Validation and limits | Missing/duplicate header, invalid timestamps/addresses/ports, negative or oversized counters, end before start, all-invalid vs mixed rows and header-only CSV. At 25,000,000 bytes and 100,000 accepted records process within limits. First excess byte or record rejects the whole import |
| Storage and recovery | Test actual temporary SQLite files, foreign keys enabled on separate connections, migration restart, import failure mid-batch, simultaneous readers, worker busy, disk-write error and startup cleanup. No partial dataset becomes selectable. Confirm cascades, expiry and preference reset |
| Analytics | Hand fixture, no matches, zero observation duration, zero packets/bytes, host self-loop, reverse five-tuple, ties, stable page boundaries, canonical IPv6, heatmap timezone/day transitions and graph truncation. Historic empty buckets show zero within coverage. Unknown fields explain unavailability |
| REST and errors | Check each documented response shape, status codes, field allowlists, range limits, source isolation, invalid sort, out-of-scope drill-down and missing dataset. Dataset selection, replay snapshots and live sessions cannot be interchanged |
| Replay | Use a fake monotonic clock. Test start, pause, elapsed wall time while paused, resume, speed changes, reset invalidating old snapshots, deterministic duplicate timestamps, one instant, empty source and completion. Replayed demo retains synthetic origin |
| Reports and preferences | Compare filter-matched rows to exported CSV across all pages. Check metadata, unit conversions, header-only result, frozen replay, denied live export, safe download names and spreadsheet-safe text. Print summary numbers are drawn from the same scope |
| Local scope and cleanup | Reject untrusted origins, unknown source IDs and unauthorized WS connections. Confirm loopback bind. Feed synthetic sentinel payload/extra live fields and inspect SQLite, logs, errors, responses and temp files for leakage. After restart, failed import, delete and expiry check application-owned storage |

## Aggregate window fixture

Supply two explicitly synthetic aggregate windows for one test session, [0, 2) with 100 bytes / 2 packets and [2, 4) with 300 bytes / 3 packets. Expect 400 B, 5 packets, 4 observed seconds, per-window rates 400 and 1,200 bit/s, and average 800 bit/s. Reported endpoint counts of 3 and 4 give a latest-window count of 4. A cumulative unique endpoint count is unavailable.

- Repeat the first window before and after the second. Totals stay 400 B. Change the bytes under an existing key, send an overlapping interval, or send an unapproved IP/port field. Each is rejected with a sanitized reason.
- Omit an interval and advance the clock. A gap remains unknown. A known zero-traffic window renders at zero. Heartbeats do not refresh the measurement timestamp. Missing optional breakdowns prevent a whole-session protocol share.
- Pause one viewer, advance the producer, then resume. The viewer catches up to the latest snapshot. A second viewer continues independently. Stop viewing, reconnect, end collection and inspect the completed summary.
- Exceed the chart history cap and reconnect after missed messages. Cumulative totals remain correct. History beyond retained detail is marked unavailable. Verify memory-only mode, bounded completed sessions, export restrictions and expiry after a service restart.
- Keep synthetic contract evidence and authorized real-feed acceptance in separate test records. A passing adapter fixture cannot establish that a real lab source is available.

## Frontend and end-to-end checks

Use Vitest for filter serialization, response-to-component mapping, source badges, stale response suppression, formatting and timezone labels, loading/error/empty states and pause/resume presentation. Stub timers and transport, keep fixture provenance visible, and verify unknown values never become zero during formatting.

Use Playwright against a local frontend and temporary backend/database for these workflows:

1. Select demo → apply protocol, endpoint and range → navigate Overview, Traffic and Protocols → drill into Hosts, Topology and Flow Explorer. Compare resulting rows and graph/table weights.
2. Upload example CSV and synthetic classic PCAP → follow progress → inspect accepted/rejected counts → select new dataset → refresh. Attempt an oversized upload, then confirm and cancel deletion in separate cases.
3. Launch replay → pause → change speed → resume → reset → complete. Compare final results to offline and verify origin and snapshot metadata in reports.
4. Exercise the live display with a labeled synthetic provider. Simulate waiting, active, paused, stale, disconnect, reconnect, permission denial and completion. Check no individual hosts or record export appear. Record real-lab verification separately when authorized.
5. Save preferences → reload → print filtered A4 preview and download CSV → reset preferences. Check SI/IEC, bit/s versus B/s, timezone, retention bounds and row density.
6. Visit all ten routes at desktop and narrow phone widths. Navigate by keyboard, open/close drawers, inspect focus, scroll dense tables, access chart summaries and topology edges without a pointer. Compare real screenshots to the seven PNGs and three HTML-only references. Inspect a multipage A4 print for clipped columns or split headings.

## Performance and evidence

Generate a fixed-seed 50,000-record dataset. Record macOS, Apple Silicon model, RAM, Python/Node versions, build mode, row and endpoint cardinality, bucket width and filter parameters. Time from local API request to full JSON response for overview, timeline, protocols, hosts, conversations and bounded topology. Measure cold startup separately. After one warm-up, record at least 20 runs per route, median, p95 and maximum for unfiltered and selective ranges. Proposed acceptance measure is warm p95 under 2 seconds per dashboard query. Report slower cases and end-to-end first render separately. Exercise import caps, long live streams, repeated source switches and export of all filtered rows to check bounded memory.

After each milestone retain commands, fixture version, expected and actual output, execution date and failures. Re-run affected checks after fixes. Collect runtime screenshots, actual print output and final timing tables for submission. Phase 10 verifies setup on a fresh Apple Silicon environment and records any unavailable lab source.
