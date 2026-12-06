import { describe, expect, it } from "vitest";
import { normalizeJobs } from "./jobs";

describe("job tracker data", () => {
  it("keeps valid applications and repairs fields", () => {
    expect(
      normalizeJobs([
        { id: "a", company: "Acme", status: "offer", extra: 1, notes: 5 },
        { id: "a", company: "Dup" },
        { company: "No id" },
        { id: "b", status: "ghosted" },
        "x",
      ])
    ).toEqual([
      { id: "a", status: "offer", company: "Acme", role: "", date: "", link: "", notes: "", resume: "" },
      { id: "b", status: "wishlist", company: "", role: "", date: "", link: "", notes: "", resume: "" },
    ]);
    expect(normalizeJobs("nope")).toEqual([]);
  });
});
