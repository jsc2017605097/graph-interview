import type { InterviewProblem } from "./types";

/**
 * Tính layout cho đồ thị đáp án theo từng tầng (layered layout).
 *
 * Thuật toán:
 * 1. Topological sort các component (đồ thị đáp án là DAG theo schema).
 * 2. Với mỗi node, rank = longest path từ bất kỳ source nào tới nó
 *    -> đảm bảo mọi edge chỉ đi xuống, không có edge ngược / ngang gây rối.
 * 3. Node không reachable theo edges -> nhóm vào rank cuối cùng để không bị mất.
 * 4. Mỗi rank: dàn ngang đều nhau quanh trục giữa.
 */
export function computeAnswerLayout(
  problem: InterviewProblem
): Map<string, { x: number; y: number }> {
  const components = problem.layer2_components;
  const edges = problem.layer3_answer.edges;

  // Adjacency list children + in-degree
  const children = new Map<string, string[]>();
  const inDegree = new Map<string, number>();
  components.forEach((c) => {
    children.set(c.id, []);
    inDegree.set(c.id, 0);
  });
  edges.forEach((e) => {
    if (children.has(e.from) && inDegree.has(e.to)) {
      children.get(e.from)!.push(e.to);
      inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
    }
  });

  // Topological sort (Kahn). Nếu có chu trình (không nên xảy ra theo schema),
  // các node còn lại sẽ được nối thêm vào cuối với rank = max + 1.
  const sorted: string[] = [];
  const ready: string[] = [];
  inDegree.forEach((d, id) => {
    if (d === 0) ready.push(id);
  });
  // Đảm bảo root xuất hiện trước trong các source -> rank 0 ổn định
  const rootId = problem.layer3_answer.root;
  ready.sort((a, b) => (a === rootId ? -1 : b === rootId ? 1 : 0));

  const localIn = new Map(inDegree);
  while (ready.length > 0) {
    const id = ready.shift()!;
    sorted.push(id);
    (children.get(id) ?? []).forEach((c) => {
      const d = (localIn.get(c) ?? 0) - 1;
      localIn.set(c, d);
      if (d === 0) ready.push(c);
    });
  }

  // Rank = longest path từ source. Khởi tạo rank của các source = 0
  // (root chắc chắn nằm trong nhóm này theo schema vì không có edge -> root).
  const rank = new Map<string, number>();
  components.forEach((c) => rank.set(c.id, 0));
  sorted.forEach((id) => {
    const r = rank.get(id) ?? 0;
    (children.get(id) ?? []).forEach((c) => {
      const cr = rank.get(c) ?? 0;
      if (r + 1 > cr) rank.set(c, r + 1);
    });
  });

  // Node không xuất hiện trong sorted -> bị cycle (lỗi schema), dồn cuối
  const maxRankBase = sorted.length
    ? Math.max(...Array.from(rank.values()))
    : 0;
  components.forEach((c) => {
    if (!sorted.includes(c.id)) rank.set(c.id, maxRankBase + 1);
  });

  // Group theo rank
  const byRank = new Map<number, string[]>();
  rank.forEach((r, id) => {
    if (!byRank.has(r)) byRank.set(r, []);
    byRank.get(r)!.push(id);
  });

  // Sắp xếp các node cùng rank theo trung bình rank của cha
  // -> giảm crossing, để node con đứng gần cha.
  const parents = new Map<string, string[]>();
  components.forEach((c) => parents.set(c.id, []));
  edges.forEach((e) => {
    if (parents.has(e.to) && children.has(e.from)) {
      parents.get(e.to)!.push(e.from);
    }
  });

  // Tính order trong rank lần lượt từ rank 0
  const orderInRank = new Map<string, number>();
  const sortedRanks = Array.from(byRank.keys()).sort((a, b) => a - b);
  sortedRanks.forEach((r) => {
    const ids = byRank.get(r)!;
    if (r === 0) {
      // Root đứng đầu, các source khác đứng sau
      ids.sort((a, b) =>
        a === rootId ? -1 : b === rootId ? 1 : a.localeCompare(b)
      );
    } else {
      ids.sort((a, b) => {
        const meanParentOrder = (id: string) => {
          const ps = parents.get(id) ?? [];
          if (ps.length === 0) return Number.MAX_SAFE_INTEGER;
          const sum = ps.reduce(
            (s, p) => s + (orderInRank.get(p) ?? 0),
            0
          );
          return sum / ps.length;
        };
        return meanParentOrder(a) - meanParentOrder(b);
      });
    }
    ids.forEach((id, i) => orderInRank.set(id, i));
  });

  // Sinh toạ độ
  const X_GAP = 260;
  const Y_GAP = 180;
  const positions = new Map<string, { x: number; y: number }>();
  byRank.forEach((ids, r) => {
    const n = ids.length;
    ids.forEach((id, i) => {
      const x = (i - (n - 1) / 2) * X_GAP;
      const y = r * Y_GAP;
      positions.set(id, { x, y });
    });
  });

  return positions;
}
