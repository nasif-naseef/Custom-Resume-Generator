import { useId, useState } from "react";
import Field from "./editor/Field";
import { Icon } from "./icons";
import { STATUSES, STATUS_LABELS, useJobs } from "../resume/jobs";
import { safeHref } from "../resume/inline";
import { describe } from "../resume/library";

const isBlank = (job) => !job.company.trim() && !job.role.trim() && !job.notes.trim() && !job.link.trim();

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
// each one is a card like a resume entry. Stays in this browser.
function JobTracker({ library }) {
  const { jobs, saved, add, update, remove } = useJobs();
  const [filter, setFilter] = useState("all");
  const resumes = library.index.items.map((item) => describe(item));
  const counts = Object.fromEntries(STATUSES.map((s) => [s, jobs.filter((j) => j.status === s).length]));
  const shown = filter === "all" ? jobs : jobs.filter((j) => j.status === filter);

  const onAdd = () => {
    setFilter("all");
    const id = add(library.index.active);
    requestAnimationFrame(() => document.getElementById(`job-${id}`)?.querySelector("input")?.focus());
  };
  const onRemove = (job) => {
    if (isBlank(job) || window.confirm(`Remove the application to ${job.company || "this company"}?`)) remove(job.id);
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
        <button type="button" className="btn btn-primary" onClick={onAdd}>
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
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </SelectField>
                </div>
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
    </div>
  );
}

export default JobTracker;
