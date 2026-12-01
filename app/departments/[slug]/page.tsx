import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import TreatList from '@/components/TreatList';
import { ArrowLink, JsonLd, Label, WaButton } from '@/components/ui';
import { CtaBand, FaqList, PageHero, SectionHead } from '@/components/blocks';
import { getDepartment, getDepartments, getPage } from '@/lib/api';
import { bookingLink, duaTimings, focusStyle, sized } from '@/lib/helpers';
import { LABELS, SITE, navLabel } from '@/lib/settings';
import { departmentJsonLd, faqJsonLd, pageMetadata } from '@/lib/seo';
import { hospitalWhatsApp, whatsappMessage } from '@/lib/site';
import { fill, shortName } from '@/lib/text';

export const dynamicParams = false;

/** One page per enabled department. Disabled departments get no page. */
export async function generateStaticParams() {
  return (await getDepartments()).map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await getDepartment((await params).slug);
  if (!d) return {};
  return pageMetadata({ ...d.seo, path: `/departments/${d.slug}/`, image: d.photo.src });
}

export default async function DepartmentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [d, all, t] = await Promise.all([getDepartment(slug), getDepartments(), getPage('department')]);
  if (!d) notFound();
  const leads = d.doctors;
  const others = all.filter((o) => o.id !== d.id);
  const ask = hospitalWhatsApp({ text: whatsappMessage('department', { department: d.name }) });
  const T = t.careTeam;

  return (
    <>
      <JsonLd data={departmentJsonLd(d)} />
      {d.faqs.length ? <JsonLd data={faqJsonLd(d.faqs)} /> : null}

      <PageHero
        crumbs={[
          { name: navLabel('/departments/', 'Departments'), path: '/departments/' },
          { name: d.name, path: `/departments/${d.slug}/` },
        ]}
        label={t.hero.label}
        title={d.name}
        lede={d.intro}
        photo={d.photo}
      >
        <WaButton href={leads[0] ? bookingLink(leads[0]) : ask}>{t.hero.cta}</WaButton>
      </PageHero>

      {d.services.length ? (
        <section className="sec sec-tight" aria-labelledby="svc-title">
          <div className="wrap">
            <SectionHead id="svc-title" label={t.services.label} title={t.services.title} text={d.summary} />
            <div className="svc-grid svc-row" data-stagger>
              {d.services.map((s, i) => (
                <div className="svc" key={s.id} data-reveal>
                  <span className="svc-n">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{s.name}</h3>
                  <p>{s.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {leads.length ? (
        <section className="sec sec-tint" aria-labelledby="treat-title">
          <div className="wrap">
            <SectionHead
              id="treat-title"
              label={t.conditions.label}
              title={t.conditions.title}
              text={fill(t.conditions.text ?? '', { doctors: leads.map((l) => l.name).join(' and ') })}
            />
            <TreatList groups={leads.flatMap((l) => l.conditionGroups)} />
          </div>
        </section>
      ) : null}

      <section className="sec sec-tight" aria-labelledby="who-title">
        <div className="wrap">
          <SectionHead id="who-title" label={T.label} title={leads.length > 1 ? T.titleMany : leads.length ? T.titleOne : T.titleNone} />
          <div className="lead-list">
            {leads.map((doc) => {
              const time = duaTimings(doc);
              return (
                <div className="lead-box" key={doc.id} data-reveal>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={doc.photo.src} alt={doc.photo.alt || doc.name} loading="lazy" style={focusStyle(doc.photo)} />
                  <div>
                    <p className="doc-dep">{doc.specialty}</p>
                    <h3>{doc.name}</h3>
                    <p className="doc-cred">
                      {doc.credentials} · {doc.title.replace(`, ${SITE.name}`, '')}
                    </p>
                    {time.text ? (
                      <p className="lead-time">
                        <Icon name="clock" size={18} />
                        <span>
                          {fill(T.timings, { timings: time.text })}
                          {time.seasonal ? T.winterSuffix : ''}
                        </span>
                      </p>
                    ) : null}
                    <div className="ctas">
                      <WaButton href={bookingLink(doc)} className="btn-sm">
                        {fill(LABELS.buttons.bookWith, { doctor: shortName(doc.name) })}
                      </WaButton>
                      <ArrowLink href={`/doctors/${doc.slug}/`}>{LABELS.buttons.fullProfile}</ArrowLink>
                    </div>
                  </div>
                </div>
              );
            })}
            {d.team ? (
              <div className="notice-strip" data-reveal>
                <Icon name="people" size={26} />
                <div>
                  <h3>{T.teamTitle}</h3>
                  <p>{d.team}</p>
                </div>
              </div>
            ) : null}
            {!leads.length && !d.team ? (
              <div className="notice-strip" data-reveal>
                <Icon name="chat" size={26} />
                <div>
                  <h3>{T.noDoctorTitle}</h3>
                  <p>{T.noDoctorText}</p>
                </div>
                <WaButton href={ask} className="btn-sm">
                  {LABELS.buttons.askOnWhatsApp}
                </WaButton>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {d.faqs.length ? (
        <section className="sec sec-tight" aria-labelledby="dfaq">
          <div className="wrap faq-grid">
            <div>
              <Label>{t.faqs.label}</Label>
              <h2 id="dfaq" className="faq-h" data-reveal>
                {t.faqs.title}
              </h2>
            </div>
            <FaqList faqs={d.faqs} />
          </div>
        </section>
      ) : null}

      {others.length ? (
        <section className="sec sec-tint" aria-labelledby="more-title">
          <div className="wrap">
            <SectionHead id="more-title" {...t.related} aside={<ArrowLink href="/departments/">{LABELS.buttons.allDepartments}</ArrowLink>} />
            <div className="related" data-stagger>
              {others.map((o) => (
                <Link key={o.id} href={`/departments/${o.slug}/`} className="rel" data-reveal>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sized(o.photo.src, 800)} alt="" loading="lazy" style={focusStyle(o.photo)} />
                  <b>{o.name}</b>
                  <span>{o.summary}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CtaBand />
    </>
  );
}
