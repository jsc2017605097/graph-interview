"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ReactFlowProvider,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  MarkerType,
  type Connection,
  type Edge,
  type EdgeChange,
  type NodeChange,
} from "@xyflow/react";
import { GraphCanvas } from "@/components/GraphCanvas";
import { PromptModal } from "@/components/PromptModal";
import { ImportModal } from "@/components/ImportModal";
import { ScorePanel } from "@/components/ScorePanel";
import { AnswerModal } from "@/components/AnswerModal";
import type { ComponentNodeType } from "@/components/ComponentNode";
import { scoreGraph } from "@/lib/scoring";
import type { InterviewEdge, InterviewProblem, ScoreResult } from "@/lib/types";

const STORAGE_KEY = "graphinterview.problem.v1";
const HISTORY_LIMIT = 50;

interface Snapshot {
  edges: Edge[];
  rootId: string | null;
}

export default function HomePage() {
  const [problem, setProblem] = useState<InterviewProblem | null>(null);
  const [nodes, setNodes] = useState<ComponentNodeType[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [rootId, setRootIdInternal] = useState<string | null>(null);
  const [score, setScore] = useState<ScoreResult | null>(null);

  // Undo / redo stacks. Mỗi snapshot lưu (edges, rootId) - không lưu node
  // positions vì di chuyển node không phải hành động "logic".
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [future, setFuture] = useState<Snapshot[]>([]);

  const [resetNonce, setResetNonce] = useState(0);

  const [promptOpen, setPromptOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [answerOpen, setAnswerOpen] = useState(false);

  // ---------- Persist problem qua localStorage ----------
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setProblem(JSON.parse(raw) as InterviewProblem);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (problem) localStorage.setItem(STORAGE_KEY, JSON.stringify(problem));
  }, [problem]);

  // ---------- Sinh node từ problem (random vị trí mỗi lần đổi đề/reset) ----------
  useEffect(() => {
    if (!problem) {
      setNodes([]);
      setEdges([]);
      setRootIdInternal(null);
      setScore(null);
      setHistory([]);
      setFuture([]);
      return;
    }
    const newNodes: ComponentNodeType[] = problem.layer2_components.map(
      (c, i) => {
        const cols = Math.ceil(Math.sqrt(problem.layer2_components.length));
        const col = i % cols;
        const row = Math.floor(i / cols);
        const baseX = 120 + col * 280 + (Math.random() - 0.5) * 120;
        const baseY = 100 + row * 200 + (Math.random() - 0.5) * 100;
        return {
          id: c.id,
          type: "component",
          position: { x: baseX, y: baseY },
          data: { label: c.name, type: c.type, description: c.description },
        };
      }
    );
    setNodes(newNodes);
    setEdges([]);
    setRootIdInternal(null);
    setScore(null);
    setHistory([]);
    setFuture([]);
  }, [problem, resetNonce]);

  // ---------- History ----------
  const recordHistory = useCallback(() => {
    setHistory((h) => {
      const snapshot: Snapshot = {
        edges: edges.map((e) => ({ ...e })),
        rootId,
      };
      const next = [...h, snapshot];
      if (next.length > HISTORY_LIMIT) next.shift();
      return next;
    });
    setFuture([]);
  }, [edges, rootId]);

  const undo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const last = h[h.length - 1];
      const current: Snapshot = { edges: edges.map((e) => ({ ...e })), rootId };
      setFuture((f) => [current, ...f].slice(0, HISTORY_LIMIT));
      setEdges(last.edges);
      setRootIdInternal(last.rootId);
      setScore(null);
      return h.slice(0, -1);
    });
  }, [edges, rootId]);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      const current: Snapshot = { edges: edges.map((e) => ({ ...e })), rootId };
      setHistory((h) => {
        const r = [...h, current];
        if (r.length > HISTORY_LIMIT) r.shift();
        return r;
      });
      setEdges(next.edges);
      setRootIdInternal(next.rootId);
      setScore(null);
      return f.slice(1);
    });
  }, [edges, rootId]);

  // Phím tắt: Ctrl/Cmd + Z = undo, Ctrl+Y hoặc Ctrl+Shift+Z = redo.
  // Bỏ qua khi user đang gõ trong input/textarea (vd modal Import data).
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }
      const meta = e.ctrlKey || e.metaKey;
      if (!meta) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [undo, redo]);

  // ---------- Mutation handlers (đều ghi history trước khi đổi state) ----------
  const setRootId = useCallback(
    (id: string) => {
      if (id === rootId) return;
      recordHistory();
      setRootIdInternal(id);
      setScore(null);
    },
    [rootId, recordHistory]
  );

  const onConnect = useCallback(
    (params: Connection) => {
      if (!params.source || !params.target) return;
      if (params.source === params.target) return; // không self-loop
      if (
        edges.some(
          (e) => e.source === params.source && e.target === params.target
        )
      ) {
        return; // không tạo cạnh trùng
      }
      recordHistory();
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            id: `${params.source}-${params.target}-${Date.now()}`,
            markerEnd: { type: MarkerType.ArrowClosed, color: "#8aa0ff" },
          },
          eds
        )
      );
      setScore(null);
    },
    [edges, recordHistory]
  );

  const onNodesChange = useCallback(
    (changes: NodeChange<ComponentNodeType>[]) => {
      setNodes((ns) => applyNodeChanges(changes, ns));
    },
    []
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      // Ghi history KHI có thao tác xoá edge (mọi thay đổi visual khác bỏ qua)
      const hasRemove = changes.some((c) => c.type === "remove");
      if (hasRemove) {
        recordHistory();
        setScore(null);
      }
      setEdges((eds) => applyEdgeChanges(changes, eds));
    },
    [recordHistory]
  );

  // ---------- Action buttons ----------
  const handleImport = useCallback((p: InterviewProblem) => {
    setProblem(p);
    setResetNonce((n) => n + 1);
  }, []);

  const handleReset = useCallback(() => {
    setResetNonce((n) => n + 1);
  }, []);

  const handleClear = useCallback(() => {
    setProblem(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const handleScore = useCallback(() => {
    if (!problem) return;
    const userEdges: InterviewEdge[] = edges.map((e) => ({
      from: e.source,
      to: e.target,
    }));
    const result = scoreGraph(rootId, userEdges, problem.layer3_answer);
    setScore(result);
  }, [problem, rootId, edges]);

  // ---------- Render ----------
  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <header
        style={{
          height: 56,
          flexShrink: 0,
          borderBottom: "1px solid var(--color-border)",
          background: "var(--color-panel)",
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          gap: 12,
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: "linear-gradient(135deg, #6c8cff, #4ade80)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
              fontWeight: 800,
              color: "#0b1020",
            }}
          >
            G
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Graph Interview</div>
            <div style={{ fontSize: 11, color: "var(--color-muted)" }}>
              Luyện phỏng vấn bằng đồ thị
            </div>
          </div>
        </div>

        <div style={{ flex: 1 }} />

        <button className="btn" onClick={() => setPromptOpen(true)}>
          Lấy prompt
        </button>
        <button className="btn btn-primary" onClick={() => setImportOpen(true)}>
          Import data
        </button>

        {problem && (
          <>
            <div style={{ width: 1, height: 24, background: "var(--color-border)" }} />

            <button
              className="btn"
              onClick={undo}
              disabled={history.length === 0}
              title="Hoàn tác bước trước (Ctrl+Z)"
              style={{ opacity: history.length === 0 ? 0.4 : 1 }}
            >
              ↶ Undo
              <span style={{ fontSize: 10, color: "var(--color-muted)", marginLeft: 4 }}>
                Ctrl+Z
              </span>
            </button>
            <button
              className="btn"
              onClick={redo}
              disabled={future.length === 0}
              title="Làm lại (Ctrl+Y)"
              style={{ opacity: future.length === 0 ? 0.4 : 1 }}
            >
              ↷ Redo
            </button>

            <div style={{ width: 1, height: 24, background: "var(--color-border)" }} />

            <button
              className="btn"
              onClick={handleReset}
              title="Xoá edge + root, random lại vị trí"
            >
              Reset canvas
            </button>
            <button
              className="btn btn-success"
              onClick={handleScore}
              disabled={!rootId || edges.length === 0}
              title={!rootId ? "Chọn root trước (★ trên node)" : "Chấm điểm"}
            >
              Chấm điểm
            </button>
            <button
              className="btn"
              onClick={() => setAnswerOpen(true)}
              title="Xem thiết kế đúng (đáp án)"
              style={{ borderColor: "var(--color-success)", color: "var(--color-success)" }}
            >
              Xem đáp án
            </button>
            <button
              className="btn btn-danger"
              onClick={handleClear}
              title="Xoá toàn bộ đề bài"
            >
              Xoá đề
            </button>
          </>
        )}
      </header>

      <main style={{ flex: 1, position: "relative", minHeight: 0 }}>
        {!problem && (
          <EmptyState
            onOpenImport={() => setImportOpen(true)}
            onOpenPrompt={() => setPromptOpen(true)}
          />
        )}

        {problem && (
          <>
            <ProblemBanner
              problem={problem}
              rootId={rootId}
              edgeCount={edges.length}
            />
            <ReactFlowProvider>
              <GraphCanvas
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                rootId={rootId}
                onRootChange={setRootId}
                score={score}
              />
            </ReactFlowProvider>
            {score && (
              <ScorePanel
                score={score}
                components={problem.layer2_components}
                onClose={() => setScore(null)}
                onShowAnswer={() => setAnswerOpen(true)}
              />
            )}
          </>
        )}
      </main>

      <PromptModal open={promptOpen} onClose={() => setPromptOpen(false)} />
      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImport}
      />
      {problem && (
        <AnswerModal
          open={answerOpen}
          problem={problem}
          onClose={() => setAnswerOpen(false)}
        />
      )}
    </div>
  );
}

