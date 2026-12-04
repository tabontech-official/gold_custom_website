import {useLoaderData, Link} from 'react-router';
import type {Route} from './+types/collections._index';
import {backCachedLoad} from '~/lib/backCache';
import {Image} from '@shopify/hydrogen';
import {cdnLoader} from '~/lib/cdnImage';
import type {CollectionTreeNodeFragment} from 'storefrontapi.generated';
import {Breadcrumb} from '~/components/Breadcrumb';
import {
  SITE,
  absoluteUrl,
  breadcrumbJsonLd,
  pageSeo,
  rootDataFrom,
  siteOrigin,
} from '~/lib/seo';
import {CacheCatalog, CacheNav} from '~/lib/cache';
import {HEADER_QUERY} from '~/lib/fragments';
import {CATEGORIES} from '~/lib/categories';
import {MEGA_MENU, getDepartmentItems} from '~/lib/megaMenu';

export const meta: Route.MetaFunction = ({matches, data}) => {
  const origin = siteOrigin(rootDataFrom(matches));
  const url = absoluteUrl(origin, '/collections');
  const branches = data?.branches ?? [];
  return pageSeo({
    title: 'Shop All Collections',
    description: `Browse every ${SITE.name} collection — gold chains, rings, bracelets, pendants, earrings and charms in 10K and 14K gold.`,
    url,
    // Same three nodes collections.$handle publishes: what the page is, its
    // trail, and the list it shows (the categories, in rendered order).
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${url}#collection`,
        url,
        name: 'Shop All Collections',
        isPartOf: {'@id': `${origin}/#website`},
        mainEntity: {'@id': `${url}#categories`},
      },
      breadcrumbJsonLd(origin, [
        {name: 'Home', path: '/'},
        {name: 'Collections', path: '/collections'},
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        '@id': `${url}#categories`,
        numberOfItems: branches.length,
        itemListElement: branches.map((branch, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: branch.label,
          url: absoluteUrl(origin, `/collections/${branch.collection.handle}`),
        })),
      },
    ],
  });
};

/** Back/Forward reuses this page's data instead of reloading. See ~/lib/backCache. */
export const clientLoader = ({request, serverLoader}: Route.ClientLoaderArgs) =>
  backCachedLoad(request, serverLoader);

/**
 * The collection tree: each homepage category (CATEGORIES, same order as the
 * homepage tiles), and under it the sub-collections its header dropdown lists.
 *
 * Nothing here is hand-maintained. Parents come from CATEGORIES, children from
 * the Shopify menus behind the mega menu (getDepartmentItems, the exact list
 * the header dropdown renders, so the two can never disagree). Add a
 * sub-collection to the Shopify menu and it shows up here too.
 */
/**
 * Homepage tiles left off this page: each is already a sub-collection under
 * another category here (Necklaces under Chains, Charms under Pendants).
 */
const HIDDEN_HERE = new Set(['necklaces', 'charms']);

export async function loader({context}: Route.LoaderArgs) {
  const {storefront} = context;

  // Same query and cache as the root loader, so this is a cache hit.
  const header = await storefront.query(HEADER_QUERY, {
    cache: CacheNav(),
    variables: {headerMenuHandle: 'main-menu'},
  });

  const branches = await Promise.all(
    CATEGORIES.filter(({handle}) => !HIDDEN_HERE.has(handle)).map(
      async ({label, handle}) => {
        const department = MEGA_MENU.find(
          (d) => d.to === `/collections/${handle}`,
        );
        // Menu link title is the label (merchants word nav entries themselves);
        // the ID fetches the collection's image below.
        const links = department
          ? getDepartmentItems(header, department).flatMap((item) =>
              item.resource?.__typename === 'Collection' && item.resourceId
                ? [{id: item.resourceId, title: item.title}]
                : [],
            )
          : [];

        const {collection, nodes} = await storefront.query(
          COLLECTION_TREE_BRANCH_QUERY,
          {
            cache: CacheCatalog(),
            variables: {handle, childIds: links.map((link) => link.id)},
          },
        );
        if (!collection) return null;

        const byId = new Map(
          nodes.flatMap((node) =>
            node?.__typename === 'Collection' ? [[node.id, node] as const] : [],
          ),
        );
        const children: CollectionTreeNodeFragment[] = links.flatMap((link) => {
          const node = byId.get(link.id);
          return node ? [{...node, title: link.title}] : [];
        });

        return {
          label: department?.label ?? label,
          collection,
          children,
        };
      },
    ),
  );

  return {branches: branches.filter((branch) => branch !== null)};
}

