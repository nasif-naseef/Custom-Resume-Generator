import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, test, expect, vi } from "vitest";
import App from "./App";

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

const preview = () => document.querySelector(".resume");
const tab = (name) => screen.getByRole("tab", { name });
const printButton = () => screen.getByRole("button", { name: /print or save as pdf/i });

test("renders the editor with Profile selected and Print disabled while empty", () => {
  render(<App />);
  expect(screen.getByText(/custom resume generator/i, { selector: "span" })).toBeInTheDocument();
  expect(tab("Profile")).toHaveAttribute("aria-selected", "true");
  expect(printButton()).toBeDisabled();
  expect(screen.getByText(/your resume starts here/i)).toBeInTheDocument();
});

test("profile typed in the editor shows in the preview and enables Print", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.type(screen.getByLabelText("Name"), "Jane Doe");
  await user.type(screen.getByLabelText("Email"), "jane@example.com");
  expect(within(preview()).getByText("Jane Doe")).toBeInTheDocument();
  expect(within(preview()).getByText("jane@example.com").closest("a")).toHaveAttribute(
    "href",
    "mailto:jane@example.com"
  );
  expect(printButton()).toBeEnabled();
  expect(screen.queryByText(/your resume starts here/i)).not.toBeInTheDocument();
});

test("arrow keys move between section tabs", async () => {
  const user = userEvent.setup();
  render(<App />);
  tab("Profile").focus();
  await user.keyboard("{ArrowRight}");
  expect(tab("Experience")).toHaveAttribute("aria-selected", "true");
  expect(tab("Experience")).toHaveFocus();
});

test("a later certificate can be edited and 'Certified by' is shown", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(tab("Certificates"));
  await user.click(screen.getByRole("button", { name: /add certificate/i }));
  await user.type(screen.getAllByLabelText("Name")[1], "AWS Developer");
  await user.type(screen.getAllByLabelText("Certified by")[1], "Amazon");
  expect(within(preview()).getByText("Certificates")).toBeInTheDocument();
  expect(within(preview()).getByText("AWS Developer")).toBeInTheDocument();
  expect(within(preview()).getByText("Amazon")).toBeInTheDocument();
});

test("each entry links to its own URL", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(tab("Projects"));
  await user.type(screen.getByLabelText("Name"), "First");
  await user.type(screen.getByLabelText("Link"), "https://first.example");
  await user.click(screen.getByRole("button", { name: /add project/i }));
  await user.type(screen.getAllByLabelText("Name")[1], "Second");
  await user.type(screen.getAllByLabelText("Link")[1], "https://second.example");
  expect(within(preview()).getByRole("link", { name: "First link" })).toHaveAttribute("href", "https://first.example");
  expect(within(preview()).getByRole("link", { name: "Second link" })).toHaveAttribute("href", "https://second.example");
});

test("entries can be added and removed", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(tab("Education"));
  expect(screen.getAllByLabelText("School")).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: /add education/i }));
  expect(screen.getAllByLabelText("School")).toHaveLength(2);
  await user.type(screen.getAllByLabelText("School")[1], "MIT");
  expect(screen.getByText("MIT", { selector: ".entry-title" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Remove education 1" }));
  expect(screen.getAllByLabelText("School")).toHaveLength(1);
  expect(screen.getByLabelText("School")).toHaveValue("MIT");
});

test("skills can be added with Enter and removed", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(tab("Skills"));
  await user.type(screen.getByLabelText("Add a skill"), "React{Enter}");
  expect(within(preview()).getByText("React")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Remove React" }));
  expect(within(preview()).queryByText("React")).not.toBeInTheDocument();
});

test("data survives a reload; Clear all asks first", async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await user.type(screen.getByLabelText("Name"), "Jane");
  unmount();

  render(<App />);
  expect(screen.getByLabelText("Name")).toHaveValue("Jane");

  const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false);
  await user.click(screen.getByRole("button", { name: /clear all/i }));
  expect(confirm).toHaveBeenCalled();
  expect(screen.getByLabelText("Name")).toHaveValue("Jane");

  confirm.mockReturnValueOnce(true);
  await user.click(screen.getByRole("button", { name: /clear all/i }));
  expect(screen.getByLabelText("Name")).toHaveValue("");
});
