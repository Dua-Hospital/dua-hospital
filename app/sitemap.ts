import type { MetadataRoute } from 'next';
import { getDepartments, getDoctors } from '@/lib/api';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

/** Built from the content API, so only enabled departments and doctors are listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [departments, doctors] = await Promise.all([getDepartments(), getDoctors()]);
  const pages = ['/', '/about-us/', '/departments/', '/doctors/', '/patient-guide/', '/contact-us/', '/privacy-and-terms/'];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'monthly' as const, priority: p === '/' ? 1 : 0.8 })),
    ...departments.map((d) => ({ url: `${SITE_URL}/departments/${d.slug}/`, changeFrequency: 'monthly' as const, priority: 0.9 })),
    ...doctors.map((d) => ({ url: `${SITE_URL}/doctors/${d.slug}/`, changeFrequency: 'monthly' as const, priority: 0.9 })),
  ];
}
