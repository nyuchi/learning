#!/usr/bin/env node
/**
 * Mzizi's pattern stylesheets, copied in from the registry (issue 153).
 *
 * Mzizi moved its CSS to Lightning CSS and plain stylesheets built around
 * `tokens.css` (values only) and `floor.css` (the accessibility minimums),
 * in mzizi-dev/mzizi-registry's `styles/pattern/`. They are not in an npm
 * package yet, so this site keeps a copy, pinned to one registry commit:
 *
 *   src/styles/mzizi/tokens.css   values only, light and dark
 *
 * Each copy starts with a header naming the commit and source path. The rest
 * of the file is the registry's, byte for byte: nothing here edits a token.
 * When Mzizi publishes these in a package, import the package and delete
 * this script.
 *
 *   vpx scripts/sync-mzizi-css.mjs           fetch the pinned commit, write the copies
 *   vpx scripts/sync-mzizi-css.mjs --check   fail if a copy differs from the pinned commit
 *
 * To move to a newer registry commit, change REF and run it without --check,
 * then review the diff.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const REPO = "mzizi-dev/mzizi-registry";
/** registry main, 2026-11-28 (tokens with the nine chrome tokens of 2026-11-22) */
export const REF = "292ecc8f775eaa189550e7bb3add4df40d527d22";
/* floor.css joins when the first page moves to Mzizi's data-slot pattern:
   loaded now, it would size @bundu/ui's buttons by the kit's own floor
   (49px), not Mzizi's, and change the look (issue 153). */
export const FILES = ["tokens.css"];

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const OUT_DIR = join(root, "src", "styles", "mzizi");

/** The header written above the registry's own text. */
export const header = (file) =>
  `/* Copied from ${REPO}@${REF}, styles/pattern/${file}.\n` +
  `   Do not edit: run \`vpx scripts/sync-mzizi-css.mjs\` (issue 153). */\n`;

async function fetchSource(file) {
  const url = `https://raw.githubusercontent.com/${REPO}/${REF}/styles/pattern/${file}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.text();
}

async function main() {
  const check = process.argv.includes("--check");
  mkdirSync(OUT_DIR, { recursive: true });
  let stale = 0;
  for (const file of FILES) {
    const want = header(file) + (await fetchSource(file));
    const path = join(OUT_DIR, file);
    let have = "";
    try {
      have = readFileSync(path, "utf8");
    } catch {
      /* not written yet */
    }
    if (have === want) continue;
    if (check) {
      console.error(`${path} differs from ${REPO}@${REF.slice(0, 7)}`);
      stale++;
    } else {
      writeFileSync(path, want);
      console.log(`wrote ${path}`);
    }
  }
  if (stale) {
    console.error(
      "Run `vpx scripts/sync-mzizi-css.mjs`, then review the diff.",
    );
    process.exit(1);
  }
  if (check) console.log(`Mzizi stylesheets match ${REF.slice(0, 7)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
