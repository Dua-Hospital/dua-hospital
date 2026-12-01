// Raw content, read from the JSON snapshot in /data.
//
// The site always builds from these files. To run the site from a CMS, set CONTENT_API_URL:
// `npm run build` then runs scripts/pull-content.mjs first, which downloads every collection, page and setting
// from the CMS into /data (same file names, same shapes), and scripts/validate-content.mjs, which stops the
// build if anything is missing or broken. Nothing here needs to change.

import story from '@/data/settings/story.json';

import departments from '@/data/collections/departments.json';
import doctors from '@/data/collections/doctors.json';
import faqs from '@/data/collections/faqs.json';
import photos from '@/data/collections/photos.json';
import audiences from '@/data/collections/audiences.json';
import goals from '@/data/collections/goals.json';
import standards from '@/data/collections/standards.json';
import teamRoles from '@/data/collections/team-roles.json';
import visitSteps from '@/data/collections/visit-steps.json';
import checklist from '@/data/collections/checklist.json';

import home from '@/data/pages/home.json';
import about from '@/data/pages/about.json';
import departmentsPage from '@/data/pages/departments.json';
import department from '@/data/pages/department.json';
import doctorsPage from '@/data/pages/doctors.json';
import doctor from '@/data/pages/doctor.json';
import patientGuide from '@/data/pages/patient-guide.json';
import contact from '@/data/pages/contact.json';
import privacy from '@/data/pages/privacy.json';
import notFound from '@/data/pages/not-found.json';

import type {
  Audience,
  ChecklistItem,
  DepartmentRecord,
  DoctorRecord,
  FaqEntry,
  Pages,
  Photo,
  Standard,
  Story,
  TitledEntry,
} from './types';

export const COLLECTIONS = {
  departments: departments as DepartmentRecord[],
  doctors: doctors as DoctorRecord[],
  faqs: faqs as FaqEntry[],
  photos: photos as Photo[],
  audiences: audiences as Audience[],
  goals: goals as TitledEntry[],
  standards: standards as Standard[],
  teamRoles: teamRoles as TitledEntry[],
  visitSteps: visitSteps as TitledEntry[],
  checklist: checklist as ChecklistItem[],
};

export type CollectionName = keyof typeof COLLECTIONS;

export const PAGES = {
  home,
  about,
  departments: departmentsPage,
  department,
  doctors: doctorsPage,
  doctor,
  'patient-guide': patientGuide,
  contact,
  privacy,
  'not-found': notFound,
} as unknown as Pages;

export const STORY = story as Story;

/** Read a collection. Async so a live API can replace this later without touching any page. */
export async function readCollection<K extends CollectionName>(name: K): Promise<(typeof COLLECTIONS)[K]> {
  return structuredClone(COLLECTIONS[name]);
}

export async function readPage<K extends keyof Pages>(name: K): Promise<Pages[K]> {
  return structuredClone(PAGES[name]);
}
