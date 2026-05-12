import type { InterviewProblem } from "./types";

/**
 * 1 đề bài mẫu kèm sẵn để user có thể bấm "Dùng đề mẫu" mà không cần qua AI.
 * Dùng để demo + test luồng kéo thả.
 */
export const SAMPLE_PROBLEM: InterviewProblem = {
  layer1_problem:
    "Thiết kế hệ thống rút gọn URL (URL shortener) chịu tải 10.000 request/s, đảm bảo redirect nhanh và bền vững dữ liệu.",
  layer2_components: [
    { id: "client", name: "Client / Browser", type: "client", description: "Trình duyệt người dùng cuối." },
    { id: "cdn", name: "CDN", type: "cdn", description: "Cache redirect ở edge cho các URL hot." },
    { id: "lb", name: "Load Balancer", type: "proxy", description: "Phân tải traffic giữa các API server." },
    { id: "api", name: "API Server", type: "server", description: "Service xử lý create / resolve short URL." },
    { id: "cache", name: "Redis Cache", type: "cache", description: "Cache mapping shortCode -> longURL." },
    { id: "db", name: "PostgreSQL", type: "database", description: "Lưu bền vững các bản ghi URL." },
    { id: "queue", name: "Analytics Queue", type: "queue", description: "Đẩy event click bất đồng bộ." },
    { id: "worker", name: "Analytics Worker", type: "server", description: "Tiêu thụ queue, ghi thống kê." },
    { id: "warehouse", name: "Data Warehouse", type: "storage", description: "Lưu dữ liệu thống kê dài hạn." },
  ],
  layer3_answer: {
    root: "client",
    edges: [
      { from: "client", to: "cdn" },
      { from: "cdn", to: "lb" },
      { from: "lb", to: "api" },
      { from: "api", to: "cache" },
      { from: "api", to: "db" },
      { from: "api", to: "queue" },
      { from: "queue", to: "worker" },
      { from: "worker", to: "warehouse" },
    ],
  },
};
