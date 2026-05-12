"use client";

import { useEffect, useState } from "react";

interface PromptMeta {
  id: string;
  title: string;
  description: string;
}

interface PromptModalProps {
  open: boolean;
  onClose: () => void;
}

export function PromptModal({ open, onClose }: PromptModalProps) {
  const [list, setList] = useState<PromptMeta[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fullPrompt, setFullPrompt] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load list khi mở modal lần đầu
  useEffect(() => {
    if (!open || list.length > 0) return;
    fetch("/api/prompts")
      .then((r) => r.json())
      .then((data) => setList(data.prompts ?? []))
      .catch(() => setList([]));
  }, [open, list.length]);

  // Khi chọn 1 prompt -> fetch full
  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    setCopied(false);
    fetch(`/api/prompts/${selectedId}`)
      .then((r) => r.json())
      .then((data) => setFullPrompt(data.prompt?.prompt ?? ""))
      .finally(() => setLoading(false));
  }, [selectedId]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>Lấy prompt cho AI</h2>
            <p style={{ fontSize: 13, color: "var(--color-muted)", marginTop: 2 }}>
              Chọn dạng đề muốn luyện, copy prompt và dán vào ChatGPT / Claude / Google AI
              Studio để lấy JSON. Sau đó nhập lại qua nút "Import data".
            </p>
          </div>
          <button className="btn" onClick={onClose}>
            Đóng
          </button>
        </div>

        <div className="modal-body" style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {list.length === 0 && <div style={{ color: "var(--color-muted)" }}>Đang tải...</div>}
            {list.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                style={{
                  textAlign: "left",
                  padding: "10px 12px",
                  border: "1px solid var(--color-border)",
                  borderRadius: 8,
                  background: selectedId === p.id ? "var(--color-panel-2)" : "transparent",
                  color: "var(--color-text)",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 14 }}>{p.title}</div>
                <div style={{ fontSize: 12, color: "var(--color-muted)", marginTop: 4 }}>
                  {p.description}
                </div>
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
            {!selectedId && (
              <div style={{ color: "var(--color-muted)" }}>
                ← Chọn 1 loại đề ở cột bên trái.
              </div>
            )}
            {selectedId && loading && <div>Đang tải prompt...</div>}
            {selectedId && !loading && (
              <>
                <pre className="code">{fullPrompt}</pre>
                <button
                  className={copied ? "btn btn-success" : "btn btn-primary"}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(fullPrompt);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    } catch {
                      // fallback: chọn text trong pre
                    }
                  }}
                >
                  {copied ? "Đã copy ✓" : "Copy prompt"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
