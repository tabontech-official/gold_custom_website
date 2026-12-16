import {Analytics, getShopAnalytics, useNonce} from '@shopify/hydrogen';
import {
  Outlet,
  useRouteError,
  isRouteErrorResponse,
  type ShouldRevalidateFunction,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
  useLocation,
  useMatches,
  useRevalidator,
  Link,
} from 'react-router';
import {useEffect} from 'react';
import {rememberPage} from '~/lib/backCache';
import type {Route} from './+types/root';
import {FOOTER_QUERY, HEADER_QUERY} from '~/lib/fragments';
import {getWishlist} from '~/lib/wishlist';
import appStyles from '~/styles/app.css?url';
import appStylesInline from '~/styles/app.css?inline';
import almarai400 from '~/assets/fonts/almarai-400.woff2?url';
import almarai300 from '~/assets/fonts/almarai-300.woff2?url';
import {PageLayout} from './components/PageLayout';
import {ChatWidget} from './components/ChatWidget';
// import {OfferTab} from './components/OfferTab'; // CHRISTMAS 2026 — TEMPORARY
import {WishlistToast} from './components/WishlistToast';
import {AnalyticsBridge} from './components/AnalyticsBridge';
import {analyticsBootstrap, analyticsTagIds} from '~/lib/analytics';
import {
  PHONE,
  SITE,
  localBusinessJsonLd,
  organizationJsonLd,
  pageSeo,
  rootDataFrom,
  siteOrigin,
  websiteJsonLd,
} from '~/lib/seo';
import {CacheNav} from '~/lib/cache';
import {MEGA_MENU_NAV} from '~/lib/megaMenu';
import {PROMOTIONAL_CAMPAIGNS_QUERY, parsePromotionalCampaigns} from '~/lib/promotionalCampaign';
import {SITE_POLICIES_QUERY, parseSitePolicies, policySeoDescription} from '~/lib/sitePolicies';

export type RootLoader = typeof loader;

/**
 * The stylesheet Layout inlines. The server has the real string; the browser
 * reads the same text back from the tag the server sent, so the CSS isn't
 * downloaded again inside the root JS chunk (about half of that file). Read once
 * at module load, before hydration, so if React ever rebuilds the document it
 * still has the full stylesheet to put back.
 */
const inlineCss = import.meta.env.SSR
  ? appStylesInline
  : (document.getElementById('app-css')?.innerHTML ?? '');

/**
 * Sitewide SEO defaults. Child routes call `getSeoMeta` with their own config,
 * which overrides these per-key — so this supplies the title template,
 * og:site_name and the Organization/WebSite graph on every page without each
 * route repeating it.
 */
export const meta: Route.MetaFunction = ({matches}) => {
  const root = rootDataFrom(matches) as any;
  const origin = siteOrigin(root);

  // pageSeo, not getSeoMeta — it is the only thing that emits `og:image`,
  // `og:type`, `og:site_name` and `twitter:card`, and it supplies the brand
  // fallback image. Routes that called getSeoMeta directly were the ones
  // shipping blank social previews. See lib/seo.ts.
  return pageSeo({
    title: SITE.name,
    description: root?.sitePolicies ? policySeoDescription(root.sitePolicies) : SITE.description,
    url: origin,
  });
};

/**
 * This is important to avoid re-fetching root queries on sub-navigations
 */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  formMethod,
  currentUrl,
  nextUrl,
}) => {
  // revalidate when a mutation is performed e.g login, cart update...
  if (formMethod && formMethod !== 'GET') return true;

  // revalidate when manually revalidating via useRevalidator
  if (currentUrl.toString() === nextUrl.toString()) return true;

  // Defaulting to no revalidation for root loader data to improve performance.
  // When using this feature, you risk your UI getting out of sync with your server.
  // Use with caution. If you are uncomfortable with this optimization, update the
  // line below to `return defaultShouldRevalidate` instead.
  // For more details see: https://remix.run/docs/en/main/route/should-revalidate
  return false;
};

/**
 * The main and reset stylesheets are added in the Layout component
 * to prevent a bug in development HMR updates.
 *
 * This avoids the "failed to execute 'insertBefore' on 'Node'" error
 * that occurs after editing and navigating to another page.
 *
 * It's a temporary fix until the issue is resolved.
 * https://github.com/remix-run/remix/issues/9242
 */
