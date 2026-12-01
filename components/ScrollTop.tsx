'use client';

// "Back to top" button. Appears after the visitor has scrolled a screen or so, and its ring fills
// as they read down the page. Wording comes from data/settings/labels.json (scrollTop).

import { useEffect, useRef, useState } from 'react';
import { LABELS } from '@/lib/settings';

const R = 21;
const CIRC = 2 * Math.PI * R;

export default function ScrollTop() {
  const [shown, setShown] = useState(false);
  const ring = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      setShown(y > Math.min(700, window.innerHeight * 0.9));
      if (ring.current) ring.current.style.strokeDashoffset = String(CIRC * (1 - (max > 0 ? Math.min(1, y / max) : 0)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // A slow, eased glide to the top: 0.9s for a short page, up to 1.8s for a long one.
  // Starts gently, moves, then settles softly. Any wheel, touch or key press hands control back to the visitor.
  // The visitor asked for this movement by clicking, so it glides even with "reduce motion" switched on.
  const toTop = () => {
    (document.activeElement as HTMLElement | null)?.blur();
    const start = window.scrollY;
    if (start <= 0) return;
    const duration = Math.min(1800, Math.max(900, start * 0.25));
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // easeInOutCubic
    const html = document.documentElement;
    const prevBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto'; // the page's own smooth scrolling would fight the animation
    let raf = 0;
    const t0 = performance.now();
    const stop = () => {
      cancelAnimationFrame(raf);
      html.style.scrollBehavior = prevBehavior;
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      window.scrollTo(0, Math.round(start * (1 - ease(t))));
      if (t < 1) raf = requestAnimationFrame(step);
      else stop();
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    raf = requestAnimationFrame(step);
  };

  return (
    <button
      type="button"
      className={`to-top${shown ? ' show' : ''}`}
      onClick={toTop}
      aria-label={LABELS.scrollTop.label}
      title={LABELS.scrollTop.label}
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
    >
      <svg className="to-top-ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={R} className="to-top-track" />
        <circle ref={ring} cx="24" cy="24" r={R} className="to-top-fill" style={{ strokeDasharray: CIRC, strokeDashoffset: CIRC }} />
      </svg>
      <svg className="to-top-arrow" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
