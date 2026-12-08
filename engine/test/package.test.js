import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";

const engine = new URL("..", import.meta.url).pathname;

describe("the published package", () => {
  it("contains everything the commands read at run time", () => {
    const run = spawnSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: engine, encoding: "utf8" });
    expect(run.status).toBe(0);
    const files = JSON.parse(run.stdout)[0].files.map((f) => f.path);
    for (const needed of ["cli.js", "lib/index.js", "dist/model.js", "dist/app/index.html", "README.md"]) expect(files).toContain(needed);
    for (const mode of ["student", "professional", "developer"]) expect(files).toContain(`examples/${mode}.json`);
    expect(files.some((f) => f.startsWith("test/"))).toBe(false);
  });
});
