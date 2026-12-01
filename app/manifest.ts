import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/settings';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name}, ${SITE.address.city}`,
    short_name: SITE.name,
    start_url: '/',
    display: 'browser',
    background_color: '#ffffff',
    theme_color: SITE.seo.themeColor,
    icons: [{ src: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  };
}
