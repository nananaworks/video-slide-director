import type { NextRequest } from "next/server";
import { generator } from "@/lib/generators";
import {
  DURATION_MAX_SEC,
  DURATION_MIN_SEC,
  type GenerateRequest,
} from "@/types";

const VALID_INPUT = [
  "auto",
  "structured_script",
  "rough_script",
  "bullet_memo",
] as const;
const VALID_VIDEO_TYPE = [
  "problem_solving",
  "case_study",
  "product_intro",
  "recruiting",
  "manual",
  "training",
  "faq",
  "awareness",
  "comparison",
] as const;
const VALID_TONE = ["trust", "friendly", "premium", "cool", "gentle"] as const;
const VALID_TEMPLATE = [
  "btob_service",
  "product",
  "case_study",
  "awareness",
  "lp_insert",
  "manual_video",
  "training_video",
  "faq_video",
  "comparison_video",
] as const;

const SLIDE_COUNT_MIN = 1;
const SLIDE_COUNT_MAX = 50;

function isOneOf<T extends readonly string[]>(
  value: unknown,
  list: T,
): value is T[number] {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

function isInt(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && Number.isInteger(value);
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
  if (
    !isInt(b.durationSec) ||
    b.durationSec < DURATION_MIN_SEC ||
    b.durationSec > DURATION_MAX_SEC
  ) {
    return Response.json(
      { error: "invalid_durationSec" },
      { status: 400 },
    );
  }
  if (
    !isInt(b.desiredSlideCount) ||
    (b.desiredSlideCount as number) < SLIDE_COUNT_MIN ||
    (b.desiredSlideCount as number) > SLIDE_COUNT_MAX
  ) {
    return Response.json(
      { error: "invalid_desiredSlideCount" },
      { status: 400 },
    );
  }
  if (!isOneOf(b.inputType, VALID_INPUT))
    return Response.json({ error: "invalid_inputType" }, { status: 400 });
  if (!isOneOf(b.videoType, VALID_VIDEO_TYPE))
    return Response.json({ error: "invalid_videoType" }, { status: 400 });
  if (!isOneOf(b.tone, VALID_TONE))
    return Response.json({ error: "invalid_tone" }, { status: 400 });
  if (!isOneOf(b.designTemplate, VALID_TEMPLATE))
    return Response.json({ error: "invalid_designTemplate" }, { status: 400 });

  const req: GenerateRequest = {
    rawText: b.rawText,
    durationSec: b.durationSec,
    desiredSlideCount: b.desiredSlideCount as number,
    inputType: b.inputType,
    videoType: b.videoType,
    tone: b.tone,
    designTemplate: b.designTemplate,
  };

  try {
    const result = await generator(req);
    return Response.json(result);
  } catch (err) {
    console.error("[/api/generate] failed", err);
    return Response.json({ error: "generation_failed" }, { status: 500 });
  }
}
