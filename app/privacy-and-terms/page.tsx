import type { Metadata } from 'next';
import Link from 'next/link';
import { RichText } from '@/components/ui';
import { getPage } from '@/lib/api';
import { SITE, siteText } from '@/lib/settings';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('privacy');
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: '/privacy-and-terms/' },
    robots: { index: true, follow: true },
  };
}

export default async function PrivacyAndTermsPage() {
  const page = await getPage('privacy');
  return (
    <div className="wrap legal">
      <h1>{page.title}</h1>
      <p className="updated">{siteText(page.updatedLabel, { date: SITE.legal.lastUpdated })}</p>

      {page.notices.map((n) => (
        <div className="notice" role="note" key={n.id}>
          <RichText text={n.text} />
        </div>
      ))}

      {page.sections.map((s, i) => (
        <section key={s.id}>
          <h2>
            {i + 1}. {s.heading}
          </h2>
          {s.blocks.map((b, j) =>
            b.type === 'list' ? (
              <ul key={j}>
                {b.items.map((it) => (
                  <li key={it}>
                    <RichText text={it} />
                  </li>
                ))}
              </ul>
            ) : (
              <p key={j}>
                <RichText text={b.text} />
              </p>
            ),
          )}
        </section>
      ))}

      <p style={{ marginTop: 40 }}>
        <Link href={page.backLink.href}>{page.backLink.label}</Link>
      </p>
    </div>
  );
}
