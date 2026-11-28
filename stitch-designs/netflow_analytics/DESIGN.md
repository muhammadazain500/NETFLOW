---
name: Netflow Analytics
colors:
  surface: '#f8f9ff'
  surface-dim: '#d0dbed'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e6eeff'
  surface-container-high: '#dee9fc'
  surface-container-highest: '#d9e3f6'
  on-surface: '#121c2a'
  on-surface-variant: '#3d4947'
  inverse-surface: '#27313f'
  inverse-on-surface: '#eaf1ff'
  outline: '#6d7a77'
  outline-variant: '#bcc9c6'
  surface-tint: '#006a61'
  primary: '#00685f'
  on-primary: '#ffffff'
  primary-container: '#008378'
  on-primary-container: '#f4fffc'
  inverse-primary: '#6bd8cb'
  secondary: '#505f76'
  on-secondary: '#ffffff'
  secondary-container: '#d0e1fb'
  on-secondary-container: '#54647a'
  tertiary: '#6b38d4'
  on-tertiary: '#ffffff'
  tertiary-container: '#8455ef'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#89f5e7'
  primary-fixed-dim: '#6bd8cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#005049'
  secondary-fixed: '#d3e4fe'
  secondary-fixed-dim: '#b7c8e1'
  on-secondary-fixed: '#0b1c30'
  on-secondary-fixed-variant: '#38485d'
  tertiary-fixed: '#e9ddff'
  tertiary-fixed-dim: '#d0bcff'
  on-tertiary-fixed: '#23005c'
  on-tertiary-fixed-variant: '#5516be'
  background: '#f8f9ff'
  on-background: '#121c2a'
  surface-variant: '#d9e3f6'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 2.25rem
    fontWeight: '600'
    lineHeight: 2.75rem
    letterSpacing: -0.025em
  headline-xl-mobile:
    fontFamily: Inter
    fontSize: 1.75rem
    fontWeight: '600'
    lineHeight: 2.25rem
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 1.5rem
    fontWeight: '600'
    lineHeight: 2rem
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 1.25rem
    fontWeight: '600'
    lineHeight: 1.75rem
    letterSpacing: -0.015em
  title-md:
    fontFamily: Inter
    fontSize: 1.125rem
    fontWeight: '600'
    lineHeight: 1.5rem
    letterSpacing: -0.015em
  title-sm:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: '600'
    lineHeight: 1.25rem
    letterSpacing: -0.005em
  body-lg:
    fontFamily: Inter
    fontSize: 1rem
    fontWeight: '400'
    lineHeight: 1.5rem
    letterSpacing: -0.011em
  body-md:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: '400'
    lineHeight: 1.25rem
    letterSpacing: -0.006em
  body-sm:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: '400'
    lineHeight: 1rem
    letterSpacing: 0em
  label-md:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: '500'
    lineHeight: 1.25rem
    letterSpacing: -0.005em
  label-sm:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: '500'
    lineHeight: 1rem
    letterSpacing: 0.02em
  stat-metric:
    fontFamily: Inter
    fontSize: 1.875rem
    fontWeight: '600'
    lineHeight: 2.25rem
    letterSpacing: -0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system targets infrastructure engineers, network administrators, and devops teams who require uninterrupted visual clarity when monitoring high-throughput networks. The aesthetic balances surgical utility with executive polish: light, white-first surfaces establish low eye strain during prolonged analysis, while precise teal accents deliver unambiguous affordance without visual fatigue.

Drawing from modern analytical minimalism and crisp operational design, the system rejects decorative noise, heavy drop-shadows, and faux skeuomorphism. Depth is established through structural perimeter strokes, calibrated surface luminosity, and subtle tonal separation. The resulting environment evokes stability, technical mastery, and frictionless data absorption.

## Colors

The palette operates on a disciplined white-first surface hierarchy, utilizing teal as the anchor for primary interactions, system state indicators, and real-time network flow telemetry.

