import {Link, redirect, useLoaderData} from 'react-router';
import type {Route} from './+types/blogs.$articleHandle._index';
import {Image} from '@shopify/hydrogen';
import {cdnLoader} from '~/lib/cdnImage';
import {Breadcrumb} from '~/components/Breadcrumb';
import {
  SITE,
  absoluteUrl,
  breadcrumbJsonLd,
  metaDescription,
  pageSeo,
  rootDataFrom,
  siteOrigin,
} from '~/lib/seo';
import {buildFaqJsonLd, extractArticleFaqs} from '~/lib/faqs';
import {buildHowToJsonLd} from '~/lib/howToSchema';
import {cdnImageMeasurer, sizeArticleImages} from '~/lib/articleImages';
import {CacheCatalog, CacheContent} from '~/lib/cache';
import {decodeHtmlEntities, localizeLinks} from '~/lib/description';
import {PRODUCT_ITEM_FRAGMENT} from '~/lib/fragments';
import {ProductSlider} from '~/components/ProductSlider';

/**
 * Guide → the collection its "Shop the collection" rail links to and shows.
 *
 * Hand-picked, because the match is editorial: a guide on testing gold is
 * best served by the pieces people actually buy. Only guides listed here run
 * the extra query. The 10K-worth and Byzantine guides have no matching
 * collection yet (10k-gold, 10k-gold-jewelry, 10k-chains, 10k-gold-chains,
 * byzantine, byzantine-chain(s) all 404 as of Oct 2026) — add them once one
 * exists.
 */
const GUIDE_COLLECTIONS = new Map([
  ['how-to-tell-if-gold-is-real', 'best-sellers'],
]);

/**
 * Articles live one level under /blogs — the Shopify blog ("News") is not part
 * of the URL. Legacy /blogs/<blog>/<article> links redirect here.
 */
export const meta: Route.MetaFunction = ({data, matches, params}) => {
  const article = data?.article;
  const origin = siteOrigin(rootDataFrom(matches));
  const url = absoluteUrl(origin, `/blogs/${params.articleHandle}`);

  return pageSeo({
    title:
      article?.seo?.title ||
      (article?.title ? decodeHtmlEntities(article.title) : 'Blog'),
    description: metaDescription(article?.seo?.description),
    url,
    media: article?.image?.url
      ? {type: 'image', url: article.image.url}
      : undefined,
    jsonLd: article
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            '@id': `${url}#article`,
            headline: decodeHtmlEntities(article.title),
            description: metaDescription(article.seo?.description),
            url,
            mainEntityOfPage: url,
            datePublished: article.publishedAt,
            // Storefront's Article has no updatedAt; the sitemap resource
            // does (the same value the articles sitemap prints as lastmod).
            dateModified: data?.dateModified ?? article.publishedAt,
            // ImageObject rather than a bare URL: the dimensions are already
            // in the query, and a consumer that has them does not have to
            // fetch the file to know whether it can use the image.
            image: article.image?.url
              ? [
                  {
                    '@type': 'ImageObject',
                    url: article.image.url,
                    width: article.image.width ?? undefined,
                    height: article.image.height ?? undefined,
                    caption: article.image.altText ?? undefined,
                  },
                ]
              : undefined,
            // A stable @id per author, so the same byline across sixteen posts
            // resolves to ONE person rather than sixteen unrelated strings.
            author: article.author?.name
              ? {
                  '@type': 'Person',
                  '@id': `${origin}/#/schema/person/${slugify(article.author.name)}`,
                  name: article.author.name,
                }
              : {'@type': 'Organization', '@id': `${origin}/#organization`},
            publisher: {'@id': `${origin}/#organization`},
            // Points at the Blog node the /blogs listing declares, so a post
            // and the blog it belongs to are one connected graph rather than
            // two pages that happen to link to each other.
            isPartOf: {'@id': `${absoluteUrl(origin, '/blogs')}#blog`},
            inLanguage: 'en-US',
            // These run 800-3,100 words. Depth is a real signal to anything
            // deciding whether the page answers a question or just mentions it.
            wordCount: wordCount(article.contentHtml),
            keywords: article.tags?.length ? article.tags.join(', ') : undefined,
          },
          breadcrumbJsonLd(origin, [
            {name: 'Home', path: '/'},
            {name: 'Blog', path: '/blogs'},
            {
              name: decodeHtmlEntities(article.title),
              path: `/blogs/${params.articleHandle}`,
            },
          ]),
          // Step-by-step guides additionally describe their procedure. Opting
          // in is a property of how the post is WRITTEN — a "How to …" heading
          // over a numbered list — so a guide published tomorrow gets this with
          // no code change, and a comparison post correctly gets nothing. See
          // howToSchema.ts for the convention and why it is not title-based.
          ...buildHowToJsonLd(article.contentHtml, url, article.image?.url),
          // Posts that end in an authored FAQ section describe that Q&A too —
          // ten of sixteen do. Same opt-in-by-content principle as the HowTo
          // above: no FAQ section, no FAQPage node.
          ...(() => {
            const faqs = extractArticleFaqs(article.contentHtml);
            return faqs.length ? [buildFaqJsonLd(faqs)] : [];
          })(),
        ]
      : undefined,
  });
};

