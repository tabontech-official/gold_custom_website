/**
 * Self-check for /search's filters.
 * No test runner in this project, so: `node app/lib/searchFacets.test.ts`
 */
import assert from 'node:assert/strict';
import {productsMatchingTerm} from './search.ts';
import {
  categoryOf,
  filterSearch,
  gendersOf,
  searchIndexQuery,
  stonesOf,
  type SearchIndexProduct,
} from './searchFacets.ts';

const inCollections = (...handles: string[]) => ({
  nodes: handles.map((handle) => ({handle})),
});

// Nothing typed reaches Shopify as query syntax.
assert.equal(searchIndexQuery('  '), '');
assert.equal(
  searchIndexQuery('0.5ct Rings) OR *'),
  '(title:0.5ct* OR product_type:0.5ct*) AND (title:ring* OR product_type:ring*) AND (title:or* OR product_type:or*)',
);
assert.equal(searchIndexQuery('tag:"Crown Pendant"'), '(tag:"Crown Pendant")');

// Stone.
const stones = (title: string, ...handles: string[]) =>
  stonesOf({title, collections: inCollections(...handles)});
assert.deepEqual(stones('10K 1ct Diamond Ring'), ['Diamond']);
assert.deepEqual(stones('10K Diamond-Cut Rope Chain', 'diamond-chains'), []);
assert.deepEqual(stones('14K Oval Engagement Ring 4.73 CT', 'diamond'), ['Diamond']);
assert.deepEqual(stones('Texas CZ Pendant with Diamond-Cut Design'), ['CZ']);
assert.deepEqual(stones('Circle Pendant CZ Diamond Cluster'), ['CZ']);
assert.deepEqual(stones('Emerald-Cut Diamond Ring'), ['Diamond']);
assert.deepEqual(stones('Emerald and Diamond Band'), ['Diamond', 'Gemstone']);

assert.deepEqual(gendersOf({collections: inCollections('mens-rings')}), ['Men']);
assert.deepEqual(
  gendersOf({collections: inCollections('womens', 'men-gold-pendants')}),
  ['Men', 'Women'],
);

// Products filed wrong in Shopify: the title wins.
const filed = (title: string, category: string, productType: string) => ({
  title,
  category: {name: category},
  productType,
});
const crossPendant = filed('Diamond Cross Pendant', 'Pendants', 'Rings');
const heartRing = filed('Bamboo Heart Ring', 'Pendants', 'Rings');
const houseRing = filed('House Ring', 'Pendants', 'Pendants');
// No piece in the title: the product type is all there is to go on.
const band = filed('Chain-Link Band', 'Rings', 'Mens Rings');
const all = [crossPendant, heartRing, houseRing, band];
assert.deepEqual(productsMatchingTerm('ring', all), [heartRing, houseRing, band]);
assert.deepEqual(productsMatchingTerm('pendants', all), [crossPendant]);
assert.deepEqual(all.flatMap(categoryOf), ['Pendants', 'Rings', 'Rings', 'Rings']);
assert.deepEqual(categoryOf(filed('Rope Chain', 'Necklaces', 'Necklaces')), ['Necklaces']);

// Filtering.
let nextId = 0;
const piece = (
  title: string,
  price: number,
  metals: [name: string, price: number][] = [],
  category = 'Pendants',
): SearchIndexProduct => ({
  id: `p${nextId++}`,
  handle: 'x',
  title,
  category: {name: category},
  options: metals.length
    ? [
        {
          name: 'Metal',
          optionValues: metals.map(([name, amount]) => ({
            name,
            firstSelectableVariant: {price: {amount: String(amount)}},
          })),
        },
      ]
    : [],
  selectedOrFirstAvailableVariant: {price: {amount: String(price)}},
  priceRange: {minVariantPrice: {amount: String(price)}},
});
const yellow = piece('10K Yellow Gold Picture Pendant', 300);
const both = piece('Picture Pendant', 500, [
  ['10K Yellow Gold', 500],
  ['14K White Gold', 900],
]);
const diamond = piece('14K White Gold Diamond Picture Pendant', 2000);
const stray = piece('Cross Pendant', 50);
const search = (
  facetFilters: any[] = [],
  otherFilters: any[] = [],
  priceSort: any = null,
) =>
  filterSearch({
    term: 'picture pendant',
    // `both` twice: it sits in two price bands.
    products: [yellow, both, both, diamond, stray],
    relevance: [diamond.id, yellow.id],
    facetFilters,
    otherFilters,
    priceSort,
  });
const white = {key: 'metal', value: 'White Gold'};

// Shopify's order first, the rest after, no duplicates, no strays.
assert.deepEqual(search().ids, [diamond.id, yellow.id, both.id]);
// The bug: a ticked metal must drop everything not sold in it.
assert.deepEqual(search([white]).ids, [diamond.id, both.id]);
assert.deepEqual(search([white, {key: 'stone', value: 'Diamond'}]).ids, [diamond.id]);
assert.deepEqual(search([{key: 'karat', value: '10K'}]).ids, [yellow.id, both.id]);
// Price is what the card shows: $500, but $900 once White Gold is picked.
const upTo600 = {price: {min: 0, max: 600}};
assert.deepEqual(search([], [upTo600]).ids, [yellow.id, both.id]);
assert.deepEqual(search([white], [upTo600]).ids, []);
assert.deepEqual(search([], [], 'asc').ids, [yellow.id, both.id, diamond.id]);
// A Shopify facet left in an old link still filters.
assert.deepEqual(
  search([], [{variantOption: {name: 'metal', value: '14k white gold'}}]).ids,
  [both.id],
);

// Every box opens exactly the cards it counts.
for (const active of [[], [white]]) {
  for (const group of search(active).groups) {
    if (group.type === 'PRICE_RANGE') continue;
    const key = group.id.replace('facet.', '');
    for (const value of group.values) {
      const others = active.filter((filter) => filter.key !== key);
      assert.equal(
        search([...others, {key, value: value.label}]).ids.length,
        value.count,
        `${key} ${value.label}`,
      );
    }
  }
}
// All three are pendants, so Category is no choice.
assert.ok(!search().groups.some((group) => group.id === 'facet.category'));

console.log('searchFacets: ok');
