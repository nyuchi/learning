/**
 * The Worker's bindings, as src/middleware.ts reads them. Declared here
 * rather than by pulling in every Workers type, which would replace the
 * browser's own types across the site's scripts.
 */
declare module "cloudflare:workers" {
  export const env: {
    /** who may run the CMS's setup wizard (src/lib/setup-key.ts) */
    SETUP_KEY?: string;
  };
}
