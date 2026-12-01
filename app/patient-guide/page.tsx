import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import { JsonLd, Label, WaButton } from '@/components/ui';
import { CtaBand, FaqList, FindUs, PageHero, SectionHead } from '@/components/blocks';
import { getChecklist, getFaqs, getPage, getPhoto, getVisitSteps } from '@/lib/api';
import { LABELS, navLabel, siteText } from '@/lib/settings';
import { faqJsonLd, pageMetadata } from '@/lib/seo';
import { EMERGENCY_NUMBER } from '@/lib/site';
import { fill } from '@/lib/text';

const PATH = '/patient-guide/';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('patient-guide');
  return pageMetadata({ ...page.seo, path: PATH });
}

export default async function PatientGuidePage() {
  const page = await getPage('patient-guide');
  const [steps, checklist, faqs, heroPhoto] = await Promise.all([getVisitSteps(), getChecklist(), getFaqs(), getPhoto(page.hero.photo)]);
  return (
    <>
      {faqs.length ? <JsonLd data={faqJsonLd(faqs)} /> : null}
      <PageHero crumbs={[{ name: navLabel(PATH, 'Patient Guide'), path: PATH }]} label={page.hero.label} title={page.hero.title} lede={page.hero.lede} photo={heroPhoto}>
        <WaButton />
      </PageHero>

      {steps.length ? (
        <section className="sec sec-tight" aria-labelledby="book-title">
          <div className="wrap">
            <SectionHead id="book-title" {...page.booking} />
            <ol className="steps" data-stagger>
              {steps.map((s, i) => (
                <li className="step" key={s.id} data-reveal>
                  <span className="step-n">{fill(LABELS.steps.number, { number: i + 1 })}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {checklist.length ? (
        <section className="sec sec-tint" aria-labelledby="bring-title">
          <div className="wrap">
            <SectionHead id="bring-title" {...page.checklist} />
            <ul className="bring-grid" data-stagger>
              {checklist.map((w) => (
                <li key={w.id} data-reveal>
                  <Icon name="check" size={22} />
                  <span>{w.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {page.emergency.enabled ? (
        <section className="sec" aria-labelledby="em-title">
          <div className="wrap">
            <div className="notice-strip" data-reveal>
              <Icon name="info" size={28} />
              <div>
                <h3 id="em-title">{siteText(page.emergency.title)}</h3>
                <p>{siteText(page.emergency.text)}</p>
              </div>
              <a className="btn btn-line" href={`tel:${EMERGENCY_NUMBER}`}>
                <Icon name="phone" />
                <span>{siteText(page.emergency.button)}</span>
              </a>
            </div>
          </div>
        </section>
      ) : null}

      <FindUs />

      {faqs.length ? (
        <section className="sec sec-tight" aria-labelledby="faq-title">
          <div className="wrap faq-grid">
            <div>
              <Label>{page.faqs.label}</Label>
              <h2 id="faq-title" className="faq-h" data-reveal>
                {page.faqs.title}
              </h2>
            </div>
            <FaqList faqs={faqs} />
          </div>
        </section>
      ) : null}

      <CtaBand />
    </>
  );
}
