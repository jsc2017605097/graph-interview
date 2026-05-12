"use client";

import { useMemo } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  ConnectionMode,
  MarkerType,
  type Edge,
  type Node,
} from "@xyflow/react";
import { ComponentNode, type ComponentNodeType } from "./ComponentNode";
import { GraphContext } from "./GraphContext";
import { computeAnswerLayout } from "@/lib/layout";
import type { InterviewProblem } from "@/lib/types";

const nodeTypes = { component: ComponentNode };

interface AnswerModalProps {
  open: boolean;
  problem: InterviewProblem;
  onClose: () => void;
}

/**
 * Hiển thị "thiết kế đúng" - đáp án của đề bài hiện tại, dưới dạng đồ thị có
 * layout chuẩn (root ở trên, các tầng phía dưới). Modal read-only: user có thể
 * pan / zoom / kéo node để xem rõ, nhưng KHÔNG tạo/xoá edge và KHÔNG đổi root.
 */
export function AnswerModal({ open, problem, onClose }: AnswerModalProps) {
  const { nodes, edges } = useMemo(() => {
    const positions = computeAnswerLayout(problem);
    const ns: ComponentNodeType[] = problem.layer2_components.map((c) => ({
      id: c.id,
      type: "component",
      position: positions.get(c.id) ?? { x: 0, y: 0 },
      data: { label: c.name, type: c.type, description: c.description },
    }));
    const es: Edge[] = problem.layer3_answer.edges.map((e, i) => ({
      id: `answer-${i}-${e.from}-${e.to}`,
      source: e.from,
      target: e.to,
      className: "edge-correct",
      markerEnd: { type: MarkerType.ArrowClosed, color: "#4ade80" },
    }));
    return { nodes: ns, edges: es };
  }, [problem]);

  if (!open) return null;

  // Context tĩnh cho ComponentNode: root cố định = root đáp án, không cho đổi.
  const ctxValue = {
    rootId: problem.layer3_answer.root,
    setRootId: () => {
      /* read-only trong modal */
    },
    score: null,
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        style={{ width: "min(1280px, 96vw)", height: "92vh", maxHeight: "92vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>Thiết kế đúng (đáp án)</h2>
            <p
              style={{
                fontSize: 13,
                color: "var(--color-muted)",
                marginTop: 2,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: 900,
              }}
              title={problem.layer1_problem}
            >
              {problem.layer1_problem}
            </p>
          </div>
          <button className="btn" onClick={onClose}>
            Đóng
          </button>
        </div>

        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.7fr) minmax(320px, 0.9fr)",
          }}
        >
          <div style={{ position: "relative", minHeight: 0, borderRight: "1px solid var(--color-border)" }}>
            <div
              style={{
                position: "absolute",
                top: 12,
                left: 12,
                zIndex: 10,
                padding: "6px 10px",
                borderRadius: 8,
                background: "rgba(74, 222, 128, 0.12)",
                border: "1px solid var(--color-success)",
                color: "var(--color-success)",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              Read-only · Root viền vàng · Edge xanh = thứ tự đúng
            </div>

            <GraphContext.Provider value={ctxValue}>
              <ReactFlowProvider>
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  nodeTypes={nodeTypes}
                  connectionMode={ConnectionMode.Loose}
                  fitView
                  fitViewOptions={{ padding: 0.2 }}
                  nodesDraggable
                  nodesConnectable={false}
                  edgesFocusable={false}
                  elementsSelectable={false}
                  proOptions={{ hideAttribution: true }}
                >
                  <Background gap={24} size={1} color="#1f2a4d" />
                  <Controls position="bottom-right" showInteractive={false} />
                  <MiniMap
                    pannable
                    zoomable
                    nodeColor={(n: Node) =>
                      n.id === problem.layer3_answer.root ? "#facc15" : "#4ade80"
                    }
                    maskColor="rgba(11, 16, 32, 0.6)"
                  />
                </ReactFlow>
              </ReactFlowProvider>
            </GraphContext.Provider>
          </div>

          <aside
            style={{
              minHeight: 0,
              overflow: "auto",
              padding: 20,
              background: "rgba(10, 15, 37, 0.75)",
            }}
          >
            <div
              style={{
                fontSize: 12,
                color: "var(--color-muted)",
                fontWeight: 700,
                letterSpacing: 0.5,
                textTransform: "uppercase",
              }}
            >
              Diễn giải chi tiết
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginTop: 8 }}>
              Lời giải bằng text
            </h3>
            <p
              style={{
                marginTop: 12,
                whiteSpace: "pre-wrap",
                lineHeight: 1.8,
                color: "var(--color-text)",
                fontSize: 14,
              }}
            >
              {problem.layer4_explanation?.detailed_text?.trim() ||
                "Đề bài này chưa có layer4_explanation.detailed_text. Anh có thể import schema mới để xem phần diễn giải chi tiết bên cạnh đáp án đồ thị."}
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
