import { NextResponse } from "next/server";
import { findPrompt } from "@/lib/prompts";

/**
 * GET /api/prompts/[id]
 * Trả về full prompt template để user copy đem qua AI bên ngoài.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const prompt = findPrompt(id);
  if (!prompt) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }
  return NextResponse.json({ prompt });
}
