# NETFLOW design system

Use the compositions in the ten Stitch exports and the tokens below to implement a single academic telemetry interface. White surfaces, a restrained petrol accent and aligned numeric columns keep the focus on comparisons between measurements. The [primary design reference](../stitch-designs/academic_telemetry_interface/DESIGN.md) governs appearance. The [screen review](DESIGN_REVIEW.md) records the changes required by v2.

## Color and typography

| Role | Token and application |
|---|---|
| Canvas and cards | #FFFFFF, approximately 70% of the visual field |
| Secondary surface | #EFEAE3, approximately 15%, for active navigation, table headers and secondary actions |
| Brand and actions | #032430, approximately 10%, for wordmark, primary buttons, KPI figures, focus ring and selected edge. Primary hover #16414B |
| Primary text | #000000, approximately 5% as a visual guide. Secondary text #6B6B6B, muted detail #85817C |
| Shell and dividers | Sidebar #FAF9F7, 1px border #E5E0DA, row/control hover #F5F2ED |
| TCP | #367C80 series, #DCE8E8 badge fill, #245A5D badge text |
| UDP | #91B3A5 series, #E4EDE6 fill, #365B48 text |
| ICMP and ICMPv6 | #C6A578 series, #F5EBDD fill, #805C2E text. Distinguish the two protocol numbers with text or line style |
| Inferred services / other IP protocols | #A08BAF additional categories, #A49C94 other. Keep unknown protocol numbers in detail tables |
| Heatmap | Low to high #F5F2ED, #EFEAE3, #D0DEDA, #91B3A5, #367C80, #032430. Show numeric labels/accessible values and separate missing cells |
| Source status | #16A34A dot only for active approved live, #85817C neutral historical/replay/paused, #C6A578 synthetic, #D97706 stale/warning, #DC2626 disconnected/error |

Use local Inter throughout, including chart tooltips, addresses, ports, timestamps, print and error pages. Apply tabular figures to every numeric field. Page heading 24px/600, section heading 18px/600, card heading 14px/500, KPI 28px/600, navigation 14px/500, body 14px/400, tables 13px/400, captions/axes 12px/400. Use dark readable text for essential labels, including on muted swatches. Pair colors with names, icons, table values or line patterns.

## Shell and layout

Desktop uses a 240px sidebar and 64px context header. Group navigation under Monitoring, Analytics and Management in the order given in [the route map](ARCHITECTURE.md). Show one local network logo, NETFLOW wordmark, active destination and local workspace context. Use 8px spacing increments, 24px card padding/gaps, 8px card corners and 6px controls. Cards have flat white surfaces and a single hairline border. Preserve each export's grouping of KPI row, primary chart, supporting panels and table.

When space tightens, collapse the sidebar to a labeled navigation drawer and allow the context header to wrap. Stack cards and put detail panels below their table or in a focus-managed drawer. Give wide tables their own horizontal scroll region. Keep source identity and mode visible when the filename is long. At a narrow viewport, prefer the accessible edges table as the first topology view with a graph toggle.

## Shared controls and states

| Component | Behavior |
|---|---|
| Source selector and mode badge | Explicitly identify Live aggregate, Historical, Synthetic demo or Replay. Replayed demo also carries Synthetic origin. Switching source closes stale detail views |
| Time range and filter chips | Show applied range and timezone, IP protocol and endpoint. Announce incompatible filters on source change. Use clear and reset actions |
| KPI and chart | Show value, unit, measure and observation interval. Provide textual values/legends, keyboard-accessible controls and a table or summary equivalent. Format preview and print consistently |
| Tables and drawers | Stable sort, labeled pagination, visible selection and keyboard row actions. Show nullable ports as an em dash with accessible “unavailable” text. Restore focus on close |
| Live and replay controls | Separate display pause, stop viewing and end collection. Replay has start/pause/resume/reset, speed, virtual time and progress. Disable impossible actions with a reason |
| Import feedback | Show upload then parse progress, format, accepted/rejected counts and reason samples. Keep valid empty data distinguishable from failed import |
| Preferences | Label units and timezone, show saved state after API success, explain effective retention limit. Reset acts on preferences only |
| Reports | A4 print layout removes navigation, controls and interactive tooltips. Repeat table headers, avoid splitting KPI blocks, include source, filters, units, byte basis, coverage and methodology |

Loading reserves chart/table space. Empty results show the active filters and a way to clear them. Unavailable fields explain the source limitation. A real zero displays 0. Errors offer a relevant retry. Stale and disconnected states retain the last successful timestamp. Missing live intervals break the line. Status and progress changes use accessible text announcements at state transitions rather than on every sample. Respect reduced motion and supply visible keyboard focus.
