import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {Link, useFetcher} from 'react-router';
import {useTrackConversion} from '~/hooks/useTrackConversion';
import {cdnWidth} from '~/lib/cdnImage';

const PHOTO =
  'https://cdn.shopify.com/s/files/1/0806/9568/9464/files/Gold_for_Her_fcace704-e78a-4168-9de6-6373c91c0020.webp';

/**
 * "Get 10% off" email capture, opened from the announcement bar.
 *
 * Posts to the same /api/subscribe the footer form uses — one subscribe
 * endpoint, one list. The overlay, scrim and success mark reuse the appointment
 * modal's classes; the photo-and-form panel is its own (.signup-*).
 */
export function SignupModal({
  triggerLabel,
  triggerClassName,
  autoOpenAfterMs,
}: {
  triggerLabel: React.ReactNode;
  triggerClassName?: string;
  /** Open the modal unprompted, once per session, this long after mount. */
  autoOpenAfterMs?: number;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const fetcher = useFetcher<{success?: boolean; error?: string}>();
  const busy = fetcher.state !== 'idle';
  const succeeded = Boolean(fetcher.data?.success);

  useEffect(() => setMounted(true), []);

  // Once a visit, not once a page view — without the flag the offer would
  // reopen on every route change, which is how a welcome popup turns into a
  // reason to leave.
  useEffect(() => {
    if (!autoOpenAfterMs) return;
    const timer = window.setTimeout(() => {
      // Checked when it fires, so opening it by hand first also counts.
      if (sessionStorage.getItem('gc-offer-shown')) return;
      sessionStorage.setItem('gc-offer-shown', '1');
      setOpen(true);
    }, autoOpenAfterMs);
    return () => window.clearTimeout(timer);
  }, [autoOpenAfterMs]);
  useTrackConversion(succeeded, 'sign_up', 'announcement_offer', 'Lead');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={triggerClassName}
        onClick={() => {
          sessionStorage.setItem('gc-offer-shown', '1');
          setOpen(true);
        }}
      >
        {triggerLabel}
      </button>

      {open &&
        mounted &&
        createPortal(
          <div
            className="appt-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Sign up and get 10% off"
          >
            <button
              className="appt-overlay-scrim"
              aria-label="Close"
              onClick={() => setOpen(false)}
            />
            <div className="signup-modal">
              <img
                className="signup-photo"
                src={cdnWidth(PHOTO, 800)}
                alt=""
                width={695}
                height={458}
              />

              <div className="signup-panel">
                {succeeded ? (
                  <div className="appt-success signup-welcome">
                    <div className="appt-success-mark" aria-hidden="true">
                      <svg viewBox="0 0 52 52">
                        <circle cx="26" cy="26" r="24" fill="none" />
                        <path fill="none" d="M15 27l7 7 15-16" />
                      </svg>
                    </div>
                    <h2>Check your inbox</h2>
                    <p>Your discount code has been sent to your inbox.</p>
                    <button
                      type="button"
                      className="signup-submit"
                      onClick={() => setOpen(false)}
                    >
                      Start shopping
                    </button>
                  </div>
                ) : (
                  <>
                    <h2>Unlock 10% off your first order</h2>
                    <p className="signup-lede">
                      Join our inner circle for exclusive offers and first
                      access to new collections.
                    </p>
                    <fetcher.Form method="post" action="/api/subscribe">
                      <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="Email address"
                        aria-label="Email address"
                        aria-invalid={fetcher.data?.error ? true : undefined}
                        required
                      />
                      {fetcher.data?.error ? (
                        <em className="appt-error" role="alert">
                          {fetcher.data.error}
                        </em>
                      ) : null}
                      <button
                        className="signup-submit"
                        disabled={busy}
                        type="submit"
                      >
                        {busy ? 'Joining…' : 'Get my 10% off'}
                      </button>
                    </fetcher.Form>
                    <p className="signup-note">
                      By signing up, you agree to receive marketing emails. See
                      our{' '}
                      <Link
                        to="/policies/privacy-policy"
                        onClick={() => setOpen(false)}
                      >
                        privacy policy
                      </Link>{' '}
                      and{' '}
                      <Link
                        to="/policies/terms-of-service"
                        onClick={() => setOpen(false)}
                      >
                        terms of service
                      </Link>
                      .
                    </p>
                  </>
                )}
              </div>

              <button
                type="button"
                className="signup-close"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M2 2l12 12M14 2L2 14"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
