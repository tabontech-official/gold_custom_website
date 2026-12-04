import {TRUST_CLAIMS, claimLine} from '~/lib/trustClaims';
import {policyClaims, type SitePolicies} from '~/lib/sitePolicies';

// Each item must match the policy pages. "Lifetime Warranty" and "Lifetime
// Upgrade" contradicted the product page's "1 Year Free Warranty" and the
// 14-day refund policy; a promise the policy won't honour is a chargeback,
// not a conversion. Read from TRUST_CLAIMS rather than retyped: this list was
// a second copy, and it had drifted to "Free U.S. Shipping Over $99" while
// checkout charged nothing from $70.
// Three identical groups so the marquee can loop seamlessly; only the first is
// exposed to screen readers.
export function PromiseTicker({policies}: {policies?: SitePolicies}) {
  const items = [
    ...(policies
      ? policyClaims(policies).map(claimLine)
      : TRUST_CLAIMS.map(claimLine)),
    'Financing Available — Subject to Approval',
  ];
  return (
    <div className="hero-ticker" aria-hidden="false">
      <div className="ticker-track">
        {[0, 1, 2].map((group) => (
          <div
            className="ticker-group"
            key={group}
            aria-hidden={group > 0 || undefined}
          >
            {items.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
