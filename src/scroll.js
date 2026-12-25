// One way to move the page. While Lenis is gliding, a plain window.scrollTo is overwritten on its next frame, so a
// nav jump or a Skip made mid glide would bounce back. Every scripted scroll goes through here instead: Lenis when it
// is running (desktop wheel with motion on), the browser otherwise.
import { useEffect } from 'react';

let lenis = null, holds = 0;
export const setLenis = l => { lenis = l; if (l && holds > 0) l.stop(); };

export function scrollToY(top, { smooth = false } = {}) {
  if (lenis) lenis.scrollTo(top, smooth ? { duration: 1.6, force: true } : { immediate: true, force: true });
  else scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
}

// While a panel is open over the page (project drawer, command menu, secrets) the page behind holds still: Lenis is
// stopped, so the wheel does nothing outside the panel, and started again when the last panel closes. Panels marked
// data-lenis-prevent still scroll on their own. Scripted jumps above use force, so they work while held.
export function useScrollHold(active = true) {
  useEffect(() => {
    if (!active) return undefined;
    if (++holds === 1) lenis?.stop();
    return () => { if (--holds === 0) lenis?.start(); };
  }, [active]);
}
