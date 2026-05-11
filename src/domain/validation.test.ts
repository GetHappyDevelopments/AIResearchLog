import { describe, expect, it } from "vitest";
import { createEdge, createEmptyProject, createNode } from "./factories";
import { validateProject } from "./validation";

describe("validateProject", () => {
  it("akzeptiert mindestens einen Start-Ende-Hauptstrang", () => {
    const project = createEmptyProject();
    const start = createNode("start", { x: 0, y: 0 });
    const prompt = createNode("prompt", { x: 200, y: 0 });
    const end = createNode("end", { x: 400, y: 0 });

    project.nodes = [start, prompt, end];
    project.edges = [createEdge(start.id, prompt.id), createEdge(prompt.id, end.id)];

    const result = validateProject(project);

    expect(result.hasMainPath).toBe(true);
    expect(result.mainPathNodeIds).toEqual([start.id, prompt.id, end.id]);
    expect(result.messages.some((message) => message.id === "missing-main-path")).toBe(false);
  });

  it("meldet einen fehlenden Hauptstrang als Fehler", () => {
    const project = createEmptyProject();
    const start = createNode("start", { x: 0, y: 0 });
    const prompt = createNode("prompt", { x: 200, y: 0 });
    const end = createNode("end", { x: 400, y: 0 });

    project.nodes = [start, prompt, end];
    project.edges = [createEdge(start.id, prompt.id)];

    const result = validateProject(project);

    expect(result.hasMainPath).toBe(false);
    expect(result.isValid).toBe(false);
    expect(result.messages.some((message) => message.id === "missing-main-path")).toBe(true);
  });

  it("erzwingt Dokumentreferenzen fuer Dokument-Ergebnisse", () => {
    const project = createEmptyProject();
    const resultNode = createNode("result", { x: 0, y: 0 });
    if (resultNode.type !== "result") {
      throw new Error("Expected result node");
    }
    resultNode.data.resultType = "document";
    resultNode.data.documentRefs = [];
    project.nodes = [resultNode];

    const result = validateProject(project);

    expect(result.messages.some((message) => message.id === `missing-result-doc-${resultNode.id}`)).toBe(true);
  });
});
