import {useState, type FormEvent} from 'react';
import {
  useFetcher,
  useLoaderData,
} from 'react-router';
import {PolicyDocument} from '~/components/PolicyDocument';
import type {Route} from './+types/pages.$handle';
import {Breadcrumb} from '~/components/Breadcrumb';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {FaqAccordion} from '~/components/FaqAccordion';
import {FAQS_QUERY, buildFaqJsonLd, parseFaqs} from '~/lib/faqs';
import {CacheContent} from '~/lib/cache';
import {localizeLinks} from '~/lib/description';
import {
  absoluteUrl,
  breadcrumbJsonLd,
  metaDescription,
  pageSeo,
  rootDataFrom,
  siteOrigin,
} from '~/lib/seo';

export const meta: Route.MetaFunction = ({data, matches}) => {
  const origin = siteOrigin(rootDataFrom(matches));
  const url = absoluteUrl(origin, `/pages/${data?.page.handle ?? ''}`);
  const faqs = data?.faqs ?? [];
  const handle = data?.page.handle ?? '';

  return pageSeo({
    title: data?.page.seo?.title || data?.page.title || '',
    description: metaDescription(data?.page.seo?.description),
    url,
    jsonLd: [
      breadcrumbJsonLd(
        origin,
        pageTrail(handle, data?.page.title ?? '').map((crumb) => ({
          name: crumb.label,
          path: crumb.to,
        })),
      ),
      ...(handle === ABOUT_PAGE_HANDLE ? [ABOUT_PAGE_JSON_LD] : []),
      // Only when the page actually renders the accordion below. FAQPage markup
      // describing Q&A a visitor cannot see is precisely what earns a manual
      // action — see the warning on buildFaqJsonLd.
      ...(faqs.length ? [{...buildFaqJsonLd(faqs), '@id': `${url}#faq`, url}] : []),
    ],
  });
};

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({
  context,
  request,                                                                                                                                                                                       
  params,
}: Route.LoaderArgs) {
  if (!params.handle) {
    throw new Error('Missing page handle');
  }

  // Only the FAQ page pays for the metaobject round trip. The homepage reads the very same `pages_faqs`
  // source, so the two can never drift apart.
  const wantsFaqs = params.handle === FAQ_PAGE_HANDLE;

  const [{page}, faqsResponse] = await Promise.all([
    context.storefront.query(PAGE_QUERY, {
      variables: {
        handle: params.handle,
      },
    }),
    wantsFaqs
      ? context.storefront
          .query(FAQS_QUERY, {cache: CacheContent()})
          .catch((error: Error) => {
            console.error(error);
            return null;
          })
      : null,
  ]);

  if (!page) {
    throw new Response('Not Found', {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle: params.handle, data: page});

  return {
    page,
    faqs: wantsFaqs ? parseFaqs(faqsResponse, FAQ_SECTION_HANDLE) : [],
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Page() {
  const {page, faqs} = useLoaderData<typeof loader>();

  // About + team: same document layout as the policies (hero, kicker, reading
  // column), with an About Us trail. Text still comes from the backend page.
  if (page.handle === ABOUT_PAGE_HANDLE || page.handle === TEAM_PAGE_HANDLE) {
    return (
      <PolicyDocument
        title={page.title}
        kicker={
          page.handle === ABOUT_PAGE_HANDLE
            ? 'Gold Custom · About Us'
            : 'Gold Custom · Our Team'
        }
        crumbs={pageTrail(page.handle, page.title)}
        className="about-document"
      >
        <div dangerouslySetInnerHTML={{__html: localizeLinks(page.body)}} />
      </PolicyDocument>
    );
  }

  // The customer-privacy page gets the same treatment as /policies/* — hero,
  // kicker, 52rem reading column — plus the opt-out controls its body refers
  // to. Everything textual still comes from the backend page.
  if (page.handle === OPT_OUT_PAGE_HANDLE) {
    return (
      <PolicyDocument title={page.title}>
        <div dangerouslySetInnerHTML={{__html: localizeLinks(page.body)}} />
        <DataSharingOptOut />
      </PolicyDocument>
    );
  }

  return (
    <div className="page">
      <Breadcrumb items={pageTrail(page.handle, page.title)} />
      <header>
        <h1>{page.title}</h1>
      </header>
      <main dangerouslySetInnerHTML={{__html: localizeLinks(page.body)}} />
      {/* Rendered, not just marked up — the JSON-LD above describes exactly
          these questions, and Google requires FAQ markup to match content the
          visitor can actually see. */}
      {faqs.length > 0 && <FaqAccordion faqs={faqs} showHeading={false} />}
    </div>
  );
}

/** The Shopify-managed data-sharing page; its body is authored in the backend,
    only the opt-out controls below are ours. */
const OPT_OUT_PAGE_HANDLE = 'data-sharing-opt-out';

/**
 * The "instructions below" the page body refers to — same flow as Shopify's
 * hosted version of this page:
 *
 * - "Opt out" always opts this browser out via the Customer Privacy API
 *   (loaded on every page by Analytics.Provider; Hydrogen's wrapper injects
 *   the checkout domain and token). AnalyticsBridge reads the same API, so
 *   GA4/Meta go quiet on the next event.
 * - The optional checkbox + email additionally opts out the customer RECORD
 *   through /api/data-sale-opt-out (Admin API dataSaleOptOut). Shopify
 *   validates the email against existing customers and its userError comes
 *   back verbatim if there is no match.
 */
function DataSharingOptOut() {
  const account = useFetcher<{success?: boolean; error?: string}>();
  const [withAccount, setWithAccount] = useState(false);
  const [browser, setBrowser] = useState<'idle' | 'busy' | 'done' | 'error'>(
    'idle',
  );

  const accountBusy = withAccount && account.state !== 'idle';
  const busy = browser === 'busy' || accountBusy;
  const done =
    browser === 'done' && (!withAccount || Boolean(account.data?.success));

  function optOutBrowser() {
    const shopify = (
      window as unknown as {
        Shopify?: {
          customerPrivacy?: {
            setTrackingConsent: (
              consent: Record<string, boolean>,
              callback: (result?: {error?: unknown}) => void,
            ) => void;
          };
        };
      }
    ).Shopify;
    const api = shopify?.customerPrivacy;
    if (!api) {
      // ponytail: the consent script loads at first idle; a click that beats
      // it just asks for a retry instead of queueing.
      setBrowser('error');
      return;
    }
    setBrowser('busy');
    api.setTrackingConsent(
      {
        marketing: false,
        analytics: false,
        preferences: false,
        sale_of_data: false,
      },
      (result) => setBrowser(result?.error ? 'error' : 'done'),
    );
  }

  // One submit drives both halves: the browser consent call always runs; the
  // form only actually posts (account opt-out) when the checkbox is ticked.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    optOutBrowser();
    if (!withAccount) event.preventDefault();
  }

  return (
    <section className="page-optout">
      {done ? (
        <p role="status">
          <strong>You have successfully opted out</strong>
        </p>
      ) : (
        <account.Form
          action="/api/data-sale-opt-out"
          method="post"
          onSubmit={onSubmit}
        >
          <label className="optout-check">
            <input
              checked={withAccount}
              onChange={(event) => setWithAccount(event.target.checked)}
              type="checkbox"
            />
            <span>Don&rsquo;t share data from my account (optional)</span>
          </label>
          {withAccount ? (
            <label className="appt-field">
              <span>Email address</span>
              <input
                autoComplete="email"
                name="email"
                placeholder="you@example.com"
                required
                type="email"
              />
            </label>
          ) : null}
          <button className="btn btn-primary" disabled={busy} type="submit">
            {busy ? 'Opting out…' : 'Opt out'}
          </button>
        </account.Form>
      )}
      {browser === 'error' ? (
        <p className="appt-error" role="alert">
          The consent service hasn&rsquo;t finished loading — please try again
          in a moment.
        </p>
      ) : null}
      {account.data?.error ? (
        <p className="appt-error" role="alert">
          {account.data.error}
        </p>
      ) : null}
    </section>
  );
}

const ABOUT_PAGE_HANDLE = 'about';
/** The blog author page; sits under About Us in the trail. */
const TEAM_PAGE_HANDLE = 'gold-custom-team';

/** Visible breadcrumb and its JSON-LD twin, so the two can never disagree. */
function pageTrail(handle: string, title: string) {
  const home = {label: 'Home', to: '/'};
  const about = {label: 'About Us', to: `/pages/${ABOUT_PAGE_HANDLE}`};
  if (handle === ABOUT_PAGE_HANDLE) return [home, about];
  const self = {label: title, to: `/pages/${handle}`};
  return handle === TEAM_PAGE_HANDLE ? [home, about, self] : [home, self];
}

const ABOUT_PAGE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  url: 'https://www.goldcustom.com/pages/about',
  name: 'About Gold Custom',
  mainEntity: {
    '@type': 'JewelryStore',
    '@id': 'https://www.goldcustom.com/#store',
    name: 'Gold Custom',
    url: 'https://www.goldcustom.com/',
    telephone: '+1-323-688-8837',
    email: 'mr10k@goldcustom.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '550 S Hill St #660',
      addressLocality: 'Los Angeles',
      addressRegion: 'CA',
      postalCode: '90013',
      addressCountry: 'US',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
        ],
        opens: '12:00',
        closes: '17:00',
      },
    ],
    memberOf: {'@type': 'Organization', name: 'Jewelers of America'},
    sameAs: [
      'https://www.instagram.com/goldcustom_la/',
      'https://www.tiktok.com/@goldcustomla',
      'https://www.youtube.com/@goldcustomla',
      'https://www.facebook.com/people/Gold-Custom-Los-Angeles/100090201579473/',
    ],
  },
};
// The Shopify page's own handle. The page is titled "FAQ's" but its handle
// is 'faqs' — confirmed against the live Storefront API.
const FAQ_PAGE_HANDLE = 'faqs';
/**
 * The EXACT `pages_faqs` metaobject holding this page's questions.
 *
 * The store has 25 `pages_faqs` entries, all auto-handled `pages-faqs-<random>`
 * — they back the homepage, the collection pages and this one. FAQS_QUERY
 * fetches all of them and `parseFaqs` returns the FIRST that parses, so an
 * unfiltered call here served whichever Shopify listed first (a 15-question
 * collection set) and would have published it as this page's FAQ markup.
 *
 * A prefix like `pages-faqs` matches all 25 and so is no better than no filter
 * at all; only the full handle isolates this one. That makes it brittle by
 * nature: re-create the metaobject in Shopify and the suffix changes. If it
 * goes blank, re-run the handle check and update this constant.
 */
const FAQ_SECTION_HANDLE = 'pages-faqs-dtm3mddc';

const PAGE_QUERY = `#graphql
  query Page(
    $language: LanguageCode,
    $country: CountryCode,
    $handle: String!
  )
  @inContext(language: $language, country: $country) {
    page(handle: $handle) {
      handle
      id
      title
      body
      seo {
        description
        title
      }
    }
  }
` as const;
