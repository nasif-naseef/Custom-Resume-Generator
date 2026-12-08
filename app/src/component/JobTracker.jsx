import { useId, useMemo, useRef, useState } from "react";
import Field from "./editor/Field";
import { Icon } from "./icons";
import { STATUSES, STATUS_LABELS, applicationsCsv, applicationsFile, parseApplications } from "../resume/jobs";
import { safeHref } from "../resume/inline";
import { describe, keyFor } from "../resume/library";
import { loadResume } from "../resume/model";
import { adTerms, matchTerms } from "../resume/keywords";

// The ad's names and repeated words, against the resume sent (or the open one
// while none is chosen). Words only: it can't tell that "led" is "managed".
function AdMatch({ job, library, resumeIds }) {
  const id = job.resume || library.index.active;
  const known = resumeIds.has(id);
  const result = useMemo(() => {
    if (!job.ad.trim() || !known) return null;
    return matchTerms(adTerms(job.ad), loadResume(window.localStorage, keyFor(id)));
  }, [job.ad, id, known]);
  if (!job.ad.trim()) return null;
  if (!known) return <p className="section-hint">Pick a resume under “Resume sent” to compare with.</p>;
  if (!result.total) return <p className="section-hint">No tools, names or repeated words found in this ad.</p>;
  const missing = result.terms.filter((t) => !t.found);
  const present = result.terms.filter((t) => t.found);
  const chips = (list) => (
    <ul className="ad-chips">
      {list.map((t) => (
        <li key={t.term}>{t.count > 1 ? `${t.term} ×${t.count}` : t.term}</li>
      ))}
    </ul>
  );
  return (
    <div className="ad-match" role="group" aria-label="Keyword match">
      <p className="ad-count" role="status">
        {result.found} of {result.total} terms from the ad are in this resume.
      </p>
      {missing.length > 0 && (
        <>
          <h3 className="ad-heading">Not in your resume</h3>
          {chips(missing)}
          <p className="section-hint">Add one only if it's true for you, in your own words. A skill you don't have costs you at the interview.</p>
        </>
      )}
      {present.length > 0 && (
        <>
          <h3 className="ad-heading">In your resume</h3>
          {chips(present)}
        </>
      )}
      <p className="section-hint">Matches whole words, not meaning, and can miss a tool written in lowercase.</p>
    </div>
  );
}

function SelectField({ label, value, onChange, children }) {
  const id = useId();
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="input select" value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </div>
  );
}

