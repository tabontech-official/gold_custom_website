/**
 * Self-check for the PDP spec helpers.
 * No test runner in this project, so: `node app/lib/productSpecs.test.ts`
 *
 * The merchant "Size & Weight" copy holds dimensions and diamond specs that
 * the page shows nowhere else; only a plain gold-weight line may ever go, and
 * only while the structured Weight row is rendering it.
 */
import assert from 'node:assert/strict';
import {
  merchantProductSpecRows,
  productFacts,
  productSchemaSpecs,
  sharedSchemaSpecs,
  stripDuplicatedSpecLines,
  variantWeightLabel,
} from './productSpecs.ts';

// Verbatim from 2-39-ct-cushion-diamond-engagement-ring-in-14k-solid-gold-edr1-2
const DIAMOND =
  '<h5>Details</h5><p>Intro.</p><h3>Size &amp; Weight</h3>\n<p><strong>Approx Center Stone Weight: </strong>2.00ct</p>\n<p><strong>Approx Weight of Side Stones : </strong>0.39ct</p>\n<p><strong>Approx Total Diamond Weight: </strong>2.39ct</p>\n<p><strong>Side Diamonds:</strong> 22 total</p>\n<p><strong>Total Diamond Count: </strong>23</p>';
// Verbatim from 10k-yellow-gold-last-supper-pendant-un-1201 (variant weight 0)
const DIMENSIONS =
  '<h3>Size &amp; Weight</h3>\n<strong>Length: </strong> Approx  1.14"<br>\n<strong>Width: </strong> Approx  1.16"\n';

// 1. Diamond and dimension copy survives untouched, weight shown or not.
for (const weightShown of [true, false]) {
  assert.equal(stripDuplicatedSpecLines(DIAMOND, {weightShown}), DIAMOND);
  assert.equal(stripDuplicatedSpecLines(DIMENSIONS, {weightShown}), DIMENSIONS);
}

// 2. A plain gold-weight line goes only when the structured row shows it.
const WITH_GOLD =
  '<h3>Size &amp; Weight</h3><p><strong>Length:</strong> 18 inches</p><p><strong>Approx Gold Weight:</strong> 4.2g</p><p><strong>Total Diamond Weight:</strong> 0.5ct</p>';
assert.equal(
  stripDuplicatedSpecLines(WITH_GOLD, {weightShown: true}),
  '<h3>Size &amp; Weight</h3><p><strong>Length:</strong> 18 inches</p><p><strong>Total Diamond Weight:</strong> 0.5ct</p>',
);
assert.equal(stripDuplicatedSpecLines(WITH_GOLD, {weightShown: false}), WITH_GOLD);

// 3. <br>-separated "Weight:" line.
assert.equal(
  stripDuplicatedSpecLines(
    '<h3>Size &amp; Weight</h3><strong>Weight:</strong> 3g<br><strong>Width:</strong> 2mm',
    {weightShown: true},
  ),
  '<h3>Size &amp; Weight</h3><strong>Width:</strong> 2mm',
);

// 4. Section left empty → heading goes too; rest of description intact.
assert.equal(
  stripDuplicatedSpecLines(
    '<p>Intro</p><h3>Size &amp; Weight</h3><p>Weight: 3g</p><h5>Care</h5><p>x</p>',
    {weightShown: true},
  ),
  '<p>Intro</p><h5>Care</h5><p>x</p>',
);

// 5. Weight lines OUTSIDE the section are never touched.
const OUTSIDE = '<h5>Details</h5><p>Weight: 3g</p>';
assert.equal(stripDuplicatedSpecLines(OUTSIDE, {weightShown: true}), OUTSIDE);

// 6. Heading with an empty body (434 live products) never renders bare.
for (const weightShown of [true, false]) {
  assert.equal(
    stripDuplicatedSpecLines('<p>Intro</p><h3>Size &amp; Weight</h3> \n', {weightShown}),
    '<p>Intro</p>',
  );
}

// 7. Empty input.
assert.equal(stripDuplicatedSpecLines(null, {weightShown: true}), '');