// ---------- Sub-components ----------

function EmptyState({
  onOpenPrompt,
  onOpenImport,
}: {
  onOpenPrompt: () => void;
  onOpenImport: () => void;
}) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        textAlign: "center",
        padding: 24,
      }}
    >
      <div className="panel" style={{ maxWidth: 640, padding: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>
          Chào mừng tới Graph Interview
        </h1>
        <p style={{ color: "var(--color-muted)", lineHeight: 1.6, marginBottom: 20 }}>
          Luyện phỏng vấn theo hướng <b>thiết kế hệ thống</b>,{" "}
          <b>giải quyết vấn đề</b>,<b> debug</b>. Không trắc nghiệm — bạn sẽ{" "}
          <b>kéo thả</b> các component để ráp lại kiến trúc / luồng giải đúng.
        </p>

        <ol
          style={{
            textAlign: "left",
            color: "var(--color-muted)",
            paddingLeft: 22,
            lineHeight: 1.8,
            marginBottom: 20,
          }}
        >
          <li>
            Bấm <b>Lấy prompt</b> → chọn loại đề → <b>Copy</b> prompt.
          </li>
          <li>
            Dán prompt vào ChatGPT / Claude / Google AI Studio để lấy JSON đề bài.
          </li>
          <li>
            Bấm <b>Import data</b> → dán JSON → bắt đầu kéo thả.
          </li>
          <li>
            Chọn <b>root</b> (bấm ★ trên node), kéo nối các node theo thứ tự, rồi
            bấm <b>Chấm điểm</b>. Bấm sai? <b>Ctrl+Z</b> để hoàn tác.
          </li>
        </ol>

        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
          <button className="btn" onClick={onOpenPrompt}>
            Lấy prompt
          </button>
          <button className="btn btn-primary" onClick={onOpenImport}>
            Import data / Dùng đề mẫu
          </button>
        </div>
      </div>
    </div>
  );
}

