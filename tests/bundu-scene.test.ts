/**
 * The Bundu scene behind the home hero (issue 160). It is decoration, so the
 * page must hide it from assistive technology, offer a way to pause it
 * (WCAG 2.2.2), and keep the statement readable without it.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";

const home = readFileSync(
  new URL("../dist/client/index.html", import.meta.url),
  "utf8",
);
const css = readFileSync(
  new URL("../src/styles/site/home.css", import.meta.url),
  "utf8",
);
const scene = readFileSync(
  new URL("../src/scripts/bundu-scene.js", import.meta.url),
  "utf8",
);

describe("the Bundu scene", () => {
  it("is hidden from assistive technology and fills a marked host", () => {
    expect(home).toMatch(/<canvas[^>]*data-bundu-scene[^>]*aria-hidden="true"/);
    expect(home).toMatch(/<section[^>]*data-bundu-host/);
  });

  it("can be paused, and the control goes away under reduced motion", () => {
    expect(home).toMatch(
      /<button[^>]*data-bundu-toggle[^>]*aria-pressed="false"[^>]*>\s*Pause animation/,
    );
    expect(css).toMatch(
      /\.bundu-scene-toggle\s*\{[\s\S]*?prefers-reduced-motion: reduce[\s\S]*?display: none/,
    );
  });

  it("stays still under reduced motion and sleeps when hidden", () => {
    expect(scene).toContain("prefers-reduced-motion: reduce");
    expect(scene).toContain("IntersectionObserver");
    expect(scene).toContain("document.hidden");
  });

  it("takes its one brand colour from the page, not from the script", () => {
    expect(scene).toContain("--scene-accent");
    expect(css).toMatch(/--scene-accent:\s*var\(--site-scene-accent\)/);
  });

  it("loads from the site itself, with no inline script for the CSP to allow", () => {
    expect(home).toMatch(
      /<script type="module" src="\/_astro\/BunduScene[^"]+\.js"/,
    );
  });
});
