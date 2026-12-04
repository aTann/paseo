import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const indexHtml = readFileSync(new URL("../../../public/index.html", import.meta.url), "utf8");

describe("window chrome no-drag backstop", () => {
  it("scopes Electron no-drag to drag surfaces, overlays, and explicit window slots", () => {
    const match = indexHtml.match(
      /\/\* Only interactive controls that can overlap a window drag surface[\s\S]*?-webkit-app-region:\s*no-drag !important;/,
    );
    expect(match).not.toBeNull();
    const rule = match![0];
    expect(rule).toContain("[data-window-drag-region] ~ *");
    expect(rule).toContain("[data-window-overlay-host]");
    expect(rule).toContain("[data-window-no-drag]");
    expect(rule).not.toContain("[data-window-chrome]");
    expect(rule).not.toContain("[data-window-content]");
  });
});
