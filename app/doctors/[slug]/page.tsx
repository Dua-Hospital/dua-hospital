import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import TreatList from '@/components/TreatList';
import { ArrowLink, JsonLd, WaButton } from '@/components/ui';
import { CtaBand } from '@/components/blocks';
import { getDoctor, getDoctors, getPage } from '@/lib/api';
import type { Doctor } from '@/lib/api/types';
import { bookingLink, focusStyle } from '@/lib/helpers';
import { LABELS, SITE, navLabel, siteText } from '@/lib/settings';
import { breadcrumbJsonLd, pageMetadata, physicianJsonLd } from '@/lib/seo';
import { mapsUrl } from '@/lib/site';
import { fill, shortName } from '@/lib/text';

export const dynamicParams = false;

/** One page per enabled doctor. Disabled doctors get no page. */
export async function generateStaticParams() {
  return (await getDoctors()).map((d) => ({ slug: d.slug }));
}

const vars = (d: Doctor) => ({
  doctor: d.name,
  doctorShort: shortName(d.name),
  specialty: d.specialty,
  credentials: d.credentials,
  hospital: SITE.name,
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [d, t] = await Promise.all([getDoctor(slug), getPage('doctor')]);
  if (!d) return {};
  return pageMetadata({
    title: fill(t.seo.title, vars(d)),
    description: fill(t.seo.description, vars(d)),
    path: `/doctors/${d.slug}/`,
    image: d.photo.src,
  });
}

export default async function DoctorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [d, t] = await Promise.all([getDoctor(slug), getPage('doctor')]);
  if (!d) notFound();
  const v = vars(d);
  const dep = d.department;
  const crumbs = [
    { name: LABELS.navigation.home, path: '/' },
    { name: navLabel('/doctors/', t.breadcrumb), path: '/doctors/' },
    { name: d.name, path: `/doctors/${d.slug}/` },
  ];

  return (
    <>
      <JsonLd data={[physicianJsonLd(d), breadcrumbJsonLd(crumbs)]} />
      <section className="page-hero">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              {crumbs.map((c, i) => (
                <li key={c.path}>
                  {i < crumbs.length - 1 ? <Link href={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <div className="profile">
            <div className="profile-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.photo.src} alt={d.photo.alt || d.name} style={focusStyle(d.photo)} />
            </div>
            <div>
              <h1 className="rise">
                <span>{d.name}</span>
              </h1>
              <p className="spec fade-in">{d.specialty}</p>
              <p className="role fade-in">
                {d.credentials} · {d.title}
              </p>
              <div className="ctas fade-in">
                <WaButton href={bookingLink(d)}>{fill(LABELS.buttons.bookWith, v)}</WaButton>
                {dep ? <ArrowLink href={`/departments/${dep.slug}/`}>{dep.name}</ArrowLink> : null}
              </div>

              <div className="block" data-reveal>
                <h2>{t.aboutTitle}</h2>
                <p style={{ fontSize: 18 }}>{d.bio}</p>
              </div>

              {d.clinics.length ? (
                <div className="block">
                  <h2 data-reveal>{t.clinicsTitle}</h2>
                  <div className="clinics" data-stagger>
                    {d.clinics.map((c) => (
                      <div className="clinic" key={c.id} data-reveal>
                        <div>
                          <h3>{c.place}</h3>
                          <p>{c.address}</p>
                          <p>{c.days}</p>
                          <a className="link" href={mapsUrl(c.mapsQuery)} target="_blank" rel="noopener" style={{ marginTop: 8 }}>
                            <span>{LABELS.buttons.directions}</span>
                            <Icon name="arrowUpRight" size={16} />
                          </a>
                        </div>
                        <div className="hrs">
                          {c.hours.type === 'seasonal' ? (
                            <>
                              {c.hours.winter}
                              <small>{LABELS.today.winter}</small>
                              <span style={{ display: 'block', marginTop: 8 }}>{c.hours.summer}</span>
                              <small>{LABELS.today.summer}</small>
                            </>
                          ) : (
                            <>
                              {c.hours.text}
                              <small>{c.hours.label}</small>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="muted small" style={{ marginTop: 12 }}>
                    {siteText(SITE.hours.holidayNote)}
                  </p>
                </div>
              ) : null}

              {d.qualifications.length ? (
                <div className="block">
                  <h2 data-reveal>{t.qualificationsTitle}</h2>
                  <ul className="quals" data-stagger>
                    {d.qualifications.map((q) => (
                      <li key={q} data-reveal>
                        {q}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {d.conditionGroups.length ? (
                <div className="block">
                  <h2 data-reveal>{fill(t.conditionsTitle, v)}</h2>
                  <TreatList groups={d.conditionGroups} />
                  <p className="muted small" style={{ marginTop: 14 }}>
                    {fill(t.conditionsNote, v)}
                  </p>
                </div>
              ) : null}

              {d.contact.website || d.social.length ? (
                <div className="block" data-reveal>
                  <h2>{fill(t.followTitle, v)}</h2>
                  <p className="socials" style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                    {d.contact.website ? (
                      <a className="link" href={d.contact.website} target="_blank" rel="noopener">
                        {d.contact.website.replace(/^https?:\/\//, '')}
                      </a>
                    ) : null}
                    {d.social.map((s) => (
                      <a key={s.id} className="link" href={s.url} target="_blank" rel="noopener">
                        {s.label}
                      </a>
                    ))}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
      <CtaBand title={fill(t.cta.title, v)} text={fill(t.cta.text, v)} />
    </>
  );
}