### Palette Architecture
- **Primary & Interaction:** `#0D9488` serves as the primary actionable state. State mutations transition to `#0F766E` on hover and `#115E59` on active press. Subtle teal fills (`#F0FDFA`) designate active navigational selections, contextual badges, and table row emphasis.
- **Neutrals & Surfaces:** Canvas base is pure `#FFFFFF`. Sidebars, utilities, and docked rails utilize `#FAFAFA`, while secondary dashboard tiles, inset summaries, and wells leverage `#F8FAFC`. Structural division uses hairline borders tinted to `#E5E7EB`.
- **Typography Tiers:** Primary headers and values rest at `#1F2937`. Secondary structural text and metadata map to `#64748B`. Inactive hints and placeholders render at `#94A3B8`.
- **System Feedback:** Functional states map strictly to semantic expectations: `#16A34A` (Healthy / Nominal), `#D97706` (Degraded / Latency Warning), and `#DC2626` (Packet Loss / Critical Error).

### Telemetry & Data Visualization Colors
Protocol distribution and network telemetry require instant semantic discrimination:
- **TCP Traffic:** `#0D9488` with `#CCFBF1` gradient fills.
- **UDP Traffic:** `#8B5CF6` with `#EDE9FE` gradient fills.
- **ICMP Traffic:** `#F59E0B` (Amber) for anomalous or ping spikes.
- **Unclassified / Other:** `#94A3B8` (Slate).
- **Sequential Heatmap Scale (Low to High Density):** `#F0FDFA` → `#CCFBF1` → `#99F6E4` → `#5EEAD4` → `#14B8A6` → `#0F766E`.

## Typography

Inter serves as the sole typographic engine across the entire interface. Monospaced alternatives are intentionally avoided; instead, all numeric datasets, IP addresses, CIDR notation, and latency counters enforce OpenType tabular figures (`font-feature-settings: 'tnum' 1, 'cv05' 1`). This guarantees flawless vertical alignment in dense metric grids while preserving unified visual rhythm.

### Typographic Implementation Rules
- Apply `font-feature-settings: 'tnum'` across data tables, packet graphs, and telemetry cards.
- Restrict uppercase transformations to tiny section anchors (`label-sm`), pairing them with positive letter-spacing (`0.02em`) to ensure rapid scannability.
- Headings avoid extreme bold weights, using `600` (Semi-Bold) to preserve crisp legibility alongside dense grid lines.

## Layout & Spacing

The layout is built upon an 8-point compositional grid with a 4-point micro-scale for compact controls and badge insets.

### Screen Adaptations & Layout Model
- **Desktop (1280px and above):** 12-column responsive fluid grid inside fixed shell margins (`2rem`). Main navigation docks to a persistent 256px sidebar (`#FAFAFA`), while telemetry dashboards employ 24px (`space-lg`) gutters between modular metric cards.
- **Tablet (768px - 1279px):** 8-column layout. The primary navigation collapses into an icon-only dock (64px) or top bar. Gutters tighten to 16px (`space-md`), and multi-metric grids shift from 4-column blocks to 2-column configurations.
- **Mobile (Below 768px):** 4-column fluid stack with 16px (`gutter-mobile`) column gaps and 16px (`margin-mobile`) exterior padding. Complex network topologies convert into vertically stacked drill-down cards with horizontal scroll for wide packet tables.

Interior card padding adheres universally to 24px (`space-lg`), reducing to 16px (`space-md`) on mobile displays to preserve viewport density.

## Elevation & Depth

This design system avoids dark drop shadows and heavy blur stacks, relying on flat surface separation, crisp 1px strokes, and surgical ambient tints.

### Elevation Hierarchy
- **Level 0 (Base Canvas):** `#FFFFFF` or `#FAFAFA` (sidebars). Completely flat with zero shadow.
- **Level 1 (Cards & Modules):** Pure `#FFFFFF` resting on `#FAFAFA` or `#F8FAFC`. Structured via a continuous `1px solid #E5E7EB` border.
- **Level 2 (Hovered Cards & Interactive Rows):** Retains the `1px solid #E5E7EB` border while introducing a micro-ambient shadow: `0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.03)`. Background shifts to `#F1F5F9` on row hover.
- **Level 3 (Dropdowns, Menus & Filter Overlays):** Surface `#FFFFFF`, border `1px solid #E5E7EB`, supported by an ambient lift: `0 4px 6px -1px rgba(15, 23, 42, 0.06), 0 2px 4px -2px rgba(15, 23, 42, 0.04)`.
- **Level 4 (Modals & Command Palettes):** Surface `#FFFFFF`, border `1px solid #E5E7EB`, shadow `0 20px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04)`. Backdrop utilizes `#0F172A` at 20% opacity.