// 8. Zero / missing weight is never a valid gold weight.
assert.equal(variantWeightLabel(0, 'POUNDS'), null);
assert.equal(variantWeightLabel(null, 'GRAMS'), null);
assert.equal(variantWeightLabel(undefined, undefined), null);
assert.equal(variantWeightLabel(-1, 'GRAMS'), null);
assert.equal(variantWeightLabel(Number.NaN, 'GRAMS'), null);
assert.equal(variantWeightLabel(1.75, 'GRAMS'), 'Approx. 1.75g');
assert.equal(variantWeightLabel(0.2, 'OUNCES'), 'Approx. 0.2oz');

// Merchant specs are explicit only. Variant values override product defaults,
// whitespace-only values disappear, and no field is generated from context.
assert.deepEqual(
  merchantProductSpecRows(
    {
      stoneOriginType: {value: 'Lab-grown diamond'},
      centerStoneWeight: {value: '2.00 ct'},
      totalStoneWeight: {value: '2.49 ct'},
      certificateReport: {value: 'IGI report included'},
      soldAs: {value: '   '},
    },
    {centerStoneWeight: {value: '2.10 ct'}},
  ),
  [
    {label: 'Stone', value: 'Lab-grown diamond'},
    {label: 'Center weight', value: '2.10 ct'},
    {label: 'Total weight', value: '2.49 ct'},
    {label: 'Certificate / report', value: 'IGI report included'},
  ],
);
assert.deepEqual(merchantProductSpecRows({}, null), []);

// The live two-tone mariner: option says Yellow, title says Two-Tone.
const mariner = productFacts({
  title: '10K 2.7MM Semi-Solid 22 Inch Two-Tone Mariner Chain',
  selectedOptions: [{name: 'Metal', value: '10K Yellow Gold'}],
  weight: 4.1,
  weightUnit: 'GRAMS',
  descriptionHtml:
    '<h5>Specifications</h5> <ul> <li>Metal: 10K Two-Tone Gold</li> <li>Width: 2.7mm</li> <li>Length: 22 Inches</li> <li>Construction: Semi-Solid</li> <li>Chain Style: Mariner (Anchor) Link</li> </ul>',
});
assert.equal(mariner.metalLine, 'Semi-Solid · 10K Two-Tone Gold');
assert.equal(mariner.tone, 'two-tone');
assert.deepEqual(
  mariner.cells.map((c) => `${c.label}=${c.value}${c.unit ?? ''}`),
  ['Width=2.7mm', 'Length=22in', 'Weight=≈ 4.1g', 'Karat=10K', 'Color=Two-tone', 'Build=Semi-solid', 'Style=Mariner (Anchor) Link'],
);

// Product JSON-LD says what the buy box says, with the weight as a number.
const marinerSchema = productSchemaSpecs(mariner);
assert.deepEqual(marinerSchema, {
  material: '10K Two-Tone Gold',
  color: 'Two-Tone Gold',
  weight: {'@type': 'QuantitativeValue', value: 4.1, unitCode: 'GRM'},
  additionalProperty: [
    {'@type': 'PropertyValue', name: 'Width', value: 2.7, unitCode: 'MMT'},
    {'@type': 'PropertyValue', name: 'Length', value: 22, unitCode: 'INH'},
    {'@type': 'PropertyValue', name: 'Karat', value: '10K'},
    {'@type': 'PropertyValue', name: 'Build', value: 'Semi-solid'},
    {'@type': 'PropertyValue', name: 'Style', value: 'Mariner (Anchor) Link'},
  ],
});
// A carat weight is not the piece's weight, and nothing stated adds nothing.
assert.deepEqual(
  productSchemaSpecs(
    productFacts({
      title: 'White Diamond Studs',
      descriptionHtml: '<p>Weight: 2.00ct</p>',
    }),
  ),
  {},
);
// The group claims only what its variants share: here the color.
assert.deepEqual(
  sharedSchemaSpecs([
    {material: '10K Yellow Gold', color: 'Yellow Gold'},
    {material: '14K Yellow Gold', color: 'Yellow Gold'},
  ]),
  {color: 'Yellow Gold'},
);

// Option tone wins over a single-tone title; nothing stated, nothing shown.
const pendant = productFacts({
  title: '14K Gold 25MM Saint Pendant',
  selectedOptions: [{name: 'Metal', value: '14K White Gold'}],
  weight: 0,
});
assert.equal(pendant.metalLine, '14K White Gold');
assert.deepEqual(pendant.cells.map((c) => c.label), ['Karat', 'Color']);
assert.equal(productFacts({title: 'Gift Card'}).cells.length, 0);
assert.equal(productFacts({title: 'Gift Card'}).metalLine, '');

