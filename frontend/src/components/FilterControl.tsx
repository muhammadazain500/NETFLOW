import { useState, type FormEvent } from "react";
import { CalendarRange } from "lucide-react";
import {
  type Scope,
  type Filters,
  unavailable,
  validHost,
} from "@/types/workspace";
import { Button } from "./ui/button";
import { Modal } from "./Modal";

export function FilterControl({
  scope,
  apply,
}: {
  scope: Scope;
  apply: (filters: Filters) => void;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const field = (key: string) => String(form.get(key) ?? "").trim();
    const filters: Filters = {};
    for (const key of ["from", "to"] as const) {
      if (field(key)) filters[key] = new Date(field(key) + "Z").toISOString();
    }
    if (filters.from && filters.to && filters.from >= filters.to) {
      setError("End time must follow start time.");
      return;
    }
    if (field("host") && !validHost(field("host"))) {
      setError("Enter one IPv4 or IPv6 address.");
      return;
    }
    if (field("host")) filters.host = field("host");
    if (field("protocol")) filters.protocol = Number(field("protocol"));
    apply(filters);
    setOpen(false);
  }
  return (
    <Modal
      title="Time range and filters"
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        setError("");
      }}
      trigger={
        <Button
          variant="outline"
          disabled={!scope.source}
          title={
            !scope.source ? "Select a source to filter records" : undefined
          }
        >
          <CalendarRange />
          {Object.keys(scope.filters).length ? "Filtered range" : "Full range"}
        </Button>
      }
    >
      <form onSubmit={submit} className="filter-form">
        {(["from", "to"] as const).map((key) => (
          <label key={key}>
            {key === "from" ? "Start, inclusive" : "End, exclusive"} (UTC)
            <input
              name={key}
              type="datetime-local"
              step="any"
              defaultValue={scope.filters[key]?.replace(/Z$/, "")}
            />
          </label>
        ))}
        <label>
          IP protocol number
          <input
            name="protocol"
            type="number"
            min="0"
            max="255"
            placeholder="All protocols"
            defaultValue={scope.filters.protocol}
            disabled={!!unavailable(scope.source, "protocol")}
          />
        </label>
        <label>
          Endpoint address
          <input
            name="host"
            placeholder="Any endpoint"
            defaultValue={scope.filters.host}
            disabled={!!unavailable(scope.source, "host")}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="dialog-actions">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              apply({});
              setOpen(false);
            }}
          >
            Clear filters
          </Button>
          <Button>Apply filters</Button>
        </div>
      </form>
    </Modal>
  );
}
