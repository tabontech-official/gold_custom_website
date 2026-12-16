import {getProductCategoryMatch} from './categories.ts';
import presets from './productFaqs.json';
import type {Faq} from './faqs.ts';

type FaqProduct = {
  title?: string | null;
  productType?: string | null;
  category?: {name?: string | null} | null;
  collections?: {nodes?: {handle?: string | null}[]} | null;
};

/** Which set in productFaqs.json fits this product. */
export function presetFaqKey(product: FaqProduct): keyof typeof presets {
  const title = product.title ?? '';
  switch (getProductCategoryMatch(product)?.handle) {
    case 'rings':
    case 'engagement-rings':
      // Not the engagement-rings collection: it also holds cocktail and signet
      // rings.
      return /\b(engagement|wedding)\b/i.test(
        `${title} ${product.productType ?? ''}`,
      ) ||
        (/\bband\b/i.test(title) &&
          product.collections?.nodes?.some(
            ({handle}) => handle === 'wedding-band-rings',
          ))
        ? 'engagement_rings'
        : 'rings';
    case 'chains':
    case 'necklaces':
      // Rosary, clover and tennis necklaces are finished pieces: the chain
      // answers (wear a pendant on it, solid or hollow) don't fit them.
      return /necklace/i.test(title) && !/chain/i.test(title)
        ? 'default'
        : 'chains';
    case 'pendants':
    case 'charms':
      return 'pendants';
    case 'earrings':
      return 'earrings';
    case 'bracelets':
      return 'bracelets';
    default:
      return 'default';
  }
}

/**
 * Preset questions for a product with no `custom.ai_faq` metafield of its own.
 * The wording lives in productFaqs.json; answers there may contain links, so
 * they are rendered as HTML.
 */
export function presetFaqs(product: FaqProduct): Faq[] {
  return presets[presetFaqKey(product)].map((faq) => ({
    ...faq,
    answerHtml: faq.answer,
  }));
}
