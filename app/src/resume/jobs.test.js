import { describe, expect, it } from "vitest";
import { applicationsCsv, applicationsFile, mergeJobs, normalizeJobs, parseApplications } from "./jobs";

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
      { id: "a", status: "offer", company: "Acme", role: "", date: "", link: "", notes: "", resume: "", ad: "" },
      { id: "b", status: "wishlist", company: "", role: "", date: "", link: "", notes: "", resume: "", ad: "" },
    ]);
    expect(normalizeJobs("nope")).toEqual([]);
  });

  it("keeps the job ad's text, and reads older files that don't have one", () => {
    expect(normalizeJobs([{ id: "a", ad: "We use Kafka." }])[0].ad).toBe("We use Kafka.");
    expect(normalizeJobs([{ id: "a", company: "Old file" }])[0].ad).toBe("");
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

  it("writes a spreadsheet copy, quoting cells and defusing formulas", () => {
    const jobs = normalizeJobs([
      { id: "a", status: "interview", company: 'Acme, "Inc"', role: "=HYPERLINK(1)", notes: "line1\nline2", ad: "never exported" },
      { id: "b", company: "-2+3", date: "2026-12-01" },
    ]);
    const { filename, text } = applicationsCsv(jobs);
    expect(filename).toBe("applications.csv");
    const lines = text.split("\r\n");
    expect(lines[0]).toBe("Company,Role,Status,Date,Link,Resume,Notes");
    expect(lines[1]).toBe('"Acme, ""Inc""",\'=HYPERLINK(1),Interview,,,,"line1\nline2"');
    expect(lines[2]).toBe("'-2+3,,Wishlist,2026-12-01,,,");
    expect(text).not.toMatch(/never exported/);
  });

  it("reads an applications file that starts with a byte-order mark", () => {
    const { text } = applicationsFile(normalizeJobs([{ id: "a", company: "Acme" }]));
    expect(parseApplications("\uFEFF" + text)[0].company).toBe("Acme");
  });
});
