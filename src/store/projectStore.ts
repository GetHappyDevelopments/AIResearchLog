import { Edge, Node, OnConnect, OnEdgesChange, OnNodesChange, applyEdgeChanges } from "reactflow";
import { useMemo } from "react";
import { create } from "zustand";
import { createEdge, createEmptyProject, createNode } from "../domain/factories";
import { FlowEdge, FlowNode, NodeStatus, NodeType, ProjectFile, ValidationResult } from "../domain/projectTypes";
import { createProjectFromTemplate, ProjectTemplateId } from "../domain/templates";
import { validateProject } from "../domain/validation";

export interface ProjectFilters {
  query: string;
  nodeType: NodeType | "all";
  status: NodeStatus | "all";
}

interface ProjectState {
  project: ProjectFile;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  selectedNodeIds: string[];
  selectedEdgeIds: string[];
  filters: ProjectFilters;
  isDirty: boolean;
  validation: ValidationResult;
  addNode: (type: NodeType) => void;
  addNodeAt: (type: NodeType, position: { x: number; y: number }) => void;
  removeSelected: () => void;
  updateNode: (id: string, patch: Partial<FlowNode>) => void;
  updateNodeData: (id: string, data: Record<string, unknown>) => void;
  updateEdge: (id: string, patch: Partial<FlowEdge>) => void;
  setProjectMeta: (patch: Partial<ProjectFile["project"]>) => void;
  setSelectedNodeId: (id: string | null) => void;
  setSelectedEdgeId: (id: string | null) => void;
  setSelection: (nodeIds: string[], edgeIds: string[]) => void;
  setFilters: (patch: Partial<ProjectFilters>) => void;
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  newProject: () => void;
  loadTemplate: (templateId: ProjectTemplateId) => void;
  loadProject: (project: ProjectFile) => void;
  validate: () => ValidationResult;
}

const initialProject = createEmptyProject();

export const useProjectStore = create<ProjectState>((set, get) => ({
  project: initialProject,
  selectedNodeId: null,
  selectedEdgeId: null,
  selectedNodeIds: [],
  selectedEdgeIds: [],
  filters: { query: "", nodeType: "all", status: "all" },
  isDirty: false,
  validation: validateProject(initialProject),

  addNode: (type) => {
    const count = get().project.nodes.length;
    const node = createNode(type, { x: 120 + (count % 4) * 230, y: 120 + Math.floor(count / 4) * 150 });
    setWithValidation(set, {
      project: {
        ...get().project,
        nodes: [...get().project.nodes, node]
      },
      selectedNodeId: node.id,
      selectedNodeIds: [node.id],
      selectedEdgeId: null,
      selectedEdgeIds: [],
      isDirty: true
    });
  },

  addNodeAt: (type, position) => {
    const node = createNode(type, position);
    setWithValidation(set, {
      project: {
        ...get().project,
        nodes: [...get().project.nodes, node]
      },
      selectedNodeId: node.id,
      selectedNodeIds: [node.id],
      selectedEdgeId: null,
      selectedEdgeIds: [],
      isDirty: true
    });
  },

  removeSelected: () => {
    const { project, selectedNodeId, selectedEdgeId, selectedNodeIds, selectedEdgeIds } = get();
    const nodeIds = new Set(selectedNodeIds.length > 0 ? selectedNodeIds : selectedNodeId ? [selectedNodeId] : []);
    const edgeIds = new Set(selectedEdgeIds.length > 0 ? selectedEdgeIds : selectedEdgeId ? [selectedEdgeId] : []);

    if (nodeIds.size === 0 && edgeIds.size === 0) {
      return;
    }
    const nodes = project.nodes.filter((node) => !nodeIds.has(node.id));
    const edges = project.edges.filter((edge) => !nodeIds.has(edge.source) && !nodeIds.has(edge.target) && !edgeIds.has(edge.id));

    setWithValidation(set, {
      project: { ...project, nodes, edges },
      selectedNodeId: null,
      selectedEdgeId: null,
      selectedNodeIds: [],
      selectedEdgeIds: [],
      isDirty: true
    });
  },

  updateNode: (id, patch) => {
    const project = get().project;
    const nodes = project.nodes.map((node) => (node.id === id ? ({ ...node, ...patch } as FlowNode) : node));
    setWithValidation(set, { project: { ...project, nodes }, isDirty: true });
  },

  updateNodeData: (id, data) => {
    const project = get().project;
    const nodes = project.nodes.map((node) => (node.id === id ? ({ ...node, data: { ...node.data, ...data } } as FlowNode) : node));
    setWithValidation(set, { project: { ...project, nodes }, isDirty: true });
  },

  updateEdge: (id, patch) => {
    const project = get().project;
    const edges = project.edges.map((edge) => (edge.id === id ? { ...edge, ...patch } : edge));
    setWithValidation(set, { project: { ...project, edges }, isDirty: true });
  },

  setProjectMeta: (patch) => {
    const project = get().project;
    setWithValidation(set, { project: { ...project, project: { ...project.project, ...patch } }, isDirty: true });
  },

  setSelectedNodeId: (id) => set({ selectedNodeId: id, selectedNodeIds: id ? [id] : [], selectedEdgeId: null, selectedEdgeIds: [] }),
  setSelectedEdgeId: (id) => set({ selectedEdgeId: id, selectedEdgeIds: id ? [id] : [], selectedNodeId: null, selectedNodeIds: [] }),
  setSelection: (nodeIds, edgeIds) =>
    set((state) => {
      if (sameIds(state.selectedNodeIds, nodeIds) && sameIds(state.selectedEdgeIds, edgeIds)) {
        return state;
      }

      return {
        selectedNodeIds: nodeIds,
        selectedEdgeIds: edgeIds,
        selectedNodeId: nodeIds.length === 1 && edgeIds.length === 0 ? nodeIds[0] : null,
        selectedEdgeId: edgeIds.length === 1 && nodeIds.length === 0 ? edgeIds[0] : null
      };
    }),
  setFilters: (patch) => set({ filters: { ...get().filters, ...patch } }),

  onNodesChange: (changes) => {
    const project = get().project;
    const removedIds = new Set<string>();
    const positionById = new Map<string, { x: number; y: number }>();

    for (const change of changes) {
      if (change.type === "remove" && "id" in change) {
        removedIds.add(change.id);
      }
      if (change.type === "position" && "id" in change && "position" in change && change.position) {
        positionById.set(change.id, change.position);
      }
    }

    if (removedIds.size === 0 && positionById.size === 0) {
      return;
    }

    const nodes = project.nodes
      .filter((node) => !removedIds.has(node.id))
      .map((node) => ({ ...node, position: positionById.get(node.id) ?? node.position }));
    const edges = project.edges.filter((edge) => !removedIds.has(edge.source) && !removedIds.has(edge.target));
    setWithValidation(set, { project: { ...project, nodes, edges }, isDirty: true });
  },

  onEdgesChange: (changes) => {
    const project = get().project;
    const reactEdges = toReactEdges(project.edges);
    const changed = applyEdgeChanges(changes, reactEdges);
    const keepIds = new Set(changed.map((edge) => edge.id));
    const edges = project.edges.filter((edge) => keepIds.has(edge.id));
    setWithValidation(set, { project: { ...project, edges }, isDirty: true });
  },

  onConnect: (connection) => {
    if (!connection.source || !connection.target || connection.source === connection.target) {
      return;
    }
    const project = get().project;
    setWithValidation(set, {
      project: {
        ...project,
        edges: [...project.edges, createEdge(connection.source, connection.target)]
      },
      isDirty: true
    });
  },

  newProject: () => {
    const project = createEmptyProject();
    setWithValidation(set, {
      project,
      selectedNodeId: null,
      selectedEdgeId: null,
      selectedNodeIds: [],
      selectedEdgeIds: [],
      isDirty: false
    });
  },

  loadTemplate: (templateId) => {
    const project = createProjectFromTemplate(templateId);
    setWithValidation(set, {
      project,
      selectedNodeId: null,
      selectedEdgeId: null,
      selectedNodeIds: [],
      selectedEdgeIds: [],
      isDirty: true
    });
  },

  loadProject: (project) => {
    setWithValidation(set, {
      project,
      selectedNodeId: null,
      selectedEdgeId: null,
      selectedNodeIds: [],
      selectedEdgeIds: [],
      isDirty: false
    });
  },

  validate: () => {
    const validation = validateProject(get().project);
    set({ validation });
    return validation;
  }
}));

