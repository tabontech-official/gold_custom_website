import 'dotenv/config';

const domain = process.env.PUBLIC_STORE_DOMAIN;
const headers = {
  'Content-Type': 'application/json',
  'X-Shopify-Storefront-Access-Token': process.env.PUBLIC_STOREFRONT_API_TOKEN,
};
const query = `query {
  metaobjects(type: "promotional_campaign", first: 20) {
    nodes { id handle fields { key type value reference { ... on MediaImage { image { url } } } references(first: 250) { nodes { ... on Product { id } ... on Collection { id } } } } }
  }
}`;
const response = await fetch(`https://${domain}/api/2026-10/graphql.json`, {
  method: 'POST', headers, body: JSON.stringify({query}),
});
const body = await response.json();
console.log(JSON.stringify(body.data?.metaobjects?.nodes?.map((node) => ({
  id: node.id,
  handle: node.handle,
  fields: node.fields.map((field) => ({
    key: field.key, type: field.type, value: field.value,
    references: field.references?.nodes?.map((reference) => reference.id),
    image: field.reference?.image?.url,
  })),
})) ?? body.errors, null, 2));

const adminQuery = `query {
  metaobjectDefinitionByType(type: "promotional_campaign") {
    name type fieldDefinitions { name key type { name } }
  }
}`;
const adminResponse = await fetch(`https://${domain}/admin/api/2026-10/graphql.json`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Shopify-Access-Token': process.env.PRIVATE_ADMIN_API_TOKEN,
  },
  body: JSON.stringify({query: adminQuery}),
});
const adminBody = await adminResponse.json();
console.log('Definition:', JSON.stringify(adminBody.data ?? adminBody.errors, null, 2));

const eligibilityQuery = `query {
  collection(id: "gid://shopify/Collection/472396235000") { id title handle }
  products(first: 10, query: "title:Alexander Chain") {
    nodes { id title handle collections(first: 20) { nodes { id title handle } } selectedOrFirstAvailableVariant { price { amount } } }
  }
}`;
const eligibilityResponse = await fetch(`https://${domain}/api/2026-10/graphql.json`, {
  method: 'POST', headers, body: JSON.stringify({query: eligibilityQuery}),
});
const eligibilityBody = await eligibilityResponse.json();
console.log('Eligibility:', JSON.stringify(eligibilityBody.data ?? eligibilityBody.errors, null, 2));