/** "Siraj Wahid" -> "siraj-wahid", for the author's stable @id. */
function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function wordCount(html?: string | null): number | undefined {
  if (!html) return undefined;
  const words = html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return words || undefined;
}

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
async function loadCriticalData({context, params}: Route.LoaderArgs) {
  const {articleHandle} = params;

  if (!articleHandle) {
    throw new Response('Not found', {status: 404});
  }

  const guideCollectionHandle = GUIDE_COLLECTIONS.get(articleHandle);

  // ponytail: looks the article up in the store's single blog. A second blog
  // would need this to search across blogs.
  const [{blogs}, guideCollection] = await Promise.all([
    context.storefront.query(ARTICLE_QUERY, {
      cache: CacheContent(),
      variables: {articleHandle},
    }),
    // Alongside the article, not after it. Non-fatal: a failure only costs
    // the rail, never the guide.
    guideCollectionHandle
      ? context.storefront
          .query(GUIDE_COLLECTION_QUERY, {
            cache: CacheCatalog(),
            variables: {handle: guideCollectionHandle},
          })
          .then((data) => data.collection)
          .catch(() => null)
      : null,
  ]);

  const blog = blogs.nodes[0];
  const article = blog?.articleByHandle;

  if (!article) {
    // /blogs/news — the old per-blog listing URL — belongs on the post grid.
    // Anything else at this depth is a dead article and stays a 404.
    if (blog && articleHandle === blog.handle) {
      throw redirect('/blogs', 301);
    }
    throw new Response('Not found', {status: 404});
  }

  // Same source as the articles sitemap's <lastmod>. A failure only costs the
  // "Updated" line, never the page.
  const [{sitemap}, contentHtml] = await Promise.all([
    context.storefront
      .query(ARTICLE_UPDATED_QUERY, {cache: CacheContent()})
      .catch(() => ({sitemap: null})),
    // Holds each image's space so the text doesn't jump when it loads.
    sizeArticleImages(
      article.contentHtml,
      cdnImageMeasurer(context.withCache),
    ),
  ]);
  const dateModified =
    sitemap?.resources?.items.find((item) => item.handle === articleHandle)
      ?.updatedAt ?? null;

  return {
    article: {...article, contentHtml},
    dateModified,
    guideCollection,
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

export default function Article() {
  const {article, dateModified, guideCollection} =
    useLoaderData<typeof loader>();
  const {image, contentHtml, author} = article;
  const title = decodeHtmlEntities(article.title);

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(iso));
  const publishedDate = formatDate(article.publishedAt);
  // Only when it is a different day: "Updated" on the publish date says nothing.
  const updatedDate =
    dateModified && formatDate(dateModified) !== publishedDate
      ? formatDate(dateModified)
      : null;

  return (
    <>
      {/* Same inset as every other route's trail, so it lines up on the left
          instead of following the article's narrower centred column. */}
      <div className="section-inner">
        <Breadcrumb
          items={[
            {label: 'Home', to: '/'},
            {label: 'Blog', to: '/blogs'},
            {label: title},
          ]}
        />
      </div>

      <article className="article">
        <header className="article-header">
          <h1 className="article-title">{title}</h1>
          <div className="article-byline">
            {author?.name && (
              <p className="article-author">
                By <span className="article-author-name">{author.name}</span>
              </p>
            )}
            <dl className="article-dates">
              <div>
                <dt>Published</dt>
                <dd>
                  <time dateTime={article.publishedAt}>{publishedDate}</time>
                </dd>
              </div>
              {updatedDate && dateModified && (
                <div>
                  <dt>Last updated</dt>
                  <dd>
                    <time dateTime={dateModified}>{updatedDate}</time>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </header>

        {image && (
          <div className="article-hero">
            <Image
              loader={cdnLoader}
              data={image}
              sizes="(min-width: 1100px) 1040px, 100vw"
              loading="eager"
            />
          </div>
        )}

        <div
          className="article-body"
          dangerouslySetInnerHTML={{__html: localizeLinks(contentHtml)}}
        />

        <aside className="article-author-box" aria-label="About the author">
          <p className="article-author-box-kicker">Written by</p>
          <p className="article-author-box-name">
            <Link to="/pages/gold-custom-team" prefetch="intent">
              Gold Custom Team
            </Link>
          </p>
          <p className="article-author-box-bio">
            Written by the Gold Custom team in the Los Angeles Jewelry District.
            We make real 10K and 14K gold jewelry in our Downtown LA factory and
            help customers choose chains, rings and pendants every day in our
            showroom at 550 S Hill St #660.
          </p>
          <Link
            className="article-author-box-more"
            to="/pages/about"
            prefetch="intent"
          >
            More about us
          </Link>
        </aside>
      </article>

      {/* Reader to shopper: the guide's own collection, as a text link and
          cards. ProductSlider renders nothing when there are no products. */}
      {guideCollection && (
        <ProductSlider
          eyebrow="Shop the collection"
          heading={guideCollection.title}
          products={guideCollection.products.nodes}
          viewAllTo={`/collections/${guideCollection.handle}`}
          viewAllLabel={`Shop ${guideCollection.title}`}
        />
      )}
    </>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog#field-blog-articlebyhandle
const ARTICLE_QUERY = `#graphql
  query Article(
    $articleHandle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    blogs(first: 1) {
      nodes {
        handle
        articleByHandle(handle: $articleHandle) {
          handle
          title
          contentHtml
          publishedAt
          tags
          author: authorV2 {
            name
          }
          image {
            id
            altText
            url
            width
            height
          }
          seo {
            description
            title
          }
        }
      }
    }
  }
` as const;

const GUIDE_COLLECTION_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query GuideCollection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      handle
      title
      products(first: 8) {
        nodes {
          ...ProductItem
        }
      }
    }
  }
` as const;

const ARTICLE_UPDATED_QUERY = `#graphql
  query ArticleUpdated {
    sitemap(type: ARTICLE) {
      resources(page: 1) {
        items {
          handle
          updatedAt
        }
      }
    }
  }
` as const;
