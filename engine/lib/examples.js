// Example resume files, one per audience mode: fictional people, real shapes.
// Agents copy the structure from these; tests render them.
import { readFile } from "node:fs/promises";

export const EXAMPLE_MODES = ["student", "professional", "developer"];

export async function exampleText(mode = "professional") {
  if (!EXAMPLE_MODES.includes(mode)) throw new RangeError(`No example for "${mode}". Choose one of: ${EXAMPLE_MODES.join(", ")}.`);
  return readFile(new URL(`../examples/${mode}.json`, import.meta.url), "utf8");
}