export default function Collections() {
  const {branches} = useLoaderData<typeof loader>();

  return (
    <div className="collections-tree">
      <div className="section-inner">
        <Breadcrumb
          items={[{label: 'Home', to: '/'}, {label: 'Collections'}]}
        />

        <header className="ctree-head">
          <p className="ctree-eyebrow">The collection</p>
          <h1>Shop by Category</h1>
          
          
        </header>

        <div className="ctree-list">
          {branches.map((branch, index) => (
            <Branch key={branch.collection.handle} index={index} {...branch} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Branch({
  label,
  collection,
  children,
  index,
}: {
  label: string;
  collection: CollectionTreeNodeFragment;
  children: CollectionTreeNodeFragment[];
  index: number;
}) {
  const to = `/collections/${collection.handle}`;
  const headingId = `ctree-${collection.handle}`;

  return (
    <section
      className="ctree-branch"
      id={collection.handle}
      aria-labelledby={headingId}
    >
      <Link className="ctree-parent" to={to} prefetch="intent">
        <Thumb
          node={collection}
          sizes="(min-width: 48em) 320px, 100vw"
          eager={index < 2}
        />
        <span className="ctree-parent-shade" aria-hidden="true" />
        <span className="ctree-parent-name">{label}</span>
      </Link>

      <div className="ctree-body">
        <div className="ctree-body-head">
          <span className="ctree-index" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h2 id={headingId}>{label}</h2>
          <Link className="ctree-all" to={to} prefetch="intent">
            Shop all {label.toLowerCase()}{' '}
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {children.length > 0 ? (
          <ul className="ctree-subs">
            {children.map((child) => (
              <li key={child.id}>
                <Link
                  className="ctree-sub"
                  to={`/collections/${child.handle}`}
                  prefetch="intent"
                >
                  <Thumb node={child} sizes="56px" />
                  <span className="ctree-sub-name">{child.title}</span>
                  <span className="ctree-sub-arrow" aria-hidden="true">
                    &rarr;
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ctree-empty">
            One curated collection. Browse every piece in {label.toLowerCase()}.
          </p>
        )}
      </div>
    </section>
  );
}

/** Collection image, else its first product's, else the initial. */
function Thumb({
  node,
  sizes,
  eager,
}: {
  node: CollectionTreeNodeFragment;
  sizes: string;
  eager?: boolean;
}) {
  const image = node.image ?? node.products.nodes[0]?.featuredImage;
  if (!image) {
    return (
      <span className="ctree-thumb ctree-thumb--empty" aria-hidden="true">
        {node.title.charAt(0)}
      </span>
    );
  }
  return (
    <Image
      className="ctree-thumb"
      loader={cdnLoader}
      data={image}
      alt=""
      aspectRatio="1/1"
      sizes={sizes}
      loading={eager ? 'eager' : 'lazy'}
    />
  );
}

const COLLECTION_TREE_BRANCH_QUERY = `#graphql
  fragment CollectionTreeNode on Collection {
    id
    title
    handle
    image {
      id
      url
      altText
      width
      height
    }
    products(first: 1) {
      nodes {
        featuredImage {
          id
          url
          altText
          width
          height
        }
      }
    }
  }
  query CollectionTreeBranch(
    $handle: String!
    $childIds: [ID!]!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      ...CollectionTreeNode
    }
    nodes(ids: $childIds) {
      __typename
      ... on Collection {
        ...CollectionTreeNode
      }
    }
  }
` as const;
