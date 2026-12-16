export type PromotionalCampaign = {
  id: string;
  active: boolean;
  start: string;
  end: string;
  discount: number;
  minimumPrice: number;
  collectionIds: string[];
  productIds: string[];
  badge: string | null;
  desktopHero: string | null;
  mobileHero: string | null;
  announcement: string | null;
};

type Field = {key: string; value?: string | null; reference?: {image?: {url?: string} | null} | null; references?: {nodes: {id: string}[]} | null};
type Entry = {id: string; fields: Field[]};

export const PROMOTIONAL_CAMPAIGNS_QUERY = `#graphql
  query PromotionalCampaigns {
    metaobjects(type: "promotional_campaign", first: 20) {
      nodes {
        id
        fields {
          key
          value
          reference { ... on MediaImage { image { url } } }
          references(first: 250) {
            nodes { ... on Collection { id } ... on Product { id } }
          }
        }
      }
    }
  }
` as const;

export function isCampaignValid(campaign: PromotionalCampaign | null | undefined, now = Date.now()) {
  if (!campaign?.active) return false;
  const start = Date.parse(campaign.start);
  const end = Date.parse(campaign.end);
  return Number.isFinite(start) && Number.isFinite(end) && now >= start && now <= end;
}

/** Every campaign running now: several can be live at once (15% chains, 10% the rest). */
export function parsePromotionalCampaigns(data: {metaobjects?: {nodes?: Entry[]}} | null, now = Date.now()): PromotionalCampaign[] {
  const campaigns: PromotionalCampaign[] = [];
  for (const entry of data?.metaobjects?.nodes ?? []) {
    const fields = new Map(entry.fields.map((field) => [field.key, field]));
    const value = (key: string) => fields.get(key)?.value ?? '';
    const number = (key: string) => Number(value(key));
    const references = (key: string) => fields.get(key)?.references?.nodes.map((node) => node.id) ?? [];
    const image = (key: string) => fields.get(key)?.reference?.image?.url ?? null;
    const campaign: PromotionalCampaign = {
      id: entry.id,
      active: value('active_discount') === 'true',
      start: value('start_date'),
      end: value('end_date'),
      discount: number('discount'),
      minimumPrice: number('minimum_price_of_products'),
      collectionIds: references('eligible_collections'),
      productIds: references('eligible_products'),
      badge: value('badge_ribbon_text') || null,
      desktopHero: image('hero'),
      mobileHero: image('mobile_hero_section'),
      announcement: value('announcement').trim() || null,
    };
    if (isCampaignValid(campaign, now) && campaign.discount > 0 && campaign.discount < 100 && Number.isFinite(campaign.minimumPrice)) campaigns.push(campaign);
  }
  return campaigns;
}

/** The campaign that prices this product: the biggest discount it qualifies for. */
export function campaignForProduct(product: Parameters<typeof isProductCampaignEligible>[0], price: number | string | null | undefined, campaigns: PromotionalCampaign[] | null | undefined) {
  return (campaigns ?? [])
    .filter((campaign) => isProductCampaignEligible(product, price, campaign))
    .reduce<PromotionalCampaign | null>((best, campaign) => (best && best.discount >= campaign.discount ? best : campaign), null);
}

export function isProductCampaignEligible(product: {id?: string | null; collections?: {nodes?: {id?: string | null}[]} | null}, price: number | string | null | undefined, campaign: PromotionalCampaign | null | undefined, now = Date.now()) {
  const amount = Number(price);
  return Boolean(
    isCampaignValid(campaign, now) &&
    Number.isFinite(amount) && amount >= campaign!.minimumPrice &&
    (campaign!.productIds.includes(product.id ?? '') ||
      (product.collections?.nodes ?? []).some((node) => campaign!.collectionIds.includes(node.id ?? ''))),
  );
}
