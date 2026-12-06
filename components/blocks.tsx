// Page sections shared across pages. Sections that need data fetch it from the content API themselves.

import Link from 'next/link';
import Icon from './Icon';
import { ArrowLink, NumberButton, JsonLd, Label, Photo, WaButton } from './ui';
import TodayPanel from './TodayPanel';
import { getDoctors } from '@/lib/api';
import type { Doctor, Faq, Photo as PhotoData } from '@/lib/api/types';
import { bookingLink, duaTimings, focusStyle, toTodayDoctors } from '@/lib/helpers';
import { LABELS, SITE, siteText } from '@/lib/settings';
import { breadcrumbJsonLd } from '@/lib/seo';
import { mapsEmbedUrl, mapsUrl } from '@/lib/site';

export function PageHero({
  title,
  lede,
  crumbs,
  photo,
  label,
  children,
}: {
  title: string;
  lede: string;
  crumbs: { name: string; path: string }[];
  photo?: PhotoData;
  label?: string;
  children?: React.ReactNode;
}) {
  const all = [{ name: LABELS.navigation.home, path: '/' }, ...crumbs];
  const hasPhoto = Boolean(photo?.src);
  return (
    <section className={`page-hero${hasPhoto ? ' has-photo' : ''}`}>
      <JsonLd data={breadcrumbJsonLd(all)} />
      <div className="wrap page-hero-in">
        <div className="page-hero-copy">
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              {all.map((c, i) => (
                <li key={c.path}>
                  {i < all.length - 1 ? <Link href={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
                </li>
              ))}
            </ol>
          </nav>
          {label ? <Label>{label}</Label> : null}
          <h1 className="rise">
            <span>{title}</span>
          </h1>
          <p className="lede fade-in">{siteText(lede)}</p>
          {children ? <div className="ctas fade-in">{children}</div> : null}
        </div>
        {hasPhoto && photo ? <Photo photo={photo} className="page-hero-photo" priority /> : null}
      </div>
    </section>
  );
}

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  const t = duaTimings(doctor);
  const L = LABELS.doctorCard;
  return (
    <article className="doc-card" data-reveal>
      <Link href={`/doctors/${doctor.slug}/`} className="doc-photo" aria-label={`${doctor.name}, ${LABELS.buttons.profile}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={doctor.photo.src} alt={doctor.photo.alt || doctor.name} loading="lazy" style={focusStyle(doctor.photo)} />
      </Link>
      <div className="doc-body">
        <p className="doc-dep">{doctor.department?.name}</p>
        <h3>
          <Link href={`/doctors/${doctor.slug}/`}>{doctor.name}</Link>
        </h3>
        <p className="doc-cred">{doctor.credentials}</p>
        <p className="doc-role">{doctor.title.replace(`, ${SITE.name}`, '')}</p>
        <dl className="doc-meta">
          <div>
            <dt>{L.days}</dt>
            <dd>{L.daysValue}</dd>
          </div>
          <div>
            <dt>{t.seasonal ? L.winterTimings : L.timings}</dt>
            <dd>{t.text}</dd>
          </div>
        </dl>
        <div className="doc-actions">
          <WaButton href={bookingLink(doctor)} className="btn-sm">
            {LABELS.buttons.book}
          </WaButton>
          <ArrowLink href={`/doctors/${doctor.slug}/`}>{LABELS.buttons.profile}</ArrowLink>
        </div>
      </div>
    </article>
  );
}

/** All enabled doctors, or the ones passed in. */
export async function DoctorGrid({ doctors }: { doctors?: Doctor[] }) {
  const list = doctors ?? (await getDoctors());
  if (!list.length) return null;
  return (
    <div className="doc-grid" data-stagger>
      {list.map((d) => (
        <DoctorCard key={d.id} doctor={d} />
      ))}
    </div>
  );
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="qa" data-stagger>
      {faqs.map((f, i) => (
        <details key={f.question} open={i === 0} data-reveal>
          <summary>
            {f.question}
            <span className="qa-icon" aria-hidden="true">
              <Icon name="plus" size={18} />
            </span>
          </summary>
          <div className="qa-a">
            <p>{siteText(f.answer)}</p>
          </div>
        </details>
      ))}
    </div>
  );
}

export async function Today() {
  return <TodayPanel doctors={toTodayDoctors(await getDoctors())} />;
}

export async function FindUs() {
  const doctors = await getDoctors();
  const L = LABELS.findUs;
  return (
    <section className="sec find" aria-labelledby="find-title">
      <div className="wrap find-grid">
        <TodayPanel doctors={toTodayDoctors(doctors)} />
        <div className="where" data-reveal>
          <div className="map">
            <iframe
              title={siteText(L.mapTitle)}
              src={mapsEmbedUrl(SITE.address.mapsQuery)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="where-in">
            <h3 id="find-title">{L.title}</h3>
            <p>
              {SITE.address.full}. {SITE.address.landmark}.
            </p>
            <div className="ctas">
              <WaButton>{LABELS.buttons.whatsApp}</WaButton>
              <a className="btn btn-light" href={mapsUrl(SITE.address.mapsQuery)} target="_blank" rel="noopener">
                <Icon name="pin" />
                <span>{LABELS.buttons.getDirections}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Closing call to action. Defaults to the site-wide text in settings (cta). */
export function CtaBand({ title = SITE.cta.title, text = SITE.cta.text }: { title?: string; text?: string }) {
  return (
    <section className="cta-band">
      <div className="wrap">
        <div className="cta-box" data-reveal>
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <div className="cta-actions">
            <WaButton />
            <NumberButton className="btn-light" />
          </div>
          <span className="cta-orb" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

/** Section heading: label, title, and an optional line of text directly under it. `aside` sits on the right (a link or button). */
export function SectionHead({
  label,
  title,
  text,
  id,
  aside,
}: {
  label: string;
  title: string;
  text?: string;
  id?: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className="sec-head">
      <div className="sec-head-main">
        <Label>{label}</Label>
        <h2 id={id} data-reveal>
          {title}
        </h2>
        {text ? <p data-reveal>{siteText(text)}</p> : null}
      </div>
      {aside ? <div className="sec-head-aside" data-reveal>{aside}</div> : null}
    </div>
  );
}
