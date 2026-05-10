import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 親リポジトリと git worktree の両方に package-lock.json があると
  // Turbopack の workspace root 推測が揺れるため、このワークツリーを
  // 明示的にルートとして固定する。
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
