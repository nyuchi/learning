/**
 * The header's two calls to action: the page's own, and "Talk to us" beside it.
 */
import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const header = (page: string) =>
  readFileSync(join(root, "dist", "client", page), "utf8")
    .split("<header")[1]!
    .split("</header>")[0]!;
const talks = (page: string) =>
  header(page).match(/>\s*Talk to us\s*</g)?.length ?? 0;

describe("the header", () => {
  it("says Talk to us once on Nyuchi Lingo, whose own action it is", () => {
    expect(talks("nyuchi-lingo/index.html")).toBe(1);
  });

  it("keeps the quieter Talk to us beside a different action", () => {
    expect(talks("mukoko-lingo/index.html")).toBe(1);
  });
});
