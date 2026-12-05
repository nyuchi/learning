/**
 * The CMS (EmDash on D1 and R2, issue 147): how it is wired into the site,
 * checked without a database. The full path (an admin publishing a post that
 * /news then shows) is checked by hand with `astro dev`; these hold the
 * wiring that keeps the rest of the site as it was.
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

import { siteHeaders } from "../src/lib/site-headers";
import { setupAllowed, setupKeyCookie } from "../src/lib/setup-key";
import { readHeaders } from "../scripts/lib/csp.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative: string) => readFileSync(join(root, relative), "utf8");
const wrangler = read("wrangler.jsonc");

describe("the CMS", () => {
  it("keeps its content in D1 and its media in R2, under the Worker's names", () => {
    expect(wrangler).toMatch(
      /"binding": "DB",\s+"database_name": "nyuchi-learning-cms"/,
    );
    expect(wrangler).toMatch(
      /"binding": "MEDIA", "bucket_name": "nyuchi-learning-media"/,
    );
    const config = read("astro.config.mjs");
    expect(config).toMatch(/d1\(\{ binding: "DB"/);
    expect(config).toMatch(/r2\(\{ binding: "MEDIA" \}\)/);
  });

  it("runs scheduled publishing from EmDash's Worker, every minute", () => {
    expect(wrangler).toMatch(/"main": "\.\/src\/worker\.ts"/);
    expect(wrangler).toMatch(/"crons": \["\* \* \* \* \*"\]/);
    expect(read("src/worker.ts")).toMatch(/EmDashWorker as default/);
  });

  it("sends a request that is no file to the Worker, so the admin and CMS pages are reached", () => {
    /* "404-page" would answer every navigation that is not a file with the
       404 page before the Worker ran, the admin included */
    expect(wrangler).toMatch(/"not_found_handling": "none"/);
  });

  it("keeps the site's own pages prerendered: only the CMS's pages and the 404 render on request", () => {
    expect(read("astro.config.mjs")).toMatch(/output: "static"/);
    for (const page of [
      "src/pages/news/index.astro",
      "src/pages/news/[slug].astro",
      "src/pages/[slug].astro",
      "src/pages/404.astro",
    ])
      expect(read(page), page).toMatch(/export const prerender = false;/);
    for (const page of [
      "src/pages/index.astro",
      "src/pages/toddle-enhancement-extension.astro",
      "src/pages/legal/privacy.astro",
    ])
      expect(read(page), page).not.toMatch(/prerender = false/);
  });

  it("gives a page the Worker renders the same headers as a file, from public/_headers", () => {
    const fromFile = readHeaders()[0]!.headers.map(
      (h: { key: string; value: string }) => [h.key, h.value],
    );
    expect(siteHeaders(read("public/_headers"))).toEqual(fromFile);
    expect(fromFile.map(([key]: string[]) => key)).toContain(
      "Content-Security-Policy",
    );
  });

  it("reads only the headers for every path, not another block's", () => {
    const text =
      "# a note\n/*\n  A: 1\n  B: two: parts\n\n/_astro/*\n  Cache-Control: immutable\n";
    expect(siteHeaders(text)).toEqual([
      ["A", "1"],
      ["B", "two: parts"],
    ]);
  });

  it("leaves EmDash's own routes to EmDash's stricter policy", () => {
    expect(read("src/middleware.ts")).toMatch(
      /startsWith\("\/_emdash"\)\) return response/,
    );
  });

  it("keeps the admin out of search: robots.txt and the sitemap", () => {
    expect(read("public/robots.txt")).toMatch(/^Disallow: \/_emdash\/$/m);
    expect(read("astro.config.mjs")).toMatch(/!page\.includes\("\/_emdash"\)/);
  });

  it("opens the setup wizard only to the holder of the setup key", () => {
    const key = "k".repeat(32);
    expect(setupAllowed(key, key)).toBe(true);
    expect(setupAllowed(key, "k".repeat(31) + "x")).toBe(false);
    expect(setupAllowed(key, "k".repeat(31))).toBe(false);
    expect(setupAllowed(key, undefined)).toBe(false);
    /* no key set, or a short one: setup is closed to everyone */
    expect(setupAllowed(undefined, "anything")).toBe(false);
    expect(setupAllowed("", "")).toBe(false);
    expect(setupAllowed("short", "short")).toBe(false);
    expect(setupKeyCookie(key)).toMatch(
      /Path=\/_emdash; Max-Age=3600; HttpOnly; Secure; SameSite=Strict$/,
    );
    const middleware = read("src/middleware.ts");
    expect(middleware).toMatch(/pathname === "\/_emdash\/api\/setup" \|\|/);
    expect(middleware).toMatch(/startsWith\("\/_emdash\/api\/setup\/"\)/);
    expect(middleware).toMatch(/Setup is closed/);
  });
});
