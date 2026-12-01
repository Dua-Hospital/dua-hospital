import type { Metadata } from 'next';
import { CtaBand, DoctorGrid, PageHero, SectionHead, Today } from '@/components/blocks';
import { WaButton } from '@/components/ui';
import { getDoctors, getPage } from '@/lib/api';
import { navLabel } from '@/lib/settings';
import { pageMetadata } from '@/lib/seo';

const PATH = '/doctors/';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('doctors');
  return pageMetadata({ ...page.seo, path: PATH });
}

export default async function DoctorsPage() {
  const [page, doctors] = await Promise.all([getPage('doctors'), getDoctors()]);
  return (
    <>
      <PageHero crumbs={[{ name: navLabel(PATH, 'Find a Doctor'), path: PATH }]} label={page.hero.label} title={page.hero.title} lede={page.hero.lede}>
        <WaButton />
      </PageHero>
      <section className="sec sec-tight">
        <div className="wrap">
          <DoctorGrid doctors={doctors} />
        </div>
      </section>
      {doctors.length ? (
        <section className="sec sec-tint" aria-labelledby="today-title">
          <div className="wrap today-wrap">
            <SectionHead id="today-title" {...page.today} />
            <Today />
          </div>
        </section>
      ) : null}
      <CtaBand {...page.cta} />
    </>
  );
}
