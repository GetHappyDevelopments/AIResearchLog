import { z } from "zod";

const positionSchema = z.object({
  x: z.number(),
  y: z.number()
});

const baseNodeSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  description: z.string().default(""),
  comment: z.string().default(""),
  tags: z.array(z.string()).default([]),
  status: z.enum(["open", "in_progress", "reviewed", "rejected", "final"]).default("open"),
  position: positionSchema
});

export const flowNodeSchema = z.discriminatedUnion("type", [
  baseNodeSchema.extend({
    type: z.literal("start"),
    data: z.object({ startTime: z.string() })
  }),
  baseNodeSchema.extend({
    type: z.literal("end"),
    data: z.object({ endTime: z.string() })
  }),
  baseNodeSchema.extend({
    type: z.literal("prompt"),
    data: z.object({
      promptText: z.string().default(""),
      systemContext: z.string().default(""),
      modelHint: z.string().default(""),
      goal: z.string().default(""),
      expectedOutput: z.string().default("")
    })
  }),
  baseNodeSchema.extend({
    type: z.literal("result"),
    data: z.object({
      resultType: z.enum(["text", "document", "image", "mixed", "other"]),
      outputText: z.string().default(""),
      summary: z.string().default(""),
      qualityRating: z.string().default(""),
      source: z.string().default(""),
      documentRefs: z.array(z.string()).default([])
    })
  }),
  baseNodeSchema.extend({
    type: z.literal("document"),
    data: z.object({
      documentRef: z.string().default(""),
      fileType: z.string().default(""),
      version: z.string().default(""),
      author: z.string().default("")
    })
  }),
  baseNodeSchema.extend({
    type: z.literal("image"),
    data: z.object({
      imageRef: z.string().default(""),
      altText: z.string().default(""),
      source: z.string().default(""),
      resolution: z.string().default("")
    })
  }),
  baseNodeSchema.extend({
    type: z.literal("source"),
    data: z.object({
      sourceType: z.enum(["url", "book", "paper", "interview", "dataset", "other"]).default("url"),
      url: z.string().default(""),
      author: z.string().default(""),
      publishedAt: z.string().default(""),
      accessedAt: z.string().default(""),
      reliability: z.string().default(""),
      citation: z.string().default(""),
      excerpt: z.string().default("")
    })
  }),
  baseNodeSchema.extend({
    type: z.literal("mermaid"),
    data: z.object({
      diagramType: z.enum(["flowchart", "sequence", "class", "state", "gantt", "journey", "other"]).default("flowchart"),
      code: z.string().default(""),
      caption: z.string().default("")
    })
  })
]);

export const projectFileSchema = z.object({
  schemaVersion: z.string(),
  project: z.object({
    id: z.string().min(1),
    title: z.string(),
    description: z.string().default(""),
    createdAt: z.string(),
    updatedAt: z.string()
  }),
  nodes: z.array(flowNodeSchema),
  edges: z.array(
    z.object({
      id: z.string().min(1),
      source: z.string().min(1),
      target: z.string().min(1),
      type: z.enum(["input", "output", "reference", "derivation", "context", "other"]).default("derivation"),
      label: z.string().default(""),
      comment: z.string().default("")
    })
  ),
  settings: z.object({
    mainPathHighlight: z.boolean().default(true),
    snapToGrid: z.boolean().default(true)
  })
});
