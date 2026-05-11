import { ChangeEvent, useEffect, useState } from "react";
import { Canvg } from "canvg";
import mermaid from "mermaid";
import { EdgeType, FlowEdge, FlowNode, NodeStatus, ResultType } from "../../domain/projectTypes";
import { useProjectStore } from "../../store/projectStore";

const edgeTypes: EdgeType[] = ["input", "output", "reference", "derivation", "context", "other"];
const resultTypes: ResultType[] = ["text", "document", "image", "mixed", "other"];
const statuses: NodeStatus[] = ["open", "in_progress", "reviewed", "rejected", "final"];
const sourceTypes = ["url", "book", "paper", "interview", "dataset", "other"] as const;
const mermaidTypes = ["flowchart", "sequence", "class", "state", "gantt", "journey", "other"] as const;

mermaid.initialize({
  startOnLoad: false,
  securityLevel: "strict",
  theme: "default"
});

const statusLabel: Record<NodeStatus, string> = {
  open: "Offen",
  in_progress: "In Arbeit",
  reviewed: "Geprüft",
  rejected: "Verworfen",
  final: "Final"
};

export function PropertiesPanel() {
  const project = useProjectStore((state) => state.project);
  const selectedNodeId = useProjectStore((state) => state.selectedNodeId);
  const selectedEdgeId = useProjectStore((state) => state.selectedEdgeId);
  const selectedNodeIds = useProjectStore((state) => state.selectedNodeIds);
  const selectedEdgeIds = useProjectStore((state) => state.selectedEdgeIds);
  const updateNode = useProjectStore((state) => state.updateNode);
  const updateNodeData = useProjectStore((state) => state.updateNodeData);
  const updateEdge = useProjectStore((state) => state.updateEdge);

  const node = project.nodes.find((item) => item.id === selectedNodeId);
  const edge = project.edges.find((item) => item.id === selectedEdgeId);

  if (selectedNodeIds.length + selectedEdgeIds.length > 1) {
    const selectedNodes = project.nodes.filter((item) => selectedNodeIds.includes(item.id));
    const selectedEdges = project.edges.filter((item) => selectedEdgeIds.includes(item.id));
    return <MultiSelectionProperties nodes={selectedNodes} edges={selectedEdges} />;
  }

  if (node) return <NodeProperties node={node} updateNode={updateNode} updateNodeData={updateNodeData} />;
  if (edge) return <EdgeProperties edge={edge} updateEdge={updateEdge} />;

  return (
    <section className="panel empty-selection">
      <h2>Eigenschaften</h2>
      <p>Wähle ein Objekt oder eine Verbindung aus, um Details zu bearbeiten.</p>
    </section>
  );
}

