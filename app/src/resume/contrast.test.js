import { describe, expect, it } from "vitest";
import { DEFAULT_PALETTE } from "./model";
import { contrastOnWhite, legible, parseColor, weakColors } from "./contrast";

describe("colour contrast on the white page", () => {
  it("reads hex and rgb colours, and leaves the rest alone", () => {
    expect(parseColor("#34678c")).toEqual([52, 103, 140]);
    expect(parseColor("#fff")).toEqual([255, 255, 255]);
    expect(parseColor("rgb(242, 100, 100)")).toEqual([242, 100, 100]);
    expect(parseColor("rgba(0 0 0 / 0.5)")).toEqual([0, 0, 0]);
    expect(parseColor("rebeccapurple")).toBeNull();
    expect(weakColors({ primary: "rebeccapurple", secondary: "hsl(0 0% 90%)" })).toEqual([]);
  });

  it("matches the WCAG reference ratios", () => {
    expect(contrastOnWhite("#000000")).toBeCloseTo(21, 0);
    expect(contrastOnWhite("#ffffff")).toBeCloseTo(1, 1);
    expect(contrastOnWhite("#767676")).toBeCloseTo(4.54, 1); // the well-known lightest grey that passes AA
  });

  it("passes every built-in palette (the accent only needs 3:1)", () => {
    for (const [primary, secondary] of DEFAULT_PALETTE) expect(weakColors({ primary, secondary })).toEqual([]);
  });

  it("flags weak colours with the ratio and a fix that passes and keeps the hue", () => {
    const weak = weakColors({ primary: "#f4a261", secondary: "#e9f5ff" });
    expect(weak.map((w) => w.which)).toEqual(["primary", "secondary"]);
    expect(weak[0]).toMatchObject({ min: 4.5 });
    expect(contrastOnWhite(weak[0].fix)).toBeGreaterThanOrEqual(4.5);
    const [r, g, b] = parseColor(weak[0].fix);
    expect(r).toBeGreaterThan(g); // still orange
    expect(g).toBeGreaterThan(b);
    expect(legible("#34678c", 4.5)).toBe("#34678c");
  });
});
