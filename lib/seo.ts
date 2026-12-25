// Structured data (schema.org JSON-LD) and metadata helpers. All values come from content data.

import type { Metadata } from 'next';
import type { Department, Doctor, Faq, Seo } from './api/types';
import { SITE, siteText } from './settings';

const SITE_URL = SITE.url;
const HOSPITAL_ID = `${SITE_URL}/#hospital`;

export function pageMetadata(opts: Seo & { path: string; image?: string; absoluteTitle?: boolean }): Metadata {
  const url = `${SITE_URL}${opts.path}`;
  const image = opts.image && opts.image.startsWith('/') ? `${SITE_URL}${opts.image}` : opts.image;
  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      type: 'website',
      siteName: SITE.name,
      locale: SITE.locale,
      url,
      title: opts.title,
      description: opts.description,
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: { card: 'summary_large_image', title: opts.title, description: opts.description },
  };
}

export function hospitalJsonLd(departments: Pick<Department, 'slug' | 'name'>[]) {
  return {
    '@context': 'https://schema.org',
    '@type': ['Hospital', 'MedicalOrganization'],
    '@id': HOSPITAL_ID,
    name: SITE.name,
    slogan: SITE.tagline,
    description: SITE.description,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/brand/icon-blue.svg`,
    telephone: `+${SITE.contact.whatsapp}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.city,
      postalCode: SITE.address.postalCode,
      addressRegion: SITE.address.region,
      addressCountry: SITE.address.country,
    },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.address.mapsQuery)}`,
    medicalSpecialty: SITE.seo.medicalSpecialties,
    department: departments.map((d) => ({
      '@type': 'MedicalClinic',
      name: `${d.name}, ${SITE.name}`,
      url: `${SITE_URL}/departments/${d.slug}/`,
    })),
    sameAs: SITE.social.links.map((s) => s.url),
  };
}

export function physicianJsonLd(d: Doctor) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    name: d.name,
    url: `${SITE_URL}/doctors/${d.slug}/`,
    image: d.photo.src.startsWith('/') ? `${SITE_URL}${d.photo.src}` : d.photo.src,
    description: d.bio,
    jobTitle: d.specialty,
    hospitalAffiliation: { '@id': HOSPITAL_ID },
    telephone: `+${SITE.contact.whatsapp}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.city,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.country,
    },
    sameAs: [d.contact.website, ...d.social.map((s) => s.url)].filter(Boolean),
  };
}

export function departmentJsonLd(dep: Department) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    name: dep.name,
    url: `${SITE_URL}/departments/${dep.slug}/`,
    about: { '@type': 'MedicalSpecialty', name: dep.name },
    description: dep.seo.description,
    publisher: { '@id': HOSPITAL_ID },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.path}`,
    })),
  };
}

export function faqJsonLd(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: siteText(f.answer) } })),
  };
}
