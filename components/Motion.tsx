'use client';

// Site-wide motion: reveals elements marked [data-reveal] as they scroll into view,
// and sends WhatsApp/Call clicks to GA4 when analytics is on.
// Respects prefers-reduced-motion (CSS shows everything at once in that case).

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('js');
    const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.in)'));

    // Stagger siblings inside [data-stagger] containers.
    document.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
      group.querySelectorAll<HTMLElement>(':scope > [data-reveal]').forEach((el, i) => {
        el.style.setProperty('--d', `${Math.min(i, 8) * 80}ms`);
      });
    });

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );

    // Clipped photos start hidden, which an observer can read as zero area,
    // so photos are checked by their layout box on scroll instead.
    let photos = items.filter((el) => el.dataset.reveal === 'photo');
    items.filter((el) => el.dataset.reveal !== 'photo').forEach((el) => io.observe(el));
    let raf = 0;
    const checkPhotos = () => {
      raf = 0;
      const vh = window.innerHeight;
      photos = photos.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.9 && r.bottom > 0) {
          el.classList.add('in');
          return false;
        }
        return true;
      });
      if (!photos.length) window.removeEventListener('scroll', onScroll);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(checkPhotos);
    };
    checkPhotos();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  useEffect(() => {
    const onClick = (ev: MouseEvent) => {
      const el = (ev.target as HTMLElement).closest<HTMLElement>('[data-track]');
      if (!el || !window.gtag) return;
      window.gtag('event', el.dataset.track === 'call' ? 'click_call' : 'click_whatsapp', {
        link_url: (el as HTMLAnchorElement).href,
        page_path: window.location.pathname,
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