export function links() {
  return [
    {
      rel: 'preconnect',
      href: 'https://cdn.shopify.com',
    },
    /**
     * The two homepage widgets — the Reputon TikTok carousel and the Elfsight
     * reviews grid — are both third-party scripts injected on scroll, so the
     * browser only learns their origins at the moment it needs them and pays a
     * cold DNS + TCP + TLS handshake before a byte of either arrives.
     *
     * `dns-prefetch`, not `preconnect`: a preconnect holds an open socket, and
     * browsers cap parallel connections during load, so four of them would take
     * slots the LCP image wants. These resolve DNS early and cost nothing if
     * the shopper never scrolls that far.
     *
     * Kept in sync with REPUTON_SCRIPT_SRC (components/TikTokFeedSection.tsx)
     * and ELFSIGHT_SCRIPT_SRC (components/GoogleReviewsSection.tsx).
     */
    {rel: 'dns-prefetch', href: 'https://cdn.ttw.reputon.com'},
    {rel: 'dns-prefetch', href: 'https://ttw.reputon.com'},
    {rel: 'dns-prefetch', href: 'https://elfsightcdn.com'},
    {rel: 'dns-prefetch', href: 'https://static.elfsight.com'},
    // No `preconnect` to shop.app. It was here for Shop Pay, but the only Shop
    // Pay surface in this app is the installments banner on the product page,
    // and that loads shop-js from cdn.shopify.com — the origin preconnected
    // above. Nothing on any route requests shop.app, so the hint spent a DNS +
    // TCP + TLS handshake on an origin never used, on every page, and Lighthouse
    // flagged it as an unused preconnect. Browsers cap parallel connections
    // during load, so a dead one is not free: it takes a slot the LCP image
    // could have had. Add it back only alongside something that actually
    // requests it (a Shop Pay checkout button, say).
    //
    // See SHOP_PAY_TERMS_SCRIPT in routes/products.$handle.tsx.
    // Almarai is self-hosted (@font-face in app.css) — no fonts.googleapis.com
    // stylesheet in the critical path, no second origin to connect to. Preload
    // the body weight so it starts downloading before the parser reaches the
    // @font-face rule it belongs to (inlined in Layout, so that is early — but
    // still 160 KB of CSS later than this tag).
    {
      rel: 'preload',
      as: 'font',
      type: 'font/woff2',
      href: almarai400,
      crossOrigin: 'anonymous',
    },
    // 300 and 800: the two faces that render ABOVE THE FOLD.
    //
    // Pick these by what paints first, NOT by how many rules mention a weight —
    // counting declarations is what got this wrong once already. Almarai ships
    // 300/400/700/800 and nothing between, and app.css asks for `600` 93 times
    // and `500` 30 times, so CSS matching resolves 600 -> 700 and 500 -> 400.
    // That makes 700 the most-DECLARED face by a wide margin. It is also almost
    // entirely below the fold, so preloading it bought nothing and measurably
    // displaced the two faces that do paint immediately:
    //
    //   .hero-heading  font-weight: 300  <- the words on the hero banner
    //
    // Lighthouse's critical request chain named it at 643 ms, discovered late
    // because it was not preloaded. 400 stays because it is the body face and
    // `font-weight: 500` resolves onto it.
    //
    // 800 used to be here too, for the first-load intro overlay's `.intro-text`.
    // That overlay is gone, so 800 is no longer above the fold and the preload
    // came out with it — a third font competes with the LCP image for the same
    // early bandwidth, which is the wrong trade on a phone.
    {
      rel: 'preload',
      as: 'font',
      type: 'font/woff2',
      href: almarai300,
      crossOrigin: 'anonymous',
    },
    // Served from public/ at a fixed path rather than imported as a hashed
    // Vite asset: crawlers and the Organization JSON-LD logo both need a
    // stable URL, and /favicon.svg was 404ing because the hashed asset never
    // lived there. This is the store's own icon, pulled from Shopify.
    {rel: 'icon', type: 'image/png', href: '/favicon.png'},
  ];
}

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  const {storefront, env} = args.context;
  const checkoutDomain = env.PUBLIC_CHECKOUT_DOMAIN ?? env.PUBLIC_STORE_DOMAIN;

  return {
    ...deferredData,
    ...criticalData,
    wishlist: getWishlist(args.context.session),
    publicStoreDomain: env.PUBLIC_STORE_DOMAIN,
    // GA4 + Meta pixel IDs. Both tags used to be injected by Shopify's Web
    // Pixels Manager, which Hydrogen never loads — see app/lib/analytics.ts.
    analyticsTags: analyticsTagIds(env),
    shop: getShopAnalytics({
      storefront,
      publicStorefrontId: env.PUBLIC_STOREFRONT_ID,
    }),
    consent: {
      checkoutDomain,
      storefrontAccessToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      withPrivacyBanner: false,
      // localize the privacy banner
      country: args.context.storefront.i18n.country,
      language: args.context.storefront.i18n.language,
    },
  };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context}: Route.LoaderArgs) {
  const {storefront, customerAccount} = context;

  const [header, policiesResponse, campaignsResponse] = await Promise.all([
    storefront.query(HEADER_QUERY, {
      // The nav tier: 2 min fresh, 12 min worst case. Not CacheLong (24h
      // stale window — a menu edit took an hour plus two page loads to show
      // up), and not CacheShort either: this runs in the ROOT loader on every
      // single page, so a 10-second window puts a blocking Storefront
      // round-trip in front of most page views on a quiet store.
      cache: CacheNav(),
      variables: {
        headerMenuHandle: 'main-menu', // Adjust to your header menu handle
      },
    }),
    storefront.query(SITE_POLICIES_QUERY, {cache: CacheNav()}).catch(() => null),
    storefront.query(PROMOTIONAL_CAMPAIGNS_QUERY, {cache: CacheNav()}).catch(() => null),
    // Not for its value — the deferred `isLoggedIn` below is what the UI
    // reads. Starting it here puts an expired customer token's refresh ahead
    // of the shell. Left to the deferred calls (it also runs inside
    // cart.get()), the refresh finished after server.ts had already checked
    // `session.isPending`, so the new token was never saved and EVERY page
    // load re-ran the refresh — holding the cart back each time for any
    // shopper signed in more than ~an hour ago. Hydrogen shares one refresh
    // lock across all three calls, it never throws, and for a logged-out
    // shopper or a valid token it is a session read with no network call.
    customerAccount.isLoggedIn(),
    // Add other queries here, so that they are loaded in parallel
  ]);

  return {header, sitePolicies: parseSitePolicies(policiesResponse), promotionalCampaigns: parsePromotionalCampaigns(campaignsResponse)};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  const {storefront, customerAccount, cart} = context;

  // defer the footer query (below the fold)
  const footer = storefront
    .query(FOOTER_QUERY, {
      cache: CacheNav(),
      variables: {
        footerMenuHandle: 'footer', // Adjust to your footer menu handle
      },
    })
    .catch((error: Error) => {
      // Log query errors, but don't throw them so the page can still render
      console.error(error);
      return null;
    });
  return {
    cart: cart.get(),
    isLoggedIn: customerAccount.isLoggedIn(),
    footer,
  };
}

