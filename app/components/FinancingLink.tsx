import type {ReactNode} from 'react';
import {useAnalytics} from '@shopify/hydrogen';

export type FinancingPartner = {name: string; href: string};

/** A financing partner's application link, straight to the lender. */
export function FinancingLink({
  partner,
  className,
  children,
}: {
  partner: FinancingPartner;
  className?: string;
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
          params: {method: partner.name},
          metaEvent: 'SubmitApplication',
        })
      }
    >
      {children}
    </a>
  );
}
