// Output paths come from command lines and from agents, some of which read
// files other people wrote. A write only goes to a file of the kind the command
// makes, so a tool call can't overwrite a shell profile or a source file.
import { extname } from "node:path";

export function checkOut(path, extension, what) {
  if (extname(String(path)).toLowerCase() !== extension) {
    throw new RangeError(`${what} must be written to a ${extension} file; "${path}" isn't one.`);
  }
  return path;
}
