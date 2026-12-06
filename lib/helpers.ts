// Small helpers for content data. Safe in client and server components.

import type { Department, Doctor, Photo } from './api/types';
import { SITE } from './settings';
import { fill } from './text';

/** Booking link for a doctor: the hospital WhatsApp, with the "doctor" message pre-filled so the front desk knows who it is for. */
export function bookingLink(doctor: Pick<Doctor, 'name'>): string {
  const text = fill(SITE.whatsappMessages.doctor, { doctor: doctor.name });
  return `https://wa.me/${SITE.contact.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** Timings at the doctor's first clinic, e.g. "5:00 PM – 9:00 PM". Seasonal clinics return winter hours. */
export function duaTimings(doctor: Pick<Doctor, 'clinics'>): { text: string; seasonal: boolean } {
  const c = doctor.clinics[0];
  if (!c) return { text: '', seasonal: false };
  if (c.hours.type === 'seasonal') return { text: c.hours.winter, seasonal: true };
  return { text: c.hours.text, seasonal: false };
}

/** A smaller version of an Unsplash URL (its `w=` parameter); other URLs are returned unchanged. */
export function sized(src: string, w: number): string {
  return src.replace(/([?&])w=\d+/, `$1w=${w}`);
}

/** Inline style that keeps a photo's focal point in view. */
export const focusStyle = (p: Pick<Photo, 'focus'>) => (p.focus ? { objectPosition: p.focus } : undefined);

export interface ExplorerDepartment {
  id: string;
  slug: string;
  name: string;
  summary: string;
  audiences: Department['audiences'];
  photo: Photo;
  serviceCount: number;
  team?: string;
  leads: { slug: string; name: string; credential: string }[];
}

/** Trim departments to what the department list needs in the browser. */
export const toExplorerDepartments = (departments: Department[]): ExplorerDepartment[] =>
  departments.map((d) => ({
    id: d.id,
    slug: d.slug,
    name: d.name,
    summary: d.summary,
    audiences: d.audiences,
    photo: d.photo,
    serviceCount: d.services.length,
    team: d.team,
    leads: d.doctors.map((l) => ({ slug: l.slug, name: l.name, credential: l.credentials.split(' · ').slice(-1)[0] })),
  }));

export type TodayDoctor = Pick<Doctor, 'slug' | 'name' | 'clinics' | 'schedule'> & { departmentName: string };

/** Trim doctors to what the "Who is in today" panel needs before passing them to the browser. */
export const toTodayDoctors = (doctors: Doctor[]): TodayDoctor[] =>
  doctors.map((d) => ({ slug: d.slug, name: d.name, clinics: d.clinics, schedule: d.schedule, departmentName: d.department?.name ?? '' }));
