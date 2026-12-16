import assert from 'node:assert/strict';
import {
  analyticsBootstrap,
  analyticsTagIds,
  analyticsVendorScripts,
} from './analytics.ts';

const ids = analyticsTagIds({
  PUBLIC_GA4_ID: 'G-TEST1234',
  PUBLIC_META_PIXEL_ID: '1234567890',
});

assert.deepEqual(ids, {
  ga4Id: 'G-TEST1234',
  metaPixelId: '1234567890',
});

const scripts = analyticsVendorScripts(ids);
assert.deepEqual(
  scripts.map(({id}) => id),
  ['ga4-gtag', 'meta-pixel'],
);
assert.equal(
  scripts.filter(({src}) => src.includes('/gtag/js')).length,
  1,
);
assert.equal(
  scripts.some(({src}) => src.includes('/gtm.js')),
  false,
);

const bootstrap = analyticsBootstrap(ids);
assert.match(bootstrap, /gtag\('consent','default'/);
assert.match(bootstrap, /gtag\('config','G-TEST1234'/);
assert.match(bootstrap, /fbq\('consent','revoke'\)/);
assert.match(bootstrap, /fbq\('init','1234567890'\)/);
assert.match(bootstrap, /__gcLandingSearch/);
assert.doesNotMatch(bootstrap, /gtm\.start|event:'gtm\.js'/);

assert.equal(analyticsBootstrap({}), '');
assert.deepEqual(analyticsVendorScripts({}), []);
