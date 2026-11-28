# NETFLOW architecture

The proposed installation runs one React client and one unprivileged FastAPI process with a local SQLite database. Vite proxies the local API and WebSocket in development. A packaged frontend can be served from the same loopback origin. No cloud service, paid API or administrator privilege is required. All names and paths below describe the future implementation.

## Directory layout

```text
NETFLOW/
  AGENTS.md
  README.md                     setup, demonstration and evidence
  .gitignore                    runtime databases, uploads, environments
  .env.example                  local settings without secrets
  frontend/
    src/
      pages/                    one page per route
      components/               shell, filters, metrics, charts, tables, dialogs
      api/                      typed REST client and session subscription
      hooks/                    source selection, filters, query and replay state
      types/                    API shapes and source capabilities
      assets/                   local logo and Inter files
    tests/                      Vitest and essential Playwright workflows
  backend/
    app/
      main.py                   app setup, trusted origins, startup and cleanup
      models.py                 persistence types and DB connection
      schemas.py                request, response and source-specific models
      migrations/               ordered SQLite schema changes
      parsers/                  normalized CSV and offline PCAP readers
      services/                 imports, analytics, sessions, replay, reports, preferences
      routes/                   health, datasets, analytics, sessions, reports, preferences
    tests/                      Pytest unit, integration and privacy checks
  data/samples/                 authorized or synthetic examples with provenance
  docs/                         requirements, plans and later academic evidence
  stitch-designs/               original visual references
```

## Data paths

| Producer | Normalization and ownership | Consumer |
|---|---|---|
| Authorized CSV or classic PCAP | Stream upload under byte cap → validate in bounded chunks → atomically publish normalized records and counts to SQLite → discard spool | REST queries read a consistent dataset snapshot |
| Explicit seeded demo | Generate deterministic synthetic records → same validation/storage path, persistent synthetic origin and seed version | Same REST analytics as offline |
| Replay session | Reference an existing dataset → advance a virtual cutoff on server → run shared queries on the visible prefix | REST status drives playback. A frozen cutoff keeps concurrent panels and export consistent |
| Approved live source | Local adapter receives only aggregate intervals → validate provenance/schema → deduplicate → update bounded window store and summary → publish snapshot | Session REST + WebSocket. No path from live windows into the records table |
| Report | Freeze source, filters, replay cutoff or aggregate window boundary, units and timezone → reuse analytics | CSV download or A4 HTML printed or saved to PDF locally |

## UI composition and data ownership

```text
App
  WorkspaceProvider
    AppShell
      Sidebar / MobileNavigation
      ContextHeader (SourceSelector, ModeBadge, TimeRange, Freshness)
      FilterBar (Protocol, Endpoint, ActiveFilters)
      RouteOutlet
        PageHeader / PageActions
        QueryState (loading, empty, unavailable, stale, error, ready)
        MetricGrid / Timeline / ProtocolLegend / AccessibleDataTable
        HostDrawer / RecordDetail / GraphInspector / ConfirmDialog
```

Use React, TypeScript, Vite, Tailwind CSS, shadcn/ui primitives and Lucide React icons. Recharts draws series from API buckets. React Flow renders the bounded graph. TanStack Table handles accessible table interactions with server pagination and sorting. Pages compose shared controls and own only local interaction state such as a drawer, drafts or a selected row.

Keep the route and applied filters in URL search parameters. A reducer/context resolves exactly one source (dataset, replay session or live session). Encode replay identity and cutoff explicitly. Preserve compatible filters on navigation. Show any filter reset when switching to an incompatible source, clear obsolete entity selections and reset pagination. The server owns data, lifecycle and preferences. A small fetch hook keyed on source, all filters, cutoff, sort and page cancels obsolete requests and discards late replies. A subscription is scoped to one live session and closes on switch or unmount. Never overlay late data on a newly selected source.

## Screen routes and data dependencies

