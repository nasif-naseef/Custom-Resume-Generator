import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { renderInline, stripInline } from "./inline";

const html = (text) => render(<p>{renderInline(text)}</p>).container.firstChild.innerHTML;

describe("inline formatting", () => {
  it("leaves plain text alone", () => {
    expect(renderInline("Plain text")).toBe("Plain text");
    expect(html("2 * 3 = 6 and a*b")).toBe("2 * 3 = 6 and a*b");
  });

  it("renders bold, italic and links", () => {
    expect(html("Cut costs **40%** in *one* quarter")).toBe("Cut costs <strong>40%</strong> in <em>one</em> quarter");
    expect(html("See [the repo](github.com/me/x)")).toBe(
      'See <a href="https://github.com/me/x" target="_blank" rel="noreferrer">the repo</a>'
    );
  });

  it("never makes a javascript: link and never renders HTML", () => {
    expect(html("[x](javascript:alert(1))")).not.toContain("<a");
    expect(html("<b>hi</b>")).toBe("&lt;b&gt;hi&lt;/b&gt;");
  });

  it("strips markers for plain text", () => {
    expect(stripInline("**Led** a *team* — [site](x.com)")).toBe("Led a team — site");
  });
});
