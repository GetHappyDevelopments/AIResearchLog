import { describe, expect, it } from "vitest";
import { createEmptyProject, createNode } from "../domain/factories";
import { parseProject, serializeProject } from "./projectSerializer";

describe("projectSerializer", () => {
  it("speichert und laedt Projektinhalt verlustarm", () => {
    const project = createEmptyProject();
    const prompt = createNode("prompt", { x: 120, y: 80 });
    if (prompt.type !== "prompt") {
      throw new Error("Expected prompt node");
    }
    prompt.title = "Recherchefrage";
    prompt.comment = "Nur intern";
    prompt.data.promptText = "Erarbeite eine Themenstruktur.";
    project.nodes = [prompt];

    const parsed = parseProject(serializeProject(project));

    expect(parsed.nodes).toHaveLength(1);
    expect(parsed.nodes[0].title).toBe("Recherchefrage");
    expect(parsed.nodes[0].comment).toBe("Nur intern");
    expect(parsed.nodes[0].position).toEqual({ x: 120, y: 80 });
  });
});
