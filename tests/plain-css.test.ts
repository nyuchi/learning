/**
 * Pages moved off Tailwind (issue 153) stay off it.
 *
 * A converted page uses only its plain-CSS classes, plus the @bundu/ui
 * component classes every page shares until the kit itself moves. Its
 * stylesheet reads tokens only, and every token it reads exists.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative: string) => readFileSync(join(root, relative), "utf8");

/** Pages converted so far, and the plain-CSS classes they may use. */
const CONVERTED = ["src/pages/accessibility.astro"];
const DOCUMENT = [
  "doc-title",
  "doc-meta",
  "doc-heading",
  "doc-text",
  "doc-list",
];
/** @bundu/ui's shared component classes, which move with the kit. */
const KIT = ["container-prose", "section", "eyebrow", "link"];

/** Every custom property a stylesheet defines. */
const defined = (css: string) =>
  new Set([...css.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));

describe("pages off Tailwind", () => {
  for (const page of CONVERTED)
    it(`${page} uses no utility class`, () => {
      const classes = [...read(page).matchAll(/class="([^"]*)"/g)].flatMap(
        (m) => m[1]!.split(/\s+/).filter(Boolean),
      );
      expect(classes.length).toBeGreaterThan(0);
      for (const name of classes)
        expect([...DOCUMENT, ...KIT], name).toContain(name);
    });
});

describe("src/styles/site/document.css", () => {
  const css = read("src/styles/site/document.css").replace(
    /\/\*[\s\S]*?\*\//g,
    "",
  );
  const declarations = [...css.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/g)];

  it("reads tokens for every length, size and colour", () => {
    expect(declarations.length).toBeGreaterThan(0);
    for (const [, prop, value] of declarations) {
      /* keywords and zero are not values to tokenise */
      const raw = value!
        .replace(/var\(--[a-z0-9-]+\)/g, "")
        .replace(/\b100%/g, "") // the full width of the column
        .replace(
          /\b(0|none|disc|decimal|outside|balance|pretty|solid|underline|auto)\b/g,
          "",
        )
        .trim();
      expect(raw, `${prop}: ${value}`).toBe("");
    }
  });

  it("reads only tokens that exist", () => {
    const tokens = new Set([
      ...defined(read("src/styles/mzizi/tokens.css")),
      ...defined(read("src/styles/site/tokens.css")),
    ]);
    for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)\)/g))
      expect(tokens.has(name!), name).toBe(true);
  });
});
