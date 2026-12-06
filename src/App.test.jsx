import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, test, expect } from "vitest";
import App from "./App";

beforeEach(() => localStorage.clear());

const preview = () => document.querySelector(".resume");
const tab = (name) => screen.getByRole("tab", { name });

test("renders the editor and the print button", () => {
  render(<App />);
  expect(screen.getByText(/custom resume generator/i, { selector: "span" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /print this out/i })).toBeInTheDocument();
  expect(tab("Info")).toHaveAttribute("aria-selected", "true");
});

test("info typed in the editor shows in the preview", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.type(screen.getByLabelText("Name"), "Jane Doe");
  await user.type(screen.getByLabelText("Email"), "jane@example.com");
  expect(within(preview()).getByText("Jane Doe")).toBeInTheDocument();
  expect(within(preview()).getByText("jane@example.com").closest("a")).toHaveAttribute(
    "href",
    "mailto:jane@example.com"
  );
});

test("certificate #4 can be edited and 'Certified by' is shown (both were broken)", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(tab("Certificates"));
  const names = screen.getAllByLabelText("Name");
  const by = screen.getAllByLabelText("Certified by");
  await user.type(names[3], "AWS Developer");
  await user.type(by[3], "Amazon");
  expect(within(preview()).getByText("Certificates")).toBeInTheDocument();
  expect(within(preview()).getByText("AWS Developer")).toBeInTheDocument();
  expect(within(preview()).getByText("Amazon")).toBeInTheDocument();
});

test("each entry links to its own URL (project #3 used #2's link)", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(tab("Projects"));
  await user.type(screen.getAllByLabelText("Name")[2], "Third");
  await user.type(screen.getAllByLabelText("Link")[2], "https://third.example");
  expect(within(preview()).getByRole("link", { name: "Third link" })).toHaveAttribute(
    "href",
    "https://third.example"
  );
});

test("skills can be added with Enter and removed", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(tab("Skills"));
  await user.type(screen.getByLabelText("Skills"), "React{Enter}");
  expect(within(preview()).getByText("React")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Remove React" }));
  expect(within(preview()).queryByText("React")).not.toBeInTheDocument();
});

test("'Add more' adds another entry", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(tab("Education"));
  expect(screen.getAllByLabelText("School")).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: /add more education/i }));
  expect(screen.getAllByLabelText("School")).toHaveLength(2);
});

test("data survives a reload and Clear All wipes it", async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await user.type(screen.getByLabelText("Name"), "Jane");
  unmount();

  render(<App />);
  expect(screen.getByLabelText("Name")).toHaveValue("Jane");
  await user.click(screen.getByRole("button", { name: /clear all/i }));
  expect(screen.getByLabelText("Name")).toHaveValue("");
});
