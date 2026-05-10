import type { GenerateRequest, GenerationResult } from "@/types";
import { mockGenerate } from "./mock";

/**
 * 生成エンジンのアダプタ層。
 * 現状はモック実装を返すだけ。
 * 将来 OpenAI / Claude API 実装に差し替える際は、ここで分岐するか
 * `generator` 自体を別モジュールから差し替える。
 */
export const generator: (req: GenerateRequest) => Promise<GenerationResult> =
  async (req) => mockGenerate(req);
