import type { ResolvedVideoType, VideoType } from "@/types";

/**
 * VideoType の "auto" が廃止されたため、常に hint をそのまま返す。
 * 将来的に「自動判定モード」を再実装する場合はここに追加する。
 */
export function resolveVideoType(hint: VideoType): ResolvedVideoType {
  return hint;
}
