import type { Metadata } from 'next';
import Link from 'next/link';
import DepartmentExplorer from '@/components/DepartmentExplorer';
import { CtaBand, PageHero, SectionHead } from '@/components/blocks';
import { WaButton } from '@/components/ui';
import { getAudiences, getDepartments, getPage } from '@/lib/api';
import { focusStyle, sized, toExplorerDepartments } from '@/lib/helpers';
import { navLabel } from '@/lib/settings';
import { pageMetadata } from '@/lib/seo';
import { hospitalWhatsApp } from '@/lib/site';
import { fill } from '@/lib/text';

const PATH = '/departments/';

export async function generateMetadata(): Promise<Metadata> {
  const [page, departments] = await Promise.all([getPage('departments'), getDepartments()]);
  return pageMetadata({
    title: page.seo.title,
    description: fill(page.seo.description, { departments: departments.map((d) => d.name.toLowerCase()).join(', ') }),
    path: PATH,
  });
}

export default async function DepartmentsPage() {
  const [page, departments, audiences] = await Promise.all([getPage('departments'), getDepartments(), getAudiences()]);
  return (
    <>
      <PageHero crumbs={[{ name: navLabel(PATH, 'Departments'), path: PATH }]} label={page.hero.label} title={page.hero.title} lede={page.hero.lede}>
        <WaButton href={hospitalWhatsApp(page.hero.cta.whatsappMessage)}>{page.hero.cta.label}</WaButton>
      </PageHero>

      <section className="sec sec-tight">
        <div className="wrap">
          <DepartmentExplorer departments={toExplorerDepartments(departments)} audiences={audiences} />
        </div>
      </section>

      {departments.length ? (
        <section className="sec sec-tint" aria-labelledby="browse-title">
          <div className="wrap">
            <SectionHead id="browse-title" {...page.browse} />
            <div className="related" data-stagger>
              {departments.map((d) => (
                <Link key={d.id} href={`/departments/${d.slug}/`} className="rel" data-reveal>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sized(d.photo.src, 800)} alt="" loading="lazy" style={focusStyle(d.photo)} />
                  <b>{d.name}</b>
                  <span>{d.summary}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CtaBand {...page.cta} />
    </>
  );
}
