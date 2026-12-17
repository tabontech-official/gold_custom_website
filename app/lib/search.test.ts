/**
 * Self-check for urlWithTrackingParams.
 * No test runner in this project, so: `node app/lib/search.test.ts`
 *
 * The predictive dropdown's product links carry the shopper's term as `q`.
 * It must be encoded exactly once — "cuban chain" used to arrive as
 * q=cuban%2520chain — and Shopify's trackingParameters must ride along intact.
 */
import assert from 'node:assert/strict';
import {productsMatchingTerm, urlWithTrackingParams} from './search.ts';

const TRACKING = '_pos=1&_psq=cuban&_ss=e&_v=1.0';
const url = (term: string, trackingParams: string | null = TRACKING) =>
  urlWithTrackingParams({baseUrl: '/products/x', trackingParams, term});

// The reported case.
assert.equal(url('cuban chain'), `/products/x?q=cuban%20chain&${TRACKING}`);
assert.ok(!url('cuban chain').includes('%25'));

// Round-trip: whatever was typed is exactly what the page reads back.
for (const term of [
  'cuban chain',
  '14k gold & diamond',
  'rope+chain',
  '50% off',
  'ring #5 / size 7?',
  'ear=rings',
  'café “oval”',
  '  padded  ',
  '',
]) {
  const query = new URL(url(term, null), 'https://x.test').searchParams;
  assert.equal(query.get('q'), term, `round-trip ${JSON.stringify(term)}`);
}

// Tracking params are appended verbatim and still parse.
const parsed = new URL(url('cuban chain'), 'https://x.test').searchParams;
assert.equal(parsed.get('_pos'), '1');
assert.equal(parsed.get('_psq'), 'cuban');
assert.equal(parsed.get('q'), 'cuban chain');

// No tracking params → no trailing '&'.
assert.equal(url('cuban chain', null), '/products/x?q=cuban%20chain');

// Extra params still come first.
assert.equal(
  urlWithTrackingParams({baseUrl: '/search', params: {type: 'product'}, term: 'a b'}),
  '/search?type=product&q=a%20b',
);

// Decimals: "2.4" once split into "2" and "4" and matched nothing at all.
const titles = [
  '2.48 CT Cushion Diamond Engagement Ring in 14K Solid Gold',
  '10K 2.40CT Diamond Signet Ring',
  '10K 2.4MM Rope Chain',
  '10K 12.4MM Cuban Chain',
  '14K 2 Inch 4MM Chain',
];
const found = (term: string) =>
  productsMatchingTerm(
    term,
    titles.map((title) => ({title})),
  ).map(({title}) => titles.indexOf(title));
assert.deepEqual(found('2.4'), [0, 1, 2]);
assert.deepEqual(found('2.4 ct'), [0, 1]);
assert.deepEqual(found('2.48ct'), [0]);
assert.deepEqual(found('2.4 engagement ring'), [0]);
assert.deepEqual(found('2.4mm chain'), [2]);
assert.deepEqual(found('2 ct'), [0, 1]);
// "4mm" is not the tail of 2.4MM, and a space before the unit changes nothing.
assert.deepEqual(found('4mm'), [4]);
assert.deepEqual(found('4 mm chain'), [4]);
assert.deepEqual(found('4'), [4]);

// "men's" and "mens" are the same word.
const mens = [{title: "10K Men's Nugget Ring"}, {title: '10K Mens Band'}];
assert.equal(productsMatchingTerm("men's", mens).length, 2);
assert.equal(productsMatchingTerm('mens', mens).length, 2);

console.log('search: all checks passed');
