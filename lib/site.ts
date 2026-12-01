// Contact constants and link builders, all derived from data/settings/site.json.

import { SITE } from './settings';
import type { SiteSettings } from './api/types';
import { fill } from './text';

export const SITE_URL = SITE.url;
export const SITE_NAME = SITE.name;

export const HOSPITAL_WHATSAPP = SITE.contact.whatsapp;
export const HOSPITAL_PHONE_DISPLAY = SITE.contact.phoneDisplay;
export const HOSPITAL_PHONE_TEL = SITE.contact.phoneTel;
export const EMERGENCY_NUMBER = SITE.contact.emergencyNumber;

/** GA4 measurement ID, set in Vercel as NEXT_PUBLIC_GA_ID. Analytics stays off until it is set. */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';

type MessageKey = keyof SiteSettings['whatsappMessages'];

/** A pre-written WhatsApp message from settings, with {department} / {doctor} filled in. */
export function whatsappMessage(key: MessageKey = 'default', vars: Record<string, string> = {}): string {
  return fill(SITE.whatsappMessages[key], vars);
}

/** WhatsApp link to the hospital. Pass a message key from settings, or your own text. */
export function hospitalWhatsApp(message: MessageKey | { text: string } = 'default'): string {
  const text = typeof message === 'string' ? whatsappMessage(message) : message.text;
  return `https://wa.me/${HOSPITAL_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export function mapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Google Maps embed (no API key needed). */
export function mapsEmbedUrl(query: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;
}
