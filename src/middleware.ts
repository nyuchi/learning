/**
 * The site's security headers on pages the Worker renders (issue 147).
 *
 * Cloudflare applies public/_headers to files only; a page rendered on
 * request (news, CMS pages, the 404 for an unknown address) is a Worker
 * response and would go out without them. This gives it the same headers,
 * read from the same file, so there is one source and no page without the
 * CSP. EmDash's own routes (/_emdash) keep EmDash's stricter policy, which
 * its middleware sets.
 */
import { defineMiddleware } from "astro:middleware";
import headersFile from "../public/_headers?raw";
import { env } from "cloudflare:workers";
import { siteHeaders } from "./lib/site-headers";
import { setupAllowed, setupKeyCookie } from "./lib/setup-key";

const HEADERS = siteHeaders(headersFile);

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, searchParams } = context.url;
  /* EmDash's setup wizard makes whoever finishes it first the site's admin.
     Until that is done it answers only to the holder of the setup key (a
     Worker secret, SETUP_KEY), so nobody else can claim the site; with no
     key set, setup is closed. After setup EmDash refuses these routes
     itself. */
  if (
    pathname === "/_emdash/api/setup" ||
    pathname.startsWith("/_emdash/api/setup/")
  ) {
    const key = env.SETUP_KEY;
    const offered =
      searchParams.get("key") ?? context.cookies.get("setup_key")?.value;
    if (pathname !== "/_emdash/api/setup/status" && !setupAllowed(key, offered))
      return new Response("Setup is closed.", { status: 403 });
  }
  if (pathname === "/_emdash/admin/setup" && searchParams.has("key")) {
    /* the link the owner opens: keep the key for the wizard's own requests */
    return new Response(null, {
      status: 303,
      headers: {
        Location: "/_emdash/admin/setup",
        "Set-Cookie": setupKeyCookie(searchParams.get("key")!),
      },
    });
  }
  const response = await next();
  if (pathname.startsWith("/_emdash")) return response;
  if (context.isPrerendered) return response; // a file: _headers covers it
  /* a copy: a response passed through from elsewhere can have read-only
     headers */
  const out = new Response(response.body, response);
  for (const [key, value] of HEADERS)
    if (!out.headers.has(key)) out.headers.set(key, value);
  return out;
});
