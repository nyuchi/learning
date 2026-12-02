/**
 * The one place that knows where the security headers live.
 *
 * The site is served by Cloudflare (issue 145), which reads `public/_headers`
 * (copied to `dist/_headers` by the build): that file is the source of every
 * response header, the Content-Security-Policy included.
 *
 * `vercel.json` mirrors the same headers only while Vercel still serves the
 * site, so the move cannot leave a window with no CSP. `writeHeaders` writes
 * both, and tests/security.test.ts holds them identical; delete `vercel.json`
 * and the mirror (MIRROR_PATH) once the Vercel project is removed.
 *
 * Earlier, three readers had each grown the same positional walk of
 * vercel.json; an unguarded one either threw or read a policy that was not the
 * deployed one. Every reader comes through here.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

export const HEADERS_PATH = join(ROOT, "public", "_headers");
/** Vercel's copy, until the Vercel project is removed (issue 145). */
export const MIRROR_PATH = join(ROOT, "vercel.json");

const PREAMBLE = `# Every response header of learning.nyuchi.com, for Cloudflare's static
# assets (https://developers.cloudflare.com/workers/static-assets/headers/).
# The source: scripts/check-csp.mjs keeps the CSP's script hashes current
# (npm run csp:fix) and mirrors these into vercel.json while Vercel still
# serves the site. Edit headers here, nowhere else.
`;

/**
 * The file as blocks: `[{ source: "/*", headers: [{ key, value }] }]`, the
 * shape vercel.json used, so a caller reads either the same way.
 */
export function readHeaders(path = HEADERS_PATH) {
  const blocks = [];
  let block = null;
  for (const raw of readFileSync(path, "utf8").split("\n")) {
    if (!raw.trim() || raw.trimStart().startsWith("#")) continue;
    if (!/^\s/.test(raw)) {
      block = { source: raw.trim(), headers: [] };
      blocks.push(block);
      continue;
    }
    const at = raw.indexOf(":");
    if (!block || at < 0) throw new Error(`_headers: cannot read "${raw}"`);
    block.headers.push({
      key: raw.slice(0, at).trim(),
      value: raw.slice(at + 1).trim(),
    });
  }
  return blocks;
}

/** Write the blocks back, and the same headers into Vercel's mirror. */
export function writeHeaders(blocks, path = HEADERS_PATH) {
  const body = blocks
    .map(
      (b) =>
        `${b.source}\n${b.headers.map((h) => `  ${h.key}: ${h.value}`).join("\n")}\n`,
    )
    .join("\n");
  writeFileSync(path, `${PREAMBLE}\n${body}`);
  if (path === HEADERS_PATH && existsSync(MIRROR_PATH)) {
    const vercel = JSON.parse(readFileSync(MIRROR_PATH, "utf8"));
    vercel.headers = blocks.map((b) => ({
      source: b.source === "/*" ? "/(.*)" : b.source,
      headers: b.headers.map((h) => ({ key: h.key, value: h.value })),
    }));
    writeFileSync(MIRROR_PATH, `${JSON.stringify(vercel, null, 2)}\n`);
  }
}

/** Vercel's mirror, as blocks, for the test that holds it identical. */
export function readMirror(path = MIRROR_PATH) {
  if (!existsSync(path)) return null;
  return (JSON.parse(readFileSync(path, "utf8")).headers ?? []).map((b) => ({
    source: b.source === "/(.*)" ? "/*" : b.source,
    headers: b.headers ?? [],
  }));
}

/** The CSP header object itself, so a caller can change `.value` and save. */
export function findCspHeader(blocks) {
  for (const block of blocks ?? []) {
    const header = (block.headers ?? []).find(
      (candidate) => candidate.key === "Content-Security-Policy",
    );
    if (header) return header;
  }
  return null;
}

/** The policy string. Throws rather than returning a policy nobody declared. */
export function readPolicy(path = HEADERS_PATH) {
  const header = findCspHeader(readHeaders(path));
  if (!header)
    throw new Error("public/_headers declares no Content-Security-Policy");
  return header.value;
}

/** Every host the policy names, deduplicated, with any `*.` prefix stripped. */
export function policyHosts(policy) {
  return [
    ...new Set(
      [...policy.matchAll(/(?:https?|wss):\/\/([^\s;]+)/g)].map((match) =>
        match[1].replace(/^\*\./, ""),
      ),
    ),
  ];
}
