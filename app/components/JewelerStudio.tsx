import {useEffect, useRef} from 'react';

/**
 * Jeweler Studio — third-party AI custom-design widget (jewelerstudio.ai).
 *
 * The vendor snippet is a <div id="jeweler-studio-widget"> anchor plus
 * embed-v2.js, which watches the DOM and mounts into that anchor whenever it
 * appears. Inline mode (no data-display="fullscreen"): the widget renders as
 * a block inside the page, so the site header and footer stay. The anchor is
 * still built by hand inside a React-owned box, so React never diffs the
 * widget's DOM.
 *
 * CSP hosts it needs are listed in entry.server.tsx.
 */
const SCRIPT_SRC = 'https://embed.jewelerstudio.ai/embed-v2.js';
const TENANT_ID = '53aa5728-3848-4e52-a623-ffd728714c4c';
const API_URL = 'https://jeweler-studio-backend-prod.onrender.com';
const FAIL_AFTER_MS = 12000;

/* On phones the widget makes itself exactly screen-tall and scrolls its own
   body, so inline under our header the page can't scroll past it. These are
   the vendor's own `.is-page` rules (which it only applies in fullscreen),
   minus the class: the widget grows to its content and the page scrolls.
   ponytail: tied to the vendor's class names; recheck if embed-v2 changes. */
const PAGE_SCROLL_CSS = `
.stage.is-mobile .widget{height:auto!important;min-height:calc(100svh / var(--z,1))!important}
.stage.is-mobile .widget__body{overflow:visible!important}
.stage.is-mobile .overlay{position:fixed!important}`;

export function JewelerStudio() {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const anchor = document.createElement('div');
    anchor.id = 'jeweler-studio-widget';
    anchor.dataset.tenantId = TENANT_ID;
    anchor.dataset.apiUrl = API_URL;
    const placeholder = document.createElement('div');
    placeholder.setAttribute(
      'style',
      'display:flex;align-items:center;justify-content:center;min-height:60vh;color:#666;',
    );
    placeholder.textContent = 'Loading Design Studio...';
    anchor.appendChild(placeholder);
    box.appendChild(anchor);

    // Widget never mounted (script blocked or down): offer a reload, as the
    // vendor snippet does.
    const fail = () => {
      if (anchor.shadowRoot || !anchor.isConnected) return;
      placeholder.innerHTML =
        '<span style="text-align:center;padding:0 16px">Design tool temporarily unavailable. <a href="" style="color:inherit;white-space:nowrap">Try Again</a></span>';
      placeholder.querySelector('a')?.addEventListener('click', (e) => {
        e.preventDefault();
        location.reload();
      });
    };
    const timer = window.setTimeout(fail, FAIL_AFTER_MS);

    // The widget attaches an open shadow root when it mounts; add the
    // page-scroll rules to it once it exists.
    const poll = window.setInterval(() => {
      const root = anchor.shadowRoot;
      if (!root) return;
      window.clearInterval(poll);
      const style = document.createElement('style');
      style.textContent = PAGE_SCROLL_CSS;
      root.appendChild(style);
    }, 200);

    // Loaded once per visit; its MutationObserver mounts any later anchor.
    if (!document.querySelector(`script[src="${SCRIPT_SRC}"]`)) {
      const script = document.createElement('script');
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onerror = fail;
      document.body.appendChild(script);
    }

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(poll);
      // The widget's own teardown: restores the body scroll it locked.
      (
        window as Window & {__jewelerStudioCleanup?: () => void}
      ).__jewelerStudioCleanup?.();
      anchor.remove();
    };
  }, []);

  return <div ref={boxRef} className="custom-studio-box" />;
}
