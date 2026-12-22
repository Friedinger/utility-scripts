import { spawnSync, type SpawnSyncOptions } from "node:child_process";
import type { Chezmoi } from "./sync.ts";

function run(args: string[], options: SpawnSyncOptions) {
  const result = spawnSync("chezmoi", args, options);
  if (result.error) throw result.error;
  return result;
}

export const chezmoi: Chezmoi = {
  attached: (...args) => run(args, { stdio: "inherit" }).status === 0,
  captured: (...args) => {
    const result = run(args, {
      stdio: ["inherit", "pipe", "inherit"],
      encoding: "utf8",
    });
    return result.status === 0 ? String(result.stdout) : undefined;
  },
};
