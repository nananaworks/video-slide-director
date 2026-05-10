import type { NextRequest } from "next/server";
import { generator } from "@/lib/generators";
import type { GenerateRequest } from "@/types";

const VALID_DURATION = ["90s", "3m", "5m"] as const;
const VALID_INPUT = [
  "auto",
  "structured_script",
  "rough_script",
  "bullet_memo",
] as const;
const VALID_VIDEO_TYPE = [
  "auto",
  "problem_solving",
  "case_study",
  "product_intro",
  "recruiting",
] as const;
const VALID_TONE = ["trust", "friendly", "premium", "cool", "gentle"] as const;
const VALID_TEMPLATE = [
  "btob_service",
  "product",
  "case_study",
  "awareness",
  "recruiting",
] as const;
const VALID_DENSITY = ["simple", "standard", "detailed"] as const;

function isOneOf<T extends readonly string[]>(
  value: unknown,
  list: T,
): value is T[number] {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "invalid_body" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;

  if (typeof b.rawText !== "string" || b.rawText.trim().length === 0) {
    return Response.json({ error: "rawText_required" }, { status: 400 });
  }
  if (!isOneOf(b.durationTarget, VALID_DURATION))
    return Response.json({ error: "invalid_durationTarget" }, { status: 400 });
  if (!isOneOf(b.inputType, VALID_INPUT))
    return Response.json({ error: "invalid_inputType" }, { status: 400 });
  if (!isOneOf(b.videoType, VALID_VIDEO_TYPE))
    return Response.json({ error: "invalid_videoType" }, { status: 400 });
  if (!isOneOf(b.tone, VALID_TONE))
    return Response.json({ error: "invalid_tone" }, { status: 400 });
  if (!isOneOf(b.designTemplate, VALID_TEMPLATE))
    return Response.json({ error: "invalid_designTemplate" }, { status: 400 });
  if (!isOneOf(b.density, VALID_DENSITY))
    return Response.json({ error: "invalid_density" }, { status: 400 });

  const req: GenerateRequest = {
    rawText: b.rawText,
    durationTarget: b.durationTarget,
    inputType: b.inputType,
    videoType: b.videoType,
    tone: b.tone,
    designTemplate: b.designTemplate,
    density: b.density,
  };

  try {
    const result = await generator(req);
    return Response.json(result);
  } catch (err) {
    console.error("[/api/generate] failed", err);
    return Response.json({ error: "generation_failed" }, { status: 500 });
  }
}
