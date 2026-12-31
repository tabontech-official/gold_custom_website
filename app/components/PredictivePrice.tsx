import {Money} from '@shopify/hydrogen';
import {useRouteLoaderData} from 'react-router';
import type {RootLoader} from '~/root';
import {promotionPricing} from '~/lib/promotionPricing';

/** Both search suggestion layouts use the same variant pricing as product cards. */
export function PredictivePrice({
  product,
}: {
  product: Parameters<typeof promotionPricing>[0];
}) {
  const root = useRouteLoaderData<RootLoader>('root');
  const pricing = promotionPricing(
    product,
    product.selectedOrFirstAvailableVariant,
    root?.promotionalCampaigns,
  );
  if (!pricing) return null;
  return (
    <small className="predictive-price">
      {pricing.compareAtPrice && (
        <>
          <Money as="s" data={pricing.compareAtPrice} />{' '}
        </>
      )}
      <Money as="span" data={pricing.price} />
    </small>
  );
}
