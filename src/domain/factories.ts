import { FlowEdge, FlowNode, NodeType, Position, ProjectFile } from "./projectTypes";

const isoNow = () => new Date().toISOString();

const createId = (prefix: string) => `${prefix}_${crypto.randomUUID()}`;

export const createEmptyProject = (): ProjectFile => {
  const now = isoNow();

  return {
    schemaVersion: "1.0.0",
    project: {
      id: createId("project"),
      title: "Neuer Recherche-Flow",
      description: "",
      createdAt: now,
      updatedAt: now
    },
    nodes: [],
    edges: [],
    settings: {
      mainPathHighlight: true,
      snapToGrid: true
    }
  };
};

export const createNode = (type: NodeType, position: Position): FlowNode => {
  const base = {
    id: createId(`node_${type}`),
    type,
    title: defaultTitleByType[type],
    description: "",
    comment: "",
    tags: [],
    status: "open" as const,
    position
  };

  switch (type) {
    case "start":
      return { ...base, type, data: { startTime: isoNow() } };
    case "end":
      return { ...base, type, data: { endTime: isoNow() } };
    case "prompt":
      return {
        ...base,
        type,
        data: {
          promptText: "",
          systemContext: "",
          modelHint: "",
          goal: "",
          expectedOutput: ""
        }
      };
    case "result":
      return {
        ...base,
        type,
        data: {
          resultType: "text",
          outputText: "",
          summary: "",
          qualityRating: "",
          source: "",
          documentRefs: []
        }
      };
    case "document":
      return {
        ...base,
        type,
        data: {
          documentRef: "",
          fileType: "",
          version: "",
          author: ""
        }
      };
    case "image":
      return {
        ...base,
        type,
        data: {
          imageRef: "",
          altText: "",
          source: "",
          resolution: ""
        }
      };
    case "source":
      return {
        ...base,
        type,
        data: {
          sourceType: "url",
          url: "",
          author: "",
          publishedAt: "",
          accessedAt: isoNow(),
          reliability: "",
          citation: "",
          excerpt: ""
        }
      };
    case "mermaid":
      return {
        ...base,
        type,
        data: {
          diagramType: "flowchart",
          code: "flowchart TD\n  A[Start] --> B[Recherche]\n  B --> C[Ergebnis]",
          caption: ""
        }
      };
  }
};

export const createEdge = (source: string, target: string): FlowEdge => ({
  id: createId("edge"),
  source,
  target,
  type: "derivation",
  label: "",
  comment: ""
});

export const defaultTitleByType: Record<NodeType, string> = {
  start: "Start",
  end: "Ende",
  prompt: "Prompt",
  result: "Ergebnis",
  document: "Dokument",
  image: "Bild",
  source: "Quelle",
  mermaid: "Mermaid-Diagramm"
};
