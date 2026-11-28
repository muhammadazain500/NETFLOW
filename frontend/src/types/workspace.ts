export type Source =
  | { mode: "offline" | "demo"; id: string; label: string }
  | { mode: "replay"; id: string; label: string; origin: "offline" | "demo" }
  | { mode: "live"; id: string; label: string; protocolBreakdown: boolean };

export type Filters = {
  from?: string;
  to?: string;
  protocol?: number;
  host?: string;
};
export type Scope = { source: Source | null; filters: Filters };

export const demo: Source = {
  id: "demo-preview",
  label: "Lab sample",
  mode: "demo",
};
export const sources: Source[] = [demo];

export function modeLabel(source: Source | null) {
  if (!source) return "No source";
  if (source.mode === "replay")
    return source.origin === "demo"
      ? "Replay · Synthetic origin"
      : "Replay · Historical origin";
  return {
    offline: "Historical",
    demo: "Synthetic demo",
    live: "Live aggregate",
  }[source.mode];
}

export function unavailable(source: Source | null, field: "host" | "protocol") {
  if (!source) return "Select a data source first.";
  if (source.mode === "live" && field === "host")
    return "Aggregate windows contain no endpoint addresses.";
  if (source.mode === "live" && !source.protocolBreakdown)
    return "This source supplies no protocol breakdown.";
}

export function selectSource(previous: Scope, source: Source | null): Scope {
  if (!source) return { source: null, filters: {} };
  const filters = { ...previous.filters };
  if (unavailable(source, "host")) delete filters.host;
  if (unavailable(source, "protocol")) delete filters.protocol;
  return { source, filters };
}

export function parseScope(search: string, catalog = sources): Scope {
  const params = new URLSearchParams(search);
  const source =
    catalog.find((item) => item.id === params.get("source")) ?? null;
  const filters: Filters = {};
  const raw = params.get("protocol");
  if (raw && /^\d{1,3}$/.test(raw) && Number(raw) <= 255)
    filters.protocol = Number(raw);
  const host = params.get("host");
  if (host && validHost(host)) filters.host = host;
  for (const key of ["from", "to"] as const) {
    const value = params.get(key);
    if (
      value &&
      /(?:Z|[+-]\d{2}:\d{2})$/i.test(value) &&
      Number.isFinite(Date.parse(value))
    ) {
      filters[key] = new Date(value).toISOString();
    }
  }
  if (filters.from && filters.to && filters.from >= filters.to) {
    delete filters.from;
    delete filters.to;
  }
  return selectSource({ source, filters }, source);
}

export function validHost(value: string) {
  if (value.includes(":")) {
    try {
      return (
        new URL("http://[" + value + "]/").hostname.startsWith("[") &&
        /^[a-f\d:.]+$/i.test(value)
      );
    } catch {
      return false;
    }
  }
  const parts = value.split(".");
  return (
    parts.length === 4 &&
    parts.every(
      (part) => /^(0|[1-9]\d{0,2})$/.test(part) && Number(part) <= 255,
    )
  );
}

export function serializeScope({ source, filters }: Scope) {
  const params = new URLSearchParams();
  if (source) {
    params.set("source", source.id);
    for (const key of ["from", "to", "protocol", "host"] as const) {
      if (filters[key] !== undefined) params.set(key, String(filters[key]));
    }
  }
  return params.toString();
}
