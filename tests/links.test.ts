/**
 * The outbound links are most of what this site does, so a moved destination
 * should fail here rather than quietly 404 for a visitor.
 */
import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative: string) => readFileSync(join(root, relative), "utf8");

const siteData = read("src/data/site.ts");
const home = read("src/pages/index.astro");
const extensionPage = read("src/pages/toddle-enhancement-extension.astro");

describe("ecosystem destinations", () => {
  for (const url of [
    "https://bundu.org/education",
    "https://www.nyuchi.com/learning",
    // Mukoko Lingo's live app, as its own repository's README names it.
    "https://lingo.mukoko.com",
  ]) {
    it(`links to ${url}`, () => {
      expect(`${home}${siteData}`).toContain(url);
    });
  }

  it("does not link to the retired education.bundu.org subdomain", () => {
    expect(`${home}${siteData}`).not.toContain("education.bundu.org");
  });
});

describe("outbound links", () => {
  const sources = [siteData, home, extensionPage].join("\n");
  const urls = [...sources.matchAll(/https?:\/\/[^"'\s`)]+/g)].map(
    (match) => match[0],
  );

  it("finds links to check", () => {
    expect(urls.length).toBeGreaterThan(5);
  });

  it("uses HTTPS everywhere", () => {
    const insecure = urls.filter((url) => url.startsWith("http://"));
    expect(insecure, `these should be https: ${insecure.join(", ")}`).toEqual(
      [],
    );
  });

  /* A target="_blank" without rel=noopener hands the opened page a handle on
     this one. Nothing here opens in a new tab, but the rel is set anyway so
     adding one later cannot silently introduce the hole. */
  it("marks external links rel=noopener noreferrer", () => {
    const externalAnchors = [
      ...sources.matchAll(/<a\b[^>]*href=\{?["']?https?:[^>]*>/gi),
    ].map((match) => match[0]);
    for (const anchor of externalAnchors) {
      expect(anchor, `missing rel on: ${anchor}`).toMatch(
        /rel="noopener noreferrer"/,
      );
    }
  });
});

describe("the extension page", () => {
  const sources = [siteData, home, extensionPage].join("\n");

  /* The extension is open source (Apache-2.0) and its repository is public,
     so its own repository (its code, issues, licence and releases page) is
     the one GitHub link allowed here. Any other (another repository, a
     download) is a mistake. */
  it("links to GitHub only for the extension's own public repository", () => {
    const repo = "https://github.com/nyuchi/toddle-enhancement-extension";
    const links = [
      ...sources.matchAll(/https:\/\/github\.com\/[^"'\s`)]+/g),
    ].map((match) => match[0]);
    expect(links).toContain(repo);
    const others = links.filter(
      (link) =>
        link !== repo &&
        link !== `${repo}/issues` &&
        link !== `${repo}/releases` &&
        link !== `${repo}/blob/main/LICENSE`,
    );
    expect(others, `remove these: ${others.join(", ")}`).toEqual([]);
  });

  /* One switch drives every call to action: the store listing. It is live, so
     the switch is set; this asserts it points at the real listing and stays
     wired, so the pages never fall back to "not yet" by accident. */
  it("drives its calls to action from the store switch", () => {
    expect(siteData).toMatch(
      /webStore:\s*"https:\/\/chromewebstore\.google\.com\/detail\/ofliokikjmkkdkinbdnadbjjdmkjdjfi"/,
    );
    expect(extensionPage).toContain("toddleExtension.webStore");
    expect(extensionPage).toContain("toddleExtension.enquiry");
  });

  it("offers a support address", () => {
    expect(siteData).toContain("support@nyuchi.com");
  });

  /* The privacy claim is the reason a school would adopt this, so the page must
     keep stating the limits next to it. */
  it("states what the flag switch does not do", () => {
    expect(extensionPage).toContain("What it does not do");
  });

  /* The feature conceals flags and deliberately never hides names.
     Describing it as anonymising the class would be a false claim on a page a
     school reads before trusting it. */
  it("does not claim to hide student names", () => {
    expect(extensionPage).toContain("It conceals flags, not names");
    expect(extensionPage).not.toMatch(/Present mode/);
  });

  /* Since 0.9.0 the extension never hides Toddle's own flags: a teacher
     conceals them for a shared screen. "Hide flags" would promise the old
     behaviour. */
  it("says flags are concealed, not hidden", () => {
    for (const source of [extensionPage, home]) {
      expect(source).not.toMatch(/\bhid(e|es|ing) (student |toddle's )?flags/i);
    }
  });
});