function ProblemBanner({
  problem,
  rootId,
  edgeCount,
}: {
  problem: InterviewProblem;
  rootId: string | null;
  edgeCount: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: 16,
        top: 16,
        right: 16,
        maxWidth: 720,
        zIndex: 5,
        pointerEvents: "none",
      }}
    >
      <div
        className="panel"
        style={{
          padding: "10px 14px",
          background: "rgba(18, 24, 48, 0.85)",
          backdropFilter: "blur(8px)",
          pointerEvents: "auto",
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: "var(--color-muted)",
            fontWeight: 600,
            letterSpacing: 0.5,
          }}
        >
          ĐỀ BÀI
        </div>
        <div style={{ fontSize: 14, lineHeight: 1.5, marginTop: 2 }}>
          {problem.layer1_problem}
        </div>
        <div
          style={{
            display: "flex",
            gap: 14,
            fontSize: 11,
            color: "var(--color-muted)",
            marginTop: 8,
          }}
        >
          <span>{problem.layer2_components.length} component</span>
          <span>•</span>
          <span>
            Root:{" "}
            {rootId ? <b style={{ color: "#facc15" }}>{rootId}</b> : "chưa chọn"}
          </span>
          <span>•</span>
          <span>Edge user vẽ: {edgeCount}</span>
        </div>
      </div>
    </div>
  );
}
