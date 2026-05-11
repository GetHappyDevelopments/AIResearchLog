import { FlowEdge, FlowNode, ProjectFile, ValidationMessage, ValidationResult } from "./projectTypes";

export const validateProject = (project: ProjectFile): ValidationResult => {
  const messages: ValidationMessage[] = [];
  const ids = new Set<string>();

  for (const node of project.nodes) {
    if (ids.has(node.id)) {
      messages.push(error(`duplicate-node-${node.id}`, `Die Objekt-ID "${node.id}" ist mehrfach vorhanden.`, node.id));
    }
    ids.add(node.id);

    if (!node.title.trim()) {
      messages.push(error(`missing-title-${node.id}`, "Das Objekt benötigt einen Titel.", node.id));
    }

    validateNodeData(node, messages);
  }

  const edgeIds = new Set<string>();
  for (const edge of project.edges) {
    if (edgeIds.has(edge.id)) {
      messages.push({
        id: `duplicate-edge-${edge.id}`,
        severity: "error",
        message: `Die Verbindungs-ID "${edge.id}" ist mehrfach vorhanden.`,
        edgeId: edge.id
      });
    }
    edgeIds.add(edge.id);

    if (!ids.has(edge.source)) {
      messages.push(edgeError(`missing-source-${edge.id}`, "Die Verbindung verweist auf ein fehlendes Quellobjekt.", edge.id));
    }
    if (!ids.has(edge.target)) {
      messages.push(edgeError(`missing-target-${edge.id}`, "Die Verbindung verweist auf ein fehlendes Zielobjekt.", edge.id));
    }
    if (edge.source === edge.target) {
      messages.push(edgeError(`self-edge-${edge.id}`, "Selbstverbindungen sind nicht erlaubt.", edge.id));
    }
  }

  const startNodes = project.nodes.filter((node) => node.type === "start");
  const endNodes = project.nodes.filter((node) => node.type === "end");

  if (startNodes.length === 0) {
    messages.push(error("missing-start", "Das Projekt benötigt mindestens ein Startobjekt."));
  }
  if (endNodes.length === 0) {
    messages.push(error("missing-end", "Das Projekt benötigt mindestens ein Endeobjekt."));
  }
  if (startNodes.length > 1) {
    messages.push(warning("multiple-start", "Das Projekt besitzt mehrere Startobjekte."));
  }
  if (endNodes.length > 1) {
    messages.push(warning("multiple-end", "Das Projekt besitzt mehrere Endeobjekte."));
  }

  const mainPathNodeIds = findMainPath(project.nodes, project.edges);
  if (startNodes.length > 0 && endNodes.length > 0 && mainPathNodeIds.length === 0) {
    messages.push(error("missing-main-path", "Es muss mindestens ein Pfad von einem Startobjekt zu einem Endeobjekt existieren."));
  }

  const connectedNodeIds = new Set(project.edges.flatMap((edge) => [edge.source, edge.target]));
  for (const node of project.nodes) {
    if (!connectedNodeIds.has(node.id)) {
      messages.push(warning(`isolated-${node.id}`, `Das Objekt "${node.title}" ist nicht verbunden.`, node.id));
    } else if (!project.edges.some((edge) => edge.source === node.id) && node.type !== "end") {
      messages.push(warning(`terminal-${node.id}`, `Das Objekt "${node.title}" besitzt keine ausgehende Verbindung.`, node.id));
    }
  }

  return {
    isValid: messages.every((message) => message.severity !== "error"),
    hasMainPath: mainPathNodeIds.length > 0,
    mainPathNodeIds,
    messages
  };
};

export const findMainPath = (nodes: FlowNode[], edges: FlowEdge[]): string[] => {
  const starts = nodes.filter((node) => node.type === "start").map((node) => node.id);
  const ends = new Set(nodes.filter((node) => node.type === "end").map((node) => node.id));
  const adjacency = new Map<string, string[]>();

  for (const edge of edges) {
    if (!adjacency.has(edge.source)) {
      adjacency.set(edge.source, []);
    }
    adjacency.get(edge.source)!.push(edge.target);
  }

  for (const start of starts) {
    const queue: Array<{ id: string; path: string[] }> = [{ id: start, path: [start] }];
    const visited = new Set<string>();

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (ends.has(current.id)) {
        return current.path;
      }
      if (visited.has(current.id)) {
        continue;
      }
      visited.add(current.id);

      for (const next of adjacency.get(current.id) ?? []) {
        if (!visited.has(next)) {
          queue.push({ id: next, path: [...current.path, next] });
        }
      }
    }
  }

  return [];
};

const validateNodeData = (node: FlowNode, messages: ValidationMessage[]) => {
  if (node.type === "start" && !node.data.startTime.trim()) {
    messages.push(error(`missing-start-time-${node.id}`, "Das Startobjekt benötigt einen Startzeitpunkt.", node.id));
  }
  if (node.type === "end" && !node.data.endTime.trim()) {
    messages.push(error(`missing-end-time-${node.id}`, "Das Endeobjekt benötigt einen Endzeitpunkt.", node.id));
  }
  if (node.type === "prompt" && !node.data.promptText.trim()) {
    messages.push(warning(`empty-prompt-${node.id}`, "Der Prompttext ist noch leer.", node.id));
  }
  if (node.type === "result" && node.data.resultType === "document" && node.data.documentRefs.length === 0) {
    messages.push(error(`missing-result-doc-${node.id}`, "Ein Dokument-Ergebnis benötigt mindestens eine Dokumentverknüpfung.", node.id));
  }
  if (node.type === "document" && !node.data.documentRef.trim()) {
    messages.push(error(`missing-document-ref-${node.id}`, "Das Dokumentobjekt benötigt eine Dokumentreferenz.", node.id));
  }
  if (node.type === "image" && !node.data.imageRef.trim()) {
    messages.push(error(`missing-image-ref-${node.id}`, "Das Bildobjekt benötigt eine Bildreferenz.", node.id));
  }
  if (node.type === "source" && !node.data.url.trim() && !node.data.citation.trim()) {
    messages.push(warning(`missing-source-reference-${node.id}`, "Die Quelle sollte eine URL oder ein Zitat besitzen.", node.id));
  }
  if (node.type === "mermaid" && !node.data.code.trim()) {
    messages.push(error(`missing-mermaid-code-${node.id}`, "Das Mermaid-Diagramm benötigt Diagrammcode.", node.id));
  }
};

const error = (id: string, message: string, nodeId?: string): ValidationMessage => ({
  id,
  severity: "error",
  message,
  nodeId
});

const warning = (id: string, message: string, nodeId?: string): ValidationMessage => ({
  id,
  severity: "warning",
  message,
  nodeId
});

const edgeError = (id: string, message: string, edgeId: string): ValidationMessage => ({
  id,
  severity: "error",
  message,
  edgeId
});
