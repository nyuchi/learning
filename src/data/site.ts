/**
 * Everything the chrome needs to know about this site, in one place.
 *
 * The wordmark is capitalised throughout — "Nyuchi Learning" — to match
 * nyuchi.com and the rest of the ecosystem. A lowercase spelling anywhere in
 * src/ fails tests/branding.test.ts.
 */

export const site = {
  name: "Nyuchi Learning",
  wordmark: "Nyuchi Learning",
  url: "https://learning.nyuchi.com",
  parent: { name: "Nyuchi Africa", url: "https://www.nyuchi.com" },
  /* The picture a shared link shows (issue 161): 1200 by 630, made by
     scripts/og-image.mjs from the Bundu scene. */
  shareImage: {
    path: "/brand/og.jpg",
    alt: "Nyuchi Learning: built for your school, not for every school. A baobab and an umbrella thorn at sunset, their roots joined underground.",
  },
  description:
    "Nyuchi Learning works inside schools and builds the tools each one needs: architected to the open Bundu frameworks and standards, published open source, and handed over for the school to run.",
} as const;

/**
 * Google Analytics. The id is not a secret — it ships in the page on every site
 * that uses GA — but it lives here rather than in the component so there is one
 * place to change it, and one place to turn it off.
 *
 * `cookieless: true` runs GA with client_storage: "none": no cookies, nothing
 * stored on the device, no consent banner needed. You keep pageviews and
 * events and lose returning-visitor attribution. See components/Analytics.astro.
 */
export const analytics = {
  measurementId: "G-BNHM29F8W5",
  cookieless: false,
} as const;

/**
 * Cloudflare Web Analytics (issue 149): cookieless, for every visitor, with
 * nothing stored on the device. The layout loads the beacon itself, so the
 * token is this site's own Web Analytics site (learning.nyuchi.com), not the
 * nyuchi.com zone's: Cloudflare answers 404 to a manual beacon that posts
 * with the zone's token, and records nothing (issue 164). The token is public
 * by design: it ships in every page that uses the beacon.
 */
export const cloudflareAnalytics = {
  beacon: "https://static.cloudflareinsights.com/beacon.min.js",
  token: "e46e8626b00044ee9cd3ca78bbfcdf45",
} as const;

export type NavLink = { label: string; href: string; external?: boolean };

/**
 * Every legal page, in the order the footer's Legal group lists them.
 * tests/seo.test.ts fails if a built page is missing from the footer. Kept
 * free of function calls so client bundles that import this file can drop it.
 */
export const legalPages: NavLink[] = [
  { label: "Privacy", href: "/legal/privacy" },
  { label: "Cookies", href: "/legal/cookies" },
  { label: "Terms of use and service", href: "/legal/terms" },
  { label: "Data handling", href: "/legal/data" },
  { label: "Student privacy", href: "/legal/student-privacy" },
  { label: "Security", href: "/legal/security" },
  {
    label: "Vulnerability disclosure",
    href: "/legal/vulnerability-disclosure",
  },
  { label: "Accessibility", href: "/accessibility" },
  { label: "Legal notice", href: "/legal/notice" },
];

/* Nyuchi Learning is forward-deployed for schools (issue 158): how it works,
   its open apps (Nyuchi Lingo, the Toddle extension and Nyuchi Pass, each with
   equal weight, listed on the home page), the frameworks it builds on, and
   the programmes. Four short items, so the row fits from 1024px. */
export const primaryNav: NavLink[] = [
  { label: "How we work", href: "/#how-we-work" },
  { label: "Apps", href: "/#apps" },
  { label: "Frameworks", href: "/#frameworks" },
  {
    label: "Programmes",
    href: "https://www.nyuchi.com/learning",
    external: true,
  },
];

/** The header's quieter link, beside the page's primary call to action. */
export const headerCta: NavLink = {
  label: "Talk to us",
  href: "https://www.nyuchi.com/contact",
  external: true,
};

/** A page's one primary call to action, shown in the header. `short` is the
    label at phone width, where the full one would push the wordmark onto two
    lines. */
