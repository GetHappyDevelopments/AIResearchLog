import { Search } from "lucide-react";
import { NodeStatus, NodeType } from "../../domain/projectTypes";
import { useProjectStore } from "../../store/projectStore";

const nodeTypes: Array<NodeType | "all"> = ["all", "start", "end", "prompt", "result", "document", "image", "source", "mermaid"];
const statuses: Array<NodeStatus | "all"> = ["all", "open", "in_progress", "reviewed", "rejected", "final"];

const nodeTypeLabel: Record<NodeType | "all", string> = {
  all: "Alle Typen",
  start: "Start",
  end: "Ende",
  prompt: "Prompt",
  result: "Ergebnis",
  document: "Dokument",
  image: "Bild",
  source: "Quelle",
  mermaid: "Mermaid"
};

const statusLabel: Record<NodeStatus | "all", string> = {
  all: "Alle Status",
  open: "Offen",
  in_progress: "In Arbeit",
  reviewed: "Geprüft",
  rejected: "Verworfen",
  final: "Final"
};

export function SearchFilterPanel() {
  const filters = useProjectStore((state) => state.filters);
  const setFilters = useProjectStore((state) => state.setFilters);

  return (
    <section className="panel search-panel">
      <h2>Suche und Filter</h2>
      <label className="search-field">
        <Search size={16} />
        <input value={filters.query} onChange={(event) => setFilters({ query: event.target.value })} placeholder="Titel, Prompt, Kommentar..." />
      </label>
      <div className="filter-row">
        <select value={filters.nodeType} onChange={(event) => setFilters({ nodeType: event.target.value as NodeType | "all" })}>
          {nodeTypes.map((type) => (
            <option key={type} value={type}>
              {nodeTypeLabel[type]}
            </option>
          ))}
        </select>
        <select value={filters.status} onChange={(event) => setFilters({ status: event.target.value as NodeStatus | "all" })}>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {statusLabel[status]}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
