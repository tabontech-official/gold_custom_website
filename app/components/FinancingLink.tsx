import type {ReactNode} from 'react';
import {useAnalytics} from '@shopify/hydrogen';

export type FinancingPartner = {name: string; href: string};

/** A financing partner's application link, straight to the lender. */
export function FinancingLink({
  partner,
  className,
  location,
  children,
}: {
  partner: FinancingPartner;
  className?: string;
  /** Where on the site the link sits, for GA4's `link_location`. */
  location?: string;
  children: ReactNode;
}) {
  const {publish} = useAnalytics();

  return (
    <a
      href={partner.href}
      target="_blank"
      // Third-party lender: `noopener` for target=_blank, `nofollow` so a
      // commercial partner link reads as neither a link scheme nor a vote.
      rel="noopener noreferrer nofollow"
      className={className}
      onClick={() =>
        publish('custom_ga4', {
          event: 'finance_link',
          params: {
            method: partner.name,
            ...(location && {link_location: location}),
          },
          metaEvent: 'SubmitApplication',
        })
      }
    >
      {children}
    </a>
  );
}