// Applications you're tracking, across all your resumes. Filter by status;
// each one is a card like a resume entry. Stays in this browser. The list
// (useJobs) lives in the workspace, so a removal's undo outlasts this view.
function JobTracker({ library, store }) {
  const { jobs, saved, add, update, remove, importJobs } = store;
  const [filter, setFilter] = useState("all");
  const [fileMessage, setFileMessage] = useState({ text: "", error: false });
  const fileRef = useRef(null);
  const resumes = library.index.items.map((item) => describe(item));
  const resumeIds = new Set(resumes.map((r) => r.id));
  const counts = Object.fromEntries(STATUSES.map((s) => [s, jobs.filter((j) => j.status === s).length]));
  const shown = filter === "all" ? jobs : jobs.filter((j) => j.status === filter);

  const onAdd = () => {
    setFilter("all");
    const id = add(library.index.active);
    requestAnimationFrame(() => document.getElementById(`job-${id}`)?.querySelector("input")?.focus());
  };
  // No question first: the toast offers Undo. Focus moves to the next card's
  // remove button (or the one before, or Add), so the keyboard isn't left on nothing.
  const addRef = useRef(null);
  const onRemove = (job) => {
    const at = shown.indexOf(job);
    const next = shown[at + 1] ?? shown[at - 1];
    remove(job.id);
    requestAnimationFrame(() => (next ? document.getElementById(`job-${next.id}`)?.querySelector(".icon-btn-danger") : addRef.current)?.focus());
  };

  const download = (file = applicationsFile, type = "application/json") => {
    const { filename, text } = file(jobs);
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = Object.assign(document.createElement("a"), { href: url, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // picking the same file again still fires
    if (!file) return;
    try {
      const { added, skipped } = importJobs(parseApplications(await file.text()));
      setFilter("all");
      const plural = (n) => `${n} application${n === 1 ? "" : "s"}`;
      const text = [
        added ? `Added ${plural(added)}.` : "Nothing new to add.",
        skipped ? `${plural(skipped)} ${skipped === 1 ? "was" : "were"} already here and kept as they are.` : "",
      ];
      setFileMessage({ text: text.filter(Boolean).join(" "), error: false });
    } catch (err) {
      setFileMessage({ text: err.message, error: true });
    }
  };

  return (
    <div className="jobs">
      <div className="jobs-head">
        <div>
          <h2 className="jobs-title">Applications</h2>
          <p className="section-hint">
            Where you've applied and with which resume. {saved ? "Saved in this browser." : "Not saved: storage is full."}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onAdd} ref={addRef}>
          <Icon name="plus" />
          Add application
        </button>
      </div>

      <div className="job-filters" role="group" aria-label="Show">
        <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          All <span>{jobs.length}</span>
        </button>
        {STATUSES.map((s) => (
          <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)} data-status={s}>
            {STATUS_LABELS[s]} <span>{counts[s]}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="jobs-empty">
          {jobs.length === 0
            ? "No applications yet. Add one when you find a role worth applying for."
            : `Nothing marked ${STATUS_LABELS[filter]}.`}
        </p>
      ) : (
        <ul className="job-list">
          {shown.map((job) => {
            const href = job.link && safeHref(job.link);
            const title = [job.role, job.company].filter((v) => v.trim()).join(" at ") || "New application";
            return (
              <li key={job.id} id={`job-${job.id}`} className="entry job" aria-label={title}>
                <div className="entry-head">
                  <span className="job-status" data-status={job.status}>
                    {STATUS_LABELS[job.status]}
                  </span>
                  <span className={job.company || job.role ? "entry-title" : "entry-title is-empty"}>{title}</span>
                  {href && (
                    <a className="icon-btn" href={href} target="_blank" rel="noreferrer" aria-label="Open the job ad">
                      <Icon name="link" />
                    </a>
                  )}
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger"
                    aria-label={`Remove ${title}`}
                    onClick={() => onRemove(job)}
                  >
                    <Icon name="trash" />
                  </button>
                </div>
                <div className="cells cells-2">
                  <Field label="Company" placeholder="Acme Inc." value={job.company} onChange={(v) => update(job.id, "company", v)} />
                  <Field label="Role" placeholder="Senior Engineer" value={job.role} onChange={(v) => update(job.id, "role", v)} />
                  <SelectField label="Status" value={job.status} onChange={(v) => update(job.id, "status", v)}>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </SelectField>
                  <Field label="Date" type="date" value={job.date} onChange={(v) => update(job.id, "date", v)} />
                  <Field
                    label="Job ad"
                    type="url"
                    placeholder="https://…"
                    value={job.link}
                    onChange={(v) => update(job.id, "link", v)}
                  />
                  <SelectField label="Resume sent" value={job.resume} onChange={(v) => update(job.id, "resume", v)}>
                    <option value="">Not sent yet</option>
                    {job.resume && !resumeIds.has(job.resume) && <option value={job.resume}>{job.resume}</option>}
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </SelectField>
                </div>
                <details className="job-ad">
                  <summary>Ad text{job.ad.trim() ? " and keyword match" : ""}</summary>
                  <Field
                    label="Job ad text"
                    placeholder="Paste the job ad here to see which of its words your resume has."
                    multiline
                    rows={5}
                    formatting={false}
                    value={job.ad}
                    onChange={(v) => update(job.id, "ad", v)}
                  />
                  <AdMatch job={job} library={library} resumeIds={resumeIds} />
                </details>
                <div className="cells">
                  <Field
                    label="Notes"
                    placeholder="Who you spoke to, next steps, salary range…"
                    multiline
                    rows={3}
                    formatting={false}
                    value={job.notes}
                    onChange={(v) => update(job.id, "notes", v)}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="jobs-file">
        <p className="section-hint">
          Save a file to keep a copy. Open <code>applications.json</code> to add applications from another computer or from the
          Shortlist plugin.
        </p>
        <div className="resume-actions resume-actions-2">
          <button type="button" className="btn btn-secondary" onClick={() => download()} disabled={jobs.length === 0}>
            <Icon name="download" />
            Save file
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => fileRef.current?.click()}>
            <Icon name="upload" />
            Open file
          </button>
          <button
            type="button"
            className="btn btn-secondary jobs-csv"
            onClick={() => download(applicationsCsv, "text/csv")}
            disabled={jobs.length === 0}
          >
            <Icon name="download" />
            Save as spreadsheet (CSV)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            aria-label="Open an applications file"
            onChange={onFile}
          />
        </div>
        <p className={fileMessage.error ? "field-error" : "section-hint"} role={fileMessage.error ? "alert" : "status"}>
          {fileMessage.text}
        </p>
      </div>
    </div>
  );
}

export default JobTracker;
