import type { Scope } from "@/types/workspace";
import { demo, parseScope } from "@/types/workspace";

import fixture from "./sample.json";

const records = fixture.records;

export type PreviewRecord = (typeof records)[number];
export async function loadPreviewRecords(
  key: string,
  signal: AbortSignal,
): Promise<PreviewRecord[]> {
  signal.throwIfAborted();
  const { source, filters }: Scope = parseScope(key);
  if (source?.id !== demo.id) return [];
  return records.filter(
    (row) =>
      (!filters.from || row.time >= filters.from) &&
      (!filters.to || row.time < filters.to) &&
      (filters.protocol === undefined || row.protocol === filters.protocol) &&
      (!filters.host || filters.host === row.src || filters.host === row.dst),
  );
}