export type HeaderAction = NavLink & { short?: string };

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: "Learning",
    links: [
      { label: "How we work", href: "/#how-we-work" },
      { label: "Frameworks", href: "/#frameworks" },
      {
        label: "Programmes",
        href: "https://www.nyuchi.com/learning",
        external: true,
      },
      { label: "Send feedback", href: "/feedback" },
      { label: "Get in touch", href: "mailto:support@nyuchi.com" },
    ],
  },
  {
    /* The open apps, with equal weight (issue 158). */
    title: "Apps",
    links: [
      { label: "Nyuchi Lingo", href: "/nyuchi-lingo" },
      { label: "Mukoko Lingo", href: "/mukoko-lingo" },
      {
        label: "Toddle Enhancement Extension",
        href: "/toddle-enhancement-extension",
      },
      {
        label: "Nyuchi Pass",
        href: "https://pass.nyuchi.com",
        external: true,
      },
      {
        label: "Extension releases",
        href: "/toddle-enhancement-extension/releases",
      },
    ],
  },
  {
    title: "Legal",
    links: legalPages,
  },
  {
    title: "Company",
    links: [
      {
        label: "Nyuchi Africa",
        href: "https://www.nyuchi.com",
        external: true,
      },
      {
        label: "Web Services",
        href: "https://www.nyuchi.com/products/web-services",
        external: true,
      },
      {
        label: "Contact",
        href: "https://www.nyuchi.com/contact",
        external: true,
      },
    ],
  },
  {
    title: "Ecosystem",
    links: [
      { label: "Bundu Foundation", href: "https://bundu.org", external: true },
      {
        label: "Bundu Education",
        href: "https://bundu.org/education",
        external: true,
      },
      { label: "Mukoko", href: "https://mukoko.com", external: true },
    ],
  },
];

export const legalLinks: NavLink[] = [
  { label: "Privacy", href: "/legal/privacy" },
  { label: "Cookies", href: "/legal/cookies" },
  { label: "Terms", href: "/legal/terms" },
  { label: "Sitemap", href: "/sitemap-index.xml" },
];

/** The seven African minerals, in the canonical strip order. */
export const MINERALS = [
  "cobalt",
  "tanzanite",
  "malachite",
  "gold",
  "terracotta",
  "sodalite",
  "copper",
] as const;

/**
 * The Toddle Enhancement Extension, described once.
 *
 * Free and open source, under Apache-2.0 (owner, 2 December 2026). `source`
 * is its public repository, and the only GitHub link tests/links.test.ts
 * allows on the extension's pages. It is for reading the code, reporting an
 * issue and contributing, never a download: installs come from the stores.
 *
 * `webStore` is the single switch: the Chrome Web Store listing. With it set,
 * every call to action is "Add to Chrome". (Set it back to null and the pages
 * fall back to an enquiry, with no other edit.)
 *
 * `firefoxStore` is Firefox's: the addons.mozilla.org listing. The extension
 * builds for Firefox (the extension's docs/firefox.md), listed since 0.16.3.
 * Set, every page says Chrome and Firefox and offers "Add to Firefox" beside
 * "Add to Chrome"; null, and the pages say Firefox is coming.
 */
/** A link that may not exist yet. Named so that every Prettier version
    formats the cast below the same way. */
type Url = string | null;

