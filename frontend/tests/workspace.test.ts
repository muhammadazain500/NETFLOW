import { describe, expect, it } from "vitest";
import {
  demo,
  modeLabel,
  parseScope,
  selectSource,
  serializeScope,
  unavailable,
  validHost,
  type Source,
} from "../src/types/workspace";
import { loadPreviewRecords } from "../src/api/preview";
import { formatBytes } from "../src/lib/utils";

const live: Source = {
  mode: "live",
  id: "lab",
  label: "Test only",
  protocolBreakdown: false,
};
describe("source and filter contract", () => {
  it("labels each mode and keeps synthetic provenance during replay", () => {
    expect(modeLabel(null)).toBe("No source");
    expect(modeLabel(live)).toBe("Live aggregate");
    expect(modeLabel(demo)).toBe("Synthetic demo");
    expect(modeLabel({ mode: "offline", id: "a", label: "Import" })).toBe(
      "Historical",
    );
    expect(
      modeLabel({ mode: "replay", id: "r", label: "Playback", origin: "demo" }),
    ).toContain("Synthetic origin");
  });
  it("round-trips a normalized UTC filter and both zero-valued protocol and IPv6", () => {
    const scope = parseScope(
      "source=demo-preview&protocol=0&host=2001:db8::1&from=2026-01-01T05:00:00%2B05:00",
    );
    expect(scope.filters).toEqual({
      protocol: 0,
      host: "2001:db8::1",
      from: "2026-01-01T00:00:00.000Z",
    });
    expect(parseScope(serializeScope(scope))).toEqual(scope);
  });
  it("rejects unknown sources, invalid fields and backwards intervals", () => {
    expect(parseScope("source=missing&host=192.0.2.1")).toEqual({
      source: null,
      filters: {},
    });
    expect(
      parseScope(
        "source=demo-preview&protocol=256&host=300.2.1.1&from=2026-01-02T00:00:00Z&to=2026-01-01T00:00:00Z",
      ).filters,
    ).toEqual({});
    expect(validHost("example.com")).toBe(false);
  });
  it("clears unsupported filters on a source switch, with distinct reasons", () => {
    const previous = {
      source: demo,
      filters: {
        host: "192.0.2.1",
        protocol: 6,
        from: "2026-01-01T00:00:00.000Z",
      },
    };
    expect(selectSource(previous, live).filters).toEqual({
      from: previous.filters.from,
    });
    expect(
      selectSource(previous, { ...live, protocolBreakdown: true }).filters
        .protocol,
    ).toBe(6);
    expect(unavailable(live, "host")).toContain("no endpoint");
    expect(unavailable(live, "protocol")).toContain("no protocol");
    expect(selectSource(previous, null).filters).toEqual({});
    expect(serializeScope(selectSource(previous, live))).not.toContain("page");
  });
  it("filters the synthetic rows with half-open times and either endpoint", async () => {
    const rows = await loadPreviewRecords(
      "source=demo-preview&host=192.0.2.1&protocol=6&to=2026-01-01T00:00:04Z",
      new AbortController().signal,
    );
    expect(rows.map((row) => row.bytes)).toEqual([1000]);
  });
  it("formats decimal and binary units and displays measured zero", () => {
    expect(formatBytes(1000)).toBe("1 kB");
    expect(formatBytes(1024, "IEC")).toBe("1 KiB");
    expect(formatBytes(0)).toBe("0 B");
  });
});
