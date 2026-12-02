/**
 * The extension is free and open source (Apache-2.0, owner's decision of
 * 2 December 2026): every feature is free, there are no licences, keys or
 * claim links, and the old price cards are now "Support the project". This
 * replaces the old "after paying" checks (which guarded what a buyer was
 * told about claim links) with what a teacher and a past buyer are told now.
 */
import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");
const page = read("src/pages/toddle-enhancement-extension.astro");
const support = read("src/components/SupportProject.astro");
const site = read("src/data/site.ts");
const legal = read("src/data/legal.ts");

describe("support the project", () => {
  it("has a #support section on the product page, which the extension links to", () => {
    expect(page).toContain('<Section id="support"');
    expect(page).toContain("<SupportProject />");
    expect(page).not.toContain('id="pricing"');
  });

  it("links to the source, with id=source, and an optional donation", () => {
    expect(site).toContain(
      'source: "https://github.com/nyuchi/toddle-enhancement-extension"',
    );
    expect(site).toContain('donate: "https://buymeacoffee.com/bryany"');
    expect(support).toContain("View the source on GitHub");
    expect(support).toContain('"source"');
    expect(support).toContain("toddleExtension.donate");
    expect(support).toContain("toddleExtension.issues");
  });

  it("names no price and sells nothing", () => {
    for (const source of [page, support]) {
      expect(source).not.toMatch(/US\$\s?\d/);
      expect(source).not.toMatch(/\bper year\b/);
      expect(source).not.toMatch(
        /one-time link to your licence|Checkout is through|Buy — /i,
      );
    }
    expect(legal).not.toMatch(/export const (pricing|upgrade)\b/);
    expect(legal).not.toContain("buymeacoffee.com/bryany/e/");
  });

  it("tells past buyers how to get a refund, by email", () => {
    expect(legal).toContain(
      "If you bought a licence before the extension became free, you can ask for a refund.",
    );
    expect(legal).toMatch(/how: `Email \$\{legal\.supportEmail\}/);
    expect(page).toContain("refunds.how");
  });

  it("states the Apache-2.0 licence in the structured data", () => {
    expect(legal).toContain(
      'licenceUrl: "https://www.apache.org/licenses/LICENSE-2.0"',
    );
    expect(page).toContain("license: openSource.licenceUrl");
    expect(page).toContain('price: "0"');
  });
});
