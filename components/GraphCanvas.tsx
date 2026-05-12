"use client";

import { useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ConnectionMode,
  MarkerType,
  type Edge,
  type Node,
  type OnConnect,
  type OnNodesChange,
  type OnEdgesChange,
  type DefaultEdgeOptions,
} from "@xyflow/react";
import { ComponentNode, type ComponentNodeType } from "./ComponentNode";
import { GraphContext } from "./GraphContext";
import type { ScoreResult } from "@/lib/types";

const nodeTypes = { component: ComponentNode };

const defaultEdgeOptions: DefaultEdgeOptions = {
  markerEnd: { type: MarkerType.ArrowClosed, color: "#8aa0ff" },
  type: "default",
};

interface GraphCanvasProps {
  nodes: ComponentNodeType[];
  edges: Edge[];
  onNodesChange: OnNodesChange<ComponentNodeType>;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  rootId: string | null;
  onRootChange: (id: string) => void;
  score: ScoreResult | null;
}

/**
 * Component canvas - "controlled" component, state nằm hoàn toàn ở parent
 * (page) để parent quản lý được history stack cho Ctrl+Z / Ctrl+Y.
 *
 * Edge coloring (đỏ / xanh khi chấm điểm) được derive trực tiếp từ `score`
 * qua useMemo, không lưu vào state edges -> tránh việc render rebuild
 * lẫn lộn với hành động edit của user.
 */
export function GraphCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  rootId,
  onRootChange,
  score,
}: GraphCanvasProps) {
  const renderedEdges = useMemo<Edge[]>(() => {
    if (!score) return edges;
    const correctSet = new Set(
      score.correctEdges.map((e) => `${e.from}->${e.to}`)
    );
    return edges.map((e) => ({
      ...e,
      className: correctSet.has(`${e.source}->${e.target}`)
        ? "edge-correct"
        : "edge-extra",
    }));
  }, [edges, score]);

  const ctxValue = useMemo(
    () => ({ rootId, setRootId: onRootChange, score }),
    [rootId, onRootChange, score]
  );

  return (
    <GraphContext.Provider value={ctxValue}>
      <ReactFlow
        nodes={nodes}
        edges={renderedEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        deleteKeyCode={["Delete", "Backspace"]}
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={24} size={1} color="#1f2a4d" />
        <Controls position="bottom-right" showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          nodeColor={(n: Node) => {
            if (n.id === rootId) return "#facc15";
            return "#6c8cff";
          }}
          maskColor="rgba(11, 16, 32, 0.6)"
        />
      </ReactFlow>
    </GraphContext.Provider>
  );
}
