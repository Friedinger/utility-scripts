#!/usr/bin/env node
import { parseArgs } from "node:util";
import { ask, isInteractive, say } from "../lib/term.ts";
import { chezmoi } from "./chezmoi.ts";
import { sync } from "./sync.ts";

const HELP = `Usage: dotsync [options]

Pulls the chezmoi repo, shows what would change in the home directory and
applies it after confirmation.

Options:
  -h, --help        show this help`;

async function main(argv: string[]): Promise<number> {
  const { values } = parseArgs({
    args: argv,
    options: { help: { type: "boolean", short: "h" } },
  });
  if (values.help) {
    say(HELP);
    return 0;
  }
  return (await sync(chezmoi, { isInteractive, ask, say })) ? 0 : 1;
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  say(`Error: ${(error as Error).message}`, "red");
  process.exitCode = 1;
}
