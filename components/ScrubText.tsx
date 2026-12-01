'use client';

// Words light up one by one as the passage scrolls through the viewport.
// Text is fully readable without JavaScript and with reduced motion.

import { useEffect, useRef } from 'react';

export default function ScrubText({ text, highlight, as: Tag = 'p', className = '' }: {
  text: string;
  /** A phrase inside `text` to colour as the accent. */
  highlight?: string;
  as?: 'p' | 'h2';
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>('.w'));
    el.classList.add('scrub-on');
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the block's top hits 85% of the viewport, 1 when its bottom reaches 45%.
      const start = vh * 0.85;
      const end = vh * 0.45;
      const total = r.height + (start - end);
      const p = Math.min(1, Math.max(0, (start - r.top) / total));
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', i < lit));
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

  const [before, after] = highlight ? text.split(highlight) : [text, ''];
  const toWords = (s: string, accent = false) =>
    s
      .split(/(\s+)/)
      .filter(Boolean)
      .map((w, i) =>
        /\s+/.test(w) ? (
          w
        ) : (
          <span key={`${accent}-${i}-${w}`} className={`w${accent ? ' accent' : ''}`}>
            {w}
          </span>
        ),
      );

  return (
    <Tag ref={ref as never} className={`scrub ${className}`}>
      {toWords(before)}
      {highlight ? toWords(highlight, true) : null}
      {highlight ? toWords(after) : null}
    </Tag>
  );
}
