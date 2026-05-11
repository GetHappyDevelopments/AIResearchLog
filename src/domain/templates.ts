import { createEdge, createEmptyProject, createNode } from "./factories";
import { ProjectFile } from "./projectTypes";

export type ProjectTemplateId = "topic-research" | "source-check" | "article-draft";

export interface ProjectTemplate {
  id: ProjectTemplateId;
  title: string;
  description: string;
}

export const projectTemplates: ProjectTemplate[] = [
  {
    id: "topic-research",
    title: "Themenrecherche",
    description: "Start, Prompt, Quelle, Ergebnis und Abschluss"
  },
  {
    id: "source-check",
    title: "Quellenprüfung",
    description: "Quelle bewerten und Ergebnis dokumentieren"
  },
  {
    id: "article-draft",
    title: "Artikelentwurf",
    description: "Gliederung, Entwurf, Dokument und Finale"
  }
];

export const createProjectFromTemplate = (templateId: ProjectTemplateId): ProjectFile => {
  const project = createEmptyProject();
  const now = new Date().toISOString();

  if (templateId === "source-check") {
    project.project.title = "Quellenprüfung";
    const start = createNode("start", { x: 80, y: 120 });
    const source = createNode("source", { x: 330, y: 120 });
    const prompt = createNode("prompt", { x: 590, y: 120 });
    const result = createNode("result", { x: 850, y: 120 });
    const end = createNode("end", { x: 1110, y: 120 });
    prompt.title = "Quelle bewerten";
    if (prompt.type === "prompt") {
      prompt.data.promptText = "Bewerte die Quelle auf Relevanz, Aktualität, Glaubwürdigkeit und mögliche Verzerrungen.";
    }
    result.title = "Bewertung";
    result.status = "reviewed";
    project.nodes = [start, source, prompt, result, end];
    project.edges = [createEdge(start.id, source.id), createEdge(source.id, prompt.id), createEdge(prompt.id, result.id), createEdge(result.id, end.id)];
    return project;
  }

  if (templateId === "article-draft") {
    project.project.title = "Artikelentwurf";
    const start = createNode("start", { x: 80, y: 140 });
    const outline = createNode("prompt", { x: 330, y: 80 });
    const draft = createNode("prompt", { x: 590, y: 80 });
    const document = createNode("document", { x: 850, y: 80 });
    const result = createNode("result", { x: 850, y: 220 });
    const end = createNode("end", { x: 1110, y: 140 });
    outline.title = "Gliederung erstellen";
    if (outline.type === "prompt") {
      outline.data.promptText = "Erstelle eine präzise Gliederung für das Thema.";
    }
    draft.title = "Entwurf schreiben";
    if (draft.type === "prompt") {
      draft.data.promptText = "Schreibe auf Basis der Gliederung einen strukturierten Entwurf.";
    }
    document.title = "Finales Dokument";
    result.title = "Review-Ergebnis";
    result.status = "in_progress";
    project.nodes = [start, outline, draft, document, result, end];
    project.edges = [
      createEdge(start.id, outline.id),
      createEdge(outline.id, draft.id),
      createEdge(draft.id, document.id),
      createEdge(draft.id, result.id),
      createEdge(document.id, end.id)
    ];
    return project;
  }

  project.project.title = "Themenrecherche";
  const start = createNode("start", { x: 80, y: 140 });
  const prompt = createNode("prompt", { x: 330, y: 140 });
  const source = createNode("source", { x: 590, y: 40 });
  const result = createNode("result", { x: 590, y: 240 });
  const end = createNode("end", { x: 850, y: 140 });
  prompt.title = "Thema strukturieren";
  if (prompt.type === "prompt") {
    prompt.data.promptText = "Strukturiere das Thema, benenne Kernfragen und schlage Recherchepfade vor.";
  }
  result.title = "Recherche-Zwischenergebnis";
  source.title = "Primärquelle";
  project.nodes = [start, prompt, source, result, end];
  project.edges = [createEdge(start.id, prompt.id), createEdge(prompt.id, source.id), createEdge(prompt.id, result.id), createEdge(result.id, end.id)];
  project.project.updatedAt = now;
  return project;
};
