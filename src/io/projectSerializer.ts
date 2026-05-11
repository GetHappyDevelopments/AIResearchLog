import { ProjectFile } from "../domain/projectTypes";
import { projectFileSchema } from "../domain/schema";

export const serializeProject = (project: ProjectFile): string => {
  return JSON.stringify(
    {
      ...project,
      project: {
        ...project.project,
        updatedAt: new Date().toISOString()
      }
    },
    null,
    2
  );
};

export const parseProject = (content: string): ProjectFile => {
  const parsed = JSON.parse(content);
  return projectFileSchema.parse(parsed) as ProjectFile;
};

export const downloadProject = (project: ProjectFile) => {
  const blob = new Blob([serializeProject(project)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const safeTitle = project.project.title.trim().replace(/[^a-z0-9-_]+/gi, "-").replace(/^-+|-+$/g, "") || "research-flow";
  link.href = url;
  link.download = `${safeTitle}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

export const exportProjectMarkdown = (project: ProjectFile): string => {
  const nodeById = new Map(project.nodes.map((node) => [node.id, node]));
  const lines = [
    `# ${project.project.title}`,
    "",
    project.project.description,
    "",
    `Erstellt: ${project.project.createdAt}`,
    `Geändert: ${project.project.updatedAt}`,
    "",
    "## Objekte",
    ""
  ].filter((line) => line !== undefined);

  for (const node of project.nodes) {
    lines.push(`### ${node.title || "Unbenannt"}`);
    lines.push("");
    lines.push(`- Typ: ${node.type}`);
    lines.push(`- Status: ${node.status}`);
    if (node.description) lines.push(`- Beschreibung: ${node.description}`);
    if (node.tags.length > 0) lines.push(`- Tags: ${node.tags.join(", ")}`);
    appendNodeDetails(lines, node);
    if (node.comment) {
      lines.push("");
      lines.push(`Interner Kommentar: ${node.comment}`);
    }
    lines.push("");
  }

  lines.push("## Verbindungen", "");
  for (const edge of project.edges) {
    const source = nodeById.get(edge.source)?.title ?? edge.source;
    const target = nodeById.get(edge.target)?.title ?? edge.target;
    lines.push(`- ${source} -> ${target}${edge.label ? ` (${edge.label})` : ""}`);
  }

  return lines.join("\n");
};

export const downloadMarkdownExport = (project: ProjectFile) => {
  const blob = new Blob([exportProjectMarkdown(project)], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const safeTitle = project.project.title.trim().replace(/[^a-z0-9-_]+/gi, "-").replace(/^-+|-+$/g, "") || "research-flow";
  link.href = url;
  link.download = `${safeTitle}.md`;
  link.click();
  URL.revokeObjectURL(url);
};

const appendNodeDetails = (lines: string[], node: ProjectFile["nodes"][number]) => {
  if (node.type === "prompt" && node.data.promptText) lines.push(`- Prompt: ${node.data.promptText}`);
  if (node.type === "result") {
    lines.push(`- Ergebnisart: ${node.data.resultType}`);
    if (node.data.summary) lines.push(`- Zusammenfassung: ${node.data.summary}`);
    if (node.data.documentRefs.length > 0) lines.push(`- Dokumente: ${node.data.documentRefs.join(", ")}`);
  }
  if (node.type === "document" && node.data.documentRef) lines.push(`- Dokument: ${node.data.documentRef}`);
  if (node.type === "image" && node.data.imageRef) lines.push(`- Bild: ${node.data.imageRef}`);
  if (node.type === "source") {
    if (node.data.url) lines.push(`- URL: ${node.data.url}`);
    if (node.data.author) lines.push(`- Autor: ${node.data.author}`);
    if (node.data.citation) lines.push(`- Zitat: ${node.data.citation}`);
    if (node.data.reliability) lines.push(`- Verlässlichkeit: ${node.data.reliability}`);
  }
  if (node.type === "mermaid") {
    lines.push(`- Diagrammtyp: ${node.data.diagramType}`);
    if (node.data.caption) lines.push(`- Beschriftung: ${node.data.caption}`);
    if (node.data.code) {
      lines.push("");
      lines.push("```mermaid");
      lines.push(node.data.code);
      lines.push("```");
    }
  }
};
