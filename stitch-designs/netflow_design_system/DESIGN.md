---
name: NETFLOW Design System
colors:
  surface: '#ffffff'
  surface-dim: '#faf9f7'
  surface-bright: '#ffffff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fdfcfb'
  surface-container: '#ffffff'
  surface-container-high: '#efeae3'
  surface-container-highest: '#e5e0da'
  on-surface: '#000000'
  on-surface-variant: '#6b6b6b'
  outline: '#e5e0da'
  outline-variant: '#f5f2ed'
  primary: '#032430'
  on-primary: '#ffffff'
  primary-container: '#efeae3'
  on-primary-container: '#032430'
  secondary: '#efeae3'
  on-secondary: '#032430'
  tertiary: '#367c80'
  on-tertiary: '#ffffff'
  error: '#dc2626'
  on-error: '#ffffff'
  chart-tcp: '#367c80'
  chart-udp: '#91b3a5'
  chart-icmp: '#c6a578'
  chart-mauve: '#a08baf'
  chart-other: '#a49c94'
  inverse-surface: '#2f3031'
  inverse-on-surface: '#f1f0f1'
  surface-tint: '#466270'
  inverse-primary: '#adcbdb'
  secondary-container: '#e7e2db'
  on-secondary-container: '#67645f'
  tertiary-container: '#002527'
  on-tertiary-container: '#4e9296'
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
  tertiary-fixed: '#aaeef2'
  tertiary-fixed-dim: '#8ed2d6'
  on-tertiary-fixed: '#002021'
  on-tertiary-fixed-variant: '#004f53'
  background: '#faf9fa'
  on-background: '#1a1c1d'
  surface-variant: '#e3e2e3'
  muted-text: '#85817c'
  primary-hover: '#16414b'
  chart-tcp-fill: '#dce8e8'
  chart-tcp-text: '#245a5d'
  chart-udp-fill: '#e4ede6'
  chart-udp-text: '#365b48'
  chart-icmp-fill: '#f5ebdd'
  chart-icmp-text: '#805c2e'
  heatmap-1: '#f5f2ed'
  heatmap-2: '#efeae3'
  heatmap-3: '#d0deda'
  heatmap-4: '#91b3a5'
  heatmap-5: '#367c80'
  heatmap-6: '#032430'
typography:
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif
  page-heading: 24px
  section-heading: 18px
  card-heading: 14px
  kpi-value: 28px
  body-text: 14px
  navigation: 14px
  table-content: 13px
  caption: 12px
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  headline-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  metric-kpi:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.02em
  body-default:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-nav:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 1.5rem
  space-xs: 0.5rem
  space-sm: 0.75rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

# NETFLOW Design System Specification

## 1. Brand Identity & Visual Color Distribution
NETFLOW is a refined, white-first offline network traffic analytics application with an approximate visual color distribution of:
- **70% Pure White (`#FFFFFF`)**: Dominant canvas, card surfaces, table body, drawer panels, modal dialogs, and print previews.
- **15% Warm Beige (`#EFEAE3`)**: Table header rows, active navigation pill backgrounds, secondary action buttons, and small KPI badge containers.
- **10% Deep Petrol Teal (`#032430`)**: Primary CTA buttons (`#032430` with `#16414B` hover), KPI metric hero figures, selected graph edge highlights, and the inline SVG network logo & wordmark.
- **5% Black / Deep Neutral (`#000000` / `#111827`)**: Page headings, section titles, high-priority table typography, and status borders (`#E5E0DA`).

## 2. Core Color Tokens
- **Main application background**: `#FFFFFF`
- **Card background**: `#FFFFFF`
- **Sidebar background**: `#FAF9F7`
- **Secondary surface / Header track**: `#EFEAE3`
- **Primary brand accent**: `#032430`
- **Primary text**: `#000000`
- **Secondary text**: `#6B6B6B`
- **Muted text**: `#85817C`
- **Borders & Dividers**: `#E5E0DA`
- **Hover background**: `#F5F2ED`
- **Selected navigation background**: `#EFEAE3`
- **Selected navigation text**: `#032430`
- **Primary button background**: `#032430` (text: `#FFFFFF`, hover: `#16414B`)
- **Secondary button background**: `#EFEAE3` (text: `#032430`)

## 3. Data Visualization Palette
All telemetry graphs, donut charts, area graphs, and topology nodes use the following approved protocol tokens:
- **TCP (`#367C80` - Petrol Teal)**: Primary traffic trend lines, area fill `#DCE8E8`, badge background `#DCE8E8`, badge text `#245A5D`.
- **UDP (`#91B3A5` - Sage Green)**: Secondary series line, area fill `#E4EDE6`, badge background `#E4EDE6`, badge text `#365B48`.
- **ICMP (`#C6A578` - Muted Gold)**: Diagnostic spikes, badge background `#F5EBDD`, badge text `#805C2E`.
- **Additional Protocols (`#A08BAF` - Dusty Mauve)**: L7 application donut categories and scatter points.
- **Other Protocols (`#A49C94` - Warm Gray)**: Fallback protocol category.

### Sequential Heatmap Scale (Low to High Intensity)
1. `#F5F2ED` (Lowest / Baseline)
2. `#EFEAE3` (Low)
3. `#D0DEDA` (Medium-Low)
4. `#91B3A5` (Medium)
5. `#367C80` (High)
6. `#032430` (Peak Activity)

## 4. Typography Rules
- **Universal Font**: Single font family **Inter** applied ubiquitously across page titles, headings, navigation, tables, tooltips, chart labels, IP addresses, ports, and timestamps.
- **No Monospace**: Monospace fonts are strictly excluded.
- **Tabular Figures**: All numerical values, timestamps, and IP addresses enforce `font-variant-numeric: tabular-nums` for precise alignment.
- **Type Scale**:
  - Page Headings: 24px, weight 600
  - Section Headings: 18px, weight 600
  - Card Headings: 14px, weight 500
  - KPI Metrics: 28px, weight 600
  - Body Text: 14px, weight 400
  - Navigation: 14px, weight 500
  - Table Content: 13px, weight 400
  - Captions & Chart Labels: 12px, weight 400

## 5. Component & Layout Specifications
- **8px Metric Rhythm**: Spacing rhythm based on 8px increments.
- **Borders & Radii**: Card border radius: 8px; Button border radius: 6px; Input border radius: 6px; Card padding: 24px; Standard gap: 24px.
- **Hairline Borders**: Clean 1px `#E5E0DA` borders without heavy drop-shadows.
- **Shell**: Left sidebar width 240px, top navigation height 64px, with responsive collapse and horizontal scrolling table containers.
- **Scope**: Exclusively offline dataset analysis (PCAP, NetFlow v9/IPFIX, CSV imports). Zero live telemetry, DPI, or enterprise cloud dependencies.