#!/usr/bin/env node
/**
 * The share image (issue 161): public/brand/og.jpg, 1200 by 630, the size
 * LinkedIn, WhatsApp, X and Slack show beside a shared link.
 *
 * It is a still of the Bundu scene (src/scripts/bundu-scene.js, issue 160) at
 * golden hour, with the wordmark and the home page's statement. The image is
 * committed; run this again only when the scene or the statement changes:
 *
 *   vpx scripts/og-image.mjs
 *
 * It loads the site's fonts from Google Fonts, so it needs the network.
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { findChromium } from "./lib/browser.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const scene = readFileSync(
  join(root, "src/scripts/bundu-scene.js"),
  "utf8",
).replace("export function mountBunduScene", "function mountBunduScene");
const bee = readFileSync(
  join(root, "public/brand/nyuchi-bee-light.png"),
).toString("base64");

const html = `<!doctype html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;600&family=Noto+Sans:wght@400;500&display=swap" rel="stylesheet">
<style>
  html, body { margin: 0; }
  #card { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #f4f3f0; color: #1a1917; font-family: "Noto Sans", sans-serif; }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; --scene-accent: #ffd740;
    -webkit-mask-image: linear-gradient(to right, transparent 20%, #000 58%); mask-image: linear-gradient(to right, transparent 20%, #000 58%); }
  .text { position: absolute; left: 64px; top: 56px; width: 600px; }
  .brand { display: flex; align-items: center; gap: 14px; font: 600 30px/1 "Noto Serif", serif; }
  .brand img { width: 40px; height: 40px; }
  h1 { margin: 64px 0 0; font: 400 66px/1.08 "Noto Serif", serif; letter-spacing: -0.02em; }
  p { margin: 28px 0 0; max-width: 500px; font-size: 27px; line-height: 1.4; color: #55534f; }
  .url { position: absolute; left: 64px; bottom: 48px; font-size: 22px; font-weight: 500; color: #5d4037; }
</style>
<div id="card">
  <canvas id="scene"></canvas>
  <div class="text">
    <div class="brand"><img src="data:image/png;base64,${bee}" alt="">Nyuchi Learning</div>
    <h1>Built for your school, not for every school.</h1>
    <p>Open tools for schools, built to open standards and handed over.</p>
  </div>
  <div class="url">learning.nyuchi.com</div>
</div>`;

const browser = await chromium.launch({ executablePath: findChromium() });
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});
await page.setContent(html, { waitUntil: "networkidle" });
await page.addScriptTag({ content: scene });
await page.evaluate(() => {
  // eslint-disable-next-line no-undef -- defined by the script tag above
  mountBunduScene(
    document.getElementById("scene"),
    document.getElementById("card"),
    { time: "golden" },
  ).setPaused(true);
});
await page.waitForTimeout(1200);
const out = join(root, "public/brand/og.jpg");
await page
  .locator("#card")
  .screenshot({ path: out, type: "jpeg", quality: 88 });
await browser.close();
console.log(`wrote ${out}`);
