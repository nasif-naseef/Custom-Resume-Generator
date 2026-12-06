import { render, screen } from "@testing-library/react";
import { beforeEach, test, expect } from "vitest";
import App from "./App";

beforeEach(() => localStorage.clear());

test("renders the editor and the print button", () => {
  render(<App />);
  expect(screen.getByText(/custom resume generator/i, { selector: "span" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /print this out/i })).toBeInTheDocument();
});
