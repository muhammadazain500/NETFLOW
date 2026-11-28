import {
  Activity,
  Check,
  ChevronDown,
  Database,
  FlaskConical,
  FolderOpen,
  Rewind,
} from "lucide-react";
import { useState } from "react";
import { demo, type Source } from "@/types/workspace";
import { Modal } from "./Modal";
import { Button } from "./ui/button";

export function SourcePicker({
  source,
  onSelect,
  prominent = false,
}: {
  source: Source | null;
  onSelect: (value: Source | null) => void;
  prominent?: boolean;
}) {
  const [open, setOpen] = useState(false);
  function choose(value: Source | null) {
    onSelect(value);
    setOpen(false);
  }
  return (
    <Modal
      title="Select data source"
      description="Choose the source for this workspace."
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant={prominent ? "default" : "outline"}>
          <Database />
          {prominent
            ? "Select data source"
            : (source?.label ?? "Select source")}
          <ChevronDown />
        </Button>
      }
    >
      <div className="source-options">
        <button
          className="source-option available"
          onClick={() => choose(demo)}
        >
          <FlaskConical />
          <span>
            <strong>Lab sample</strong>
            <small>Synthetic demo · Three example flow records</small>
          </span>
          {source?.id === demo.id && <Check />}
        </button>
        {[
          {
            icon: FolderOpen,
            name: "Historical dataset",
            note: "No imported datasets",
          },
          {
            icon: Activity,
            name: "Live aggregate",
            note: "No approved source connected",
          },
          {
            icon: Rewind,
            name: "Recorded replay",
            note: "No playback sessions",
          },
        ].map((item) => (
          <div className="source-option" key={item.name}>
            <item.icon />
            <span>
              <strong>{item.name}</strong>
              <small>{item.note}</small>
            </span>
          </div>
        ))}
      </div>
      {source && (
        <Button variant="outline" onClick={() => choose(null)}>
          Clear source
        </Button>
      )}
    </Modal>
  );
}
