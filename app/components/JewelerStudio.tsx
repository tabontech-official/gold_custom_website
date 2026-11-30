import {useEffect} from 'react';

/**
 * Jeweler Studio — third-party AI custom-design widget (jewelerstudio.ai).
 *
 * The vendor snippet is a <div id="jeweler-studio-widget"> anchor plus
 * embed-v2.js, which watches the DOM and mounts into that anchor whenever it
 * appears. The anchor is built here by hand, not rendered by React: in
 * fullscreen mode the widget moves it to <body>, and React removing a node
 * that is no longer where it left it throws on unmount.
 *
 * CSP hosts it needs are listed in entry.server.tsx.
 */
const SCRIPT_SRC = 'https://embed.jewelerstudio.ai/embed-v2.js';
const TENANT_ID = '53aa5728-3848-4e52-a623-ffd728714c4c';
const API_URL = 'https://jeweler-studio-backend-prod.onrender.com';
const FAIL_AFTER_MS = 12000;

export function JewelerStudio() {
  useEffect(() => {
    const anchor = document.createElement('div');
    anchor.id = 'jeweler-studio-widget';
    anchor.dataset.tenantId = TENANT_ID;
    anchor.dataset.apiUrl = API_URL;
    anchor.dataset.display = 'fullscreen';
    anchor.setAttribute(
      'style',
      'position:fixed;inset:0;width:100vw;height:100dvh;z-index:2147483638;background:#fff;overflow-y:auto;box-shadow:0 0 0 100vmax #fff;',
    );
    const placeholder = document.createElement('div');
    placeholder.setAttribute(
      'style',
      'display:flex;align-items:center;justify-content:center;height:100%;font-family:sans-serif;color:#666;',
    );
    placeholder.textContent = 'Loading Design Studio...';
    anchor.appendChild(placeholder);
    document.body.appendChild(anchor);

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
      // The widget's own teardown: restores the body scroll it locked.
      (
        window as Window & {__jewelerStudioCleanup?: () => void}
      ).__jewelerStudioCleanup?.();
      anchor.remove();
    };
  }, []);

  return null;
}
