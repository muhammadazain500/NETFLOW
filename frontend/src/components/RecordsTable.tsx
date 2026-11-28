import { Rows3 } from "lucide-react";
import { type Scope, serializeScope } from "@/types/workspace";
import { formatBytes } from "@/lib/utils";
import { useScopedQuery } from "@/hooks/useScopedQuery";
import { loadPreviewRecords } from "@/api/preview";

export function RecordsTable({ scope }: { scope: Scope }) {
  const result = useScopedQuery(serializeScope(scope), loadPreviewRecords);
  return (
    <div
      className="table-scroll"
      role="region"
      aria-label="Flow records"
      tabIndex={0}
    >
      <table>
        <thead>
          <tr>
            {[
              "Start (UTC)",
              "Source IP",
              "Destination IP",
              "Protocol",
              "Bytes",
              "Packets",
            ].map((item) => (
              <th key={item} scope="col">
                {item}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.status === "ready" && result.data.length ? (
            result.data.map((row) => (
              <tr key={row.time}>
                <td>{row.time.slice(11, 19)}</td>
                <td>{row.src}</td>
                <td>{row.dst}</td>
                <td>
                  <span
                    className={row.protocol === 6 ? "proto tcp" : "proto udp"}
                  >
                    {row.protocol === 6 ? "TCP" : "UDP"}
                  </span>
                </td>
                <td>{formatBytes(row.bytes)}</td>
                <td>{row.packets}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} className="empty-row">
                <Rows3 size={16} />{" "}
                {result.status === "error"
                  ? result.message
                  : result.status === "loading"
                    ? "Loading records…"
                    : scope.source
                      ? "No records match these filters."
                      : "Select a source to view records."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