export const useReactFlowNodes = (): Node[] => {
  const nodes = useProjectStore((state) => state.project.nodes);
  const mainPathNodeIds = useProjectStore((state) => state.validation.mainPathNodeIds);
  const filters = useProjectStore((state) => state.filters);
  return useMemo(() => toReactNodes(nodes, mainPathNodeIds, filters), [nodes, mainPathNodeIds, filters]);
};

export const useReactFlowEdges = (): Edge[] => {
  const edges = useProjectStore((state) => state.project.edges);
  const nodes = useProjectStore((state) => state.project.nodes);
  const filters = useProjectStore((state) => state.filters);
  return useMemo(() => toReactEdges(edges, getVisibleNodeIds(nodes, filters)), [edges, nodes, filters]);
};

const toReactNodes = (nodes: FlowNode[], mainPathNodeIds: string[], filters: ProjectFilters): Node[] => {
  const mainPath = new Set(mainPathNodeIds);
  const visibleIds = getVisibleNodeIds(nodes, filters);
  return nodes.map((node) => ({
    id: node.id,
    type: "researchNode",
    position: node.position,
    hidden: !visibleIds.has(node.id),
    data: {
      node,
      isMainPath: mainPath.has(node.id)
    }
  }));
};

const toReactEdges = (edges: FlowEdge[], visibleNodeIds?: Set<string>): Edge[] => {
  return edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label,
    animated: edge.type === "derivation",
    hidden: visibleNodeIds ? !visibleNodeIds.has(edge.source) || !visibleNodeIds.has(edge.target) : false,
    type: "smoothstep",
    data: edge
  }));
};

const getVisibleNodeIds = (nodes: FlowNode[], filters: ProjectFilters): Set<string> => {
  const query = filters.query.trim().toLocaleLowerCase("de-DE");
  return new Set(
    nodes
      .filter((node) => filters.nodeType === "all" || node.type === filters.nodeType)
      .filter((node) => filters.status === "all" || node.status === filters.status)
      .filter((node) => {
        if (!query) return true;
        return [node.title, node.description, node.comment, node.tags.join(" "), JSON.stringify(node.data)]
          .join(" ")
          .toLocaleLowerCase("de-DE")
          .includes(query);
      })
      .map((node) => node.id)
  );
};

const sameIds = (left: string[], right: string[]) => {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false;
  }
  return true;
};

const setWithValidation = (
  set: (partial: Partial<ProjectState>) => void,
  partial: Partial<ProjectState> & { project: ProjectFile }
) => {
  set({
    ...partial,
    validation: validateProject(partial.project)
  });
};
