export type NodeType = "start" | "end" | "prompt" | "result" | "document" | "image" | "source" | "mermaid";

export type ResultType = "text" | "document" | "image" | "mixed" | "other";

export type EdgeType = "input" | "output" | "reference" | "derivation" | "context" | "other";

export type NodeStatus = "open" | "in_progress" | "reviewed" | "rejected" | "final";

export interface Position {
  x: number;
  y: number;
}

interface FlowNodeBase<TType extends NodeType, TData> {
  id: string;
  type: TType;
  title: string;
  description: string;
  comment: string;
  tags: string[];
  status: NodeStatus;
  position: Position;
  data: TData;
}

export type StartNode = FlowNodeBase<"start", { startTime: string }>;

export type EndNode = FlowNodeBase<"end", { endTime: string }>;

export type PromptNode = FlowNodeBase<
  "prompt",
  {
    promptText: string;
    systemContext: string;
    modelHint: string;
    goal: string;
    expectedOutput: string;
  }
>;

export type ResultNode = FlowNodeBase<
  "result",
  {
    resultType: ResultType;
    outputText: string;
    summary: string;
    qualityRating: string;
    source: string;
    documentRefs: string[];
  }
>;

export type DocumentNode = FlowNodeBase<
  "document",
  {
    documentRef: string;
    fileType: string;
    version: string;
    author: string;
  }
>;

export type ImageNode = FlowNodeBase<
  "image",
  {
    imageRef: string;
    altText: string;
    source: string;
    resolution: string;
  }
>;

export type SourceNode = FlowNodeBase<
  "source",
  {
    sourceType: "url" | "book" | "paper" | "interview" | "dataset" | "other";
    url: string;
    author: string;
    publishedAt: string;
    accessedAt: string;
    reliability: string;
    citation: string;
    excerpt: string;
  }
>;

export type MermaidNode = FlowNodeBase<
  "mermaid",
  {
    diagramType: "flowchart" | "sequence" | "class" | "state" | "gantt" | "journey" | "other";
    code: string;
    caption: string;
  }
>;

export type FlowNode = StartNode | EndNode | PromptNode | ResultNode | DocumentNode | ImageNode | SourceNode | MermaidNode;

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  type: EdgeType;
  label: string;
  comment: string;
}

export interface ProjectSettings {
  mainPathHighlight: boolean;
  snapToGrid: boolean;
}

export interface ProjectFile {
  schemaVersion: string;
  project: {
    id: string;
    title: string;
    description: string;
    createdAt: string;
    updatedAt: string;
  };
  nodes: FlowNode[];
  edges: FlowEdge[];
  settings: ProjectSettings;
}

export interface ValidationMessage {
  id: string;
  severity: "error" | "warning";
  message: string;
  nodeId?: string;
  edgeId?: string;
}

export interface ValidationResult {
  isValid: boolean;
  hasMainPath: boolean;
  mainPathNodeIds: string[];
  messages: ValidationMessage[];
}
