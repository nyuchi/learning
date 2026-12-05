// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { d1, r2 } from "@emdash-cms/cloudflare";
import emdash from "emdash/astro";

/* Mzizi's browser floor (mzizi-css, mzizi-dev/mzizi-registry): the first
   versions with color-mix(), nesting and :is(). Lightning CSS encodes a
   version as major << 16 | minor << 8. */
const MZIZI_TARGETS = {
  chrome: 111 << 16,
  edge: 111 << 16,
  firefox: 113 << 16,
  safari: (16 << 16) | (2 << 8),
};

export default defineConfig({
  site: "https://learning.nyuchi.com",
  /* Astro's HTML compression drops the space where a line break sits between
     text and an inline tag ("Applies to<strong>…"), across the legal pages.
     The pages are small; correct words matter more than a few bytes. */
  compressHTML: false,

  /* Every page of the site is still prerendered (static output), served as
     files with public/_headers' CSP. EmDash (issue 147) adds the CMS: its
     admin at /_emdash/admin, its API, and the pages that read its content,
     rendered by the Worker (@astrojs/cloudflare), on D1 and R2. */
  output: "static",
  adapter: cloudflare(),

  integrations: [
    react(), // EmDash's admin is a React app
    emdash({
      database: d1({ binding: "DB", session: "auto" }),
      storage: r2({ binding: "MEDIA" }),
    }),
    sitemap({
      /* The thank-you page is where the feedback form lands; it is noindex and
         has nothing to find; nor have the 404 page and the CMS's own pages. */
      filter: (page) =>
        !page.includes("/feedback/thanks") &&
        !page.includes("/404") &&
        /* EmDash's admin, API and editor pages (issue 147) */
        !page.includes("/_emdash"),
      /* Make the sitemap agree with the pages' own canonical tags.
       *
       * The build emits directory-style output, so this integration listed
       * `/legal/privacy/` while the page itself declared
       * `<link rel="canonical" href="https://learning.nyuchi.com/legal/privacy">`
       * — no trailing slash. Google follows the sitemap, finds a page that says
       * it is not the canonical version of the URL it just fetched, and drops
       * it as a duplicate. Every URL in the sitemap was doing that, which is
       * why nothing indexed.
       *
       * tests/seo.test.ts now asserts the two agree, so this cannot drift back.
       */
      serialize(item) {
        item.url = item.url.replace(/(.+)\/$/, "$1");
        // The sitemap item takes an ISO 8601 string, not a Date.
        item.lastmod = new Date().toISOString();
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    /* Lightning CSS (issue 153), as Mzizi builds its stylesheets: it
       transforms and minifies the site's CSS, lowering nesting and
       color-mix() for Mzizi's browser floor. */
    css: {
      transformer: "lightningcss",
      lightningcss: { targets: MZIZI_TARGETS },
    },
    build: { cssMinify: "lightningcss" },
  },
});