export function Layout({children}: {children?: React.ReactNode}) {
  const nonce = useNonce();
  const rootData = useRouteLoaderData<RootLoader>('root');
  const revalidator = useRevalidator();
  // The soonest campaign to finish; the refetch then schedules the next one.
  const campaignEnd = rootData?.promotionalCampaigns?.map(({end}) => end).sort((a, b) => Date.parse(a) - Date.parse(b))[0];
  useEffect(() => {
    if (!campaignEnd) return;
    const delay = Date.parse(campaignEnd) - Date.now();
    if (delay <= 0) return;
    const timeout = window.setTimeout(() => revalidator.revalidate(), Math.min(delay + 1000, 2_147_483_647));
    return () => window.clearTimeout(timeout);
  }, [campaignEnd, revalidator.revalidate]);
  const origin = siteOrigin(rootData);
  // Undefined on the error shell, where the root loader never resolved. No
  // tags there is the right outcome — an error page is not a pageview.
  const tagBootstrap = analyticsBootstrap(rootData?.analyticsTags ?? {});

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="p:domain_verify" content="bbfd42b4b5e9f2776205497daf00759f"/>
 
        {/*
          Google Search Console ownership. Rendered in the shell rather than a
          route `meta` export for the same reason as the JSON-LD below: a child
          route's `meta` REPLACES the root's, so a `meta`-based tag would vanish
          on exactly the pages that define their own — including the home page.

          Verification is re-checked periodically, not just once: removing this
          tag silently un-verifies the property and cuts off Search Console
          data. Leave it in place.
        */}
        <meta
          name="google-site-verification"
          content="_oBhTHP7os68yaOsHXe330yYwZwHMUBUAvfzm7WnwLw"
        />
        {/*
          BEFORE the stylesheet, deliberately. `Links` carries the preconnects
          and the font preload, and the inlined `<style>` below is 160 KB of
          markup — roughly 21 KB even brotlied. Sitting after it, every hint in
          here was discovered that much later in the stream.

          It matters more since the stylesheet stopped being a `<link>`. That
          link used to be the first thing to touch cdn.shopify.com, so it opened
          the connection the product images then reused for free. Nothing opens
          it now, which makes the `preconnect` below load-bearing rather than
          belt-and-braces: it is what gets the handshake started before the
          parser has waded through the CSS to reach the LCP `<img>`.
        */}
        <Meta />
        <Links />
        {/*
          The stylesheet is INLINED in production, not linked.

          Linked, it was the page's only render-blocking request and cost
          ~1,950 ms on a throttled phone — and only ~350 ms of that was the
          bytes. The rest is a cold connection: the built assets live on
          cdn.shopify.com while the document comes from the storefront origin,
          so the browser has to spend a DNS + TCP + TLS handshake before it can
          even ask for it. A `preconnect` only overlaps that handshake with
          whatever else is in flight — it cannot remove the round trip. The only
          way to not pay for one is to not make one.

          Measured cost of doing it this way, so the next person can re-decide
          with real numbers rather than re-derive them:

            document      19.7 KB -> ~45 KB brotli
            CSS request    25 KB + ~1,600 ms of connection -> gone

          The CSS is not shipped a second time in the root JS chunk: the browser
          reads it back out of this tag. See `inlineCss` above.

          The alternative — splitting app.css per route — was measured too and
          is the worse deal: only ~36% of the sheet is exclusive to a single
          route, so it leaves the request (and its handshake) in place and saves
          about 175 ms for a 1,297-block partitioning job. Worth doing ON TOP of
          this one day to shrink the inlined payload; not worth doing instead.

          Dev still links it, so CSS hot-reload keeps working. `import.meta.env`
          is a build-time constant, identical on server and client, so the two
          branches can never disagree across a hydration boundary.
        */}
        {import.meta.env.DEV ? (
          <link rel="stylesheet" href={appStyles} />
        ) : (
          <style
            id="app-css"
            dangerouslySetInnerHTML={{__html: inlineCss}}
          />
        )}
        {/*
          Organization + WebSite must appear on every page, but a child route's
          `meta` export REPLACES the root's rather than merging with it — so
          putting this in root `meta` would only reach the handful of routes
          that don't define their own. Rendering it in the shell instead makes
          it genuinely sitewide.
        */}
        {/*
          No `nonce` here: React round-trips it inconsistently between server
          and client and triggers a hydration mismatch, and CSP `script-src`
          doesn't govern non-executable `ld+json` data blocks anyway.
        */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // This graph is built from compile-time constants, so it is safe
            // today by accident rather than by rule. Escaping `<` the same way
            // the product page does makes that structural: if anything here
            // ever starts reading merchant or session data, a stray
            // `</script>` still cannot break out of the block.
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                organizationJsonLd(origin),
                localBusinessJsonLd(origin),
                websiteJsonLd(origin),
              ],
            }).replace(/</g, '\\u003c'),
          }}
        />
        {/*
          GA4 + Meta pixel — the queue stubs only, no vendor `<script src>`.

          This has to run early: it creates `dataLayer` and `fbq` as queues, so
          an event published during hydration is held rather than dropped. It
          costs nothing, being inline with no request to schedule.

          AnalyticsBridge loads the two vendor bundles after hydration instead
          of React rendering them here. That is deliberate and load-bearing —
          see app/lib/analytics.ts. Both drain their queue on arrival, so
          arriving late loses no events.
        */}
        {tagBootstrap && (
          <script
            nonce={nonce}
            // CSP nonce-hiding: the browser wipes the `nonce` attribute after
            // parsing so injected scripts can't read it back out. React's
            // hydration check reads that emptied attribute and warns, even
            // though the server sent it correctly.
            suppressHydrationWarning
            dangerouslySetInnerHTML={{__html: tagBootstrap}}
          />
        )}
      </head>
      <body>
        {children}
        <WishlistToast />
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  const data = useRouteLoaderData<RootLoader>('root');

  // Record the current page for Back/Forward — see ~/lib/backCache.
  const location = useLocation();
  const pageData = useMatches().at(-1)?.data;
  useEffect(() => {
    rememberPage(location, pageData);
  }, [location, pageData]);

  if (!data) {
    return <Outlet />;
  }

  return (
    <Analytics.Provider
      cart={data.cart}
      shop={data.shop}
      consent={data.consent}
    >
      <PageLayout {...data}>
        <Outlet />
      </PageLayout>
      {/* CHRISTMAS 2026 — TEMPORARY: new-customer 10% off tab + popup hidden. Restore: <OfferTab /> */}
      <ChatWidget />
      {/*
        Inside the provider, because it subscribes to it. It renders nothing —
        it forwards Shopify's events to GA4 and Meta, which used to be the Web
        Pixels Manager's job on the Liquid storefront.
      */}
      <AnalyticsBridge {...data.analyticsTags} />
    </Analytics.Provider>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  let errorMessage = 'Unknown error';
  let errorStatus = 500;

  if (isRouteErrorResponse(error)) {
    errorMessage = error?.data?.message ?? error.data;
    errorStatus = error.status;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  const notFound = errorStatus === 404;
  const content = (
    <section className="lost" aria-labelledby="lost-title">
      <div className="lost-inner">
        <div className="lost-main">
          <p className="lost-kicker">
            <span>{errorStatus}</span>
            {notFound ? 'Page not found' : 'Something went wrong'}
          </p>
          <h1 id="lost-title">
            {notFound ? 'Page not found' : 'This page didn’t load.'}
          </h1>
          <p className="lost-copy">
            {notFound
              ? 'The link may be out of date, or the piece has sold. Search the collection, or pick a category to keep browsing.'
              : 'Please try again in a moment. If it keeps happening, call us and we will help you place your order.'}
          </p>
          <form className="lost-search" action="/search" role="search">
            <input
              type="search"
              name="q"
              placeholder="Search rings, chains, pendants"
              aria-label="Search the store"
            />
            <button type="submit">
              Search <span aria-hidden="true">&rarr;</span>
            </button>
          </form>
          <p className="lost-help">
            <Link to="/">Back to home</Link>
            <span aria-hidden="true">/</span>
            <span>
              Need a hand? <a href={PHONE.tel}>{PHONE.display}</a>
            </span>
          </p>
        </div>

        <nav className="lost-index" aria-label="Shop by category">
          <p className="lost-index-title">Shop by category</p>
          <ol>
            {MEGA_MENU_NAV.map((department, index) => (
              <li key={department.id}>
                <Link to={department.to} prefetch="intent">
                  <span className="lost-num">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{department.label}</span>
                  <span className="lost-arrow" aria-hidden="true">
                    &rarr;
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
  // ponytail: the raw error message stays in the server log, never on the page.
  if (errorStatus !== 404) console.error(errorMessage);

  // A 404 or a failed child loader still has root data — keep the header and
  // footer (and the phone CTA) on those pages. Only a root-loader failure
  // falls back to the bare shell.
  const data = useRouteLoaderData<RootLoader>('root');
  if (!data) return content;

  return (
    <Analytics.Provider
      cart={data.cart}
      shop={data.shop}
      consent={data.consent}
    >
      <PageLayout {...data}>{content}</PageLayout>
    </Analytics.Provider>
  );
}
