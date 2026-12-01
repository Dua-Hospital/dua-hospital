import Link from 'next/link';
import { WaButton } from '@/components/ui';
import { getPage } from '@/lib/api';

export default async function NotFound() {
  const page = await getPage('not-found');
  return (
    <section className="nf">
      <div className="wrap">
        <h1>{page.title}</h1>
        <p>{page.text}</p>
        <div className="ctas">
          {page.links.map((l) => (
            <Link key={l.id} className="btn btn-line" href={l.href}>
              {l.label}
            </Link>
          ))}
          <WaButton>{page.cta}</WaButton>
        </div>
      </div>
    </section>
  );
}
