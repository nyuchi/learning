/**
 * SEO and agent-readiness.
 *
 * These pages are read by search crawlers and by assistants answering "is this
 * safe for our school?". A missing canonical or a stale llms.txt is the kind
 * of regression nobody notices until the answer being given about the product
 * is wrong.
 */
import { describe, expect, it } from "vite-plus/test";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { releases, taggedTestBuilds } from "../src/data/releases";
import { toddleExtension } from "../src/data/site";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative: string) => readFileSync(join(root, relative), "utf8");
const built = (relative: string) => read(join("dist", "client", relative));

const PAGES = [
  "index.html",
  "toddle-enhancement-extension/index.html",
  "toddle-enhancement-extension/releases/index.html",
  "mukoko-lingo/index.html",
  "nyuchi-lingo/index.html",
  "legal/privacy/index.html",
  "legal/terms/index.html",
  "legal/security/index.html",
  "legal/cookies/index.html",
  "legal/data/index.html",
  "legal/student-privacy/index.html",
  "legal/vulnerability-disclosure/index.html",
  "legal/notice/index.html",
  "accessibility/index.html",
  "feedback/index.html",
];

describe("every page", () => {
  for (const page of PAGES) {
    describe(page, () => {
      const html = built(page);

      it("has a canonical URL on the production host", () => {
        const match = /<link rel="canonical" href="([^"]+)"/.exec(html);
        expect(match?.[1]).toMatch(/^https:\/\/learning\.nyuchi\.com/);
      });

      it("has a title and a description", () => {
        expect(/<title>[^<]{10,}<\/title>/.test(html)).toBe(true);
        expect(/<meta name="description" content="[^"]{50,}"/.test(html)).toBe(
          true,
        );
      });

      it("has a share image, on the production host, for every network (issue 161)", () => {
        const image = /<meta property="og:image" content="([^"]+)"/.exec(
          html,
        )?.[1];
        expect(image).toMatch(
          /^https:\/\/learning\.nyuchi\.com\/.+\.(jpg|png)$/,
        );
        expect(
          existsSync(join(root, "dist", "client", new URL(image!).pathname)),
        ).toBe(true);
        expect(html).toContain(
          '<meta property="og:image:width" content="1200">',
        );
        expect(html).toContain(
          '<meta property="og:image:height" content="630">',
        );
        expect(
          /<meta property="og:image:alt" content="[^"]{20,}"/.test(html),
        ).toBe(true);
        expect(html).toContain(
          `<meta name="twitter:image" content="${image}">`,
        );
        expect(/<meta name="twitter:title" content="[^"]+"/.test(html)).toBe(
          true,
        );
        expect(
          /<meta name="twitter:description" content="[^"]+"/.test(html),
        ).toBe(true);
      });

      it("emits a valid JSON-LD graph", () => {
        const match =
          /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(
            html,
          );
        expect(match, "no JSON-LD found").toBeTruthy();
        const graph = JSON.parse(match![1]);
        expect(graph["@context"]).toBe("https://schema.org");
        const types = graph["@graph"].map(
          (node: { "@type": string }) => node["@type"],
        );
        expect(types).toContain("Organization");
        expect(types).toContain("WebSite");
        expect(types).toContain("WebPage");
      });
    });
  }
});

