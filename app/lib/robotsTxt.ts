/**
 * The robots.txt body. Lives in a lib, not in the route, so the self-check in
 * robotsRules.test.ts can import the real generated text under plain `node`
 * instead of guessing at it by parsing the route's source.
 *
 * One shared rule set (SEO-19, Dec 2026). Every bot not named here follows
 * `User-agent: *`, so Googlebot, Bingbot and the AI search/answer crawlers
 * all get the same rules. Only bots that ignore `*` (AdsBot-Google), need a
 * crawl delay, or are blocked outright get their own group.
 */
export function robotsTxtData({url, shopId}: {shopId?: string; url?: string}) {
  const sitemapUrl = url ? `${url}/sitemap.xml` : undefined;

  return lines(
    '# robots.txt — www.goldcustom.com',
    '# Cleaned Dec 2026 (SEO-19). One shared rule set instead of 24 copies.',
    '# Bots not named below (Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User,',
    '# PerplexityBot, ClaudeBot, GPTBot, Amazonbot, Applebot, etc.) all follow',
    '# the "User-agent: *" group and are allowed on products, collections and pages.',
    '',
    'User-agent: *',
    generalDisallowRules({shopId}),
    '',
    '# Google Ads bot ignores "*" rules, so it needs its own group',
    'User-agent: AdsBot-Google',
    'Disallow: /checkouts/',
    'Disallow: /checkout',
    'Disallow: /carts',
    'Disallow: /orders',
    shopId && `Disallow: /${shopId}/checkouts`,
    shopId && `Disallow: /${shopId}/orders`,
    'Disallow: /*?*oseid=*',
    'Disallow: /*preview_theme_id*',
    'Disallow: /*preview_script_id*',
    '',
    '# SEO tool crawlers: same rules, slowed down',
    'User-agent: AhrefsBot',
    'User-agent: AhrefsSiteAudit',
    'User-agent: MJ12bot',
    'Crawl-delay: 10',
    seoToolDisallowRules({shopId}),
    '',
    '# Blocked crawlers',
    'User-agent: Bytespider',
    'User-agent: Nutch',
    'Disallow: /',
    '',
    // `Sitemap:` is a file-level line, not a rule of any group: once, at the end.
    sitemapUrl && `Sitemap: ${sitemapUrl}`,
  );
}

/** Joins lines, dropping the shop-id rules when the id could not be fetched. */
function lines(...parts: Array<string | false | undefined>) {
  return parts.filter((part) => typeof part === 'string').join('\n').trim();
}

/**
 * NOTE ON THE REMOVED `+` RULES
 *
 * Shopify's default robots.txt disallows `/collections/*+*` (and the %2B/%2b
 * encodings, and the /blogs/ equivalents) to keep crawlers out of Liquid's
 * tag-filter URLs — `/collections/rings/gold+diamond`. This storefront has no
 * such URL shape: collection filtering is `?filter.*` query params, handled in
 * collections.$handle.tsx.
 *
 * Carrying those rules over was actively harmful. robots.txt matching is
 * longest-rule-wins and matches the query string too, so `Disallow:
 * /collections/*+*` (20 chars) beat `Allow: /collections/` (13) on every
 * product URL carrying a variant param with a space in its value:
 *
 *   /collections/classic-link-bracelets/products/...?Metal=10K+Yellow+Gold
 *
 * `+` is a space, not a tag separator. That is most of the catalog — anything
 * with a "10K Yellow Gold" style option — and Google reported it as
 * "Blocked by robots.txt", which surfaced in Merchant Center as
 * "Unable to check product pages" across ~1,900 products.
 *
 * Faceted-URL bloat is still covered: the sort_by and double-filter rules
 * above target the shapes this storefront can actually emit.
 */
function generalDisallowRules({shopId}: {shopId?: string}) {
  return lines(
    baseDisallowRules({shopId}),
    'Disallow: /*/*?*ls=*&ls=*',
    'Disallow: /*/*?*ls%3D*%3Fls%3D*',
    'Disallow: /*/*?*ls%3d*%3fls%3d*',
    SEARCH_RULES,
    'Disallow: /apple-app-site-association',
    'Disallow: /.well-known/shopify/monorail',
  );
}

/** The `*` rules minus the ls= and Shopify-internal lines (SEO tool group). */
function seoToolDisallowRules({shopId}: {shopId?: string}) {
  return lines(baseDisallowRules({shopId}), SEARCH_RULES);
}

const SEARCH_RULES = lines(
  'Disallow: /search',
  'Allow: /search/',
  'Disallow: /search/?*',
);

function baseDisallowRules({shopId}: {shopId?: string}) {
  return lines(
    'Disallow: /admin',
    'Disallow: /cart',
    'Disallow: /carts',
    'Disallow: /orders',
    'Disallow: /checkouts/',
    'Disallow: /checkout',
    shopId && `Disallow: /${shopId}/checkouts`,
    shopId && `Disallow: /${shopId}/orders`,
    'Disallow: /account',
    'Disallow: /collections/*sort_by*',
    'Disallow: /*/collections/*sort_by*',
    'Disallow: */collections/*filter*&*filter*',
    'Disallow: /*?*oseid=*',
    'Disallow: /*preview_theme_id*',
    'Disallow: /*preview_script_id*',
  );
}
