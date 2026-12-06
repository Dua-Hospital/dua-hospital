import Link from 'next/link';
import SocialLinks from './SocialLinks';
import { getDepartments } from '@/lib/api';
import { LABELS, SITE, siteText } from '@/lib/settings';
import { EMERGENCY_NUMBER, HOSPITAL_WHATSAPP_DISPLAY, hospitalWhatsApp, mapsUrl } from '@/lib/site';

export default async function SiteFooter() {
  const departments = await getDepartments();
  const L = LABELS.footer;
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-white.svg" alt={SITE.name} width={132} height={144} />
            <p>{siteText(L.about)}</p>
            {SITE.social.links.length ? <p className="foot-follow">{siteText(L.follow)}</p> : null}
            <SocialLinks links={SITE.social.links} variant="light" />
          </div>
          {departments.length ? (
            <div>
              <h2>{L.departments}</h2>
              <ul>
                {departments.map((d) => (
                  <li key={d.id}>
                    <Link href={`/departments/${d.slug}/`}>{d.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div>
            <h2>{L.hospital}</h2>
            <ul>
              {SITE.navigation.footer.map((n) => (
                <li key={n.id}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>{L.contact}</h2>
            <ul>
              <li>
                {L.bookings}
                <br />
                <a className="em" href={hospitalWhatsApp()} target="_blank" rel="noopener" data-track="whatsapp">
                  WhatsApp {HOSPITAL_WHATSAPP_DISPLAY}
                </a>
              </li>
              <li>
                <a href={mapsUrl(SITE.address.mapsQuery)} target="_blank" rel="noopener">
                  {SITE.address.full}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="foot-word" aria-hidden="true">
          {SITE.tagline}
        </p>
        <div className="foot-bottom">
          <span>
            © {year} {SITE.name}, {SITE.address.city}
          </span>
          <span>
            {L.bottomNote}{' '}
            <a className="em" href={`tel:${EMERGENCY_NUMBER}`}>
              {siteText(L.emergency)}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