| Group | Route and screen | Main components and data |
|---|---|---|
| Monitoring | `/` Overview Dashboard | KPI row, timeline, protocol donut, source/destination rankings, heatmap and recent records |
| Monitoring | `/live` Live Monitoring | Source status, elapsed and last update, rolling chart, pause/resume display, stop viewing, completed summary |
| Analytics | `/traffic` Traffic Analytics | Range, interval, rate and volume chart, heatmap, interval table and packet-size view when supported |
| Analytics | `/hosts` Host Analytics | Searchable, sortable host table, sent/received rankings, peer detail drawer, drill through to flows |
| Analytics | `/protocols` Protocol Analysis | IP protocol counts and shares, timeline and separate inferred destination services |
| Analytics | `/topology` Network Topology | Observed directed graph, node cap, legend, peer inspector, keyboard-accessible edge table |
| Analytics | `/flows` Flow Explorer | Records and directional conversations, filters, stable pagination, detail and filtered export |
| Management | `/datasets` Dataset Management | Import progress, history, sample CSV, demo, replay launch, saved summaries and confirmed deletion |
| Management | `/reports` Reports & Export | Scope summary, A4 preview, filtered CSV and print/save PDF |
| Management | `/settings` Settings | Units, timezone, refresh, density, retention and reset preferences |

## Source capability rules

| Measure or action | Offline / synthetic | Replay | Live aggregate |
|---|---|---|---|
| Bytes, packets, timeline, rate | Filtered record sums | Same, through cutoff | Supplied windows, visible gaps |
| Protocol mix | IP protocol number | Same visible prefix | Only with complete approved protocol breakdown for selected windows |
| Endpoints | Distinct observed addresses | Same visible prefix | Optional latest window count with its interval |
| Hosts, ports, services, flows, graph | From record headers | From visible records | Unavailable, including drill-down and endpoint filters |
| Size distribution | Individual packet datasets only. Flow CSV gets labeled aggregate mean | Inherits source capability | Unavailable |
| CSV and print | Records and calculated summary | Same with playback time and underlying origin | Approved aggregate windows/summary only, subject to export permission |

Global pages remain reachable in all modes. A capability reason explains missing panels and disabled filters. The backend also enforces the capabilities. Render explicit source selection on first launch and offer labeled demo/replay when real data is unavailable.

## Import and validation

Use one bounded import worker in the service process so parsing cannot block the API event loop. Report progress by bytes read and rows accepted/rejected. Stream to an application-owned temporary file as needed. Inspect format, magic/link type, CSV schema and input sizes. Validate incrementally with Pandas chunks or a streaming reader. Use NumPy for binned calculations when SQL is unsuitable. Stage valid rows privately and publish only after the file completes. A file-level failure rolls back all its rows. Row-level errors retain counts and bounded reason samples without copying input values. On exit, failure or restart clean abandoned spools and incomplete imports. Return a busy response when the worker is occupied.

