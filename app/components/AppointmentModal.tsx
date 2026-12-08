import {useEffect, useRef, useState, type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {useAnalytics} from '@shopify/hydrogen';
import {useTrackConversion} from '~/hooks/useTrackConversion';

// The store's LeadConnector (GoHighLevel) booking calendar. Both hosts are
// allowed in entry.server.tsx's CSP; a new one has to be added there too.
const CALENDAR_ORIGIN = 'https://api.leadconnectorhq.com';
const CALENDAR_URL = `${CALENDAR_ORIGIN}/widget/booking/8vc1KHUlsmEDcF10MRZn`;
const EMBED_SCRIPT = 'https://link.msgsndr.com/js/form_embed.js';

/**
 * Booking button + popup calendar, used by every "book" button on the site.
 * The calendar takes the details, the date and the confirmation; nothing is
 * sent through this storefront.
 */
export function AppointmentModal({
  triggerLabel = 'Book Private Consultation',
  triggerClassName = 'btn product-book-consult product-book-consult--cta',
  onOpen,
}: {
  triggerLabel?: ReactNode;
  triggerClassName?: string;
  /** Runs as the calendar opens, such as closing a drawer it would cover. */
  onOpen?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const {publish} = useAnalytics();

  return (
    <>
      <button
        type="button"
        className={triggerClassName}
        onClick={() => {
          // The top of the booking funnel, so opens can be compared with
          // completed bookings. GA4 only: Meta's `Schedule` fires on a
          // completed booking, and an event per open would teach its optimiser
          // that opening the calendar is the conversion.
          publish('custom_ga4', {
            event: 'book_click',
            params: {method: 'appointment'},
          });
          setOpen(true);
          onOpen?.();
        }}
      >
        {triggerLabel}
      </button>
      {open && <CalendarModal onClose={() => setOpen(false)} />}
    </>
  );
}

function CalendarModal({onClose}: {onClose: () => void}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const latestClose = useRef(onClose);
  latestClose.current = onClose;
  const [booked, setBooked] = useState(false);

  // A completed booking is the highest-intent action on the site that isn't a
  // purchase, and the one Meta can optimise toward for a product this
  // considered: `Schedule` rather than a generic `Lead`.
  useTrackConversion(booked, 'generate_lead', 'appointment', 'Schedule');

  useEffect(() => {
    // The vendor's script fits the frame to its content. It sets up the frames
    // on the page when it runs and guards against running twice, so it is
    // added once per open, after the frame, as in the vendor's own snippet.
    const script = document.createElement('script');
    script.src = EMBED_SCRIPT;
    script.async = true;
    document.body.appendChild(script);

    const onMessage = (event: MessageEvent) => {
      if (
        event.origin === CALENDAR_ORIGIN &&
        event.source === frameRef.current?.contentWindow &&
        Array.isArray(event.data) &&
        event.data[0] === 'msgsndr-booking-complete'
      ) {
        setBooked(true);
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      script.remove();
      window.removeEventListener('message', onMessage);
    };
  }, []);

  // Close on Escape; lock body scroll while open; give the focus back after.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) =>
      event.key === 'Escape' && latestClose.current();
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      opener?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className="appt-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Book an appointment"
    >
      <button
        type="button"
        className="appt-overlay-scrim"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="appt-modal appt-modal--calendar">
        <button
          ref={closeRef}
          type="button"
          className="appt-close"
          aria-label="Close"
          onClick={onClose}
        >
          &times;
        </button>
        <header className="appt-head">
          <h2>Book an Appointment</h2>
        </header>
        <div className="appt-calendar">
          <iframe
            ref={frameRef}
            id="8vc1KHUlsmEDcF10MRZn_1796715562302"
            title="Booking calendar"
            src={CALENDAR_URL}
            allow="payment"
          />
        </div>
        <p className="appt-fineprint">
          Calendar not showing?{' '}
          <a href={CALENDAR_URL} target="_blank" rel="noopener noreferrer">
            Open it in a new tab
          </a>
        </p>
      </div>
    </div>,
    document.body,
  );
}