const cells = (facts: ReturnType<typeof productFacts>) =>
  facts.cells.map((c) => `${c.label}=${c.value}${c.unit ?? ''}`);

// Ring, variant weight 0: weight and size come from "Size & Weight".
assert.deepEqual(
  cells(
    productFacts({
      title: '10K Yellow Gold Nugget Heart Ring',
      selectedOptions: [{name: 'Metal', value: '10K Yellow Gold'}],
      weight: 0,
      descriptionHtml:
        '<h3>Details</h3><ul><li><strong>Metal:</strong> 10K Yellow Gold</li><li><strong>Style:</strong> Bold and textured, made for everyday wear</li></ul><h3>Size &amp; Weight</h3><p><strong>Weight:</strong> 1.3g</p><p><strong>Size:</strong> 9.3mm</p>',
    }),
  ),
  ['Size=9.3mm', 'Weight=≈ 1.3g', 'Karat=10K', 'Color=Yellow'],
);

// Engagement ring: diamonds from the description; "White Gold/Yellow Gold"
// is a list of choices, so the selected Metal option decides the tone.
assert.deepEqual(
  cells(
    productFacts({
      title: '2.49 CT Oval Diamond Engagement Ring in 14K Solid Gold',
      selectedOptions: [{name: 'Metal', value: '14K White Gold'}],
      weight: 3.25,
      weightUnit: 'GRAMS',
      descriptionHtml:
        '<h3>Details</h3><ul><li><strong>Metal: </strong>14k</li><li><strong>Material:</strong> Solid Gold</li><li><strong>Gold Type:</strong> White Gold/Yellow Gold</li><li><strong>Center Stone Shape:</strong> Oval</li><li><strong>Diamond Quality:</strong> EF VVS-VS</li></ul><h3>Size &amp; Weight</h3><p><strong>Approx Center Stone Weight: </strong>2.00ct</p><p><strong>Approx Total Diamond Weight: </strong>2.49ct</p><p><strong>Total Diamond Count: </strong>57</p>',
    }),
  ),
  ['Weight=≈ 3.25g', 'Karat=14K', 'Color=White', 'Build=Solid', 'Shape=Oval', 'Center weight=2.00ct', 'Total weight=2.49ct', 'Quality=EF VVS-VS', 'Stones=57'],
);

// Bracelet in the bare <br> format; prose "Design:" is dropped.
assert.deepEqual(
  cells(
    productFacts({
      title: '10K Solid Gold 2.5mm Miami Cuban Bracelet - 7.5 Inch',
      selectedOptions: [{name: 'Gold Purity', value: '10K'}],
      weight: 3.1,
      weightUnit: 'GRAMS',
      descriptionHtml:
        '<ul><li><strong>Design:</strong> Italian Miami Cuban style, featuring smooth, interlocking links</li></ul><h3>Size &amp; Weight</h3>\n<strong>Length:</strong>  Approx 7.5 inches<br>\n<strong>Width:</strong>  Approx 2.50mm',
    }),
  ),
  ['Width=2.5mm', 'Length=7.5in', 'Weight=≈ 3.1g', 'Karat=10K', 'Build=Solid'],
);

// Pendant: inch sizes from the description, a metafield beats the copy.
assert.deepEqual(
  cells(
    productFacts({
      title: '10K Classic Link Cross Pendant in Yellow Gold',
      descriptionHtml:
        '<ul><li>Metal: 10K Yellow Gold</li><li>Total Diamond Weight: 0.82 CT total</li><li>Weight: 1.6g</li><li>Length: 1.30"</li><li>Width: 0.75"</li></ul>',
      metafieldRows: [{label: 'Dimensions', value: '33 x 19 mm'}],
      // "0.82 CT total" on the live KING crown pendant.
      selectedOptions: [],
    }),
  ),
  ['Width=0.75in', 'Length=1.30in', 'Weight=≈ 1.6g', 'Karat=10K', 'Color=Yellow', 'Total weight=0.82ct', 'Dimensions=33 x 19 mm'],
);

console.log('productSpecs: all checks passed');
