import { Activity, Clock3, Database, FlaskConical } from "lucide-react";
import { RecordsTable } from "@/components/RecordsTable";
import { SourcePicker } from "@/components/SourcePicker";
import { type Scope, type Source, demo } from "@/types/workspace";
import type { PageRoute } from "./routes";
import { Button } from "@/components/ui/button";

const sections = {
  "/live": [
    "Session status",
    "Waiting for an approved aggregate source",
    "A live source must supply approved measurement windows before this workspace can display a session.",
  ],
  "/traffic": [
    "Traffic timeline",
    "No time buckets available",
    "The analytics service will supply traffic rates and peak intervals for the selected range.",
  ],
  "/hosts": [
    "Host inventory",
    "No host inventory available",
    "Host totals and peer details require a normalized dataset and the analytics service.",
  ],
  "/protocols": [
    "Protocol distribution",
    "No protocol analysis available",
    "The analytics service will provide IP protocol counts and separate inferred port services.",
  ],
  "/topology": [
    "Observed communication graph",
    "No graph available",
    "Weighted edges and their table view require processed communication records.",
  ],
  "/reports": [
    "Report preview",
    "No report available",
    "Report generation requires a processed source and the reporting service.",
  ],
} as const;

export function FoundationPage({
  route,
  scope,
  choose,
}: {
  route: PageRoute;
  scope: Scope;
  choose: (value: Source | null) => void;
}) {
  if (route.path === "/flows")
    return (
      <section className="panel records">
        <div className="panel-head">
          <h2>Flow records</h2>
          <SourcePicker source={scope.source} onSelect={choose} />
        </div>
        <RecordsTable scope={scope} />
      </section>
    );
  if (route.path === "/datasets")
    return (
      <section className="panel">
        <div className="panel-head">
          <h2>Available sources</h2>
          <Database size={18} />
        </div>
        <div className="dataset-item">
          <span className="icon-tile">
            <FlaskConical />
          </span>
          <div>
            <h3>Lab sample</h3>
            <p>
              Synthetic demo · Three flow records from the hand-check fixture.
            </p>
          </div>
          <Button
            variant="outline"
            disabled={scope.source?.id === demo.id}
            onClick={() => choose(demo)}
          >
            {scope.source?.id === demo.id ? "Selected" : "Select sample"}
          </Button>
        </div>
        <p className="panel-note">
          File import will be available when the offline parser is connected.
        </p>
      </section>
    );
  if (route.path === "/settings")
    return (
      <section className="panel">
        <div className="panel-head">
          <h2>Display defaults</h2>
          <Clock3 size={18} />
        </div>
        <dl className="defaults">
          {[
            ["Volume units", "Decimal (SI)"],
            ["Rate units", "Bits per second"],
            ["Timezone", "UTC"],
            ["Row density", "Comfortable"],
          ].map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="panel-note">
          Preferences can be saved once local storage is connected.
        </p>
      </section>
    );
  if (route.path === "/") return null;
  const [title, state, detail] = sections[route.path];
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{title}</h2>
        <route.icon size={18} />
      </div>
      <div className="foundation-empty">
        <span className="icon-tile">
          <route.icon />
        </span>
        <h3>{state}</h3>
        <p>{detail}</p>
        {route.path === "/live" && (
          <span className="status">
            <Activity size={13} />
            Disconnected
          </span>
        )}
      </div>
    </section>
  );
}
