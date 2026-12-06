// The job tracker: applications across all resumes, kept in this browser.
import { useCallback, useEffect, useMemo, useState } from "react";

export const JOBS_KEY = "jobs:v1";
export const STATUSES = ["wishlist", "applied", "interview", "offer", "rejected"];
export const STATUS_LABELS = {
  wishlist: "Wishlist",
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
};
const FIELDS = ["company", "role", "date", "link", "notes", "resume"];

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const str = (v) => (typeof v === "string" ? v : "");

export const blankJob = (resume = "") => ({
  id: Math.random().toString(36).slice(2, 10),
  status: "wishlist",
  ...Object.fromEntries(FIELDS.map((k) => [k, ""])),
  resume,
});

export function normalizeJobs(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  return raw.filter(isObject).flatMap((item) => {
    const id = str(item.id);
    if (!id || seen.has(id)) return [];
    seen.add(id);
    const job = { id, status: STATUSES.includes(item.status) ? item.status : "wishlist" };
    for (const k of FIELDS) job[k] = str(item[k]);
    return [job];
  });
}

export function loadJobs(storage = window.localStorage) {
  try {
    return normalizeJobs(JSON.parse(storage.getItem(JOBS_KEY)));
  } catch {
    return [];
  }
}

export function saveJobs(jobs, storage = window.localStorage) {
  try {
    storage.setItem(JOBS_KEY, JSON.stringify(jobs));
    return true;
  } catch {
    return false;
  }
}

export function useJobs() {
  const [jobs, setJobs] = useState(() => loadJobs());
  const [saved, setSaved] = useState(true);
  useEffect(() => setSaved(saveJobs(jobs)), [jobs]);

  // Newest first: the one you just added is the one you're about to fill in.
  const add = useCallback((resume) => {
    const job = blankJob(resume);
    setJobs((list) => [job, ...list]);
    return job.id;
  }, []);
  const update = useCallback(
    (id, field, value) => setJobs((list) => list.map((j) => (j.id === id ? { ...j, [field]: value } : j))),
    []
  );
  const remove = useCallback((id) => setJobs((list) => list.filter((j) => j.id !== id)), []);

  return useMemo(() => ({ jobs, saved, add, update, remove }), [jobs, saved, add, update, remove]);
}
