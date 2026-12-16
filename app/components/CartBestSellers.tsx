import {useEffect, useState} from 'react';
import {Link, useRouteLoaderData} from 'react-router';
import {Image, Money, useAnalytics} from '@shopify/hydrogen';
import {useAside} from './Aside';
import type {CartLayout} from './CartMain';
import {ProductItem} from './ProductItem';
import {analyticsProduct} from '~/lib/analytics';
import {productCanonicalPath} from '~/lib/categories';
import {cdnLoader} from '~/lib/cdnImage';
import {promotionPricing} from '~/lib/promotionPricing';
import type {RootLoader} from '~/root';

/** Best sellers for an empty bag: rows in the drawer, cards on /cart. */
export function CartBestSellers({
  empty,
  layout,
}: {
  empty: boolean;
  layout: CartLayout;
}) {
  const {type, close} = useAside();
  const {publish} = useAnalytics();
  const campaigns = useRouteLoaderData<RootLoader>('root')?.promotionalCampaigns;
  const [products, setProducts] = useState<any[] | null>(null);
  const needed = empty && !products && (layout === 'page' || type === 'cart');

  // A plain fetch rather than a useFetcher: a fetcher whose request fails takes
  // the page to the error boundary, and it reloads after every cart change.
  useEffect(() => {
    if (!needed) return;
    const controller = new AbortController();
    fetch('/api/cart-best-sellers', {signal: controller.signal})
      .then((response) => (response.ok ? response.json() : null))
      .then((result: any) => setProducts(result?.products ?? null))
      .catch(() => {});
    return () => controller.abort();
  }, [needed]);

  if (!empty || !products?.length) return null;

  return (
    <section className="cart-picks">
      <h2 className="cart-section-title">Best sellers</h2>
      {layout === 'page' ? (
        <div className="cart-picks-grid">
          {products.map((product) => (
            <ProductItem
              key={product.id}
              product={product}
              sizes="(min-width: 48em) 280px, 45vw"
            />
          ))}
        </div>
      ) : (
        <div className="cart-rows">
          {products.map((product) => {
            const price = promotionPricing(product, null, campaigns)?.price;
            return (
              <div className="cart-row" key={product.id}>
                {product.featuredImage && (
                  <Image
                    loader={cdnLoader}
                    src={product.featuredImage.url}
                    alt=""
                    aspectRatio="1/1"
                    width={72}
                    loading="lazy"
                  />
                )}
                <div className="cart-row-copy">
                  <Link
                    to={productCanonicalPath(product)}
                    prefetch="intent"
                    onClick={() => {
                      publish('custom_ga4', {
                        event: 'select_item',
                        params: {item_list_id: 'cart', item_list_name: 'cart'},
                        products: [analyticsProduct(product)],
                      });
                      close();
                    }}
                  >
                    {product.title}
                  </Link>
                  {price && <Money as="strong" data={price} />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
