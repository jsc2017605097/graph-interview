import type {
  ComponentType,
  InterviewProblem,
  ValidationError,
} from "./types";

const VALID_TYPES: ComponentType[] = [
  "client",
  "proxy",
  "server",
  "cache",
  "database",
  "queue",
  "storage",
  "service",
  "cdn",
  "auth",
  "monitor",
  "other",
];

/**
 * Parse + validate raw text user dán vào ô import.
 * Trả về { data } nếu hợp lệ, { errors } nếu sai format.
 */
export function parseProblem(
  raw: string
): { data: InterviewProblem; errors?: never } | { data?: never; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (e) {
    return {
      errors: [
        {
          field: "root",
          message: `JSON không hợp lệ: ${(e as Error).message}`,
        },
      ],
    };
  }

  if (!json || typeof json !== "object" || Array.isArray(json)) {
    return { errors: [{ field: "root", message: "Dữ liệu phải là 1 object JSON." }] };
  }

  const obj = json as Record<string, unknown>;

  if (typeof obj.layer1_problem !== "string" || !obj.layer1_problem.trim()) {
    errors.push({ field: "layer1_problem", message: "Thiếu hoặc rỗng đề bài (layer1_problem)." });
  }

  if (!Array.isArray(obj.layer2_components) || obj.layer2_components.length === 0) {
    errors.push({
      field: "layer2_components",
      message: "layer2_components phải là 1 mảng có ít nhất 1 component.",
    });
  }

  if (!obj.layer3_answer || typeof obj.layer3_answer !== "object") {
    errors.push({ field: "layer3_answer", message: "Thiếu layer3_answer." });
  }

  if (errors.length > 0) return { errors };

  // Validate từng component
  const seenIds = new Set<string>();
  const components = obj.layer2_components as unknown[];
  for (let i = 0; i < components.length; i++) {
    const c = components[i];
    if (!c || typeof c !== "object") {
      errors.push({ field: `layer2_components[${i}]`, message: "Phải là object." });
      continue;
    }
    const co = c as Record<string, unknown>;
    if (typeof co.id !== "string" || !co.id.trim()) {
      errors.push({ field: `layer2_components[${i}].id`, message: "Thiếu id." });
    } else if (seenIds.has(co.id)) {
      errors.push({ field: `layer2_components[${i}].id`, message: `id "${co.id}" trùng.` });
    } else {
      seenIds.add(co.id);
    }
    if (typeof co.name !== "string" || !co.name.trim()) {
      errors.push({ field: `layer2_components[${i}].name`, message: "Thiếu name." });
    }
    if (typeof co.type !== "string" || !VALID_TYPES.includes(co.type as ComponentType)) {
      errors.push({
        field: `layer2_components[${i}].type`,
        message: `type không hợp lệ. Cho phép: ${VALID_TYPES.join(", ")}.`,
      });
    }
  }

  // Validate answer
  const answer = obj.layer3_answer as Record<string, unknown>;
  if (typeof answer.root !== "string" || !seenIds.has(answer.root)) {
    errors.push({
      field: "layer3_answer.root",
      message: "root phải là id có trong layer2_components.",
    });
  }
  if (!Array.isArray(answer.edges)) {
    errors.push({ field: "layer3_answer.edges", message: "edges phải là mảng." });
  } else {
    answer.edges.forEach((e, i) => {
      if (!e || typeof e !== "object") {
        errors.push({ field: `layer3_answer.edges[${i}]`, message: "Phải là object." });
        return;
      }
      const eo = e as Record<string, unknown>;
      if (typeof eo.from !== "string" || !seenIds.has(eo.from)) {
        errors.push({
          field: `layer3_answer.edges[${i}].from`,
          message: `from "${String(eo.from)}" không có trong layer2_components.`,
        });
      }
      if (typeof eo.to !== "string" || !seenIds.has(eo.to)) {
        errors.push({
          field: `layer3_answer.edges[${i}].to`,
          message: `to "${String(eo.to)}" không có trong layer2_components.`,
        });
      }
      if (eo.from === eo.to) {
        errors.push({
          field: `layer3_answer.edges[${i}]`,
          message: "from và to không được trùng nhau (self-loop).",
        });
      }
    });
  }

  // Validate layer4_explanation - optional để vẫn tương thích schema cũ
  if (obj.layer4_explanation !== undefined) {
    if (!obj.layer4_explanation || typeof obj.layer4_explanation !== "object") {
      errors.push({
        field: "layer4_explanation",
        message: "Nếu có, layer4_explanation phải là object.",
      });
    } else {
      const explanation = obj.layer4_explanation as Record<string, unknown>;
      if (
        typeof explanation.detailed_text !== "string" ||
        !explanation.detailed_text.trim()
      ) {
        errors.push({
          field: "layer4_explanation.detailed_text",
          message: "Nếu có layer4_explanation, detailed_text phải là chuỗi không rỗng.",
        });
      }
    }
  }

  if (errors.length > 0) return { errors };

  return { data: obj as unknown as InterviewProblem };
}
