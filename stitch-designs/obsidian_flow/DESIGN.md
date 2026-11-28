---
name: Obsidian Flow
colors:
  surface: '#ffffff'
  surface-dim: '#f8f9fa'
  surface-bright: '#ffffff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#ffffff'
  surface-container: '#ffffff'
  surface-container-high: '#f8f9fa'
  surface-container-highest: '#f3f4f6'
  on-surface: '#111827'
  on-surface-variant: '#6b7280'
  outline: '#e5e7eb'
  outline-variant: '#f3f4f6'
  primary: '#171717'
  on-primary: '#ffffff'
  secondary: '#f8f9fa'
  on-secondary: '#111827'
  muted: '#9ca3af'
  chart-tcp: '#262626'
  chart-udp: '#6f927b'
  chart-icmp: '#b89b69'
  chart-other: '#a3a3a3'
  success: '#16a34a'
  warning: '#d97706'
  error: '#dc2626'
  inverse-surface: '#313030'
  inverse-on-surface: '#f4f0ef'
  surface-tint: '#5f5e5e'
  primary-container: '#1c1b1b'
  on-primary-container: '#858383'
  inverse-primary: '#c8c6c5'
  secondary-container: '#e1e3e4'
  on-secondary-container: '#626566'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#1c1b1a'
  on-tertiary-container: '#868382'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e5e2e1'
  primary-fixed-dim: '#c8c6c5'
  on-primary-fixed: '#1c1b1b'
  on-primary-fixed-variant: '#474746'
  secondary-fixed: '#e1e3e4'
  secondary-fixed-dim: '#c5c7c8'
  on-secondary-fixed: '#191c1d'
  on-secondary-fixed-variant: '#454748'
  tertiary-fixed: '#e6e2df'
  tertiary-fixed-dim: '#cac6c4'
  on-tertiary-fixed: '#1c1b1a'
  on-tertiary-fixed-variant: '#484645'
  background: '#fdf8f8'
  on-background: '#1c1b1b'
  surface-variant: '#e5e2e1'
  sidebar-surface: '#fafafa'
typography:
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif
  page-heading: 24px, 600
  section-heading: 18px, 600
  card-heading: 14px, 500
  kpi-value: 28px, 600
  body: 14px, 400
  nav: 14px, 500
  table: 13px, 400
  caption: 12px, 400
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  kpi-metric:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.025em
  body-default:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  nav-link:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  table-data:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
geometry:
  card-radius: 8px
  button-radius: 6px
  input-radius: 6px
  card-padding: 24px
  spacing-grid: 8px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

# Obsidian Flow Design System

## Architectural Foundations
Obsidian Flow is a strict monochromatic, ultra-minimalist, academic-grade design system tailored for offline network traffic analytics, packet inspection, and NetFlow/IPFIX telemetry exploration. Inspired by the clarity of Linear, Vercel, and shadcn/ui, it emphasizes maximum data legibility, generous whitespace, hair-thin 1px neutral borders, and tabular numerical alignment.

## Color Tokens & Surface Hierarchy
- **Main Canvas & Cards (`#FFFFFF`)**: Pure white dominant surface. Cards and containers use `#FFFFFF` and are elevated solely via subtle 1px border outlines (`#E5E7EB`). No drop shadows, no gradients, no glassmorphism.
- **Sidebar & Sub-surfaces (`#FAFAFA`)**: A subtle off-white `#FAFAFA` for the 240px fixed left sidebar.
- **Secondary Surfaces & Controls (`#F8F9FA`)**: Filter pills, table header rows, and badge backgrounds.
- **Primary Accent (`#171717`)**: High-contrast near-black accent for primary action buttons, key metrics, and selected states.
- **Text Hierarchy**: Primary Text (`#111827`), Secondary Text (`#6B7280`), Muted/Captions (`#9CA3AF`).
- **Protocol Chart Palette**:
  - TCP: `#262626` (Deep Charcoal)
  - UDP: `#6F927B` (Muted Sage Green)
  - ICMP: `#B89B69` (Muted Sand Ochre)
  - Other / Unknown: `#A3A3A3` (Neutral Slate Gray)

## Typography Specifications
- **Single Universal Typeface**: `Inter` everywhere. No monospace fonts (`font-mono` is strictly forbidden). Technical identifiers such as IPv4/IPv6 addresses, MAC strings, socket ports, TCP flags, timestamps, and packet metrics are rendered in Inter with `font-variant-numeric: tabular-nums` (Tailwind `tabular-nums`).
- **Scale**:
  - Page Titles: 24px / Semibold (font-weight 600)
  - Section Headings: 18px / Semibold (font-weight 600)
  - Card & Block Headings: 14px / Medium (font-weight 500)
  - KPI Hero Metrics: 28px / Semibold (font-weight 600, tabular-nums)
  - Body Copy & Description: 14px / Regular (font-weight 400)
  - Navigation Items: 14px / Medium (font-weight 500)
  - Table Content & Row Cells: 13px / Regular (font-weight 400, tabular-nums)
  - Micro-copy & Chart Labels: 12px / Regular (font-weight 400)

## Component Standards
- **Containers & Elevation**: `rounded-lg` (8px), border `border border-neutral-200` (`#E5E7EB`), padding `p-6` (24px).
- **Buttons & Controls**: `rounded-md` (6px), height 36px, `px-3.5 py-1.5`, border `border-neutral-200`. Primary buttons use `bg-[#171717] text-white hover:bg-neutral-800`.
- **Global Shell**: Fixed 240px left sidebar with inline vector SVG network logo, standard 9 navigation items (`Overview`, `Traffic Analytics`, `Hosts`, `Protocols`, `Network Topology`, `Flow Explorer`, `Datasets`, `Reports`, `Settings`), simplified Local Workspace badge at bottom, and 64px top navigation bar featuring breadcrumbs, dataset indicator, time range dropdown, and refresh status.