function MultiSelectionProperties({ nodes, edges }: { nodes: FlowNode[]; edges: FlowEdge[] }) {
  return (
    <section className="panel properties-panel">
      <h2>Mehrfachauswahl</h2>
      <div className="selection-summary">
        <strong>{nodes.length}</strong>
        <span>Objekte</span>
        <strong>{edges.length}</strong>
        <span>Verbindungen</span>
      </div>
      {nodes.length > 0 && (
        <div className="selected-list">
          {nodes.map((node) => (
            <span key={node.id}>
              {node.title || "Unbenannt"} <small>{node.type} · {statusLabel[node.status]}</small>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}

function NodeProperties({
  node,
  updateNode,
  updateNodeData
}: {
  node: FlowNode;
  updateNode: (id: string, patch: Partial<FlowNode>) => void;
  updateNodeData: (id: string, data: Record<string, unknown>) => void;
}) {
  return (
    <section className="panel properties-panel">
      <h2>Eigenschaften</h2>
      <Field label="Objekttyp">
        <input value={node.type} disabled />
      </Field>
      <Field label="Status">
        <select value={node.status} onChange={(event) => updateNode(node.id, { status: event.target.value as NodeStatus } as Partial<FlowNode>)}>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {statusLabel[status]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Titel">
        <input value={node.title} onChange={(event) => updateNode(node.id, { title: event.target.value } as Partial<FlowNode>)} />
      </Field>
      <Field label="Beschreibung">
        <textarea value={node.description} onChange={(event) => updateNode(node.id, { description: event.target.value } as Partial<FlowNode>)} />
      </Field>
      <TypeSpecificFields node={node} updateNodeData={updateNodeData} />
      <Preview node={node} />
      <Field label="Interner Kommentar">
        <textarea className="comment-box" value={node.comment} onChange={(event) => updateNode(node.id, { comment: event.target.value } as Partial<FlowNode>)} />
      </Field>
      <Field label="Tags">
        <input
          value={node.tags.join(", ")}
          onChange={(event) =>
            updateNode(node.id, {
              tags: event.target.value
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean)
            } as Partial<FlowNode>)
          }
          placeholder="Recherche, Quelle, Entwurf"
        />
      </Field>
    </section>
  );
}

function TypeSpecificFields({ node, updateNodeData }: { node: FlowNode; updateNodeData: (id: string, data: Record<string, unknown>) => void }) {
  if (node.type === "start") {
    return (
      <Field label="Startzeitpunkt">
        <input type="datetime-local" value={toLocalInputValue(node.data.startTime)} onChange={(event) => updateNodeData(node.id, { startTime: fromLocalInputValue(event.target.value) })} />
      </Field>
    );
  }

  if (node.type === "end") {
    return (
      <Field label="Endzeitpunkt">
        <input type="datetime-local" value={toLocalInputValue(node.data.endTime)} onChange={(event) => updateNodeData(node.id, { endTime: fromLocalInputValue(event.target.value) })} />
      </Field>
    );
  }

  if (node.type === "prompt") {
    return (
      <>
        <Field label="Prompttext">
          <textarea className="large-textarea" value={node.data.promptText} onChange={(event) => updateNodeData(node.id, { promptText: event.target.value })} />
        </Field>
        <Field label="Systemkontext">
          <textarea value={node.data.systemContext} onChange={(event) => updateNodeData(node.id, { systemContext: event.target.value })} />
        </Field>
        <Field label="Modellhinweis">
          <input value={node.data.modelHint} onChange={(event) => updateNodeData(node.id, { modelHint: event.target.value })} placeholder="z. B. Codex 5.5, GPT-5.5" />
        </Field>
        <Field label="Ziel">
          <input value={node.data.goal} onChange={(event) => updateNodeData(node.id, { goal: event.target.value })} />
        </Field>
        <Field label="Erwartetes Ausgabeformat">
          <input value={node.data.expectedOutput} onChange={(event) => updateNodeData(node.id, { expectedOutput: event.target.value })} />
        </Field>
      </>
    );
  }

  if (node.type === "result") {
    return (
      <>
        <Field label="Ergebnisart">
          <select value={node.data.resultType} onChange={(event) => updateNodeData(node.id, { resultType: event.target.value as ResultType })}>
            {resultTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </Field>
        <Field label="Ausgabetext">
          <textarea className="large-textarea" value={node.data.outputText} onChange={(event) => updateNodeData(node.id, { outputText: event.target.value })} />
        </Field>
        <Field label="Zusammenfassung">
          <textarea value={node.data.summary} onChange={(event) => updateNodeData(node.id, { summary: event.target.value })} />
        </Field>
        <Field label="Dokumentreferenzen">
          <textarea value={node.data.documentRefs.join("\n")} onChange={(event) => updateNodeData(node.id, { documentRefs: lines(event) })} placeholder="Eine Referenz pro Zeile" />
        </Field>
        <Field label="Qualitätsbewertung">
          <input value={node.data.qualityRating} onChange={(event) => updateNodeData(node.id, { qualityRating: event.target.value })} />
        </Field>
        <Field label="Quelle / Ursprung">
          <input value={node.data.source} onChange={(event) => updateNodeData(node.id, { source: event.target.value })} />
        </Field>
      </>
    );
  }

  if (node.type === "document") {
    return (
      <>
        <Field label="Dokumentreferenz">
          <input value={node.data.documentRef} onChange={(event) => updateNodeData(node.id, { documentRef: event.target.value })} placeholder="docs/recherche.md" />
        </Field>
        <Field label="Dateityp">
          <input value={node.data.fileType} onChange={(event) => updateNodeData(node.id, { fileType: event.target.value })} placeholder="md, pdf, docx" />
        </Field>
        <Field label="Version">
          <input value={node.data.version} onChange={(event) => updateNodeData(node.id, { version: event.target.value })} />
        </Field>
        <Field label="Autor">
          <input value={node.data.author} onChange={(event) => updateNodeData(node.id, { author: event.target.value })} />
        </Field>
      </>
    );
  }

  if (node.type === "image") {
    return (
      <>
        <Field label="Bildreferenz">
          <input value={node.data.imageRef} onChange={(event) => updateNodeData(node.id, { imageRef: event.target.value })} placeholder="images/diagramm.png" />
        </Field>
        <Field label="Alt-Text">
          <input value={node.data.altText} onChange={(event) => updateNodeData(node.id, { altText: event.target.value })} />
        </Field>
        <Field label="Quelle">
          <input value={node.data.source} onChange={(event) => updateNodeData(node.id, { source: event.target.value })} />
        </Field>
        <Field label="Auflösung">
          <input value={node.data.resolution} onChange={(event) => updateNodeData(node.id, { resolution: event.target.value })} placeholder="1920x1080" />
        </Field>
      </>
    );
  }

  if (node.type === "mermaid") {
    return (
      <>
        <Field label="Diagrammtyp">
          <select value={node.data.diagramType} onChange={(event) => updateNodeData(node.id, { diagramType: event.target.value })}>
            {mermaidTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </Field>
        <Field label="Beschriftung">
          <input value={node.data.caption} onChange={(event) => updateNodeData(node.id, { caption: event.target.value })} />
        </Field>
        <Field label="Mermaid-Code">
          <textarea className="large-textarea code-textarea" value={node.data.code} onChange={(event) => updateNodeData(node.id, { code: event.target.value })} />
        </Field>
      </>
    );
  }

  return (
    <>
      <Field label="Quellentyp">
        <select value={node.data.sourceType} onChange={(event) => updateNodeData(node.id, { sourceType: event.target.value })}>
          {sourceTypes.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </Field>
      <Field label="URL">
        <input value={node.data.url} onChange={(event) => updateNodeData(node.id, { url: event.target.value })} placeholder="https://..." />
      </Field>
      <Field label="Autor">
        <input value={node.data.author} onChange={(event) => updateNodeData(node.id, { author: event.target.value })} />
      </Field>
      <Field label="Veröffentlicht">
        <input value={node.data.publishedAt} onChange={(event) => updateNodeData(node.id, { publishedAt: event.target.value })} />
      </Field>
      <Field label="Abgerufen">
        <input type="datetime-local" value={toLocalInputValue(node.data.accessedAt)} onChange={(event) => updateNodeData(node.id, { accessedAt: fromLocalInputValue(event.target.value) })} />
      </Field>
      <Field label="Verlässlichkeit">
        <input value={node.data.reliability} onChange={(event) => updateNodeData(node.id, { reliability: event.target.value })} placeholder="hoch, mittel, niedrig..." />
      </Field>
      <Field label="Zitat / Referenz">
        <textarea value={node.data.citation} onChange={(event) => updateNodeData(node.id, { citation: event.target.value })} />
      </Field>
      <Field label="Auszug / Evidenz">
        <textarea className="large-textarea" value={node.data.excerpt} onChange={(event) => updateNodeData(node.id, { excerpt: event.target.value })} />
      </Field>
    </>
  );
}

function Preview({ node }: { node: FlowNode }) {
  if (node.type === "image" && node.data.imageRef) {
    return (
      <div className="preview-box">
        <span>Bildvorschau</span>
        <img src={node.data.imageRef} alt={node.data.altText || node.title} />
      </div>
    );
  }

  if (node.type === "document" && node.data.documentRef) {
    return <DocumentPreview path={node.data.documentRef} />;
  }

  if (node.type === "mermaid") {
    return <MermaidPreview code={node.data.code} title={node.title} />;
  }

  return null;
}

function MermaidPreview({ code, title }: { code: string; title: string }) {
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      if (!code.trim()) {
        setSvg("");
        setError("Kein Mermaid-Code vorhanden.");
        return;
      }

      try {
        const id = `mermaid-${crypto.randomUUID()}`;
        const result = await mermaid.render(id, code);
        if (!cancelled) {
          setSvg(result.svg);
          setError("");
        }
      } catch (renderError) {
        if (!cancelled) {
          setSvg("");
          setError(renderError instanceof Error ? renderError.message : "Mermaid-Diagramm konnte nicht gerendert werden.");
        }
      }
    };

    render();
    return () => {
      cancelled = true;
    };
  }, [code]);

  return (
    <div className="preview-box mermaid-preview">
      <div className="preview-title-row">
        <span>Mermaid-Vorschau</span>
        <div className="preview-actions">
          <button type="button" disabled={!svg} onClick={() => downloadMermaidSvg(svg, title)}>
            SVG
          </button>
          <button type="button" disabled={!svg} onClick={() => downloadMermaidPng(svg, title)}>
            PNG
          </button>
        </div>
      </div>
      {error ? <p>{error}</p> : <div className="mermaid-svg" dangerouslySetInnerHTML={{ __html: svg }} />}
    </div>
  );
}

function downloadMermaidSvg(svg: string, title: string) {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  downloadBlob(blob, `${safeFileName(title || "mermaid-diagramm")}.svg`);
}

async function downloadMermaidPng(svg: string, title: string) {
  const canvas = document.createElement("canvas");
  const { width, height } = getSvgSize(svg);
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return;

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  const renderer = await Canvg.from(context, svg, {
    ignoreMouse: true,
    ignoreAnimation: true
  });
  await renderer.render();

  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, `${safeFileName(title || "mermaid-diagramm")}.png`);
  }, "image/png");
}

function getSvgSize(svg: string) {
  const documentSvg = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
  const widthAttr = documentSvg.getAttribute("width");
  const heightAttr = documentSvg.getAttribute("height");
  const viewBox = documentSvg.getAttribute("viewBox")?.split(/\s+/).map(Number);
  const width = parseSvgLength(widthAttr) || (viewBox && Number.isFinite(viewBox[2]) ? viewBox[2] : 1200);
  const height = parseSvgLength(heightAttr) || (viewBox && Number.isFinite(viewBox[3]) ? viewBox[3] : 800);

  return {
    width: Math.max(1, Math.ceil(width)),
    height: Math.max(1, Math.ceil(height))
  };
}

function parseSvgLength(value: string | null) {
  if (!value) return 0;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function safeFileName(value: string) {
  return value.trim().replace(/[^a-z0-9-_]+/gi, "-").replace(/^-+|-+$/g, "") || "mermaid-diagramm";
}

function DocumentPreview({ path }: { path: string }) {
  const [content, setContent] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "error" | "ready">("idle");

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    setState("loading");
    fetch(path, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Dokument konnte nicht geladen werden.");
        return response.text();
      })
      .then((text) => {
        setContent(text.slice(0, 4000));
        setState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setState("error");
      });
    return () => controller.abort();
  }, [path]);

  return (
    <div className="preview-box">
      <span>Dokumentvorschau</span>
      {state === "loading" && <p>Lade Vorschau...</p>}
      {state === "error" && <p>Keine Vorschau verfügbar. Relative Dateien müssen vom Dev-Server erreichbar sein.</p>}
      {state === "ready" && <pre>{content}</pre>}
    </div>
  );
}

function EdgeProperties({ edge, updateEdge }: { edge: FlowEdge; updateEdge: (id: string, patch: Partial<FlowEdge>) => void }) {
  return (
    <section className="panel properties-panel">
      <h2>Verbindung</h2>
      <Field label="Typ">
        <select value={edge.type} onChange={(event) => updateEdge(edge.id, { type: event.target.value as EdgeType })}>
          {edgeTypes.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </Field>
      <Field label="Beschriftung">
        <input value={edge.label} onChange={(event) => updateEdge(edge.id, { label: event.target.value })} />
      </Field>
      <Field label="Interner Kommentar">
        <textarea className="comment-box" value={edge.comment} onChange={(event) => updateEdge(edge.id, { comment: event.target.value })} />
      </Field>
      <div className="edge-endpoints">
        <span>Quelle: {edge.source}</span>
        <span>Ziel: {edge.target}</span>
      </div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function lines(event: ChangeEvent<HTMLTextAreaElement>) {
  return event.target.value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function toLocalInputValue(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function fromLocalInputValue(value: string) {
  return value ? new Date(value).toISOString() : "";
}
