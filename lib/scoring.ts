import type { InterviewAnswer, InterviewEdge, ScoreResult } from "./types";

/**
 * So sánh đồ thị user dựng được với đáp án.
 * Phase 1: so khớp tuyệt đối tập edge (không quan tâm thứ tự xuất hiện).
 *
 * Điểm = (số edge đúng / max(số edge đáp án, số edge user)) * 100
 *   - Trừ thêm 10 điểm nếu root sai (tối thiểu 0).
 *   - Perfect = 100 điểm và root đúng.
 */
export function scoreGraph(
  userRoot: string | null,
  userEdges: InterviewEdge[],
  answer: InterviewAnswer
): ScoreResult {
  const answerSet = new Set(answer.edges.map(edgeKey));
  const userSet = new Set(userEdges.map(edgeKey));

  const correctEdges: InterviewEdge[] = [];
  const extraEdges: InterviewEdge[] = [];
  const missingEdges: InterviewEdge[] = [];

  userEdges.forEach((e) => {
    if (answerSet.has(edgeKey(e))) correctEdges.push(e);
    else extraEdges.push(e);
  });

  answer.edges.forEach((e) => {
    if (!userSet.has(edgeKey(e))) missingEdges.push(e);
  });

  const rootMatch = userRoot === answer.root;

  const denom = Math.max(answer.edges.length, userEdges.length, 1);
  let score = (correctEdges.length / denom) * 100;
  if (!rootMatch) score = Math.max(0, score - 10);
  score = Math.round(score);

  const perfect = score === 100 && rootMatch && extraEdges.length === 0 && missingEdges.length === 0;

  return {
    rootMatch,
    correctEdges,
    missingEdges,
    extraEdges,
    score,
    perfect,
  };
}

function edgeKey(e: InterviewEdge): string {
  return `${e.from}->${e.to}`;
}
