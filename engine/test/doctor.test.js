import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { doctor } from "../lib/doctor.js";
import { NoBrowserError } from "../lib/browser.js";

const cli = new URL("../cli.js", import.meta.url).pathname;

describe("doctor", () => {
  it("passes on a machine that can print, and says which browser it used", () => {
    const run = spawnSync(process.execPath, [cli, "doctor", "--json"], { encoding: "utf8", timeout: 90_000 });
    const result = JSON.parse(run.stdout);
    expect(run.status).toBe(0);
    expect(result.ok).toBe(true);
    expect(result.checks.map((c) => c.name)).toEqual(["Node.js", "Browser", "Print"]);
    expect(result.checks[2].detail).toMatch(/matching the preview/);
  }, 90_000);

  it("fails with the fixes when no browser is found, and skips the print", async () => {
    const launch = async () => {
      throw new NoBrowserError("No Chromium-based browser found to print with. Fix it with one of:\n  - install Google Chrome");
    };
    const result = await doctor({ launch });
    expect(result.ok).toBe(false);
    expect(result.checks.map((c) => c.name)).toEqual(["Node.js", "Browser"]);
    expect(result.checks[1]).toMatchObject({ status: "fail", fix: expect.stringMatching(/install Google Chrome/) });
  });
});
