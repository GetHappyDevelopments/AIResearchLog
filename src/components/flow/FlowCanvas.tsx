import { DragEvent } from "react";
import ReactFlow, { Background, Controls, MiniMap, NodeTypes, Panel, useReactFlow } from "reactflow";
import { NodeType } from "../../domain/projectTypes";
import { ResearchNode } from "./nodes/ResearchNode";
import { useProjectStore, useReactFlowEdges, useReactFlowNodes } from "../../store/projectStore";

const nodeTypes: NodeTypes = {
  researchNode: ResearchNode
};

export function FlowCanvas() {
  const nodes = useReactFlowNodes();
  const edges = useReactFlowEdges();
  const onNodesChange = useProjectStore((state) => state.onNodesChange);
  const onEdgesChange = useProjectStore((state) => state.onEdgesChange);
  const onConnect = useProjectStore((state) => state.onConnect);
  const setSelectedNodeId = useProjectStore((state) => state.setSelectedNodeId);
  const setSelectedEdgeId = useProjectStore((state) => state.setSelectedEdgeId);
  const setSelection = useProjectStore((state) => state.setSelection);
  const addNodeAt = useProjectStore((state) => state.addNodeAt);
  const { screenToFlowPosition } = useReactFlow();

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const type = event.dataTransfer.getData("application/research-node-type") as NodeType;
    if (!type) {
      return;
    }

    addNodeAt(
      type,
      screenToFlowPosition({
        x: event.clientX,
        y: event.clientY
      })
    );
  };

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onNodeClick={(_, node) => setSelectedNodeId(node.id)}
      onEdgeClick={(_, edge) => setSelectedEdgeId(edge.id)}
      onPaneClick={(event) => {
        setSelection([], []);
        if (event.detail === 2) {
          addNodeAt(
            "prompt",
            screenToFlowPosition({
              x: event.clientX,
              y: event.clientY
            })
          );
        }
      }}
      onSelectionChange={({ nodes: selectedNodes, edges: selectedEdges }) => {
        if (selectedNodes.length === 0 && selectedEdges.length === 0) {
          return;
        }

        setSelection(
          selectedNodes.map((node) => node.id),
          selectedEdges.map((edge) => edge.id)
        );
      }}
      fitView
      elementsSelectable
      nodesDraggable
      selectionOnDrag={false}
      panOnDrag={[1, 2]}
      snapToGrid
      snapGrid={[16, 16]}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <Background color="#d3d8dd" gap={22} />
      <Controls />
      <MiniMap pannable zoomable nodeColor={(node) => String(node.data?.node?.typeColor ?? "#6b7280")} />
      <Panel position="top-left" className="canvas-hint">
        Objekte per Klick anlegen, aus der Palette ziehen oder per Doppelklick als Prompt setzen.
      </Panel>
    </ReactFlow>
  );
}
