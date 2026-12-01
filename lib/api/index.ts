// The content API. Pages and layouts call these functions and render whatever they return.
//
// - Disabled items (`enabled: false`) are removed here, and lists come back sorted by `order`.
// - References are resolved: a department gets its photo and doctors, a doctor gets its photo and department.
// - Lists inside pages that carry `enabled`/`order` (hero facts, featured points, contact ways…) are cleaned the same way.
// Call only from server components; pass the results to client components as props.

import { cache } from 'react';
import { readCollection, readPage, STORY } from './source';
import type {
  Audience,
  ChecklistItem,
  Department,
  Doctor,
  FaqEntry,
  Pages,
  Photo,
  Standard,
  Story,
  TitledEntry,
} from './types';

export type * from './types';
export { SITE, LABELS } from '../settings';

type Orderable = { enabled?: boolean; order?: number };

/** Enabled items only, in `order`. */
export function active<T extends Orderable>(items: T[]): T[] {
  return items.filter((i) => i.enabled !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/** Walk any page object and apply active() to every list of entries inside it. */
function cleanLists<T>(value: T): T {
  if (Array.isArray(value)) {
    const items = value.map(cleanLists);
    const isEntries = items.length > 0 && items.every((i) => i && typeof i === 'object' && 'order' in (i as object));
    return (isEntries ? active(items as Orderable[]) : items) as T;
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, cleanLists(v)])) as T;
  }
  return value;
}

/* ---------- singletons ---------- */

export const getStory = cache(async (): Promise<Story> => STORY);

export async function getPage<K extends keyof Pages>(name: K): Promise<Pages[K]> {
  return cleanLists(await readPage(name));
}

/* ---------- simple collections ---------- */

export const getFaqs = cache(async (opts?: { home?: boolean }): Promise<FaqEntry[]> => {
  const all = active(await readCollection('faqs'));
  return opts?.home ? all.filter((f) => f.showOnHome) : all;
});

export const getAudiences = cache(async (): Promise<Audience[]> => active(await readCollection('audiences')));
export const getGoals = cache(async (): Promise<TitledEntry[]> => active(await readCollection('goals')));
export const getStandards = cache(async (): Promise<Standard[]> => active(await readCollection('standards')));
export const getTeamRoles = cache(async (): Promise<TitledEntry[]> => active(await readCollection('teamRoles')));
export const getVisitSteps = cache(async (): Promise<TitledEntry[]> => active(await readCollection('visitSteps')));
export const getChecklist = cache(async (): Promise<ChecklistItem[]> => active(await readCollection('checklist')));

/* ---------- photos ---------- */

const PLACEHOLDER: Photo = { id: 'missing', enabled: true, order: 0, src: '', alt: '', stock: true };

export const getPhotos = cache(async (): Promise<Map<string, Photo>> => {
  const list = active(await readCollection('photos'));
  return new Map(list.map((p) => [p.id, p]));
});

/** One photo by id. A missing or disabled photo returns an empty placeholder (the validator reports it). */
export async function getPhoto(id: string): Promise<Photo> {
  return (await getPhotos()).get(id) ?? PLACEHOLDER;
}

export async function getPhotoList(ids: string[]): Promise<Photo[]> {
  const photos = await getPhotos();
  return ids.map((id) => photos.get(id)).filter((p): p is Photo => Boolean(p));
}

/* ---------- doctors and departments ---------- */

export const getDoctors = cache(async (): Promise<Doctor[]> => {
  const [records, deps, photos] = await Promise.all([readCollection('doctors'), readCollection('departments'), getPhotos()]);
  const enabledDeps = active(deps);
  return active(records).map((d) => {
    const dep = enabledDeps.find((x) => x.id === d.department);
    return {
      ...d,
      photo: photos.get(d.photo) ?? PLACEHOLDER,
      department: dep ? { id: dep.id, slug: dep.slug, name: dep.name } : null,
      social: active(d.social.map((s) => ({ ...s, enabled: true }))),
      conditionGroups: [...d.conditionGroups]
        .sort((a, b) => a.order - b.order)
        .map((g) => ({ ...g, conditions: [...g.conditions].sort((a, b) => a.order - b.order) })),
      clinics: [...d.clinics].sort((a, b) => a.order - b.order),
    };
  });
});

export async function getDoctor(slug: string): Promise<Doctor | undefined> {
  return (await getDoctors()).find((d) => d.slug === slug);
}

export const getDepartments = cache(async (): Promise<Department[]> => {
  const [records, doctors, photos] = await Promise.all([readCollection('departments'), getDoctors(), getPhotos()]);
  return active(records).map((d) => ({
    ...d,
    photo: photos.get(d.photo) ?? PLACEHOLDER,
    doctors: d.doctors.map((id) => doctors.find((doc) => doc.id === id)).filter((x): x is Doctor => Boolean(x)),
    services: [...d.services].sort((a, b) => a.order - b.order),
    faqs: [...d.faqs].sort((a, b) => a.order - b.order),
  }));
});

export async function getDepartment(slug: string): Promise<Department | undefined> {
  return (await getDepartments()).find((d) => d.slug === slug);
}
