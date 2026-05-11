import { Braces, FileImage, FileText, Flag, Link2, MessageSquareText, Play, SquareCheckBig } from "lucide-react";
import { Handle, NodeProps, Position } from "reactflow";
import { FlowNode, NodeType } from "../../../domain/projectTypes";

interface ResearchNodeData {
  node: FlowNode;
  isMainPath: boolean;
}

const iconByType = {
  start: Play,
  end: Flag,
  prompt: MessageSquareText,
  result: SquareCheckBig,
  document: FileText,
  image: FileImage,
  source: Link2,
  mermaid: Braces
} satisfies Record<NodeType, typeof Play>;

const labelByType: Record<NodeType, string> = {
  start: "Start",
  end: "Ende",
  prompt: "Prompt",
  result: "Ergebnis",
  document: "Dokument",
  image: "Bild",
  source: "Quelle",
  mermaid: "Mermaid"
};

export function ResearchNode({ data, selected }: NodeProps<ResearchNodeData>) {
  const node = data.node;
  const Icon = iconByType[node.type];

  return (
    <div className={`flow-node flow-node-${node.type} ${selected ? "selected" : ""} ${data.isMainPath ? "main-path" : ""}`}>
      <Handle type="target" position={Position.Left} />
      <div className="node-header">
        <span className="node-icon">
          <Icon size={16} />
        </span>
        <span className="node-type">{labelByType[node.type]}</span>
      </div>
      <strong className="node-title">{node.title || "Unbenannt"}</strong>
      <span className={`node-status node-status-${node.status}`}>{statusLabel[node.status]}</span>
      <NodeMeta node={node} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

function NodeMeta({ node }: { node: FlowNode }) {
  if (node.type === "prompt") {
    return <p>{node.data.promptText ? trim(node.data.promptText) : "Prompttext fehlt"}</p>;
  }
  if (node.type === "result") {
    return <p>Typ: {node.data.resultType}</p>;
  }
  if (node.type === "document") {
    return <p>{node.data.documentRef || "Dokumentreferenz fehlt"}</p>;
  }
  if (node.type === "image") {
    return <p>{node.data.imageRef || "Bildreferenz fehlt"}</p>;
  }
  if (node.type === "source") {
    return <p>{node.data.url || node.data.citation || "Quelle nicht beschrieben"}</p>;
  }
  if (node.type === "mermaid") {
    return <p>{node.data.caption || node.data.code.split("\n")[0] || "Diagrammcode fehlt"}</p>;
  }
  if (node.type === "start") {
    return <p>{formatDateTime(node.data.startTime)}</p>;
  }
  return <p>{formatDateTime(node.data.endTime)}</p>;
}

const statusLabel = {
  open: "Offen",
  in_progress: "In Arbeit",
  reviewed: "Geprüft",
  rejected: "Verworfen",
  final: "Final"
};

function trim(value: string) {
  return value.length > 82 ? `${value.slice(0, 79)}...` : value;
}

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value || "Zeitpunkt fehlt";
  }
  return date.toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" });
}