## Shapes

The geometric framework is calibrated to `roundedness: 2` (base 8px / 0.5rem corner radii). This creates a contemporary, precise aesthetic without feeling soft or toy-like.

### Radius Assignments
- **8px (`rounded-base`):** Standard for primary cards, analytical containers, input fields, and action buttons.
- **6px (`rounded-sm`):** Secondary controls, inner nested list cells, badges, and toggle segments.
- **9999px (`rounded-full`):** State indicator pips, protocol pill tags, and live status badges.

## Components

### Buttons
- **Primary:** Solid `#0D9488` background, `#FFFFFF` text, `font-weight: 500`. Hover state shifts to `#0F766E`. Active state shifts to `#115E59`. Focus ring is `2px solid #14B8A6` with a 2px outer offset. Height: 36px (compact) or 40px (default); 8px border radius.
- **Secondary:** Surface `#FFFFFF`, border `1px solid #E5E7EB`, text `#1F2937`. Hover state transitions to `#F1F5F9`.
- **Ghost / Tertiary:** Transparent background, text `#64748B`. Hover state applies `#F1F5F9` with text `#1F2937`.

### Cards & Dashboards
- Base background `#FFFFFF` bounded by `1px solid #E5E7EB` and `8px` corner radius.
- Padding is fixed at `24px` (`space-lg`).
- Card headers feature clear structural separation: `title-sm` or `title-md` on the left, telemetry range controls or action overflow buttons on the right.
- Sub-cards or summary counters nested inside primary cards utilize `#F8FAFC` fills with `1px solid #E5E7EB` perimeter lines.

### Inputs & Filters
- **Text & Numeric Fields:** Background `#FFFFFF`, border `1px solid #E5E7EB`, text `#1F2937`, placeholder `#94A3B8`. Height: 38px, padding: `0 12px`.
- **Focus State:** Border shifts to `#0D9488` accompanied by an immediate `0 0 0 3px rgba(20, 184, 166, 0.2)` ring.
- **Search & Filter Bars:** Inset search icons use `#64748B`. Integrated keyboard shortcut tags (`⌘K`) render with background `#F1F5F9`, border `1px solid #E5E7EB`, and `font-size: 0.75rem`.

### Navigation & Sidebar
- Root container: `#FAFAFA` with a persistent right border (`1px solid #E5E7EB`).
- **Default Nav Item:** Padding `8px 12px`, radius `6px`, text `#64748B`, icon `#64748B`.
- **Hover Nav Item:** Background `#F1F5F9`, text `#1F2937`.
- **Selected Nav Item:** Background `#F0FDFA`, text `#0F766E`, icon `#0D9488`, `font-weight: 500`. Left accent marker utilizes a 3px active bar in `#0D9488`.

### Data Tables & Logs
- Header row: Surface `#F8FAFC`, border-bottom `1px solid #E5E7EB`, text `label-sm` (`#64748B`, uppercase).
- Row items: Cell padding `12px 16px`, border-bottom `1px solid #E5E7EB`, text `body-md` (`#1F2937`), tabular numeral alignment for all metrics.
- Row hover: `#F1F5F9` across the entire row span. Selected rows transition to `#F0FDFA`.

### Badges & Protocol Chips
- **TCP Chip:** Background `#F0FDFA`, text `#0F766E`, border `1px solid #CCFBF1`.
- **UDP Chip:** Background `#F5F3FF`, text `#6D28D9`, border `1px solid #DDD6FE`.
- **ICMP Chip:** Background `#FFFBEB`, text `#B45309`, border `1px solid #FDE68A`.
- **Status Dot:** 6px circle with a subtle pulsing halo for live network streams (`#16A34A`).

### Checkboxes & Toggle Switches
- Checkbox: 16x16px, 4px corner radius, border `1px solid #E5E7EB`. Checked state fills `#0D9488` with a white checkmark.
- Switches: Track width 36px, height 20px, radius 9999px. Inactive track `#E5E7EB`; active track `#0D9488`. Thumb `#FFFFFF` with smooth 150ms ease-out transitions.