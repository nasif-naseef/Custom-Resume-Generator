import { describe, expect, it } from "vitest";
import { adTerms, matchTerms, resumeText } from "./keywords";
import { normalizeResume } from "./model";

const ad = `Senior Data Engineer

We are looking for an engineer to join our data team. You will build pipelines with Python, Spark and Airflow on AWS.
Experience with Kafka and PostgreSQL is a plus. You will own data quality, data contracts and data tooling.
Nice to have: Node.js, TypeScript, dbt, C++. We value teamwork. The pipeline runs daily; pipelines matter.`;

describe("job ad terms", () => {
  const terms = adTerms(ad);
  const names = terms.filter((t) => t.kind === "name").map((t) => t.term);

  it("finds tools, products and acronyms, whatever their spelling", () => {
    expect(names).toEqual(expect.arrayContaining(["Python", "Spark", "Airflow", "AWS", "Kafka", "PostgreSQL", "Node.js", "TypeScript", "C++"]));
    // A tool written in lowercase (dbt, npm) looks like any ordinary word, so it isn't found.
    expect(names).not.toContain("dbt");
  });

  it("leaves out the sentence-opening words, filler and plain numbers", () => {
    for (const w of ["We", "You", "Experience", "Nice", "Senior", "The", "teamwork"]) expect(names).not.toContain(w);
    expect(terms.map((t) => t.term)).not.toContain("2");
  });

  it("adds plain words the ad keeps coming back to, in lowercase, and skips ordinary ones", () => {
    const words = terms.filter((t) => t.kind === "word");
    expect(words.map((w) => w.term)).toContain("data");
    expect(words.find((w) => w.term === "data").count).toBeGreaterThanOrEqual(4);
    expect(words.map((w) => w.term)).not.toContain("team"); // filler
  });

  it("handles empty and odd input", () => {
    expect(adTerms("")).toEqual([]);
    expect(adTerms(undefined)).toEqual([]);
    expect(adTerms("12 34 !!! ???")).toEqual([]);
  });
});

describe("matching a resume against the terms", () => {
  const resume = normalizeResume({
    info: { name: "Jane", subtitle: "Data Engineer", userdesc: "Pipelines in **Python** and Spark." },
    experience: [{ postname: "Engineer", company: "Acme", expdesc: "Moved jobs to Airflow on AWS\nCut load time with Kafka" }],
    skills: ["TypeScript", "Postgres"],
    theme: { primary: "#000000" },
    letter: { body: "Mentions Node.js here, but it isn't on the resume page" },
  });

  it("reads everything the resume prints, and nothing it doesn't", () => {
    const text = resumeText(resume);
    expect(text).toContain("Airflow");
    expect(text).toContain("TypeScript");
    expect(text).not.toContain("Node.js"); // the cover letter isn't the resume
  });

  it("marks each term found or missing, whole words only", () => {
    const { terms, found, total } = matchTerms(adTerms(ad), resume);
    const status = Object.fromEntries(terms.map((t) => [t.term, t.found]));
    expect(status).toMatchObject({ Python: true, Spark: true, Airflow: true, AWS: true, Kafka: true, TypeScript: true });
    expect(status).toMatchObject({ PostgreSQL: false, "Node.js": false, "C++": false }); // "Postgres" isn't "PostgreSQL"
    expect(found).toBe(terms.filter((t) => t.found).length);
    expect(total).toBe(terms.length);
  });

  it("doesn't match inside longer words", () => {
    const r = normalizeResume({ info: { userdesc: "Worked with Javascript and C#" } });
    const { terms } = matchTerms([{ term: "Java", count: 1, kind: "name" }, { term: "C", count: 1, kind: "name" }, { term: "C#", count: 1, kind: "name" }], r);
    expect(terms.map((t) => t.found)).toEqual([false, false, true]);
  });
});
