// ---------------------------------------------------------------------------
// Tập hợp các prompt template. Mỗi prompt có 1 category (loại bài luyện).
// User sẽ chọn category trên UI -> copy prompt -> dán sang ChatGPT/Claude...
// AI sinh ra JSON theo format 4 tầng -> user import lại vào app.
// ---------------------------------------------------------------------------

export interface PromptTemplate {
  id: string;
  /** tên category hiển thị trên UI */
  title: string;
  /** mô tả ngắn category */
  description: string;
  /** prompt đầy đủ để user copy đem qua AI */
  prompt: string;
}

// Format chuẩn dùng chung cho mọi prompt - mô tả chi tiết schema JSON.
const COMMON_FORMAT_RULES = `
PHẢI TRẢ VỀ DUY NHẤT 1 KHỐI JSON HỢP LỆ, KHÔNG KÈM BẤT KỲ TEXT NÀO KHÁC
(không markdown fence, không giải thích, không lời chào).

Schema:
{
  "layer1_problem": string,          // đề bài, 1 câu rõ ràng
  "layer2_components": [             // 5..12 component
    {
      "id":          string,         // slug ngắn, lowercase, không dấu, vd "lb", "api", "db_main"
      "name":        string,         // tên hiển thị, vd "Load Balancer"
      "type":        string,         // 1 trong: client | proxy | server | cache | database | queue | storage | service | cdn | auth | monitor | other
      "description": string          // 1 câu mô tả vai trò, <= 120 ký tự
    }
  ],
  "layer3_answer": {
    "root":  string,                 // id của component bắt đầu (thường là "client")
    "edges": [                       // các cạnh CÓ HƯỚNG mô tả luồng đi
      { "from": string, "to": string }
    ]
  },
  "layer4_explanation": {
    "detailed_text": string          // diễn giải chi tiết flow, lý do chọn component, và đáp án bằng text
  }
}

Ràng buộc bắt buộc:
- Tất cả "id" trong layer2_components phải là duy nhất.
- "root" phải là 1 id có trong layer2_components.
- Mọi "from" và "to" trong edges đều phải là id có trong layer2_components.
- Đồ thị phải LIÊN THÔNG khi đi từ root (không có component bị cô lập).
- Đồ thị có thể là cây hoặc DAG (1 node có thể có nhiều cha), nhưng KHÔNG được có chu trình.
- Edges thể hiện THỨ TỰ / LUỒNG đi đúng từ đề bài (vd: client -> lb -> api -> db).
- "layer4_explanation.detailed_text" phải là 1 đoạn text rõ ràng, 3..10 câu, giải thích đáp án theo đúng flow.
- KHÔNG được dùng ký tự xuống dòng bên trong string của JSON.
`.trim();

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: "system-design",
    title: "Thiết kế hệ thống",
    description:
      "Luyện thiết kế kiến trúc backend / hệ thống phân tán. AI sẽ ra 1 đề kèm các component và luồng đi chuẩn.",
    prompt: `Bạn là người ra đề phỏng vấn về THIẾT KẾ HỆ THỐNG (system design).

Hãy tạo NGẪU NHIÊN 1 đề bài thiết kế hệ thống ở mức độ trung bình (vd: rút gọn URL, feed mạng xã hội, hệ thống chat, hệ thống đặt vé, hệ thống chịu tải cao, v.v.).

Sau đó liệt kê các component cần có để giải đề, vẽ luồng đi đúng giữa chúng dưới dạng đồ thị có hướng, và viết thêm phần diễn giải chi tiết bằng text cho đáp án.

${COMMON_FORMAT_RULES}`,
  },
  {
    id: "debug-flow",
    title: "Debug / Truy vết bug",
    description:
      "Luyện kỹ năng debug: AI ra 1 bug, các component liên quan và thứ tự kiểm tra đúng để tìm ra nguyên nhân.",
    prompt: `Bạn là người ra đề phỏng vấn về KỸ NĂNG DEBUG.

Hãy tạo NGẪU NHIÊN 1 tình huống bug thực tế (vd: API trả về 500, request bị timeout, dữ liệu sai sau khi deploy, memory leak, queue bị backlog...).

- layer1_problem: mô tả tình huống bug.
- layer2_components: các "điểm kiểm tra" / thành phần liên quan cần soi (log của service, metric DB, config LB, message queue, cache...). Dùng "type" gần nhất với bản chất (server / database / queue / monitor / proxy...).
- layer3_answer: thứ tự debug ĐÚNG nên đi theo, biểu diễn bằng edges có hướng (vd: monitor_alert -> api_log -> db_metric -> slow_query).
- layer4_explanation: diễn giải bằng text vì sao nên debug theo flow đó và cách kết luận nguyên nhân.

${COMMON_FORMAT_RULES}`,
  },
  {
    id: "problem-solving",
    title: "Giải quyết vấn đề",
    description:
      "Luyện chia nhỏ bài toán: AI ra 1 vấn đề kỹ thuật, liệt kê các bước/module và thứ tự thực hiện hợp lý.",
    prompt: `Bạn là người ra đề phỏng vấn về KỸ NĂNG GIẢI QUYẾT VẤN ĐỀ kỹ thuật.

Hãy tạo NGẪU NHIÊN 1 vấn đề thực tế trong dự án (vd: tối ưu trang chậm, di chuyển DB không downtime, đồng bộ dữ liệu giữa 2 service, xử lý spike traffic ngày sale...).

- layer1_problem: mô tả vấn đề.
- layer2_components: các BƯỚC / MODULE cần làm (phân tích, đo metric, tách service, thêm cache, viết migration...). Dùng "type" = "service" hoặc loại gần nhất.
- layer3_answer: thứ tự thực hiện hợp lý, biểu diễn bằng edges có hướng từ bước đầu tới bước cuối.
- layer4_explanation: diễn giải bằng text vì sao flow đó là đáp án hợp lý.

${COMMON_FORMAT_RULES}`,
  },
];

export function findPrompt(id: string): PromptTemplate | undefined {
  return PROMPT_TEMPLATES.find((p) => p.id === id);
}
