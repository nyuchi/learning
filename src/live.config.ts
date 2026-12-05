/**
 * EmDash's content, as an Astro live collection (issue 147): every content
 * type in its database, read with getEmDashCollection() and getEmDashEntry()
 * in a page rendered on request.
 */
import { defineLiveCollection } from "astro:content";
import { emdashLoader } from "emdash/runtime";

export const collections = {
  _emdash: defineLiveCollection({ loader: emdashLoader() }),
};