describe("crawlers and assistants", () => {
  it("ships robots.txt pointing at the sitemap", () => {
    const robots = built("robots.txt");
    expect(robots).toContain(
      "Sitemap: https://learning.nyuchi.com/sitemap-index.xml",
    );
  });

  it("ships a sitemap whose URLs are exactly the pages' canonicals", () => {
    expect(existsSync(join(root, "dist", "client", "sitemap-index.xml"))).toBe(
      true,
    );
    const sitemap = built("sitemap-0.xml");

    /* Compare the two SETS, not substrings.
     *
     * This assertion used to be a `toContain` per path, which passes when the
     * sitemap says `/legal/privacy/` and the page says `/legal/privacy` — the
     * canonical is a substring of the sitemap entry. That is exactly the bug it
     * existed to catch: Google follows the sitemap, reads a page declaring a
     * different canonical, and drops the URL as a duplicate. Nothing indexed,
     * and every check here was green.
     *
     * A set comparison cannot be satisfied by a prefix. */
    const inSitemap = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((match) => match[1])
      .sort();

    const canonicals = [
      ...PAGES.map((page) => {
        const html = built(page);
        const found = html.match(/<link rel="canonical" href="([^"]+)"/);
        expect(found, `${page} declares no canonical`).not.toBeNull();
        return found![1];
      }),
      /* rendered on request (the CMS, issue 147), so not in dist/: the
         canonical its source declares */
      ...["src/pages/news/index.astro"].map((page) => {
        const found = read(page).match(/canonical="([^"]+)"/);
        expect(found, `${page} declares no canonical`).not.toBeNull();
        return new URL(found![1], "https://learning.nyuchi.com").toString();
      }),
    ].sort();

    expect(inSitemap).toEqual(canonicals);
  });

  it("keeps the feedback thank-you page out of search", () => {
    const thanks = built("feedback/thanks/index.html");
    expect(thanks).toContain('<meta name="robots" content="noindex">');
    expect(built("sitemap-0.xml")).not.toContain("/feedback/thanks");
  });

  it("gives every sitemap entry a lastmod", () => {
    /* Search Console reports its absence, and without it a crawler has no
       cheap signal that a page changed. */
    const sitemap = built("sitemap-0.xml");
    const locs = [...sitemap.matchAll(/<loc>/g)].length;
    const lastmods = [...sitemap.matchAll(/<lastmod>/g)].length;
    expect(lastmods).toBe(locs);
  });

  it("ships llms.txt describing the product accurately", () => {
    const llms = built("llms.txt");
    expect(llms.startsWith("# Nyuchi Learning")).toBe(true);
    // The two claims most likely to be repeated back by an assistant.
    expect(llms).toContain("It conceals flags, not names");
    expect(llms).not.toMatch(/\bhid(e|ing) (student |toddle's )?flags/i);
    expect(llms).toContain("transmits nothing");
  });
});

describe("the footer is the canonical navigation", () => {
  /* Every page must be reachable from the footer: it is the only navigation
     that appears on every page, so a page missing from it is a page only
     reachable by knowing the URL. */
  const footer = built("index.html").split("<footer")[1] ?? "";

  it("links to every page of the site", () => {
    for (const page of PAGES) {
      const path = `/${page.replace(/\/?index\.html$/, "")}`;
      if (path === "/") continue;
      expect(footer, `footer does not link to ${path}`).toContain(
        `href="${path}"`,
      );
    }
  });

  it("says Nyuchi is not affiliated with Toddle", () => {
    expect(footer).toContain(
      "not affiliated with, endorsed by or sponsored by Toddle",
    );
  });
});

describe("llms.txt", () => {
  it("lists every legal page", () => {
    const llms = built("llms.txt");
    for (const page of PAGES.filter((p) => /^(legal|accessibility)/.test(p))) {
      const path = page.replace(/\/index\.html$/, "");
      expect(llms, `llms.txt does not list /${path}`).toContain(
        `https://learning.nyuchi.com/${path})`,
      );
    }
  });
});

describe("security.txt", () => {
  /* RFC 9116: Contact and Expires are required; an expired file is to be
     treated as stale, so it fails here a month before it lapses. */
  const text = built(".well-known/security.txt");
  const field = (name: string) =>
    new RegExp(`^${name}: (.+)$`, "m").exec(text)?.[1];

  it("is served from /.well-known with the required fields", () => {
    expect(field("Contact")).toBe("mailto:security@nyuchi.com");
    expect(field("Preferred-Languages")).toBe("en");
    expect(field("Canonical")).toBe(
      "https://learning.nyuchi.com/.well-known/security.txt",
    );
    expect(field("Policy")).toBe(
      "https://learning.nyuchi.com/legal/vulnerability-disclosure",
    );
  });

  it("has not expired, and will not for at least a month", () => {
    const expires = Date.parse(field("Expires") ?? "");
    expect(Number.isNaN(expires)).toBe(false);
    expect(expires - Date.now()).toBeGreaterThan(30 * 24 * 60 * 60 * 1000);
  });
});

