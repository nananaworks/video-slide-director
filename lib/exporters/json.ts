import type { GenerationResult } from "@/types";

export function renderJson(r: GenerationResult, pretty = true): string {
  return JSON.stringify(r, null, pretty ? 2 : 0);
}
