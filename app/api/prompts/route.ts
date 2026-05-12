import { NextResponse } from "next/server";
import { PROMPT_TEMPLATES } from "@/lib/prompts";

/**
 * GET /api/prompts
 * Trả về danh sách prompt template (chỉ metadata, không kèm full prompt
 * để response nhẹ — full prompt lấy ở /api/prompts/[id]).
 */
export async function GET() {
  const data = PROMPT_TEMPLATES.map(({ id, title, description }) => ({
    id,
    title,
    description,
  }));
  return NextResponse.json({ prompts: data });
}
