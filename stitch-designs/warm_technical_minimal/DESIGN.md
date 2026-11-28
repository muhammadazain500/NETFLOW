---
name: Warm Technical Minimal
colors:
  surface: '#faf9fa'
  surface-dim: '#dadadb'
  surface-bright: '#faf9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f4f3f4'
  surface-container: '#eeedee'
  surface-container-high: '#e9e8e9'
  surface-container-highest: '#e3e2e3'
  on-surface: '#1a1c1d'
  on-surface-variant: '#42484b'
  inverse-surface: '#2f3031'
  inverse-on-surface: '#f1f0f1'
  outline: '#72787b'
  outline-variant: '#c2c7cb'
  surface-tint: '#466270'
  primary: '#000b12'
  on-primary: '#ffffff'
  primary-container: '#032430'
  on-primary-container: '#6f8c9b'
  inverse-primary: '#adcbdb'
  secondary: '#615e59'
  on-secondary: '#ffffff'
  secondary-container: '#e7e2db'
  on-secondary-container: '#67645f'
  tertiary: '#140600'
  on-tertiary: '#ffffff'
  tertiary-container: '#331b05'
  on-tertiary-container: '#a78162'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#c9e7f7'
  primary-fixed-dim: '#adcbdb'
  on-primary-fixed: '#001f2a'
  on-primary-fixed-variant: '#2e4a58'
  secondary-fixed: '#e7e2db'
  secondary-fixed-dim: '#cac6bf'
  on-secondary-fixed: '#1d1b17'
  on-secondary-fixed-variant: '#494742'
  tertiary-fixed: '#ffdcc2'
  tertiary-fixed-dim: '#eabe9c'
  on-tertiary-fixed: '#2d1602'
  on-tertiary-fixed-variant: '#5f4026'
  background: '#faf9fa'
  on-background: '#1a1c1d'
  surface-variant: '#e3e2e3'
  canvas-bg: '#FFFFFF'
  sidebar-bg: '#FAF9F7'
  hover-bg: '#F5F2ED'
  border-subtle: '#E5E0DA'
  primary-hover: '#16414B'
  status-active: '#16A34A'
  status-paused: '#64748B'
  status-warning: '#D97706'
  status-error: '#DC2626'
  proto-tcp: '#367C80'
  proto-tcp-bg: '#DCE8E8'
  proto-tcp-text: '#245A5D'
  proto-udp: '#91B3A5'
  proto-udp-bg: '#E4EDE6'
  proto-udp-text: '#365B48'
  proto-icmp: '#C6A578'
  proto-icmp-bg: '#F5EBDD'
  proto-icmp-text: '#805C2E'
  proto-app: '#A08BAF'
  proto-other: '#A49C94'
typography:
  headline-hero:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  body-default:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-table:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-nav:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-dense: 0.5rem
  margin: 1.5rem
  margin-mobile: 1rem
  space-2xs: 0.125rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-base: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

# NETFLOW Design System — Hybrid Network Analytics & Live Monitoring

## 1. Brand Identity & Visual Language
NETFLOW is a hybrid local-first network traffic analytics and authorized academic live telemetry platform. The visual aesthetic follows a refined, minimal, white-first SaaS interface inspired by Linear, Vercel, and shadcn/ui.

### 1.1 Color Distribution (70 / 15 / 10 / 5)
- **70% Pure White (`#FFFFFF`)**: Primary application canvas, card surfaces, table body rows, inspector panels, and modal containers.
- **15% Warm Beige (`#EFEAE3`)**: Table header rows, active navigation pill backgrounds, secondary action buttons, small KPI badge wrappers, and section headers.
- **10% Deep Petrol Teal (`#032430`)**: Primary CTA buttons, KPI metric values, selected graph edge highlights, and inline SVG network logo & wordmark.
- **5% Black / Deep Neutral (`#000000`)**: Page headings, high-contrast labels, and subtle neutral hairline borders (`#E5E0DA`).

### 1.2 Surfaces & Interaction Tokens
- **Main Canvas Background**: `#FFFFFF`
- **Card & Container Background**: `#FFFFFF`
- **Sidebar Background**: `#FAF9F7`
- **Secondary Surface / Header Fill**: `#EFEAE3`
- **Hover Background**: `#F5F2ED`
- **Borders & Dividers**: `#E5E0DA` (1px subtle solid)
- **Selected Navigation Pill**: `#EFEAE3` (Text & Icon: `#032430`)
- **Primary Button**: `#032430` (Hover: `#16414B`, Text: `#FFFFFF`, Radius: 6px)
- **Secondary Button**: `#EFEAE3` (Hover: `#E5E0DA`, Text: `#032430`, Radius: 6px)

