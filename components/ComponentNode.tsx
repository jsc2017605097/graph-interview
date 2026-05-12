"use client";

import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { useGraphContext } from "./GraphContext";
import type { ComponentType } from "@/lib/types";

export interface ComponentNodeData {
  label: string;
  type: ComponentType;
  description?: string;
  [key: string]: unknown;
}

export type ComponentNodeType = Node<ComponentNodeData, "component">;

// Bảng màu cho từng loại component. Phase sau có thể đổi shape theo type.
const TYPE_STYLES: Record<ComponentType, { bg: string; border: string; label: string }> = {
  client: { bg: "#1e3a8a", border: "#60a5fa", label: "Client" },
  proxy: { bg: "#5b21b6", border: "#a78bfa", label: "Proxy" },
  server: { bg: "#14532d", border: "#4ade80", label: "Server" },
  cache: { bg: "#854d0e", border: "#fbbf24", label: "Cache" },
  database: { bg: "#1e40af", border: "#3b82f6", label: "Database" },
  queue: { bg: "#9a3412", border: "#fb923c", label: "Queue" },
  storage: { bg: "#374151", border: "#9ca3af", label: "Storage" },
  service: { bg: "#0e7490", border: "#22d3ee", label: "Service" },
  cdn: { bg: "#9d174d", border: "#f472b6", label: "CDN" },
  auth: { bg: "#7f1d1d", border: "#f87171", label: "Auth" },
  monitor: { bg: "#115e59", border: "#2dd4bf", label: "Monitor" },
  other: { bg: "#334155", border: "#94a3b8", label: "Other" },
};

export function ComponentNode({ id, data, selected }: NodeProps<ComponentNodeType>) {
  const { rootId, setRootId } = useGraphContext();
  const isRoot = rootId === id;
  const style = TYPE_STYLES[data.type] ?? TYPE_STYLES.other;

  return (
    <div
      style={{
        background: style.bg,
        borderColor: isRoot ? "#facc15" : selected ? "#fff" : style.border,
        borderWidth: isRoot ? 3 : 2,
        borderStyle: "solid",
        borderRadius: 12,
        padding: "10px 16px",
        minWidth: 160,
        maxWidth: 220,
        color: "#fff",
        boxShadow: isRoot
          ? "0 0 0 4px rgba(250, 204, 21, 0.18), 0 6px 18px rgba(0,0,0,0.35)"
          : "0 4px 12px rgba(0,0,0,0.35)",
        textAlign: "center",
        position: "relative",
      }}
      title={data.description ?? ""}
    >
      {/* 4 handle: vừa source vừa target để có thể kéo nối từ mọi hướng */}
      <Handle type="target" position={Position.Top} id="t" style={handleStyle} />
      <Handle type="source" position={Position.Bottom} id="b" style={handleStyle} />
      <Handle type="target" position={Position.Left} id="l" style={handleStyle} />
      <Handle type="source" position={Position.Right} id="r" style={handleStyle} />

      {/* Badge type góc trái */}
      <div
        style={{
          position: "absolute",
          top: -10,
          left: 10,
          background: style.border,
          color: "#0b1020",
          fontSize: 10,
          fontWeight: 700,
          padding: "2px 8px",
          borderRadius: 999,
          letterSpacing: 0.3,
        }}
      >
        {style.label}
      </div>

      {/* Nút set làm root, góc phải */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setRootId(id);
        }}
        title={isRoot ? "Đây là root" : "Đặt làm root"}
        style={{
          position: "absolute",
          top: -12,
          right: 8,
          width: 24,
          height: 24,
          borderRadius: "50%",
          border: "none",
          background: isRoot ? "#facc15" : "#1a2244",
          color: isRoot ? "#0b1020" : "#facc15",
          fontSize: 14,
          fontWeight: 700,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
        }}
      >
        ★
      </button>

      <div style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3 }}>
        {data.label}
      </div>
      {isRoot && (
        <div style={{ fontSize: 10, opacity: 0.85, marginTop: 4, color: "#facc15" }}>
          ROOT
        </div>
      )}
    </div>
  );
}

const handleStyle = {
  width: 10,
  height: 10,
  background: "#8aa0ff",
  border: "2px solid #0b1020",
};
