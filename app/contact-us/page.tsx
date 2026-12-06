import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import SocialLinks from '@/components/SocialLinks';
import { NumberButton, WaButton } from '@/components/ui';
import { CtaBand, FindUs, PageHero } from '@/components/blocks';
import { getPage, getPhoto } from '@/lib/api';
import { SITE, navLabel, siteText } from '@/lib/settings';
import { pageMetadata } from '@/lib/seo';
import { joinAnd } from '@/lib/text';

const PATH = '/contact-us/';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('contact');
  return pageMetadata({ title: page.seo.title, description: siteText(page.seo.description), path: PATH });
}

export default async function ContactPage() {
  const page = await getPage('contact');
  const heroPhoto = await getPhoto(page.hero.photo ?? '');
  const social = SITE.social.links;
  return (
    <>
      <PageHero crumbs={[{ name: navLabel(PATH, 'Contact Us'), path: PATH }]} label={page.hero.label} title={page.hero.title} lede={page.hero.lede} photo={heroPhoto}>
        <WaButton />
        <NumberButton />
      </PageHero>

      {page.ways.length ? (
        <section className="sec sec-tight">
          <div className="wrap">
            <div className="std" data-stagger>
              {page.ways.map((w) => (
                <div className="std-item" key={w.id} data-reveal>
                  <span className="std-ico">
                    <Icon name={w.icon} size={26} />
                  </span>
                  <h3>{siteText(w.title)}</h3>
                  <p>{siteText(w.text)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {page.follow.enabled && social.length ? (
        <section className="sec sec-tight" aria-labelledby="follow-title">
          <div className="wrap">
            <div className="follow" data-reveal>
              <div>
                <p className="label">
                  <span className="label-line" aria-hidden="true" />
                  {SITE.social.handle}
                </p>
                <h2 id="follow-title">{siteText(page.follow.title)}</h2>
                <p>{siteText(page.follow.text, { platforms: joinAnd(social.map((s) => s.label)) })}</p>
              </div>
              <SocialLinks links={social} showLabels />
            </div>
          </div>
        </section>
      ) : null}

      <FindUs />
      <CtaBand />
    </>
  );
}
