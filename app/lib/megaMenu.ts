import {useLocation} from 'react-router';
import type {HeaderQuery} from 'storefrontapi.generated';

type CategoryMenuKey =
  | 'chainsGroup1'
  | 'chainsGroup2'
  | 'chainsGroup3'
  | 'braceletsMenu'
  | 'earringsMenu'
  | 'pendantsMenu'
  | 'chainWithPendantMenu'
  | 'diamondMenu'
  | 'engagementRingsMenu'
  | 'ringsMenu';

export type MegaMenuColumn = {
  title?: string;
  menuKeys?: CategoryMenuKey[];
  /** Curated links, used instead of a Shopify menu for this column. */
  items?: Array<{title: string; handle: string}>;
};

/**
 * Shopify splits Miami Cuban across three menu links. `cuban-chains` is a
 * superset of the other two, so it backs the single "Miami Cuban Chains" link
 * on the Chains department below; the subsets are hidden from every menu and
 * their collection pages redirect here (see collections.$handle).
 */
export const MIAMI_CUBAN_HANDLE = 'cuban-chains';
export const MERGED_CUBAN_HANDLES = ['miami-cuban-links', 'miami-cuban-chains'];

export type MegaMenuDepartment = {
  id: string;
  label: string;
  to: string;
  columns: MegaMenuColumn[];
  /**
   * Departments that own a shared piece outright, most-specific first.
   *
   * The Shopify menus overlap on purpose: `rings` lists diamond ring
   * sub-categories because a shopper browsing Rings wants to find them. That is
   * right for the LINK LIST and wrong for the product cards, where a diamond
   * ring showing under Rings both misrepresents the department and starves the
   * Diamond panel of the piece it was curated for. Naming Diamond here means
   * Rings' cards skip anything Diamond claims, while the links are untouched.
   */
  yieldsTo?: string[];
  /**
   * Shopify product tag the merchant uses to hand-pick this department's three
   * "Best Sellers" cards. When products carry it, they replace the curated
   * Display Products picks for this panel.
   */
  topTag?: string;
};

/**
 * Static mapping from Shopify's flat, independently-handled category menus
 * (rings-1, chains-copy, bracelets, etc.) to the mega-menu departments shown
 * in the header. The Storefront API has no way to fetch these as one nested
 * tree, so the grouping lives here instead of in Shopify's menu editor.
 */
export const MEGA_MENU: MegaMenuDepartment[] = [
  {
    id: 'bracelets',
    label: 'Bracelets',
    to: '/collections/bracelets',
    topTag: 'top showing bracelet',
    columns: [{menuKeys: ['braceletsMenu']}],
  },
  {
    id: 'chains',
    label: 'Chains',
    to: '/collections/chains',
    topTag: 'chain top showing',
    // `tennis-chains` is listed in both the Chains and Diamond menus; Diamond
    // owns it, same reasoning as Rings below.
    yieldsTo: ['diamond'],
    // One column per Shopify menu ("Chains 1/2/3"), in menu order — the
    // dropdown mirrors the admin's own three-way split exactly.
    columns: [
      {menuKeys: ['chainsGroup1']},
      {menuKeys: ['chainsGroup2']},
      {menuKeys: ['chainsGroup3']},
    ],
  },
  {
    id: 'necklaces',
    label: 'Necklaces',
    to: '/collections/necklaces',
    columns: [{menuKeys: ['chainWithPendantMenu']}],
  },
  {
    id: 'earrings',
    label: 'Earrings',
    to: '/collections/earrings',
    topTag: 'top showing earring',
    columns: [{menuKeys: ['earringsMenu']}],
  },
  {
    id: 'pendants',
    label: 'Pendants',
    to: '/collections/pendants',
    topTag: 'top showing pendant',
    columns: [{menuKeys: ['pendantsMenu']}],
  },
  {
    id: 'rings',
    label: 'Rings',
    to: '/collections/rings',
    topTag: 'top showing gold rings',
    // "Rings" means gold rings. Diamond and engagement pieces have their own
    // departments and their own panels; the `rings` collection holds all three.
    yieldsTo: ['diamond', 'engagement-rings'],
    // Engagement rings are their own department, so they stay out of here.
    //
    // Sourced from the Shopify `rings` menu rather than a hardcoded list. The
    // hardcoded version drifted: its "Women's Gold Rings" pointed at
    // `womens-rings` ("Women's 10K & 14K Gold Rings"), a different collection
    // overlapping the intended one by 1 product of 250, and nothing in Shopify
    // could correct it. Adding or retargeting a ring category is now an edit to
    // the `rings` menu in the admin, and empty collections drop out on their
    // own via getColumnItems.
    columns: [{menuKeys: ['ringsMenu']}],
  },
  {
    id: 'engagement-rings',
    label: 'Engagement Rings',
    to: '/collections/engagement-rings',
    columns: [{menuKeys: ['engagementRingsMenu']}],
  },
  {
    id: 'diamond',
    label: 'Diamond',
    to: '/collections/diamond',
    topTag: 'top showing diamond',
    columns: [{menuKeys: ['diamondMenu']}],
  },
];

