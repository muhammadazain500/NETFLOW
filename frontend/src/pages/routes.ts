import {
  Activity,
  ChartNoAxesCombined,
  Database,
  FileOutput,
  GitFork,
  LayoutDashboard,
  ListFilter,
  Monitor,
  PieChart,
  Settings,
} from "lucide-react";

export const routes = [
  {
    path: "/",
    name: "Overview Dashboard",
    group: "Monitoring",
    icon: LayoutDashboard,
    description: "Traffic volume, protocol distribution and endpoint activity.",
  },
  {
    path: "/live",
    name: "Live Monitoring",
    group: "Monitoring",
    icon: Activity,
    description:
      "Session status and rolling measurements from an approved aggregate source.",
  },
  {
    path: "/traffic",
    name: "Traffic Analytics",
    group: "Analytics",
    icon: ChartNoAxesCombined,
    description: "Traffic rates and volume across the observation window.",
  },
  {
    path: "/hosts",
    name: "Host Analytics",
    group: "Analytics",
    icon: Monitor,
    description:
      "Observed endpoints, directional totals and communicating peers.",
  },
  {
    path: "/protocols",
    name: "Protocol Analysis",
    group: "Analytics",
    icon: PieChart,
    description: "IP protocol distribution and inferred destination services.",
  },
  {
    path: "/topology",
    name: "Network Topology",
    group: "Analytics",
    icon: GitFork,
    description:
      "Observed connections between endpoints in the selected dataset.",
  },
  {
    path: "/flows",
    name: "Flow Explorer",
    group: "Analytics",
    icon: ListFilter,
    description: "Directional records in the selected source and time range.",
  },
  {
    path: "/datasets",
    name: "Dataset Management",
    group: "Management",
    icon: Database,
    description: "Select a local source for this workspace.",
  },
  {
    path: "/reports",
    name: "Reports & Export",
    group: "Management",
    icon: FileOutput,
    description:
      "Traffic summaries for the selected source and observation window.",
  },
  {
    path: "/settings",
    name: "Settings",
    group: "Management",
    icon: Settings,
    description: "Display defaults for this local workspace.",
  },
] as const;

export type PageRoute = (typeof routes)[number];
