'use client';

// Site header. Menu, announcement and social links come from data/settings; departments for the
// mega menu arrive as props from the layout (content API), so disabled items drop out everywhere.

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Icon, { WhatsAppIcon } from './Icon';
import SocialLinks from './SocialLinks';
import type { Photo } from '@/lib/api/types';
import { focusStyle, sized } from '@/lib/helpers';
import { LABELS, SITE, siteText } from '@/lib/settings';
import { HOSPITAL_PHONE_DISPLAY, HOSPITAL_PHONE_TEL, hospitalWhatsApp } from '@/lib/site';

export interface HeaderProps {
  departments: { slug: string; name: string; summary: string }[];
  megaPhoto: Photo;
}

export default function Header({ departments, megaPhoto }: HeaderProps) {
  const { name, tagline } = SITE;
  const nav = SITE.navigation.main;
  const social = SITE.social.links;
  const L = LABELS.navigation;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    setOpen(false);
    setMega(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  // Hide on scroll down, show on scroll up. The header only changes state after the page has moved
  // a clear distance in one direction, so small or uneven scroll steps never make it flicker.
  useEffect(() => {
    let anchor = window.scrollY;
    let dir = 0;
    let raf = 0;
    last.current = anchor;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const d = Math.sign(y - last.current);
      if (d !== 0 && d !== dir) {
        dir = d;
        anchor = last.current;
      }
      last.current = y;
      setScrolled(y > 8);
      if (y < 200) setHidden(false);
      else if (dir > 0 && y - anchor > 60) setHidden(true);
      else if (dir < 0 && anchor - y > 30) setHidden(false);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href);

  return (
    <>
      {SITE.announcement.enabled ? (
        <div className="util">
          <div className="wrap util-in">
            <span>
              <span className="util-dot" aria-hidden="true" />
              {siteText(SITE.announcement.text)} · <b>{siteText(SITE.announcement.highlight)}</b>
            </span>
            <span className="hide-m">
              {SITE.address.area}, {SITE.address.city} · <a href={`tel:${HOSPITAL_PHONE_TEL}`}>{HOSPITAL_PHONE_DISPLAY}</a>
            </span>
          </div>
        </div>
      ) : null}

      <header className={`site-header${scrolled ? ' is-scrolled' : ''}${hidden && !open && !mega ? ' is-hidden' : ''}`}>
        <div className="wrap head-in">
          <Link className="brand" href="/" aria-label={`${name}, home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/icon-blue.svg" alt="" width={46} height={50} />
            <span>
              <b>{name}</b>
              <small>{tagline}</small>
            </span>
          </Link>

          <nav className="main-nav" aria-label="Main">
            {nav.map((item) =>
              item.megaMenu && departments.length ? (
                <div
                  key={item.href}
                  className={`has-mega${mega ? ' open' : ''}`}
                  onMouseEnter={() => setMega(true)}
                  onMouseLeave={() => setMega(false)}
                >
                  <Link
                    href={item.href}
                    className={isActive(item.href) ? 'active' : ''}
                    aria-expanded={mega}
                    onFocus={() => setMega(true)}
                  >
                    {item.label}
                    <Icon name="chevron" size={16} />
                  </Link>
                  <div className="mega" role="region" aria-label={item.label}>
                    <div className="mega-in">
                      <ul>
                        {departments.map((d) => (
                          <li key={d.slug}>
                            <Link href={`/departments/${d.slug}/`}>
                              <b>{d.name}</b>
                              <span>{d.summary}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div className="mega-card">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={sized(megaPhoto.src, 700)} alt="" style={focusStyle(megaPhoto)} />
                        <p>{L.megaMenuTitle}</p>
                        <a href={hospitalWhatsApp('notSure')} target="_blank" rel="noopener" data-track="whatsapp">
                          {L.megaMenuCta} <Icon name="arrow" size={16} />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <Link key={item.href} href={item.href} className={isActive(item.href) ? 'active' : ''}>
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="head-cta">
            <a className="btn btn-wa btn-sm" href={hospitalWhatsApp()} target="_blank" rel="noopener" data-track="whatsapp">
              <WhatsAppIcon size={18} />
              <span>{LABELS.buttons.bookOnWhatsApp}</span>
            </a>
            <button
              className="burger"
              aria-label={open ? L.closeMenu : L.openMenu}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <Icon name={open ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" className={`mobile-menu${open ? ' open' : ''}`} aria-hidden={!open}>
        <nav aria-label="Mobile">
          <Link href="/" className="mm-link">
            {L.home}
          </Link>
          {nav.map((item, i) => (
            <Link key={item.href} href={item.href} className="mm-link" style={{ '--i': i + 1 } as React.CSSProperties}>
              {item.label}
              <Icon name="arrow" />
            </Link>
          ))}
        </nav>
        <div className="mm-foot">
          <a className="btn btn-wa" href={hospitalWhatsApp()} target="_blank" rel="noopener" data-track="whatsapp">
            <WhatsAppIcon />
            <span>{LABELS.buttons.bookOnWhatsApp}</span>
          </a>
          <a className="btn btn-line" href={`tel:${HOSPITAL_PHONE_TEL}`} data-track="call">
            <Icon name="phone" />
            <span>{siteText(LABELS.buttons.call)}</span>
          </a>
          <SocialLinks links={social} />
          <p>{siteText(L.mobileEmergency)}</p>
        </div>
      </div>
    </>
  );
}
