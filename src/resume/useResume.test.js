import { renderHook, act } from "@testing-library/react";
import { beforeEach, test, expect } from "vitest";
import { useResume } from "./useResume";
import { STORAGE_KEY, emptyResume, saveResume } from "./model";

beforeEach(() => localStorage.clear());

const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY));

test("starts from whatever is saved", () => {
  const r = emptyResume();
  r.info.name = "Jane";
  saveResume(r);
  const { result } = renderHook(() => useResume());
  expect(result.current.resume.info.name).toBe("Jane");
});

test("setInfo updates a field and persists it", () => {
  const { result } = renderHook(() => useResume());
  act(() => result.current.setInfo("name", "Jane"));
  expect(result.current.resume.info.name).toBe("Jane");
  expect(stored().info.name).toBe("Jane");
});

test("updateEntry changes only the targeted entry", () => {
  const { result } = renderHook(() => useResume());
  act(() => result.current.addEntry("certificates"));
  act(() => result.current.updateEntry("certificates", 1, "name", "AWS"));
  const certs = result.current.resume.certificates;
  expect(certs[1].name).toBe("AWS");
  expect(certs[0].name).toBe("");
  expect(stored().certificates[1].name).toBe("AWS");
});

test("removeEntry removes by index but always leaves one entry", () => {
  const { result } = renderHook(() => useResume());
  act(() => result.current.addEntry("projects"));
  act(() => result.current.updateEntry("projects", 1, "name", "Keep"));
  act(() => result.current.removeEntry("projects", 0));
  expect(result.current.resume.projects.map((p) => p.name)).toEqual(["Keep"]);
  act(() => result.current.removeEntry("projects", 0));
  expect(result.current.resume.projects).toEqual([{ name: "", link: "", tech: "", desc: "" }]);
});

test("addEntry appends a blank entry", () => {
  const { result } = renderHook(() => useResume());
  act(() => result.current.addEntry("education"));
  expect(result.current.resume.education).toHaveLength(2);
  expect(result.current.resume.education[1].school).toBe("");
});

test("addTag trims, ignores blanks, and removeTag removes by index", () => {
  const { result } = renderHook(() => useResume());
  act(() => result.current.addTag("skills", "  JS "));
  act(() => result.current.addTag("skills", "   "));
  act(() => result.current.addTag("skills", "Go"));
  expect(result.current.resume.skills).toEqual(["JS", "Go"]);
  act(() => result.current.removeTag("skills", 0));
  expect(result.current.resume.skills).toEqual(["Go"]);
});

test("setTheme merges, and the font is persisted", () => {
  const { result } = renderHook(() => useResume());
  act(() => result.current.setTheme({ fontFamily: "Georgia" }));
  expect(result.current.resume.theme.fontFamily).toBe("Georgia");
  expect(result.current.resume.theme.primary).toBe("#34678c");
  expect(stored().theme.fontFamily).toBe("Georgia");
});

test("choosePalette sets colours and active index; savePalette appends", () => {
  const { result } = renderHook(() => useResume());
  act(() => result.current.choosePalette(2));
  expect(result.current.resume.theme).toMatchObject({ primary: "black", secondary: "#cddc39", activeIndex: 2 });
  const before = result.current.resume.theme.palette.length;
  act(() => result.current.savePalette(["#111111", "#222222"]));
  expect(result.current.resume.theme.palette).toHaveLength(before + 1);
  expect(result.current.resume.theme.palette.at(-1)).toEqual(["#111111", "#222222"]);
  expect(result.current.resume.theme).toMatchObject({ primary: "#111111", activeIndex: before });
});

test("reset clears everything", () => {
  const { result } = renderHook(() => useResume());
  act(() => result.current.setInfo("name", "Jane"));
  localStorage.setItem("name", "legacy");
  act(() => result.current.reset());
  expect(result.current.resume).toEqual(emptyResume());
  expect(localStorage.getItem("name")).toBeNull();
});
