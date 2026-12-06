import { describe, expect, it } from "vitest";
import { applicationsFile, mergeJobs, normalizeJobs, parseApplications } from "./jobs";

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

  it("round-trips the applications file the plugin writes", () => {
    const jobs = normalizeJobs([{ id: "k3j9x2ab", status: "applied", company: "Acme", resume: "resume.acme.json" }]);
    const { filename, text } = applicationsFile(jobs);
    expect(filename).toBe("applications.json");
    expect(JSON.parse(text)).toMatchObject({ format: "shortlist-applications", version: 1 });
    expect(parseApplications(text)).toEqual(jobs);
    expect(parseApplications(JSON.stringify([{ id: "x", company: "Bare list" }]))[0].company).toBe("Bare list");
  });

  it("explains files it can't read", () => {
    expect(() => parseApplications("{")).toThrow(/isn't valid JSON/);
    expect(() => parseApplications('{"format":"shortlist","resume":{}}')).toThrow(/isn't an applications file/);
    expect(() => parseApplications('{"format":"shortlist-applications","version":1,"applications":[]}')).toThrow(/no applications/);
  });

  it("adds new applications and never overwrites ones already here", () => {
    const current = normalizeJobs([{ id: "a", company: "Edited here" }]);
    const incoming = normalizeJobs([{ id: "a", company: "Old copy" }, { id: "b", company: "New" }]);
    const result = mergeJobs(current, incoming);
    expect(result).toMatchObject({ added: 1, skipped: 1 });
    expect(result.jobs.map((j) => j.company)).toEqual(["New", "Edited here"]);
  });
});
