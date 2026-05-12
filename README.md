# Graph Interview

Webapp luyện phỏng vấn **bằng đồ thị kéo thả** — bổ sung cho project trắc nghiệm cũ.
Phù hợp luyện: **thiết kế hệ thống**, **giải quyết vấn đề**, **debug / truy vết bug**.

## Ý tưởng

- Input vẫn đến từ AI ngoài (ChatGPT / Claude / Google AI Studio…).
- Webapp cung cấp 1 **prompt template** theo rule 4 tầng:
  - **Tầng 1** — Đề bài (string).
  - **Tầng 2** — Danh sách component (`id`, `name`, `type`, `description`).
  - **Tầng 3** — Đáp án dạng đồ thị có hướng (`root` + `edges`).
  - **Tầng 4** — Diễn giải chi tiết đáp án bằng text (`layer4_explanation.detailed_text`).
- User copy prompt → mang ra AI → lấy JSON → import lại vào webapp.
- Webapp render component thành các **node hình chữ nhật, vị trí random**.
- User chọn **root** (★ trên node), **kéo thả nối** các node thành đồ thị.
- Bấm **Chấm điểm** → so với đáp án → hiển thị %, edge đúng, thiếu, thừa.

## Tech stack

- Next.js 15 (App Router) + TypeScript
- React 19
- React Flow (`@xyflow/react`) cho canvas kéo thả
- Tailwind CSS v4 + biến CSS để theming
- API route `/api/prompts` & `/api/prompts/[id]` để phục vụ prompt template
- `localStorage` để lưu đề bài hiện tại (chưa cần backend lưu trữ)

## Cài đặt & chạy

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

## Hướng dẫn dùng

1. Bấm **Lấy prompt** → chọn dạng đề (`Thiết kế hệ thống` / `Debug` / `Giải quyết vấn đề`) → **Copy prompt**.
2. Dán prompt vào ChatGPT / Claude / Google AI Studio.
3. Copy JSON AI trả về → bấm **Import data** trên webapp → dán → **Import**.
   - Nếu muốn thử nhanh, bấm **Dùng đề mẫu luôn** (có 1 đề URL shortener mẫu).
4. Các component sẽ hiện trên canvas ở vị trí **random**.
5. Bấm **★** trên 1 node để đặt **root**.
6. Kéo từ handle (chấm xanh quanh node) sang node khác để tạo cạnh có hướng. 1 node cha có thể tỏa nhiều con song song.
7. Lỡ kéo sai? **Ctrl+Z** (undo) / **Ctrl+Y** hoặc **Ctrl+Shift+Z** (redo). Hoặc bấm nút **↶ Undo / ↷ Redo** trên header. History lưu 50 bước gần nhất, bao gồm: tạo edge, xoá edge, đổi root.
8. Bấm **Chấm điểm** → kết quả hiện bảng điểm bên phải, edge đúng tô **xanh lá**, edge thừa tô **đỏ đứt**.
9. Bấm **Xem đáp án** (header hoặc trong panel điểm) → modal hiển thị thiết kế đúng đã layout theo từng tầng (root trên, các bước phía dưới).
10. Trong modal này, bên phải có thêm phần **diễn giải chi tiết bằng text** để đọc flow và lời giải đầy đủ.
11. Bấm **Reset canvas** để xoá edge & root, random lại vị trí. Bấm **Xoá đề** để xoá hẳn đề.

## Schema JSON đầy đủ

```json
{
  "layer1_problem": "Thiết kế hệ thống chịu tải 10.000 req/s",
  "layer2_components": [
    {
      "id": "lb",
      "name": "Load Balancer",
      "type": "proxy",
      "description": "Phân tải"
    }
  ],
  "layer3_answer": {
    "root": "client",
    "edges": [{ "from": "client", "to": "lb" }]
  },
  "layer4_explanation": {
    "detailed_text": "Client đi vào Load Balancer trước khi tới API Server..."
  }
}
```

- `type` ∈ `client | proxy | server | cache | database | queue | storage | service | cdn | auth | monitor | other`.
- `root` phải là 1 id có trong `layer2_components`.
- `edges.from` và `edges.to` phải là id có trong `layer2_components`.
- Đồ thị có thể là cây hoặc DAG, **không được có chu trình**, không self-loop.
- `layer4_explanation` là layer mở rộng để chứa lời giải chi tiết, hiện tại dùng field `detailed_text`.
- App vẫn hỗ trợ import dữ liệu cũ chỉ có 3 tầng để giữ tương thích ngược.

## Cấu trúc thư mục

```
graphinterview/
├── app/
│   ├── api/prompts/
│   │   ├── route.ts            # GET /api/prompts (list)
│   │   └── [id]/route.ts       # GET /api/prompts/:id (full prompt)
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                # Trang chính
├── components/
│   ├── ComponentNode.tsx       # Node tuỳ chỉnh của React Flow
│   ├── GraphCanvas.tsx         # Canvas React Flow + logic
│   ├── GraphContext.tsx        # Context chia sẻ state
│   ├── ImportModal.tsx
│   ├── PromptModal.tsx
│   └── ScorePanel.tsx
├── lib/
│   ├── prompts.ts              # Các prompt template theo category
│   ├── sample.ts               # Đề bài mẫu (URL shortener)
│   ├── scoring.ts              # Logic chấm điểm
│   ├── types.ts                # Kiểu dữ liệu chung
│   └── validate.ts             # Parse + validate JSON import
└── ...
```

## Roadmap

- [ ] Vẽ shape theo type (database = trụ, queue = ống, server = box…).
- [ ] Lưu nhiều đề + lịch sử luyện tập (cần backend / DB).
- [ ] Đáp án thay thế hợp lệ (vd nhiều cách đi đều cho điểm).
- [ ] Cạnh có nhãn (`đọc` / `ghi` / `publish` / `subscribe`).
- [ ] Chế độ thi đấu nhiều người chơi.
