import { describe, expect, it } from "vitest";

import { signInUrl } from "./sign-in-redirect";

describe("signInUrl", () => {
  it("carries a same-site path back through sign-in", () => {
    expect(signInUrl("/tickets/abc")).toBe("/sign-in?redirect_url=%2Ftickets%2Fabc");
  });

  it("refuses protocol-relative and absolute URLs", () => {
    expect(signInUrl("//evil.example")).toBe("/sign-in?redirect_url=%2Fdashboard");
    expect(signInUrl("https://evil.example")).toBe("/sign-in?redirect_url=%2Fdashboard");
  });
});
