/**
 * Back/forward without a reload.
 *
 * React Router re-runs a page's loader on every navigation, Back included, so
 * returning to a collection meant the skeleton, a server round-trip and a
 * fresh render of a page the shopper was just looking at. Browsers keep such
 * pages in their back/forward cache; a client-side router has to do it itself.
 *
 * The root records each page's loader data as it renders (rememberPage), and
 * a page route's clientLoader hands it back when the navigation is a Back or
 * Forward (backCachedLoad). Every other navigation (a link, a filter, a
 * revalidation after adding to cart) still goes to the server.
 *
 * Only leaf page routes opt in, so a URL maps to exactly one route's data.
 * The product page deliberately does not: React Router skips the hover
 * (prefetch="intent") data prefetch for any route with a clientLoader, and
 * that prefetch is what makes opening a product from a card feel instant.
 * The list pages people go Back to (home, collections, search, blog) opt in.
 */

/** Older than this, a Back fetches fresh data: prices and stock move. */
const MAX_AGE_MS = 15 * 60 * 1000;
/** Pages kept. ponytail: plain Map in insertion order, oldest dropped first. */
const MAX_PAGES = 30;

const pages = new Map<string, {data: unknown; at: number}>();

/**
 * When the browser last fired popstate (Back/Forward). The router reacts to
 * the same event and calls loaders a few microtasks later, so a pop is "now".
 */
let lastPopAt = 0;
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    lastPopAt = Date.now();
  });
}

function keyOf(url: {pathname: string; search: string}) {
  return url.pathname + url.search;
}

/** Called by the root whenever the current page's data changes. */
export function rememberPage(
  location: {pathname: string; search: string},
  data: unknown,
) {
  if (data == null) return;
  const key = keyOf(location);
  pages.delete(key); // re-insert so it counts as the newest
  pages.set(key, {data, at: Date.now()});
  if (pages.size > MAX_PAGES) pages.delete(pages.keys().next().value!);
}

/** A page route's clientLoader body. */
export async function backCachedLoad<T>(
  request: Request,
  serverLoader: () => Promise<T>,
): Promise<T> {
  const hit = pages.get(keyOf(new URL(request.url)));
  if (
    hit &&
    Date.now() - lastPopAt < 1000 &&
    Date.now() - hit.at < MAX_AGE_MS
  ) {
    return hit.data as T;
  }
  return serverLoader();
}
