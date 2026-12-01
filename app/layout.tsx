import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Figtree } from 'next/font/google';
import { getDepartments, getPhoto } from '@/lib/api';
import { LABELS, SITE } from '@/lib/settings';
import { GA_ID } from '@/lib/site';
import { hospitalJsonLd } from '@/lib/seo';
import Header from '@/components/Header';
import SiteFooter from '@/components/SiteFooter';
import Motion from '@/components/Motion';
import ScrollTop from '@/components/ScrollTop';
import { JsonLd } from '@/components/ui';
import './globals.css';

const figtree = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-figtree',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.seo.defaultTitle, template: SITE.seo.titleTemplate },
  description: SITE.description,
  applicationName: SITE.name,
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: { type: 'website', siteName: SITE.name, locale: SITE.locale },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: SITE.seo.themeColor,
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [departments, megaPhoto] = await Promise.all([getDepartments(), getPhoto('hero-care')]);
  return (
    <html lang="en-PK" dir="ltr" className={figtree.variable} suppressHydrationWarning>
      <body>
        <Script id="js-flag" strategy="beforeInteractive">{`document.documentElement.classList.add('js')`}</Script>
        <div className="progress" aria-hidden="true" />
        <a href="#main" className="skip-link">
          {LABELS.navigation.skipToContent}
        </a>
        <Header departments={departments.map(({ slug, name, summary }) => ({ slug, name, summary }))} megaPhoto={megaPhoto} />
        <main id="main">{children}</main>
        <SiteFooter />
        <Motion />
        <ScrollTop />
        <JsonLd data={hospitalJsonLd(departments)} />
        {GA_ID ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
