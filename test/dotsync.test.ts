import { describe, expect, it } from "vitest";
import { sync } from "../src/dotsync/sync.ts";

interface Scenario {
  pending?: string;
  answer?: string;
  failing?: string;
  interactive?: boolean;
}

async function run({
  pending = " M file\n",
  answer = "",
  failing,
  interactive = true,
}: Scenario) {
  const calls: string[] = [];
  const call = (command: string) => {
    calls.push(command);
    return command !== failing;
  };
  const ok = await sync(
    {
      attached: (...args) => call(args.join(" ")),
      captured: (...args) => (call(args.join(" ")) ? pending : undefined),
    },
    {
      isInteractive: () => interactive,
      ask: async () => answer,
      say: () => undefined,
    },
  );
  return { ok, calls };
}

const UPDATE = "update --apply=false";

describe("dotsync", () => {
  it("stops when nothing is pending", async () => {
    expect(await run({ pending: "" })).toEqual({
      ok: true,
      calls: [UPDATE, "status"],
    });
  });

  it.each(["", "y", "Y", "yes"])("applies on %j", async (answer) => {
    expect(await run({ answer })).toEqual({
      ok: true,
      calls: [UPDATE, "status", "diff", "apply"],
    });
  });

  it.each(["n", "no", "nope"])("does not apply on %j", async (answer) => {
    expect(await run({ answer })).toEqual({
      ok: true,
      calls: [UPDATE, "status", "diff"],
    });
  });

  it("does not apply without a terminal", async () => {
    expect(await run({ interactive: false })).toEqual({
      ok: false,
      calls: [UPDATE, "status", "diff"],
    });
  });

  it.each([
    [UPDATE, [UPDATE]],
    ["status", [UPDATE, "status"]],
    ["diff", [UPDATE, "status", "diff"]],
    ["apply", [UPDATE, "status", "diff", "apply"]],
  ])("aborts when %s fails", async (failing, calls) => {
    expect(await run({ failing })).toEqual({ ok: false, calls });
  });
});