describe("the security page", () => {
  /* Privacy and legal reviewers read this page instead of the extension's
     private repository, so the parts they will look for must be there. */
  const page = built("legal/security/index.html");

  it("states how to report a vulnerability and when we answer", () => {
    expect(page).toContain("mailto:security@nyuchi.com?subject=Security");
    expect(page).toContain("within 3 working days");
  });

  it("names the review, the release that fixed it, and the residual limit", () => {
    expect(page).toContain("1 October 2026");
    expect(page).toContain("0.8.2");
    expect(page).toContain("Content-Security-Policy");
  });

  it("is linked from the privacy policy and llms.txt", () => {
    expect(built("legal/privacy/index.html")).toContain(
      'href="/legal/security"',
    );
    expect(built("llms.txt")).toContain(
      "https://learning.nyuchi.com/legal/security",
    );
  });
});

describe("the releases page", () => {
  /* The extension's menu links to #v<its version>, and its repository is
     private: the page must keep every anchor and offer nothing to download. */
  const page = built("toddle-enhancement-extension/releases/index.html");

  it("gives each version, and each test build, its own anchor", () => {
    for (const version of [
      "0.9.0",
      "0.8.2",
      "0.8.1",
      "0.8.0",
      "0.8.3",
      "0.8.13",
    ]) {
      expect(page).toContain(`id="v${version}"`);
    }
  });

  /** One release's part of the page, from its anchor to the next release's. */
  const release = (version: string) => {
    const from = page.search(
      new RegExp(`<li id="v${version.replaceAll(".", "\\.")}"`),
    );
    expect(from).toBeGreaterThan(-1);
    const next = page.slice(from + 1).search(/<li id="v\d/);
    return next === -1 ? page.slice(from) : page.slice(from, from + 1 + next);
  };

  it("says 0.9.0 is on the Chrome Web Store, from 7 October 2026", () => {
    const v090 = release("0.9.0");
    expect(v090).not.toContain("Coming soon to the Chrome Web Store");
    expect(v090).toContain("On the Chrome Web Store");
    expect(v090).toContain('datetime="2026-10-07"');
  });

  it("gives every tagged test build an anchor, once", () => {
    /* The extension's menu links each test build to #v<version>. The list is
       kept in src/data/releases.ts, not fetched: the repository is private,
       and a test that calls GitHub is one that fails for the wrong reason. */
    expect(taggedTestBuilds.length).toBeGreaterThan(0);
    for (const version of taggedTestBuilds) {
      const anchors = page.split(`id="v${version}"`).length - 1;
      expect(anchors, `#v${version} on the releases page`).toBe(1);
    }
  });

  it("says 0.10.0 is on the store, and gives the 0.9.x test builds its anchor", () => {
    expect(release("0.10.0")).toContain("On the Chrome Web Store");
    expect(release("0.10.0")).toContain('datetime="2026-10-13"');
    expect(page).toContain('id="v0.9.4"');
    expect(page).toContain('id="v0.9.10"');
  });

  it("says 0.11.0 is on the store", () => {
    const v0110 = release("0.11.0");
    expect(v0110).toContain("On the Chrome Web Store");
    expect(v0110).not.toContain("Coming soon to the Chrome Web Store");
  });

  it("says 0.12.0 is on the store from 29 October 2026, and gives the test builds since 0.10.0 its anchor", () => {
    const v0120 = release("0.12.0");
    expect(v0120).toContain("On the Chrome Web Store");
    expect(v0120).toContain('datetime="2026-10-29"');
    for (const id of ["v0.10.1", "v0.11.2", "v0.11.6"])
      expect(v0120).toContain(`id="${id}"`);
  });

  it("says 0.13.0 is on the store from 29 October 2026", () => {
    const v0130 = release("0.13.0");
    expect(v0130).toContain("On the Chrome Web Store");
    expect(v0130).toContain('datetime="2026-10-29"');
  });

  it("says 0.14.0 is on the store from 30 October 2026, and the 0.13.x test builds land on it", () => {
    const v0140 = release("0.14.0");
    expect(v0140).toContain("On the Chrome Web Store");
    expect(v0140).toContain('datetime="2026-10-30"');
    for (const id of ["v0.13.1", "v0.13.5"])
      expect(v0140).toContain(`id="${id}"`);
  });

  it("says 0.15.0 is on the store from 2 November 2026, and the 0.14.x test builds land on it", () => {
    const v0150 = release("0.15.0");
    expect(v0150).toContain("On the Chrome Web Store");
    expect(v0150).toContain('datetime="2026-11-02"');
    for (const id of ["v0.14.1", "v0.14.2"])
      expect(v0150).toContain(`id="${id}"`);
  });

  it("says 0.16.0 is on the store from 3 November 2026, with a Security section, and the 0.15.x test builds land on it", () => {
    const v0160 = release("0.16.0");
    expect(v0160).toContain("On the Chrome Web Store");
    expect(v0160).toContain('datetime="2026-11-03"');
    expect(v0160).toContain("Security");
    for (const id of ["v0.15.1", "v0.15.7"])
      expect(v0160).toContain(`id="${id}"`);
  });

  it("every store release from 0.16.0 on has a Security section", () => {
    /* the owner, 2 November 2026: every release says what its security
       review found and what changed for the safety of teachers' and
       students' data */
    const newer = (v: string) => {
      const [a, b] = v.split(".").map(Number);
      return a! > 0 || b! >= 16;
    };
    for (const r of releases.filter(
      (r) => r.status === "store" && newer(r.version),
    ))
      expect(
        r.sections.some((s) => s.heading === "Security" && s.items.length > 0),
        `${r.version} has a Security section`,
      ).toBe(true);
  });

  it("lists 0.26.0 first and retains the earlier store releases", () => {
    expect(page.search(/<li id="v\d/)).toBe(page.search(/<li id="v0\.26\.0"/));
    expect(release("0.26.0")).toContain("On the Chrome Web Store");
    expect(release("0.26.0")).toContain('datetime="2026-12-07"');
    expect(release("0.26.0")).toContain("Nyuchi Pass updates");
    expect(built("toddle-enhancement-extension/index.html")).toContain(
      "version 0.38.0",
    );
    for (const page of [
      "toddle-enhancement-extension/index.html",
      "legal/security/index.html",
      "legal/privacy/index.html",
      "legal/data/index.html",
      "legal/terms/index.html",
    ]) {
      const html = built(page);
      expect(html).toContain("0.39.1");
      expect(html).toContain("off by default");
      expect(html).toContain("gradebookEdit");
      expect(html).toContain("sign-in is not configured");
      expect(html).not.toContain("Reads, never writes");
    }
    expect(release("0.25.0")).toContain("On the Chrome Web Store");
    expect(release("0.25.0")).toContain('datetime="2026-12-02"');
    /* 0.24.0 arrives with 0.25.0 */
    expect(page).toContain('id="v0.24.0"');
    expect(release("0.23.0")).toContain("On the Chrome Web Store");
    expect(release("0.22.0")).toContain("On the Chrome Web Store");
    expect(release("0.22.0")).toContain('datetime="2026-12-02"');
    expect(release("0.22.0")).toContain("Free for everyone");
    expect(release("0.18.0")).toContain("On the Chrome Web Store");
    expect(release("0.18.0")).toContain('datetime="2026-12-02"');
    /* the versions that reached no store arrive with 0.22.0 */
    expect(page).toContain('id="v0.21.0"');
    expect(page).toContain('id="v0.17.0"');
  });

  it("links each release to its own page on GitHub, and offers no file to download", () => {
    expect(release("0.22.0")).toContain(
      'href="https://github.com/nyuchi/toddle-enhancement-extension/releases/tag/v0.22.0"',
    );
    expect(page).toContain(
      'href="https://github.com/nyuchi/toddle-enhancement-extension/releases"',
    );
    /* GitHub links go to the extension's own repository only */
    for (const m of page.matchAll(/https:\/\/github\.com\/[^"'\s]+/g))
      expect(m[0]).toMatch(
        /^https:\/\/github\.com\/nyuchi\/toddle-enhancement-extension(\/|$)/,
      );
    expect(page).not.toMatch(/\.zip\b|\.crx\b/i);
  });

  it("is linked from the extension page and llms.txt", () => {
    expect(built("toddle-enhancement-extension/index.html")).toContain(
      'href="/toddle-enhancement-extension/releases"',
    );
    expect(built("llms.txt")).toContain(
      "https://learning.nyuchi.com/toddle-enhancement-extension/releases",
    );
  });
});

describe("free and open source", () => {
  /* Since 2 December 2026 the extension is free and open source
     (Apache-2.0): no licence is sold, so no built page that describes it may
     name a price, and none may still call it proprietary. */
  it("names no price for the extension anywhere", () => {
    for (const file of [
      "index.html",
      "toddle-enhancement-extension/index.html",
      "legal/terms/index.html",
      "llms.txt",
    ]) {
      const text = built(file);
      expect(text, file).not.toMatch(/US\$\s?\d/);
      expect(text, file).not.toContain("BXXF20VA");
    }
  });

  it("says it is open source, under Apache-2.0, with the source linked", () => {
    for (const file of [
      "toddle-enhancement-extension/index.html",
      "legal/terms/index.html",
      "llms.txt",
    ]) {
      const text = built(file);
      expect(text, file).toContain("Apache License 2.0");
      expect(text, file).toContain(
        "https://github.com/nyuchi/toddle-enhancement-extension",
      );
      expect(text, file).not.toMatch(/not open source|proprietary/i);
    }
  });

  it("describes no licence server connection in the privacy policy", () => {
    const privacy = built("legal/privacy/index.html");
    expect(privacy).toContain("No licences, no licence server");
    expect(privacy).not.toMatch(/three connections|second connection/);
  });
});

describe("Mukoko Lingo", () => {
  /* A partner app developed by Nyuchi Learning, part of Mukoko, for
     individual learners (owner, 2026-12-11). Nyuchi Learning's open apps
     (Nyuchi Lingo, the Toddle extension and Nyuchi Pass) carry equal weight
     (issue 158): each is on the home page and in the footer, and the header
     reaches them through "Apps". Mukoko Lingo is in the footer too. */
  const page = built("mukoko-lingo/index.html");

  it("sits beside the other apps on the home page and in the footer, and the header reaches them", () => {
    const home = built("index.html");
    const header = home.split("<header")[1]?.split("</header>")[0] ?? "";
    const footer = home.split("<footer")[1] ?? "";
    expect(header).toContain('href="/#apps"');
    for (const [where, html] of [
      ["footer", footer],
      ["home page", home.split("<main")[1]?.split("</main>")[0] ?? ""],
    ]) {
      expect(html, where).toContain('href="/nyuchi-lingo"');
      expect(html, where).toContain('href="/toddle-enhancement-extension"');
      expect(html, where).toContain('href="https://pass.nyuchi.com"');
    }
    expect(footer).toContain('href="/mukoko-lingo"');
  });

  it("says who developed it", () => {
    expect(page).toContain("developed by Nyuchi Learning. Part of");
    expect(page).toContain("Mukoko</a> by");
    expect(page).toContain("Part of Mukoko by Nyuchi");
    expect(page).not.toContain("super app");
  });

  it("is written for individual learners, sends schools to Nyuchi Lingo, and shows Swahili as beta", () => {
    expect(page).toContain("for individual learners");
    expect(page).not.toContain("For schools, businesses and government");
    expect(page).toContain('id="organisations"');
    expect(page).toContain('href="/nyuchi-lingo"');
    expect(page).toContain("Swahili is in beta");
  });

  it("describes it as a SoftwareApplication, as the extension is", () => {
    const match =
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(page);
    const graph = JSON.parse(match![1]);
    const app = graph["@graph"].find(
      (node: { "@type": string }) => node["@type"] === "SoftwareApplication",
    );
    expect(app.name).toBe("Mukoko Lingo");
    expect(app.url).toBe("https://learning.nyuchi.com/mukoko-lingo");
    expect(app.sameAs).toContain("https://lingo.mukoko.com");
  });

  it("has Open Graph tags", () => {
    expect(page).toContain(
      '<meta property="og:url" content="https://learning.nyuchi.com/mukoko-lingo"',
    );
    expect(page).toMatch(/<meta property="og:title" content="Mukoko Lingo/);
  });

  it("claims only the four languages its repository supports", () => {
    for (const language of ["Shona", "Ndebele", "English", "Chinese"]) {
      expect(page).toContain(language);
    }
    for (const unsupported of ["French", "Portuguese"]) {
      expect(page).not.toContain(unsupported);
      expect(built("index.html")).not.toContain(unsupported);
    }
  });

  it("is in llms.txt, linking to its page and the live app", () => {
    const llms = built("llms.txt");
    expect(llms).toContain("https://learning.nyuchi.com/mukoko-lingo");
    expect(llms).toContain("https://lingo.mukoko.com");
    expect(llms).toContain("developed by Nyuchi Learning");
  });
});

describe("Nyuchi Lingo", () => {
  /* Lingo for schools and organisations, the other half of Mukoko Lingo
     (owner, 2026-12-11). Coming: nothing is published under the name, so
     the page links no app or console and claims no course. */
  const page = built("nyuchi-lingo/index.html");
  const main = page.split("<main")[1]?.split("</main>")[0] ?? "";

  it("says it is coming, on its page and on the home page", () => {
    expect(main).toContain("Coming");
    const home = built("index.html");
    const card =
      home.split("Nyuchi Lingo</h3>")[0]?.split("<article").pop() ?? "";
    expect(card).toContain("Coming");
  });

  it("links no app and no console while it is coming", () => {
    expect(main).not.toContain("lingo.nyuchi.com");
    expect(main).not.toContain("/console");
  });

  it("says no course is published yet", () => {
    expect(main).toContain("No course is published yet");
  });

  it("points a single learner to Mukoko Lingo", () => {
    expect(main).toContain('href="/mukoko-lingo"');
  });

  it("is in llms.txt as coming", () => {
    const llms = built("llms.txt");
    expect(llms).toContain("https://learning.nyuchi.com/nyuchi-lingo): coming");
  });
});

describe("which browsers the pages say", () => {
  it("says Firefox is coming, and offers no Firefox install, until the listing is set", () => {
    const page = built("toddle-enhancement-extension/index.html");
    if (toddleExtension.firefoxStore) {
      expect(page).toContain("Add to Firefox");
      expect(page).toContain(toddleExtension.firefoxStore);
    } else {
      expect(page).toContain("Firefox is coming soon");
      expect(page).not.toContain("Add to Firefox");
      expect(page).not.toMatch(/addons\.mozilla\.org/);
    }
  });
});

describe("the pages people search for", () => {
  for (const page of [
    "index.html",
    "mukoko-lingo/index.html",
    "nyuchi-lingo/index.html",
    "toddle-enhancement-extension/index.html",
    "accessibility/index.html",
  ]) {
    it(`${page} keeps its title within 60 characters and its description within 160 (issue 161)`, () => {
      const html = built(page);
      /* &amp; last, so "&amp;quot;" stays "&quot;" and is not unescaped twice */
      const decode = (text: string) =>
        text
          .replace(/&#39;|&apos;/g, "'")
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, "&");
      const title = decode(/<title>([^<]+)<\/title>/.exec(html)![1]);
      const description = decode(
        /<meta name="description" content="([^"]+)"/.exec(html)![1],
      );
      expect(title.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeLessThanOrEqual(160);
    });
  }
});