/**
 * The order departments appear in the header (desktop and mobile). Kept apart
 * from MEGA_MENU on purpose: that array's order is the tie-break for which
 * department owns a shared sub-category (see mostSpecificDepartment), so
 * reordering the nav there would silently move breadcrumbs, sub-category
 * strips and inherited FAQs. Ids missing here sort last.
 */
const NAV_ORDER = [
  'engagement-rings',
  'chains',
  'bracelets',
  'rings',
  'earrings',
  'pendants',
  'necklaces',
  'diamond',
];

export const MEGA_MENU_NAV: MegaMenuDepartment[] = [...MEGA_MENU].sort(
  (a, b) => navRank(a.id) - navRank(b.id),
);

function navRank(id: string) {
  const index = NAV_ORDER.indexOf(id);
  return index === -1 ? NAV_ORDER.length : index;
}

/**
 * Shopify menu handle behind each `CategoryMenuKey`, mirroring the aliases in
 * HEADER_QUERY. Lets the collection loader look up a child's parent department
 * without pulling the whole header query.
 */
export const CATEGORY_MENU_HANDLES: Record<CategoryMenuKey, string> = {
  chainsGroup1: 'chains-copy-copy-1',
  chainsGroup2: 'chains-copy-copy',
  chainsGroup3: 'chains-copy',
  braceletsMenu: 'bracelets-1',
  earringsMenu: 'earrings',
  pendantsMenu: 'pendants',
  chainWithPendantMenu: 'chain-with-pendant',
  diamondMenu: 'diamond',
  engagementRingsMenu: 'engagement-rings',
  ringsMenu: 'rings',
};

type MenuItems = NonNullable<HeaderQuery['braceletsMenu']>['items'];

export function getColumnItems(
  header: HeaderQuery,
  column: MegaMenuColumn,
): MenuItems {
  if (column.items) {
    return column.items.map((item) => ({
      id: item.handle,
      title: item.title,
      url: `/collections/${item.handle}`,
    })) as unknown as MenuItems;
  }

  return (column.menuKeys ?? [])
    .flatMap((key) => header[key]?.items ?? [])
    .filter((item) => {
      if (
        MERGED_CUBAN_HANDLES.some((handle) =>
          item.url?.endsWith(`/collections/${handle}`),
        )
      )
        return false;
      // Keep non-collection links (such as informational pages), but omit a
      // collection whenever Shopify reports that it has no products.
      if (item.resource?.__typename !== 'Collection') return true;
      return item.resource.products.nodes.length > 0;
    });
}

/**
 * Every link in a department, grouped BY COLUMN — one entry per
 * `department.columns`, deduplicated across all of them.
 *
 * A department can be fed by more than one Shopify menu, and the same
 * collection may be linked from several of them under different wordings, so
 * dedupe by collection HANDLE — the only thing that can tell two
 * differently-typed links to the same collection apart.
 *
 * The LABEL is the menu item's own title — the name typed on the menu link in
 * Shopify — not `resource.title`, so merchants can word a nav entry
 * differently from the collection it points at.
 *
 * First occurrence wins, keeping the column order authors set up.
 */
