/**
 * Self-check for the article image sizes.
 * No test runner in this project, so: `node app/lib/articleImages.test.ts`
 */
import assert from 'node:assert/strict';
import {imageSize, sizeArticleImages} from './articleImages.ts';

function header(text: string, at: Record<number, number[]>) {
  const bytes = new Uint8Array(32);
  bytes.set([...text].map((c) => c.charCodeAt(0)));
  for (const [offset, values] of Object.entries(at)) {
    bytes.set(values, Number(offset));
  }
  return bytes;
}

// VP8X header of a real 1376x768 article image (stored as size minus one).
assert.deepEqual(
  imageSize(header('RIFF    WEBPVP8X', {24: [0x5f, 5, 0, 0xff, 2, 0]})),
  {width: 1376, height: 768},
);
// Lossy: 14-bit sizes, the top two bits are a scale flag.
assert.deepEqual(
  imageSize(header('RIFF    WEBPVP8 ', {26: [0, 0x44, 0, 6]})),
  {width: 1024, height: 1536},
);
// Lossless: 1024x1536 packed as (w-1) | (h-1) << 14.
assert.deepEqual(
  imageSize(header('RIFF    WEBPVP8L', {20: [0x2f, 0xff, 0xc3, 0x7f, 1]})),
  {width: 1024, height: 1536},
);
assert.deepEqual(imageSize(header('\x89PNG', {16: [0, 0, 4, 0, 0, 0, 6, 0]})), {
  width: 1024,
  height: 1536,
});
// Not an image, or cut short: no size, never a guess.
assert.equal(imageSize(header('<!doctype html>', {})), null);
assert.equal(imageSize(new Uint8Array(8)), null);

const asked: string[] = [];
const measure = async (url: string) => {
  asked.push(url);
  if (url.includes('broken')) throw new Error('offline');
  return {width: 30, height: 20};
};
const cdn = 'https://cdn.shopify.com/s/files/1/a.webp?v=1&amp;x=2';
assert.equal(
  await sizeArticleImages(`<p>x</p><img src="${cdn}" alt="a"><img src="${cdn}">`, measure),
  `<p>x</p><img width="30" height="20" src="${cdn}" alt="a"><img width="30" height="20" src="${cdn}">`,
);
// One request per distinct image, with the entity decoded.
assert.deepEqual(asked, ['https://cdn.shopify.com/s/files/1/a.webp?v=1&x=2']);

// Left alone: already sized, another host, or unmeasurable.
for (const html of [
  '<img src="https://cdn.shopify.com/a.webp" width="10" height="10">',
  '<img src="https://example.com/a.webp">',
  '<img src="https://cdn.shopify.com/broken.webp">',
  '<p>No images.</p>',
]) {
  assert.equal(await sizeArticleImages(html, measure), html);
}

console.log('articleImages: ok');
