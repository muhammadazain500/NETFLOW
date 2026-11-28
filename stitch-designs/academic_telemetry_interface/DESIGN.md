---
name: Academic Telemetry Interface
colors:
  surface: '#faf9f7'
  surface-dim: '#dadad8'
  surface-bright: '#faf9f7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f4f3f1'
  surface-container: '#efeeec'
  surface-container-high: '#e9e8e6'
  surface-container-highest: '#e3e2e0'
  on-surface: '#1a1c1b'
  on-surface-variant: '#42484b'
  inverse-surface: '#2f3130'
  inverse-on-surface: '#f1f1ef'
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
  tertiary: '#000b0c'
  on-tertiary: '#ffffff'
  tertiary-container: '#002527'
  on-tertiary-container: '#4e9296'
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
  tertiary-fixed: '#aaeef2'
  tertiary-fixed-dim: '#8ed2d6'
  on-tertiary-fixed: '#002021'
  on-tertiary-fixed-variant: '#004f53'
  background: '#faf9f7'
  on-background: '#1a1c1b'
  surface-variant: '#e3e2e0'
  primary-hover: '#16414B'
  surface-border: '#E5E0DA'
  hover-bg: '#F5F2ED'
  text-primary: '#000000'
  text-secondary: '#6B6B6B'
  text-muted: '#85817C'
  status-active: '#16A34A'
  status-demo: '#C6A578'
  status-warning: '#D97706'
  status-error: '#DC2626'
  protocol-tcp: '#367C80'
  protocol-tcp-bg: '#DCE8E8'
  protocol-tcp-text: '#245A5D'
  protocol-udp: '#91B3A5'
  protocol-udp-bg: '#E4EDE6'
  protocol-udp-text: '#365B48'
  protocol-icmp: '#C6A578'
  protocol-icmp-bg: '#F5EBDD'
  protocol-icmp-text: '#805C2E'
  protocol-inferred: '#A08BAF'
  protocol-other: '#A49C94'
  protocol-other-text: '#625B54'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: '1.3'
  headline-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1.4'
  display-kpi:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: '1.1'
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: '1.4'
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1.4'
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: '1.3'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-desktop: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

# NETFLOW Design System — Authoritative Specification

## 1. Brand Identity & Visual Philosophy
NETFLOW is a hybrid network traffic analytics and authorized live monitoring platform developed for academic and lab research environments. The interface adopts a white-first, highly legible, restrained aesthetic balancing data density with clarity.

### Color Ratio (70 / 15 / 10 / 5)
- **70% Pure White (`#FFFFFF`)**: Primary application canvas, card surfaces, table body rows, inspector panels, and modal containers.
- **15% Warm Beige (`#EFEAE3`)**: Table header rows, active navigation pill backgrounds, secondary action buttons, and small KPI badge containers.
- **10% Deep Petrol Teal (`#032430`)**: Primary CTA buttons (`#032430` with hover `#16414B` and white text), KPI metric hero values, active graph edge highlights, and the inline SVG network logo & wordmark.
- **5% Black / Deep Neutral (`#000000`)**: Page headings, section titles, high-priority table typography, and crisp status borders (`#E5E0DA`).

---

## 2. Color Tokens

### Surfaces & Chrome
- **Main application background**: `#FFFFFF`
- **Card container background**: `#FFFFFF`
- **Sidebar background**: `#FAF9F7`
- **Secondary surface / Table header**: `#EFEAE3`
- **Borders**: `#E5E0DA` (1px subtle border)
- **Hover background**: `#F5F2ED`
- **Selected navigation background**: `#EFEAE3`
- **Selected navigation text / icon**: `#032430`

### Brand & Interactive
- **Primary brand accent**: `#032430`
- **Primary button background**: `#032430`
- **Primary button hover**: `#16414B`
- **Primary button text**: `#FFFFFF`
- **Secondary button background**: `#EFEAE3`
- **Secondary button text**: `#032430`
- **Secondary button hover**: `#E5E0DA`
- **Focus ring**: `#032430`

### Typography
- **Primary text**: `#000000`
- **Secondary text**: `#6B6B6B`
- **Muted text**: `#85817C`

### Semantic Status Indicators
- **Monitoring Active / Live**: `#16A34A` (Small discrete dot)
- **Paused / Replay / Neutral**: `#85817C`
- **Demo / Synthetic**: `#C6A578`
- **Warning / Alert**: `#D97706`
- **Error / Disconnected**: `#DC2626`

---

## 3. Data Visualization Palette

Protocol and traffic series tokens are strictly maintained across charts, legends, tables, and graphs:
- **TCP (Transport Protocol)**: `#367C80` (Petrol Teal) | Fill: `#DCE8E8` | Badge: `#DCE8E8` bg / `#245A5D` text
- **UDP (Transport Protocol)**: `#91B3A5` (Sage Green) | Fill: `#E4EDE6` | Badge: `#E4EDE6` bg / `#365B48` text
- **ICMP (Network Control)**: `#C6A578` (Muted Gold) | Fill: `#F5EBDD` | Badge: `#F5EBDD` bg / `#805C2E` text
- **Additional Inferred Services**: `#A08BAF` (Dusty Mauve)
- **Other Protocols / Unclassified**: `#A49C94` (Warm Gray) | Badge: `#EFEAE3` bg / `#625B54` text

### Sequential Heatmap Scale (Low to High Activity)
`#F5F2ED` → `#EFEAE3` → `#D0DEDA` → `#91B3A5` → `#367C80` → `#032430`

---

## 4. Typography Scale & Formatting
Universal font: **Inter** strictly enforced across every element. No monospace fonts.

- **Page headings**: 24px, weight 600, line-height 1.2
- **Section headings**: 18px, weight 600, line-height 1.3
- **Card headings**: 14px, weight 500, line-height 1.4
- **KPI values**: 28px, weight 600, line-height 1.1
- **Body text**: 14px, weight 400, line-height 1.5
- **Navigation items**: 14px, weight 500
- **Table content**: 13px, weight 400
- **Chart labels and captions**: 12px, weight 400

*Numerical Alignment:* `font-variant-numeric: tabular-nums` applied universally to IP addresses, port numbers, timestamps, packet counts, and bitrates.

---

## 5. Information Architecture & Navigation

### 10-Screen Categorized Navigation:
1. **Monitoring**:
   - `Overview Dashboard`
   - `Live Monitoring`
2. **Analytics**:
   - `Traffic Analytics`
   - `Host Analytics`
   - `Protocol Analysis`
   - `Network Topology`
   - `Flow Explorer`
3. **Management**:
   - `Dataset Management`
   - `Reports & Export`
   - `Settings`

### Global Operating Modes:
- **Authorized Live Monitoring**: Real-time aggregate telemetry from an authorized network interface.
- **Offline Dataset Analysis**: Analysis of imported PCAP, CSV, and NetFlow/IPFIX records.
- **Synthetic Demo Mode**: Pre-loaded synthetic datasets for academic instruction.
- **Recorded Session Replay**: Progressive playback of captured traffic sessions.

---

## 6. Technical & Academic Scope Boundaries
- **Telemetry Boundaries**: Restricted strictly to L3/L4 aggregate header telemetry and packet counting.
- **Zero Payload Access**: No deep packet inspection (DPI), payload volume metrics, credential harvesting, or network surveillance.
- **Terminology Accuracy**: L4 transport protocols (TCP, UDP) are explicitly distinguished from L3 (ICMP, IP) and inferred application services (HTTPS/443, DNS/53, SSH/22).
- **Observed Communication**: Network topology represents observed endpoint communications relative to the defined monitoring interface, not a physical hardware map.
