import {
  Activity,
  Clock3,
  ArrowRight,
  ArrowUpRight,
  Box,
  Cable,
  CircleDot,
  Database,
  Gauge,
  Layers3,
  Monitor,
  PieChart,
  Radio,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { type Scope, type Source } from "@/types/workspace";
import fixture from "@/api/sample.json";
import { formatBytes } from "@/lib/utils";
import { SourcePicker } from "@/components/SourcePicker";
import { RecordsTable } from "@/components/RecordsTable";

const metrics = [
  {
    title: "Traffic volume",
    icon: Database,
    value: formatBytes(fixture.summary.bytes),
    unit: "Total bytes",
  },
  {
    title: "Total packets",
    icon: Layers3,
    value: fixture.summary.packets,
    unit: "Packets",
  },
  {
    title: "Flow records",
    icon: Cable,
    value: fixture.summary.count,
    unit: "Records",
  },
  {
    title: "Observed endpoints",
    icon: Monitor,
    value: fixture.summary.endpoints,
    unit: "Unique addresses",
  },
  {
    title: "Average rate",
    icon: Gauge,
    value: fixture.summary.bps / 1000 + " kbit/s",
    unit: "Bits per second",
  },
  {
    title: "Observation span",
    icon: Clock3,
    value: fixture.summary.seconds + " s",
    unit: "Elapsed time",
  },
];
const protocols = [
  ["TCP", "#367C80"],
  ["UDP", "#91B3A5"],
  ["ICMP", "#C6A578"],
  ["Other", "#A49C94"],
] as const;

export function Overview({
  scope,
  choose,
}: {
  scope: Scope;
  choose: (value: Source | null) => void;
}) {
  const { search } = useLocation();
  // Values are the documented response fixture for the complete three-row sample only.
  const sample =
    scope.source?.id === "demo-preview" && !Object.keys(scope.filters).length;
  const peak = Math.max(...fixture.buckets.map((bucket) => bucket.bps));
  return (
    <>
      <div className="section-line">
        <h2>Traffic summary</h2>
        <span className="caption">
          <CircleDot size={13} />
          {sample
            ? "Synthetic sample · UTC"
            : scope.source
              ? "Filtered records only · UTC"
              : "Observation window · UTC"}
        </span>
      </div>
      <div className="metric-grid">
        {metrics.map(({ title, icon: Icon, value, unit }) => (
          <article key={title} className="metric">
            <div>
              <span>{title}</span>
              <Icon size={16} />
            </div>
            <strong>{sample ? value : "—"}</strong>
            <small>{unit}</small>
          </article>
        ))}
      </div>
      <div className="chart-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Traffic over time</h2>
              <p>Traffic rate across the observation window</p>
            </div>
            <Activity size={19} />
          </div>
          <div className="plot">
            {sample ? (
              <div
                className="bucket-chart"
                role="img"
                aria-label={
                  "Synthetic traffic rate by 2-second interval: " +
                  fixture.buckets
                    .map((b) => b.start + " seconds, " + b.bps + " bit/s")
                    .join(". ")
                }
              >
                {fixture.buckets.map((bucket) => (
                  <div className="bucket" key={bucket.start}>
                    <div className="bucket-track">
                      <div style={{ height: (100 * bucket.bps) / peak + "%" }}>
                        <span>{bucket.bps.toLocaleString("en")}</span>
                      </div>
                    </div>
                    <small>
                      {bucket.start}–{bucket.end} s
                    </small>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="plot-grid" aria-hidden="true" />
                <div className="plot-message">
                  <span className="icon-tile">
                    <Radio />
                  </span>
                  <h3>
                    {scope.source
                      ? "Timeline unavailable"
                      : "No source selected"}
                  </h3>
                  <p>
                    {scope.source
                      ? "Time buckets become available with the analytics service."
                      : "Select a data source to view its measurements."}
                  </p>
                  {!scope.source && (
                    <SourcePicker
                      prominent
                      source={scope.source}
                      onSelect={choose}
                    />
                  )}
                </div>
              </>
            )}
          </div>
          <div className="chart-foot">
            <span>
              <i className="swatch" style={{ background: "#367C80" }} />
              Traffic rate
            </span>
            <span>bit/s</span>
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>IP protocol share</h2>
              <p>Distribution by traffic volume</p>
            </div>
            <PieChart size={18} />
          </div>
          <div
            className="share-ring"
            style={
              sample
                ? {
                    background:
                      "conic-gradient(var(--color-tcp) 0 " +
                      fixture.shares.TCP +
                      "%, var(--color-udp) " +
                      fixture.shares.TCP +
                      "% 100%)",
                  }
                : undefined
            }
            aria-hidden="true"
          >
            <div>
              <strong>
                {sample
                  ? formatBytes(fixture.summary.bytes).split(" ")[0]
                  : "—"}
              </strong>
              <small>{sample ? "kB" : "Total bytes"}</small>
            </div>
          </div>
          <ul className="legend">
            {protocols.map(([name, color]) => (
              <li key={name}>
                <i className="swatch" style={{ background: color }} />
                {name}
                <span>{sample ? fixture.shares[name] + "%" : "—"}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="panel records">
        <div className="panel-head">
          <div>
            <h2>Recent flow records</h2>
            <p>
              {scope.source
                ? "Synthetic header records · 1 January 2026 UTC"
                : "Source and destination activity"}
            </p>
          </div>
          <Link className="text-link" to={{ pathname: "/flows", search }}>
            Flow Explorer <ArrowUpRight size={15} />
          </Link>
        </div>
        <RecordsTable scope={scope} />
      </section>
      <div className="overview-bottom">
        <Box size={14} />
        <span>
          {scope.source
            ? "Synthetic fixture · Source-reported bytes"
            : "Local workspace"}
        </span>
        <Link to={{ pathname: "/datasets", search }}>
          Dataset Management <ArrowRight size={13} />
        </Link>
      </div>
    </>
  );
}
