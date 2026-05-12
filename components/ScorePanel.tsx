"use client";

import type { InterviewComponent, ScoreResult } from "@/lib/types";

interface ScorePanelProps {
  score: ScoreResult;
  components: InterviewComponent[];
  onClose: () => void;
  onShowAnswer: () => void;
}

export function ScorePanel({ score, components, onClose, onShowAnswer }: ScorePanelProps) {
  const nameOf = (id: string) =>
    components.find((c) => c.id === id)?.name ?? id;

  return (
    <div
      className="panel"
      style={{
        position: "absolute",
        right: 16,
        top: 80,
        width: 360,
        zIndex: 20,
        boxShadow: "0 12px 32px rgba(0,0,0,0.5)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ fontWeight: 700, fontSize: 16 }}>Kết quả chấm điểm</h3>
        <button className="btn" style={{ padding: "4px 10px" }} onClick={onClose}>
          ×
        </button>
      </div>

      <div
        style={{
          marginTop: 12,
          padding: 12,
          borderRadius: 12,
          background: score.perfect
            ? "linear-gradient(135deg, rgba(74,222,128,0.2), rgba(34,197,94,0.1))"
            : "var(--color-panel-2)",
          border: `1px solid ${score.perfect ? "var(--color-success)" : "var(--color-border)"}`,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 48,
            fontWeight: 800,
            color: score.perfect
              ? "var(--color-success)"
              : score.score >= 70
                ? "var(--color-accent)"
                : score.score >= 40
                  ? "var(--color-warn)"
                  : "var(--color-danger)",
            lineHeight: 1,
          }}
        >
          {score.score}
        </div>
        <div style={{ fontSize: 12, color: "var(--color-muted)", marginTop: 4 }}>
          / 100 điểm
        </div>
        {score.perfect && (
          <div style={{ marginTop: 8, color: "var(--color-success)", fontWeight: 600 }}>
            Hoàn hảo!
          </div>
        )}
      </div>

      <div style={{ marginTop: 12, fontSize: 13, lineHeight: 1.7 }}>
        <Row
          color={score.rootMatch ? "var(--color-success)" : "var(--color-danger)"}
          label="Root"
          value={score.rootMatch ? "Đúng" : "Sai"}
        />
        <Row color="var(--color-success)" label="Edge đúng" value={String(score.correctEdges.length)} />
        <Row color="var(--color-warn)" label="Edge còn thiếu" value={String(score.missingEdges.length)} />
        <Row color="var(--color-danger)" label="Edge thừa" value={String(score.extraEdges.length)} />
      </div>

      <button
        className="btn"
        onClick={onShowAnswer}
        style={{
          marginTop: 12,
          width: "100%",
          justifyContent: "center",
          borderColor: "var(--color-success)",
          color: "var(--color-success)",
        }}
      >
        Xem thiết kế đúng
      </button>

      {score.missingEdges.length > 0 && (
        <details style={{ marginTop: 12 }}>
          <summary style={{ cursor: "pointer", color: "var(--color-warn)", fontWeight: 600 }}>
            Xem các edge còn thiếu ({score.missingEdges.length})
          </summary>
          <ul style={{ paddingLeft: 18, marginTop: 6, fontSize: 12, color: "var(--color-muted)" }}>
            {score.missingEdges.map((e, i) => (
              <li key={i}>
                {nameOf(e.from)} <span style={{ color: "var(--color-warn)" }}>→</span> {nameOf(e.to)}
              </li>
            ))}
          </ul>
        </details>
      )}

      {score.extraEdges.length > 0 && (
        <details style={{ marginTop: 8 }}>
          <summary style={{ cursor: "pointer", color: "var(--color-danger)", fontWeight: 600 }}>
            Xem các edge thừa ({score.extraEdges.length})
          </summary>
          <ul style={{ paddingLeft: 18, marginTop: 6, fontSize: 12, color: "var(--color-muted)" }}>
            {score.extraEdges.map((e, i) => (
              <li key={i}>
                {nameOf(e.from)} <span style={{ color: "var(--color-danger)" }}>→</span> {nameOf(e.to)}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Row({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <span style={{ color: "var(--color-muted)" }}>{label}</span>
      <span style={{ color, fontWeight: 700 }}>{value}</span>
    </div>
  );
}