CSV requires the nine headers in the [schema](DATABASE_SCHEMA.md). Enforce explicit timezone offsets, canonical IPs, meaningful nullable ports and nonnegative integer counters. Record the byte basis as source-reported unless documented. Use a Scapy offline raw reader to obtain one frame buffer at a time. Bound header decoding to the supported link/IP/transport fields and release the buffer immediately, without invoking application-layer dissectors. Compute IPv4 bytes from total length and IPv6 bytes from the 40-byte base header plus declared payload length. Walk supported extension headers to locate the protocol. Classify non-initial fragments without ports when the protocol is known. Document unsupported encodings, jumbograms and insufficient headers as counted rejections. Never decode application content. [IPv4 header](https://www.rfc-editor.org/rfc/rfc791.html#section-3.1) · [IPv6 header](https://www.rfc-editor.org/rfc/rfc8200.html#section-3)

## Calculation rules

- Filter before grouping. For records, use start time in the half-open interval [from, to). Endpoint matches either address. Additional filters intersect. A flow spanning multiple buckets contributes all counters at its start. State this approximation on timelines and reports.
- Sum bytes and packets independently and count rows. Count observed endpoints from the union of source and destination addresses. Average bit/s = 8 × bytes / observation seconds. For a full dataset use latest end minus earliest start. Explicit range uses its duration within the source observation span. Preserve the last instantaneous record on a full-range request by leaving the upper filter open. Zero duration yields unavailable rate.
- Align fixed-width buckets to UTC and clip durations at observation/range edges. Include the last instant in the final bucket of the default full span. Retain a boundary record in its natural bucket even if covered duration there is zero (rate unavailable). Fill empty historical buckets inside coverage with zero. Outside coverage and missing live windows are unknown. Peak = greatest defined bucket rate, earliest interval breaks ties. Heatmap sums bytes by weekday/hour in the selected timezone and labels unit and zone.
- Protocol shares use bytes divided by all matching bytes, returning 0% for zero total. Include counts of records and packets. Keep unknown IP protocol numbers. Separate TCP (6), UDP (17), ICMP (1) and ICMPv6 (58). Map known TCP/UDP destination ports to inferred services only. A packet-size histogram counts individual packet lengths. Aggregate mean = sum(bytes) / sum(packets), unavailable for zero packets.
- Hosts accumulate sent bytes at source and received bytes at destination. A self-loop contributes once to each directional column. Rank sources by sent and destinations by received, with canonical address as tie-breaker. Distinct peers exclude the host itself. Never derive network totals by adding host totals.
- Group conversations by ordered source IP, destination IP, nullable source port, nullable destination port and protocol. Sum counters, count contributing rows and use earliest start/latest end. Display raw normalized rows separately. For topology, rank nodes by incident bytes (self-loop counted once), keep top N with deterministic ties, aggregate visible directed IP pairs by bytes, packets and records. Label node ranking, edge weight and omitted counts. Provide the same edges as a table.
- Live accepts distinct nonoverlapping windows. Rates use each window's reported duration. Session average uses summed received durations and discloses coverage. Never add per-window distinct host counts. Support only whole windows in a selected live range and disclose the effective interval. Claims of utilization, loss or traffic direction require inputs outside the minimum model.
- Report descriptive insights from the same result set. Include peak interval, dominant protocol by bytes and top sender when available. Ties follow stable ordering and an empty scope yields no insight.

## Replay, sessions and failure handling

Use the backend monotonic clock plus a UTC virtual-time anchor. Order records by start time and ID. Start with an empty prefix, expose tied timestamps together, and define a replay snapshot by its last visible record boundary. At completion include every row, including simultaneous final records. Pause fixes the cutoff, resume rebases the anchor, speed changes preserve position, and reset returns to an empty prefix. For partial replay use the elapsed observation span and start-time attribution, disclose that a flow's full counters become visible at its start. Final duration uses the offline observation end. Preserve the synthetic origin when replaying demo data.

Live source state (waiting, active, disconnected, completed, error) and viewer state (following or paused display) are independent. Mark stale by age relative to agreed reporting cadence. Freeze the displayed series and last successful measurement on pause. Resume or reconnect via a fresh snapshot. Stop viewing closes a subscription. Only an upstream end event or explicit end of local collection finalizes a session. Keep source gaps visible and never infer activity from the passage of time.

Local service validates origins/hosts for HTTP mutations and WebSocket handshakes, binds loopback, and reads only a configured approved producer. The browser cannot submit a capture interface, arbitrary feed URL or live window. Limit logs to operations, counts and sanitized reason codes. Handle invalid files, lost connections, disk full, stale selection and expired sessions explicitly. Report local errors with a recovery action and preserve other valid datasets. [API contracts](API_SPECIFICATION.md) · [Data lifecycle](DATABASE_SCHEMA.md) · [Verification](TESTING_STRATEGY.md)
