/**
 * The pictures: the photographs and their credits, the app screens, and the
 * redirects from the old site's addresses.
 */
import { describe, expect, it } from "vite-plus/test";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative: string) => readFileSync(join(root, relative), "utf8");
const built = (relative: string) => read(join("dist", "client", relative));

/** The page's own part: no header, no footer. */
const main = (page: string) =>
  built(page).split("<main")[1]?.split("</main>")[0] ?? "";
const images = (html: string) =>
  [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);

describe("every page that sells something shows it", () => {
  for (const [page, least] of [
    ["index.html", 6],
    ["nyuchi-lingo/index.html", 2],
    ["mukoko-lingo/index.html", 5],
    ["toddle-enhancement-extension/index.html", 5],
  ] as const) {
    const described = images(main(page)).filter((img) =>
      /\balt="[^"]{20,}"/.test(img),
    );

    it(`${page} has at least ${least} described pictures`, () => {
      expect(described.length).toBeGreaterThanOrEqual(least);
    });

    it(`${page} reserves each picture's size, so nothing shifts`, () => {
      for (const img of described) {
        expect(img).toMatch(/\bwidth="\d+"/);
        expect(img).toMatch(/\bheight="\d+"/);
      }
    });
  }
});

describe("photographs", () => {
  const data = read("src/data/photos.ts");
  const photographers = [...data.matchAll(/photographer: "([^"]+)"/g)].map(
    (m) => m[1]!,
  );
  const pages = [
    "index.html",
    "nyuchi-lingo/index.html",
    "mukoko-lingo/index.html",
  ].map(main);

  it("credits every photographer, on a page that shows the photo", () => {
    expect(photographers.length).toBeGreaterThan(0);
    for (const name of photographers)
      expect(
        pages.some((html) => html.includes(`>${name}</a>`)),
        name,
      ).toBe(true);
  });

  /* A stock photo of a classroom beside "We work inside your school" would
     otherwise read as a school Nyuchi Learning works with. */
  it("says on every page that shows them that they are stock photos", () => {
    for (const html of pages) expect(html).toMatch(/Stock photos? on Unsplash/);
  });

  it("serves them from this site, never from Unsplash", () => {
    for (const html of pages)
      for (const img of images(html))
        expect(img).not.toContain("images.unsplash.com");
  });
});

describe("addresses from the old site", () => {
  const rules = built("_redirects")
    .split("\n")
    .filter((line) => line.trim() && !line.startsWith("#"))
    .map((line) => line.trim().split(/\s+/));

  it("sends the ones Google reported to where their subject lives now", () => {
    const from = rules.map(([source]) => source);
    for (const path of ["/blog", "/blog/*", "/team", "/about", "/resources/*"])
      expect(from).toContain(path);
  });

  it("only redirects, and never hides a page that exists", () => {
    for (const [source, , status] of rules) {
      expect(["301", "302"], source).toContain(status);
      const page = join(root, "dist", "client", source!, "index.html");
      expect(existsSync(page), source).toBe(false);
    }
  });
});
