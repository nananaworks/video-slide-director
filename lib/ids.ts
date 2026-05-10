export function newScriptId(): string {
  const ts = Date.now().toString(36);
  const rnd = Math.random().toString(36).slice(2, 6);
  return `scr_${ts}${rnd}`;
}

export function idFor(prefix: "bl" | "ch" | "sl", n: number): string {
  return `${prefix}_${String(n).padStart(3, "0")}`;
}
