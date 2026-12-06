// Small shared building blocks: buttons, section labels, photos, rich text, JSON-LD.

import Link from 'next/link';
import { Fragment } from 'react';
import Icon, { WhatsAppIcon } from './Icon';
import type { Photo as PhotoData } from '@/lib/api/types';
import { LABELS, siteText } from '@/lib/settings';
import { focusStyle } from '@/lib/helpers';
import { hospitalWhatsApp } from '@/lib/site';

export function WaButton({
  href = hospitalWhatsApp(),
  children = LABELS.buttons.bookOnWhatsApp,
  className = '',
}: {
  href?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <a className={`btn btn-wa ${className}`} href={href} target="_blank" rel="noopener" data-track="whatsapp">
      <WhatsAppIcon />
      <span>{children}</span>
    </a>
  );
}

/** Secondary booking button that shows the WhatsApp number itself. Bookings are on WhatsApp only, so it opens WhatsApp. */
export function NumberButton({ className = 'btn-line' }: { className?: string }) {
  return (
    <a className={`btn ${className}`} href={hospitalWhatsApp()} target="_blank" rel="noopener" data-track="whatsapp">
      <WhatsAppIcon />
      <span>{siteText(LABELS.buttons.whatsappNumber)}</span>
    </a>
  );
}

export function ArrowLink({ href, children, className = '' }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link className={`link ${className}`} href={href}>
      <span>{children}</span>
      <Icon name="arrow" size={18} />
    </Link>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="label" data-reveal>
      <span className="label-line" aria-hidden="true" />
      {children}
    </p>
  );
}

/** A photo that unveils as it scrolls into view. */
export function Photo({
  photo,
  className = '',
  priority = false,
  sizes,
}: {
  photo: PhotoData;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <figure className={`photo ${className}`} data-reveal="photo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} alt={photo.alt} loading={priority ? 'eager' : 'lazy'} decoding="async" sizes={sizes} style={focusStyle(photo)} />
    </figure>
  );
}

/**
 * Text from the content files: fills {placeholders} and supports **bold** and [label](url).
 * Kept deliberately small, the same subset a CMS rich-text field would export as Markdown.
 */
export function RichText({ text, vars }: { text: string; vars?: Record<string, string | number | undefined> }) {
  const filled = siteText(text, vars);
  const parts = filled.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const bold = part.match(/^\*\*([^*]+)\*\*$/);
        if (bold) return <strong key={i}>{bold[1]}</strong>;
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          const external = /^https?:/.test(link[2]);
          return external ? (
            <a key={i} href={link[2]} target="_blank" rel="noopener">
              {link[1]}
            </a>
          ) : (
            <Link key={i} href={link[2]}>
              {link[1]}
            </Link>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
