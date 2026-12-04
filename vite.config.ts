// Vite+ configuration: the org's standard check, lint and format settings.
// See nyuchi/.github/.github/workflows/reusable-vite-plus.yml.
import { defineConfig } from "vite-plus";

export default defineConfig({
  // `vp check` reads ONLY this block, not .oxfmtrc.json. These values mirror
  // nyuchi/.github/.oxfmtrc.json, which the org-required `vite-plus / fmt`
  // job uses on Markdown and JSON. Keep the two identical: two formatters
  // with different settings on one file can never both pass.
  fmt: {
    printWidth: 80,
    proseWrap: "preserve",
    tabWidth: 2,
    useTabs: false,
    endOfLine: "lf",
    trailingComma: "all",
    sortPackageJson: false,
    // Copied byte for byte from the Mzizi registry (scripts/sync-mzizi-css.mjs);
    // .prettierignore skips the same path, and tests/toolchain.test.ts holds the two.
    ignorePatterns: ["src/styles/mzizi/**"],
    overrides: [
      {
        files: ["*.md", "*.mdx"],
        options: { embeddedLanguageFormatting: "off" },
      },
    ],
  },
  lint: {
    // Without typeCheck, `vp check` is oxlint only and passes type errors.
    options: { typeAware: true, typeCheck: true },
  },
  // Was vitest.config.ts. Astro does not read this file (it builds with its
  // own Vite config from astro.config.mjs), so it cannot change the site.
  test: {
    include: ["tests/**/*.test.{ts,js}"],
    environment: "node",
  },
});
