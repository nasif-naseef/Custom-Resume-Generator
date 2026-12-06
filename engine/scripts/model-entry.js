// Build-time entry only (see scripts/build.js): the parts of the web app's
// model the engine needs, bundled into dist/model.js. The app stays the single
// source of truth for what a valid resume is.
export {
  normalizeResume,
  emptyResume,
  isResumeEmpty,
  isLetterEmpty,
  sectionOrder,
  visibleSections,
  PAGE_OPTIONS,
} from "../../app/src/resume/model.js";
export { BACKUP_FORMAT, LEGACY_BACKUP_FORMATS } from "../../app/src/resume/library.js";
export { MODES } from "../../app/src/resume/modes.js";
