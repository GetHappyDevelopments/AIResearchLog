import { Braces, FileImage, FileText, Flag, Link2, MessageSquareText, Play, SquareCheckBig, Trash2 } from "lucide-react";
import { NodeType } from "../../domain/projectTypes";
import { useProjectStore } from "../../store/projectStore";

const items: Array<{ type: NodeType; label: string; description: string; icon: typeof Play }> = [
  { type: "start", label: "Start", description: "Beginn mit Zeitpunkt", icon: Play },
  { type: "end", label: "Ende", description: "Abschluss mit Zeitpunkt", icon: Flag },
  { type: "prompt", label: "Prompt", description: "LLM-Anweisung", icon: MessageSquareText },
  { type: "result", label: "Ergebnis", description: "Ausgabe oder Artefakt", icon: SquareCheckBig },
  { type: "document", label: "Dokument", description: "Datei oder Textquelle", icon: FileText },
  { type: "image", label: "Bild", description: "Bild als Flow-Objekt", icon: FileImage },
  { type: "source", label: "Quelle", description: "URL, Zitat, Evidenz", icon: Link2 },
  { type: "mermaid", label: "Mermaid", description: "Diagramm als Code", icon: Braces }
];

export function ObjectPalette() {
  const addNode = useProjectStore((state) => state.addNode);
  const removeSelected = useProjectStore((state) => state.removeSelected);

  return (
    <section className="panel">
      <h2>Objekte</h2>
      <div className="palette-grid">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.type}
              className="palette-button"
              onClick={() => addNode(item.type)}
              title={`${item.label} anlegen`}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData("application/research-node-type", item.type);
                event.dataTransfer.effectAllowed = "copy";
              }}
            >
              <Icon size={18} />
              <span>
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </span>
            </button>
          );
        })}
      </div>
      <button className="danger-button" onClick={removeSelected}>
        <Trash2 size={16} />
        Auswahl löschen
      </button>
    </section>
  );
}
