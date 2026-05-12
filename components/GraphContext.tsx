"use client";

import { createContext, useContext } from "react";
import type { ScoreResult } from "@/lib/types";

/**
 * Context dùng để chia sẻ state giữa <GraphCanvas /> và các custom node
 * (ComponentNode) - vì React Flow node nhận data qua prop `data`, dùng context
 * tránh phải truyền callback qua data (gây re-create node mỗi render).
 */
export interface GraphContextValue {
  rootId: string | null;
  setRootId: (id: string) => void;
  /** kết quả chấm điểm hiện tại (null khi chưa chấm), để node biết tô màu */
  score: ScoreResult | null;
}

export const GraphContext = createContext<GraphContextValue | null>(null);

export function useGraphContext(): GraphContextValue {
  const ctx = useContext(GraphContext);
  if (!ctx) {
    throw new Error("useGraphContext phải được dùng bên trong <GraphContext.Provider>");
  }
  return ctx;
}
