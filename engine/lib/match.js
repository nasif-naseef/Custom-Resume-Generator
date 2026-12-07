// Which names and repeated words in a job ad a resume has: the app's own
// adTerms/matchTerms, so the editor, the CLI and the MCP tool agree.
import { adTerms, matchTerms } from "../dist/model.js";

export const matchAd = (resume, adText) => matchTerms(adTerms(adText), resume);