### 1.3 Semantic Colors
- **Live Status Active**: `#16A34A` (Pulsing green dot with subtle border)
- **Paused / Replay / Historical**: `#94A3B8` / `#64748B` (Neutral slate dot)
- **Warning / Degraded**: `#D97706` (Amber)
- **Error / Disconnected**: `#DC2626` (Red)

### 1.4 Data Visualization Palette
Consistent protocol and telemetry series colors:
- **TCP (`#367C80` - Petrol Teal)**: Primary traffic line, area fill `#DCE8E8`, badge bg `#DCE8E8` / text `#245A5D`.
- **UDP (`#91B3A5` - Sage Green)**: Secondary traffic line, area fill `#E4EDE6`, badge bg `#E4EDE6` / text `#365B48`.
- **ICMP (`#C6A578` - Muted Gold)**: Diagnostic spikes, badge bg `#F5EBDD` / text `#805C2E`.
- **Additional Categories (`#A08BAF` - Dusty Mauve)**: L7 inferred application protocols and scatter points.
- **Other Protocols (`#A49C94` - Warm Gray)**: Generic and ephemeral protocol categories.
- **Sequential Heatmap Scale**: `#F5F2ED` (0%) → `#EFEAE3` (20%) → `#D0DEDA` (40%) → `#91B3A5` (60%) → `#367C80` (80%) → `#032430` (Peak 100%).

---

## 2. Typography
- **Universal Font**: **Inter** (Strictly single font family across the entire application — no monospace fonts).
- **Tabular Figures**: `font-variant-numeric: tabular-nums` applied universally to all timestamps, IP addresses, port numbers, throughput values, and metrics.
- **Type Scale**:
  - Page Titles: `24px` / `font-semibold` (weight 600)
  - Section Headings: `18px` / `font-semibold` (weight 600)
  - Card & Group Headings: `14px` / `font-medium` (weight 500)
  - KPI Hero Metrics: `28px` / `font-semibold` (weight 600)
  - Body & Form Labels: `14px` / `font-normal` (weight 400)
  - Navigation Labels: `14px` / `font-medium` (weight 500)
  - Data Table Content: `13px` / `font-normal` (weight 400)
  - Captions, Axis Labels, Timestamps: `12px` / `font-normal` (weight 400)

---

## 3. Global Hybrid Architecture & Navigation

### 3.1 Four Operating Modes
1. **Live Monitoring Mode**: Real-time aggregate statistics from an authorized academic lab telemetry source (socket counts, aggregate packets/sec, bytes/sec).
2. **Offline Analysis Mode**: Detailed inspection of imported PCAP, CSV, and normalized NetFlow v9/IPFIX datasets.
3. **Demo Mode**: Built-in synthetic network traffic data for academic demonstrations.
4. **Replay Mode**: Progressive time-stepped visualization of previously recorded network traffic sessions.

### 3.2 Global Header Bar (64px)
- **Breadcrumb & Workspace Context**: `NETFLOW / Lab Environment`
- **Global Data Source Selector Dropdown**:
  - `🟢 Authorized Live Session (eth0·Academic Lab)`
  - `📁 sample_campus_traffic.pcap (Offline Analysis)`
  - `🧪 Synthetic Demo Dataset (Pre-loaded)`
  - `⏱️ Recorded Session Replay (Oct 24, 2024)`
- **Session Controls**: Pause/Resume toggle, rolling window selector (`Live 30s`, `1m`, `5m`, `15m`, `1h`), and last update ticker.
- **Academic Authorization Badge**: Verified local-first academic scope with strict privacy safeguards (no packet payload inspection or DPI).

### 3.3 Three-Section Persistent Sidebar (240px)
- **Monitoring**:
  - Overview Dashboard
  - Live Monitoring *(NEW)*
- **Analytics**:
  - Traffic Analytics
  - Host Analytics
  - Protocol Analysis
  - Network Topology
  - Flow Explorer
- **Management**:
  - Dataset Management
  - Reports & Export
  - Settings