export function getDepartmentColumns(
  header: HeaderQuery,
  department: MegaMenuDepartment,
): MenuItems[] {
  const seen = new Set<string>();

  return department.columns.map((column) =>
    getColumnItems(header, column)
      .filter((item) => item.url)
      .filter((item) => {
        const resource = item.resource;
        // Handle first; fall back to the URL path so non-collection links
        // (pages, external URLs) still dedupe sensibly instead of all
        // collapsing to one.
        const key =
          resource?.__typename === 'Collection' && resource.handle
            ? `collection:${resource.handle}`
            : `url:${item.url}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }),
  );
}

/** The same links, flattened — for consumers that render one plain list. */
export function getDepartmentItems(
  header: HeaderQuery,
  department: MegaMenuDepartment,
): MenuItems {
  return getDepartmentColumns(header, department).flat();
}

/** Whether a department still has at least one product-backed submenu link. */
export function hasDepartmentItems(
  header: HeaderQuery,
  department: MegaMenuDepartment,
): boolean {
  return getDepartmentItems(header, department).length > 0;
}

/**
 * A department's SUB-category collection handles — its submenu links, and
 * deliberately NOT its own handle.
 *
 * Both halves of that matter when deciding which department a product belongs
 * to. The submenus are needed because a department collection is not a superset
 * of them in Shopify: a product can sit in `cuban-bracelets` without ever being
 * added to `bracelets`. The department's own handle is left out because it is
 * the opposite problem — `rings` and `diamond` are catch-alls that hold half
 * the catalog, so matching on them pulled pieces curated for one department
 * into another's panel.
 */
export function getDepartmentSubCollectionHandles(
  header: HeaderQuery,
  department: MegaMenuDepartment,
  publicStoreDomain: string,
): Set<string> {
  const primaryDomainUrl = header.shop.primaryDomain.url;
  const handles = new Set<string>();

  for (const item of getDepartmentItems(header, department)) {
    if (!item.url) continue;
    const path = toRelativeUrl(item.url, primaryDomainUrl, publicStoreDomain);
    const match = path.match(/\/collections\/([^/?#]+)/);
    if (match) handles.add(match[1]);
  }

  return handles;
}

/**
 * Every collection handle already reachable from the header nav (departments
 * plus their submenu links). Used to show only the *rest* of the catalog's
 * collections in the collection-page sidebar.
 */
export function getNavCollectionHandles(
  header: HeaderQuery,
  publicStoreDomain: string,
): Set<string> {
  const primaryDomainUrl = header.shop.primaryDomain.url;
  const handles = new Set<string>(MERGED_CUBAN_HANDLES);

  for (const department of MEGA_MENU) {
    handles.add(department.to.replace('/collections/', ''));
    for (const column of department.columns) {
      for (const item of getColumnItems(header, column)) {
        const path = item.url
          ? toRelativeUrl(item.url, primaryDomainUrl, publicStoreDomain)
          : '';
        const match = path.match(/\/collections\/([^/?#]+)/);
        if (match) handles.add(match[1]);
      }
    }
  }

  return handles;
}

/**
 * Of several departments listing the same collection, the one that owns it.
 *
 * The Shopify menus overlap on purpose — `rings` lists Men's Diamond Rings and
 * `chains` lists Tennis Chains because a shopper browsing those departments
 * wants to find them. Array order is not an answer to "who owns it": `rings`
 * and `chains` merely sit earlier in MEGA_MENU, which is why standing on
 * `mens-diamond-rings` used to swap the sub-category strip over to the gold
 * Rings categories and strand the shopper outside Diamond entirely.
 *
 * `yieldsTo` is the declared answer, and it is one-way by design (see Header's
 * `ownedElsewhere`): a mutual "who is more specific" test has both departments
 * dropping the shared category and neither keeping it.
 */
function mostSpecificDepartment(
  matches: MegaMenuDepartment[],
): MegaMenuDepartment | undefined {
  return (
    matches.find(
      (department) =>
        !matches.some(
          (other) =>
            other !== department &&
            (department.yieldsTo ?? []).includes(other.id),
        ),
    ) ?? matches[0]
  );
}

/**
 * The department a collection page belongs to — its own department if it is
 * one, otherwise the department that owns it as a sub-category.
 *
 * The single source for that question: the sub-category pills, the circular
 * icon strip and the breadcrumb all route through here, so a page cannot show
 * one department's crumb above another department's categories.
 */
export function getDepartmentForCollectionHandle({
  handle,
  header,
  publicStoreDomain,
  preferDepartmentId,
}: {
  handle?: string | null;
  header?: HeaderQuery | null;
  publicStoreDomain?: string | null;
  /**
   * The department the shopper actually navigated FROM (see `useDepartmentHint`).
   * A shared sub-category like `tennis-chains` is listed by both Chains and
   * Diamond; `yieldsTo` decides who owns it in the abstract, but a shopper who
   * clicked it while browsing Chains must stay in Chains rather than being
   * dropped into Diamond. Ignored unless that department really lists this
   * collection.
   */
  preferDepartmentId?: string | null;
}): MegaMenuDepartment | undefined {
  if (!handle) return undefined;
  const own = getMegaMenuDepartmentForHandle(handle);
  if (own) return own;
  if (!header || !publicStoreDomain) return undefined;

  const currentPath = `/collections/${handle}`;
  const primaryDomainUrl = header.shop.primaryDomain.url;

  const matches = MEGA_MENU.filter((department) =>
    department.columns.some((column) =>
      getColumnItems(header, column).some(
        (item) =>
          Boolean(item.url) &&
          toRelativeUrl(item.url!, primaryDomainUrl, publicStoreDomain) ===
            currentPath,
      ),
    ),
  );

  return (
    matches.find((department) => department.id === preferDepartmentId) ??
    mostSpecificDepartment(matches)
  );
}

/** Finds the mega-menu department whose `to` matches a given collection path. */
export function getMegaMenuDepartmentForHandle(
  handle: string,
): MegaMenuDepartment | undefined {
  return MEGA_MENU.find(
    (department) => department.to === `/collections/${handle}`,
  );
}

/**
 * The department crumb that sits above a collection in the trail — "Pendants"
 * for `religious-pendants`.
 *
 * Lives here rather than in a route because BOTH the collection page and the
 * product page need it, and they disagreed while it was private to the
 * collection route: a category page showed Home / Shop / Pendants / Religious
 * Pendants, and the product under it showed Home / Shop / Religious Pendants /
 * <product>, silently dropping a level on the deepest page of the funnel.
 *
 * Resolves against the LIVE header rather than MEGA_MENU's curated items,
 * because most departments source their children from Shopify menus — matching
 * only the static table would miss those. `getMegaMenuParentHandle` is the
 * handle-only equivalent for loaders, which have no header in scope.
 *
 * Returns null for a department itself (nothing sits above it) and whenever
 * the header has not loaded, so callers can pass the result straight into a
 * crumb list — <Breadcrumb> already drops nullish entries.
 */
export function getMegaMenuParentCrumb({
  handle,
  header,
  publicStoreDomain,
  preferDepartmentId,
}: {
  handle?: string | null;
  header?: HeaderQuery | null;
  publicStoreDomain?: string | null;
  preferDepartmentId?: string | null;
}): {label: string; to: string} | null {
  if (getMegaMenuDepartmentForHandle(handle ?? '')) return null;
  const parent = getDepartmentForCollectionHandle({
    handle,
    header,
    publicStoreDomain,
    preferDepartmentId,
  });

  return parent ? {label: parent.label, to: parent.to} : null;
}

/**
 * The department handle a child collection sits under, for inheriting the
 * parent's FAQ/cover metaobjects on child category pages.
 *
 * Checks the statically-curated `columns[].items` first, then the Shopify menus
 * behind `menuKeys` — most departments source their children from those, so the
 * static table alone would miss them. Pass `menuItemHandles` (menu key -> the
 * collection handles in that menu) to cover the latter; without it only curated
 * children resolve.
 */
export function getMegaMenuParentHandle(
  handle: string,
  menuItemHandles?: Partial<Record<CategoryMenuKey, string[]>>,
): string | undefined {
  if (getMegaMenuDepartmentForHandle(handle)) return undefined;

  const normalized = handle.toLowerCase();
  // Same ownership rule as getDepartmentForCollectionHandle, on the handle-only
  // data a loader has: a shared sub-category must inherit from ONE department,
  // or the page's FAQ/cover come from Rings while its crumb says Diamond.
  const parent = mostSpecificDepartment(
    MEGA_MENU.filter((department) =>
      department.columns.some(
        (column) =>
          (column.items ?? []).some(
            (item) => item.handle.toLowerCase() === normalized,
          ) ||
          (column.menuKeys ?? []).some((key) =>
            (menuItemHandles?.[key] ?? []).some(
              (menuHandle) => menuHandle.toLowerCase() === normalized,
            ),
          ),
      ),
    ),
  );

  return parent?.to.replace('/collections/', '');
}

/** Pulls `/collections/<handle>` out of each item URL in a fetched menu. */
export function collectionHandlesFromMenu(
  menu?: {items?: Array<{url?: string | null}> | null} | null,
): string[] {
  return (menu?.items ?? []).flatMap((item) => {
    const match = item.url?.match(/\/collections\/([^/?#]+)/);
    return match ? [match[1]] : [];
  });
}

export function toRelativeUrl(
  url: string,
  primaryDomainUrl: string,
  publicStoreDomain: string,
): string {
  return url.includes('myshopify.com') ||
    url.includes(publicStoreDomain) ||
    url.includes(primaryDomainUrl)
    ? new URL(url).pathname
    : url;
}

/**
 * The department a nav link was clicked from, carried in the router's link
 * state by every submenu link (`departmentLinkState`). Client-side only: a
 * reload drops it and ownership (`yieldsTo`) decides again.
 */
export function useDepartmentHint(): string | undefined {
  const state = useLocation().state as {dept?: string} | null;
  return state?.dept ?? undefined;
}

/** Link `state` marking which department a submenu link belongs to. */
export function departmentLinkState(departmentId: string) {
  return {dept: departmentId};
}
