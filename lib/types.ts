// ---------------------------------------------------------------------------
// Kiểu dữ liệu chung cho toàn bộ webapp
// 1 đề bài có 3 tầng:
//   - layer1_problem:     đề bài (string)
//   - layer2_components:  danh sách component (có schema cố định)
//   - layer3_answer:      đáp án dạng đồ thị có hướng (root + edges)
// ---------------------------------------------------------------------------

export type ComponentType =
  | "client"
  | "proxy"
  | "server"
  | "cache"
  | "database"
  | "queue"
  | "storage"
  | "service"
  | "cdn"
  | "auth"
  | "monitor"
  | "other";

export interface InterviewComponent {
  /** id duy nhất trong phạm vi 1 đề bài (vd: "lb", "api", "db") */
  id: string;
  /** tên hiển thị trên node (vd: "Load Balancer") */
  name: string;
  /** loại component, dùng để tô màu / chọn shape sau này */
  type: ComponentType;
  /** mô tả ngắn, optional, hiển thị tooltip */
  description?: string;
}

export interface InterviewEdge {
  from: string;
  to: string;
}

export interface InterviewAnswer {
  /** id của component được coi là gốc */
  root: string;
  /** các cạnh có hướng từ from -> to */
  edges: InterviewEdge[];
}

export interface InterviewProblem {
  layer1_problem: string;
  layer2_components: InterviewComponent[];
  layer3_answer: InterviewAnswer;
}

// ---------------------------------------------------------------------------
// Kết quả validate / chấm điểm
// ---------------------------------------------------------------------------

export interface ValidationError {
  field: string;
  message: string;
}

export interface ScoreResult {
  /** root có khớp không */
  rootMatch: boolean;
  /** số edge đúng */
  correctEdges: InterviewEdge[];
  /** edge user thiếu so với đáp án */
  missingEdges: InterviewEdge[];
  /** edge user thừa (không có trong đáp án) */
  extraEdges: InterviewEdge[];
  /** điểm % (0..100) */
  score: number;
  /** đã đạt 100% chưa */
  perfect: boolean;
}
