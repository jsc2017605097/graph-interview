"use client";

import { useState } from "react";
import { parseProblem } from "@/lib/validate";
import { SAMPLE_PROBLEM } from "@/lib/sample";
import type { InterviewProblem, ValidationError } from "@/lib/types";

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (problem: InterviewProblem) => void;
}

export function ImportModal({ open, onClose, onImport }: ImportModalProps) {
  const [raw, setRaw] = useState("");
  const [errors, setErrors] = useState<ValidationError[]>([]);

  if (!open) return null;

  const handleImport = () => {
    const result = parseProblem(raw);
    if (result.errors) {
      setErrors(result.errors);
      return;
    }
    setErrors([]);
    onImport(result.data);
    onClose();
    setRaw("");
  };

  const handleUseSample = () => {
    onImport(SAMPLE_PROBLEM);
    onClose();
    setRaw("");
    setErrors([]);
  };

  const handlePasteSample = () => {
    setRaw(JSON.stringify(SAMPLE_PROBLEM, null, 2));
    setErrors([]);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>Import dữ liệu đề bài</h2>
            <p style={{ fontSize: 13, color: "var(--color-muted)", marginTop: 2 }}>
              Dán JSON được AI sinh ra vào ô bên dưới rồi bấm "Import". Hệ thống hỗ trợ
              cả schema cũ 3 tầng và schema mới có thêm layer 4 cho lời giải chi tiết.
            </p>
          </div>
          <button className="btn" onClick={onClose}>
            Đóng
          </button>
        </div>

        <div className="modal-body">
          <textarea
            className="code"
            placeholder='{ "layer1_problem": "...", "layer2_components": [...], "layer3_answer": { "root": "...", "edges": [...] }, "layer4_explanation": { "detailed_text": "..." } }'
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
          />

          {errors.length > 0 && (
            <div
              style={{
                marginTop: 12,
                padding: 12,
                borderRadius: 8,
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid var(--color-danger)",
                color: "#fecaca",
                fontSize: 13,
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: 6 }}>
                Phát hiện {errors.length} lỗi:
              </div>
              <ul style={{ paddingLeft: 18, lineHeight: 1.6 }}>
                {errors.map((e, i) => (
                  <li key={i}>
                    <code>{e.field}</code>: {e.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn" onClick={handlePasteSample}>
            Dán JSON mẫu
          </button>
          <button className="btn" onClick={handleUseSample}>
            Dùng đề mẫu luôn
          </button>
          <button className="btn btn-primary" onClick={handleImport} disabled={!raw.trim()}>
            Import
          </button>
        </div>
      </div>
    </div>
  );
}
