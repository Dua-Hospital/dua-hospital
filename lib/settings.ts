// Site-wide settings (data/settings). These are small singletons that buttons and the header need
// immediately, including in the browser, so they are imported directly rather than fetched.
// In a CMS setup, scripts/pull-content.mjs writes the CMS values into these same files before each build.

import site from '@/data/settings/site.json';
import labels from '@/data/settings/labels.json';
import type { SiteSettings } from './api/types';
import { fill } from './text';

const byOrder = <T extends { enabled: boolean; order: number }>(items: T[]) =>
  items.filter((i) => i.enabled).sort((a, b) => a.order - b.order);

const raw = site as SiteSettings;

/** Site settings, with disabled social links and menu items removed and lists in order. */
export const SITE: SiteSettings = {
  ...raw,
  social: { ...raw.social, links: byOrder(raw.social.links) },
  navigation: { main: byOrder(raw.navigation.main), footer: byOrder(raw.navigation.footer) },
};

export const LABELS = labels;

/** Values every piece of text can use as {placeholders}. */
export const SITE_VARS = {
  hospital: SITE.name,
  name: SITE.name,
  tagline: SITE.tagline,
  city: SITE.address.city,
  area: SITE.address.area,
  address: SITE.address.full,
  addressShort: SITE.address.short,
  landmark: SITE.address.landmark,
  phone: SITE.contact.whatsappDisplay,
  emergency: SITE.contact.emergencyNumber,
  clinicDays: SITE.hours.clinicDays,
  operations: SITE.hours.operations,
  handle: SITE.social.handle,
  whatsappUrl: `https://wa.me/${SITE.contact.whatsapp}`,
};

/** The menu label for a page path (used in breadcrumbs), so renaming a menu item renames its crumb too. */
export function navLabel(href: string, fallback: string): string {
  const all = [...raw.navigation.main, ...raw.navigation.footer];
  return all.find((n) => n.href === href)?.label ?? fallback;
}

/** fill() with the site-wide values plus any extra ones. */
export const siteText = (template: string, extra: Record<string, string | number | undefined> = {}) =>
  fill(template, { ...SITE_VARS, ...extra });