export const toddleExtension = {
  name: "Toddle Enhancement Extension",
  tagline:
    "The Toddle gradebook, with the views it is missing — and a way to project it.",
  /** The Chrome Web Store listing (live since version 0.7.1). */
  webStore:
    "https://chromewebstore.google.com/detail/ofliokikjmkkdkinbdnadbjjdmkjdjfi" as Url,
  /** The addons.mozilla.org listing (live since version 0.16.3). */
  firefoxStore:
    "https://addons.mozilla.org/firefox/addon/toddle-enhancement-extension/" as Url,
  /** What the Chrome Web Store listing showed, read by the owner on the
      date given. Update all three together; never round up. */
  storeStats: {
    rating: "5.0",
    ratings: 1,
    users: 27,
    asOf: "29 October 2026",
  },
  /** The store item ID, which a school's IT uses to force-install it. */
  extensionId: "ofliokikjmkkdkinbdnadbjjdmkjdjfi",
  supportEmail: "support@nyuchi.com",
  /** Mailto used while there is no store listing, and for school enquiries. */
  enquiry: "mailto:support@nyuchi.com?subject=Toddle%20Enhancement%20Extension",
  /** "How to use the Toddle Enhancement Extension" in Nyuchi's help centre:
      the page the extension's own Help button opens. */
  help: "https://support.nyuchi.com/en/collections/19764027-how-to-use-the-toddle-enhancement-extension",
  /** The Chrome Web Store's update URL, for force-install policies set
      outside the Google Admin console. */
  storeUpdateUrl: "https://clients2.google.com/service/update2/crx",
  /** The public source repository (Apache-2.0). */
  source: "https://github.com/nyuchi/toddle-enhancement-extension",
  /** The LICENSE file in it. */
  sourceLicence:
    "https://github.com/nyuchi/toddle-enhancement-extension/blob/main/LICENSE",
  /** Where to report an issue. */
  issues: "https://github.com/nyuchi/toddle-enhancement-extension/issues",
  /** Every release on GitHub: its notes, its source and its packages, for
      IT teams who check or build it themselves. Teachers install from the
      stores. A version's own page is `${releases}/tag/v<version>`. */
  releases: "https://github.com/nyuchi/toddle-enhancement-extension/releases",
  /** An optional way to support the project: Buy Me a Coffee, the page
      licences used to be sold from. Nothing is unlocked by it. */
  donate: "https://buymeacoffee.com/bryany",
} as const;

/** The browsers it runs in, in words, for every page that says so. */
export const browsersLine = toddleExtension.firefoxStore
  ? "Chrome, Chromium browsers and Firefox"
  : "Chrome and Chromium browsers, with Firefox coming soon";

/**
 * Mukoko Lingo, described once: a partner app developed by Nyuchi Learning.
 * Part of Mukoko by Nyuchi.
 *
 * Every fact here comes from Lingo's own public repository
 * (mukoko-dev/mukoko-lingo on GitHub: README.md, app.json, BRANDING.md and
 * the app's own copy in lib/data/translations.ts). Nothing is added that the
 * repository does not say. In particular there is no app store link and no
 * school price here, because the repository has neither; add them when they
 * exist. The source link lives on the page itself (src/pages/mukoko-lingo.astro):
 * tests/links.test.ts allows only the extension's own repository in this file.
 *
 * Positioning (owner, 2026-12-11): "Mukoko is consumer for individuals,
 * Nyuchi is for schools etc." Mukoko Lingo is the app for a single learner;
 * its other half for schools and organisations is Nyuchi Lingo (below).
 * This replaces the organisations-first positioning of 2026-10-15.
 */
export const mukokoLingo = {
  name: "Mukoko Lingo",
  tagline:
    "AI-assisted, skills-based language learning for individual learners.",
  /** The live app, as the repository's README names it. */
  url: "https://lingo.mukoko.com",
  /** The four languages the repository calls canonical. */
  languages: ["Shona", "Ndebele", "English", "Chinese"],
  /** Languages in beta (owner, 2026-10-15): in the app, shown as beta. */
  betaLanguages: ["Swahili"],
  /** BCP 47 codes for the four supported languages, for structured data. */
  languageCodes: ["sn", "nd", "en", "zh"],
} as const;

/**
 * Nyuchi Lingo: the other half of Mukoko Lingo (owner, 2026-12-11), for
 * schools and other organisations. It is where the courses on the Bundu
 * frameworks will live, and where schools use Lingo.
 *
 * Coming, not live: nothing named Nyuchi Lingo is published yet, and no
 * course is. lingo.nyuchi.com/console redirects to Mukoko Lingo's console
 * (checked 11 December 2026). So the pages say "Coming", link no app and
 * no console, and promise nothing it does not have. The classroom tools
 * they describe (classes, assignments, OneRoster rosters, assessments,
 * moderation) are the ones Lingo's own repository already has. Set
 * `status` to "Live" and add a `url` when it opens.
 */
