'use client';

import { useEffect } from 'react';
import { contactMethod, loadTracking, trackLead } from '@/lib/analytics';

// The tracking scripts are several hundred KB. They load on the visitor's first interaction
// (scroll, tap, click or key) or after 4 seconds, whichever comes first, so they never compete with the page itself.
// The page view still fires for anyone who stays or interacts; only visits that leave within 4 seconds go untracked.
export default function DeferredTracking() {
  useEffect(() => {
    const events = ['scroll', 'pointerdown', 'keydown', 'touchstart'] as const;
    const stopWaiting = () => {
      events.forEach((e) => window.removeEventListener(e, load));
      window.clearTimeout(timer);
    };
    const load = () => {
      stopWaiting();
      loadTracking();
    };
    events.forEach((e) => window.addEventListener(e, load, { once: true, passive: true }));
    const timer = window.setTimeout(load, 4000);

    // One listener covers every WhatsApp, phone and email link on the site, including ones added later
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
      const method = link && contactMethod(link.getAttribute('href') ?? '');
      if (method) trackLead(method);
    };
    document.addEventListener('click', onClick, { capture: true });

    return () => {
      stopWaiting();
      document.removeEventListener('click', onClick, { capture: true });
    };
  }, []);

  return null;
}
