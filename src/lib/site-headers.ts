/**
 * Read Cloudflare's _headers format (public/_headers) for the headers every
 * path gets ("/*"): src/middleware.ts gives them to pages the Worker renders,
 * which Cloudflare's own handling of _headers does not reach (issue 147).
 */
export function siteHeaders(text: string): [string, string][] {
  const out: [string, string][] = [];
  let all = false;
  for (const raw of text.split("\n")) {
    if (!raw.trim() || raw.trimStart().startsWith("#")) continue;
    if (!/^\s/.test(raw)) {
      all = raw.trim() === "/*";
      continue;
    }
    if (!all) continue;
    const at = raw.indexOf(":");
    if (at > 0) out.push([raw.slice(0, at).trim(), raw.slice(at + 1).trim()]);
  }
  return out;
}