export const nyuchiLingo = {
  name: "Nyuchi Lingo",
  status: "Coming",
  tagline:
    "Lingo for schools and organisations: courses on the Bundu frameworks, and language practice you can set and measure.",
  /** The training areas whose courses will live in it (nyuchi.com/learning). */
  courseAreas: ["Software and engineering", "AI and data", "Digital skills"],
  /** Enquiries from schools and organisations. */
  enquiry: "mailto:support@nyuchi.com?subject=Nyuchi%20Lingo",
} as const;

/**
 * The Bundu Education frameworks (issue 158): the forefront of Nyuchi
 * Learning, which implements them for organisations that want help. Names,
 * roles and summaries as bundu.org/education gives them; the frameworks
 * themselves are the Foundation's, free and not for sale.
 */
export const frameworks = {
  home: "https://bundu.org/education",
  list: [
    {
      name: "K-12 Digital Campus",
      role: "Core",
      summary:
        "A complete blueprint for digital transformation in K-12 schools: infrastructure, software, pedagogy, professional development and a phased rollout, for African contexts.",
      points: [
        "Mobile-first, low-bandwidth design",
        "A free and open-source software stack",
        "Budget scenarios from minimal to comprehensive",
      ],
      href: "https://bundu.org/education/k12-digital-campus",
      mineral: "gold",
    },
    {
      name: "Digital Literacy for Africa",
      role: "Curriculum",
      summary:
        "Mobile-first digital literacy for students, teachers and parents: digital citizenship, lifelong learning and readiness for the 2050 digital landscape.",
      points: [
        "Designed for shared devices, not one each",
        "Parallel pathways for students, teachers and parents",
        "Progressions for ages 5 to 18 and beyond",
      ],
      href: "https://bundu.org/education/digital-literacy",
      mineral: "malachite",
    },
    {
      name: "K-12 Support Process",
      role: "Support",
      summary:
        "A three-tier support system for digital campuses, balancing AI self-service, educational technology support and IT operations.",
      points: [
        "Tier 0: AI self-service",
        "Tier 1: the EdTech team",
        "Tier 2: IT operations, with playbooks and SLAs",
      ],
      href: "https://bundu.org/education/support-process",
      mineral: "cobalt",
    },
  ],
} as const;

/**
 * Nyuchi Pass (issue 158; formerly CampusPass, renamed in issue 169): one of Nyuchi Learning's products, beside Nyuchi
 * Lingo and the Toddle extension. Its home is pass.nyuchi.com; every
 * word here comes from that page's facts (bundu-labs/marketing,
 * apps/nyuchi/src/data/campuspass.ts), whose truth list is the ceiling:
 * nothing here may claim more than the app does.
 */
export const campusPass = {
  name: "Nyuchi Pass",
  tagline: "Your access card, in Apple Wallet.",
  /* For any student or adult, on any campus or property that uses access
     cards (owner, issue 167). The pass carries the card's barcode, photo
     and details; it cannot open contactless doors, so nothing here says
     it does. */
  summary:
    "For compatible barcode readers and ID checks, not contactless doors or gates. Scan your card, theme your pass and add it to Apple Wallet. Nothing leaves your iPhone.",
  url: "https://pass.nyuchi.com",
  /** Public beta on TestFlight until the App Store release. */
  status: "Beta",
  beta: "https://testflight.apple.com/join/DHXyfmWu",
  betaListingName: "CampusPass by Nyuchi",
} as const;

/**
 * The feedback form posts to Formspree, which emails each submission to Nyuchi.
 * The site stays static: there is no endpoint of ours to run or secure.
 *
 * `thanks` is where a visitor lands afterwards. With JavaScript the page sends
 * the form itself and moves there on success, which works on any Formspree
 * plan. Without JavaScript the browser posts directly, and Formspree honours
 * the `_next` redirect only on paid plans — on the free plan it shows its own
 * thank-you page instead.
 */
export const feedback = {
  endpoint: "https://formspree.io/f/xdekjwvj",
  subject: "Nyuchi Learning feedback",
  thanks: "/feedback/thanks",
  topics: [
    "Toddle Enhancement Extension",
    "An idea for the extension",
    "Something that is not working",
    "This website",
    "Something else",
  ],
  maxLength: 5000,
} as const;
