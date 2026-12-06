import { beforeEach, describe, expect, it } from "vitest";
import { INDEX_KEY, MAIN_ID, createResume, deleteResume, keyFor, loadIndex } from "./library";
import { STORAGE_KEY, saveResume, emptyResume, loadResume } from "./model";

beforeEach(() => localStorage.clear());

describe("resume library", () => {
  it("starts with the existing resume as the first one, under the original key", () => {
    expect(loadIndex(localStorage)).toEqual({ active: MAIN_ID, items: [{ id: MAIN_ID, name: "" }] });
    expect(keyFor(MAIN_ID)).toBe(STORAGE_KEY);
  });

  it("repairs a broken index", () => {
    localStorage.setItem(INDEX_KEY, JSON.stringify({ active: "gone", items: [{ id: "a b" }, { id: "x" }, { id: "x" }, 5] }));
    expect(loadIndex(localStorage)).toEqual({ active: "x", items: [{ id: "x", name: "" }] });
    localStorage.setItem(INDEX_KEY, "not json");
    expect(loadIndex(localStorage).items).toHaveLength(1);
  });

  it("duplicates a resume's content and deletes only its own key", () => {
    saveResume({ ...emptyResume(), info: { ...emptyResume().info, name: "Jane" } }, localStorage);
    const next = createResume(loadIndex(localStorage), { from: MAIN_ID, name: "Copy" }, localStorage);
    expect(next.items).toHaveLength(2);
    expect(loadResume(localStorage, keyFor(next.active)).info.name).toBe("Jane");
    const after = deleteResume(next, next.active, localStorage);
    expect(after).toEqual({ active: MAIN_ID, items: [{ id: MAIN_ID, name: "" }] });
    expect(localStorage.getItem(keyFor(next.active))).toBeNull();
    expect(loadResume(localStorage).info.name).toBe("Jane");
  });

  it("deleting the only resume leaves a blank one", () => {
    saveResume(emptyResume(), localStorage);
    const after = deleteResume(loadIndex(localStorage), MAIN_ID, localStorage);
    expect(after.items).toEqual([{ id: MAIN_ID, name: "" }]);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
