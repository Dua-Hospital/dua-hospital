// Content model. Every JSON file in /data matches one of these shapes, and a CMS would use the same models.
//
// Conventions
// - Collection items (and list items inside pages/settings that editors manage) carry `id`, `enabled`, `order`.
// - Items with their own page also carry `slug` (the URL part). For departments and doctors, id === slug.
// - References point to another item's `id`: a doctor's `department`, a department's `doctors` and `photo`.
// - Text may contain {placeholders}, filled in by the site (see lib/text.ts).

/* ---------- shared ---------- */

export interface Entry {
  id: string;
  enabled: boolean;
  /** Position in lists, ascending. */
  order: number;
}

export interface Seo {
  title: string;
  description: string;
}

export interface Link {
  label: string;
  href: string;
}

export interface LinkEntry extends Entry, Link {}

export interface SectionCopy {
  label: string;
  title: string;
  text?: string;
}

/** A WhatsApp CTA: button label and which message from settings/site.json `whatsappMessages` to pre-fill. */
export interface WhatsAppCta {
  label: string;
  whatsappMessage: keyof SiteSettings['whatsappMessages'];
}

/* ---------- settings (singletons) ---------- */

export interface SocialLink extends Entry {
  platform: 'facebook' | 'instagram' | 'youtube' | 'tiktok';
  label: string;
  url: string;
}

export interface NavItem extends LinkEntry {
  /** Show the departments mega menu under this item. */
  megaMenu?: boolean;
}

export interface SiteSettings {
  name: string;
  tagline: string;
  description: string;
  url: string;
  locale: string;
  address: {
    full: string;
    street: string;
    short: string;
    area: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
    landmark: string;
    mapsQuery: string;
  };
  /** Bookings are on WhatsApp only. `whatsapp` is digits with country code; `whatsappDisplay` is how the number is shown. */
  contact: { whatsapp: string; whatsappDisplay: string; emergencyNumber: string };
  hours: { building: string; clinicDays: string; operations: string; holidayNote: string; summerMonths: number[] };
  announcement: { enabled: boolean; text: string; highlight: string };
  social: { handle: string; links: SocialLink[] };
  navigation: { main: NavItem[]; footer: LinkEntry[] };
  whatsappMessages: {
    default: string;
    notSure: string;
    notSureDepartment: string;
    department: string;
    doctor: string;
    delivery: string;
  };
  cta: { title: string; text: string };
  seo: { titleTemplate: string; defaultTitle: string; medicalSpecialties: string[]; themeColor: string };
  legal: { lastUpdated: string };
}

export interface Story {
  mission: string;
  /** Part of the mission shown in the accent colour. */
  missionHighlight: string;
  vision: string;
}

/* ---------- collections ---------- */

export interface Photo extends Entry {
  /** Absolute URL, or a path in /public such as /images/team/x.jpg. */
  src: string;
  alt: string;
  /** true = placeholder stock photo, to be replaced by Dua's own photography. */
  stock: boolean;
  /** Focal point kept in view when a frame crops the photo (CSS object-position), e.g. "50% 25%". */
  focus?: string;
}

export interface Audience extends Entry {
  /** One of: women, children, adults. Used in links such as /departments/#women. */
  id: AudienceId;
  label: string;
  line: string;
}
export type AudienceId = 'women' | 'children' | 'adults';

export interface TitledEntry extends Entry {
  title: string;
  text: string;
}

export interface Standard extends TitledEntry {
  /** Icon name from components/Icon.tsx. */
  icon: string;
}

export interface ChecklistItem extends Entry {
  text: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface FaqEntry extends Entry, Faq {
  /** Also show in the homepage questions. */
  showOnHome: boolean;
}

export interface Service {
  id: string;
  order: number;
  name: string;
  detail: string;
}

export interface DepartmentFaq extends Faq {
  id: string;
  order: number;
}

/** A department as stored. */
export interface DepartmentRecord extends Entry {
  slug: string;
  name: string;
  summary: string;
  intro: string;
  audiences: AudienceId[];
  /** Photo id. */
  photo: string;
  services: Service[];
  /** Lead doctor ids. Disabled doctors are left out automatically. */
  doctors: string[];
  team?: string;
  faqs: DepartmentFaq[];
  seo: Seo;
}

export interface Condition {
  id: string;
  order: number;
  name: string;
  detail: string;
}

export interface ConditionGroup {
  id: string;
  order: number;
  name: string;
  conditions: Condition[];
}

export interface Clinic {
  id: string;
  order: number;
  place: string;
  address: string;
  mapsQuery: string;
  days: string;
  hours: { type: 'seasonal'; winter: string; summer: string } | { type: 'fixed'; label: string; text: string };
}

export interface TimeWindow {
  /** 24h "HH:MM". */
  from: string;
  to: string;
}

/** A doctor as stored. */
export interface DoctorRecord extends Entry {
  slug: string;
  name: string;
  /** Position, e.g. "Owner & CEO, Dua Hospital". */
  title: string;
  specialty: string;
  credentials: string;
  qualifications: string[];
  bio: string;
  /** Department id. */
  department: string;
  /** Photo id. */
  photo: string;
  /** Bookings for every doctor go through the hospital WhatsApp (settings/site.json contact). */
  contact: { website: string };
  social: { id: string; order: number; platform: string; label: string; url: string }[];
  conditionGroups: ConditionGroup[];
  clinics: Clinic[];
  /** Clinic at Dua Hospital, for "Who is in today". Weekdays: 0 = Sunday … 6 = Saturday. */
  schedule: { weekdays: number[]; winter: TimeWindow; summer: TimeWindow };
}

/* ---------- resolved shapes (what pages receive) ---------- */

export interface Doctor extends Omit<DoctorRecord, 'photo' | 'department'> {
  photo: Photo;
  department: { id: string; slug: string; name: string } | null;
}

export interface Department extends Omit<DepartmentRecord, 'photo' | 'doctors'> {
  photo: Photo;
  doctors: Doctor[];
}

/* ---------- pages ---------- */

export interface Hero {
  label?: string;
  title: string;
  lede: string;
  /** Photo id. */
  photo?: string;
  secondaryCta?: Link;
}

export interface HomePage {
  seo: Seo;
  hero: {
    titleLines: string[];
    titleAccent: string;
    lede: string;
    photo: string;
    secondaryCta: Link;
    facts: (Entry & { icon: string; title: string; detail: string })[];
  };
  audienceLinks: { label: string; itemTitle: string };
  mission: { label: string; prefix: string; visionTitle: string; goalsTitle: string };
  departments: SectionCopy;
  featured: {
    enabled: boolean;
    /** Department id; the section hides if that department is disabled. */
    department: string;
    photo: string;
    label: string;
    title: string;
    text: string;
    points: (Entry & { strong: string; text: string })[];
    cta: WhatsAppCta;
    link: { label: string };
  };
  standards: SectionCopy;
  team: SectionCopy & { photos: string[]; consultantsTitle: string };
  visit: SectionCopy & { booking: { title: string; text: string } };
  faqs: { label: string; title: string; more: string; moreLink: Link };
}

export interface AboutPage {
  seo: Seo;
  hero: Hero & { photo: string; secondaryCta: Link };
  mission: { label: string; visionTitle: string; goalsTitle: string };
  departments: { label: string; title: string; textOne: string; textMany: string };
  standards: SectionCopy;
  team: SectionCopy & { photos: string[]; leadershipTitle: string };
}

export interface DepartmentsPage {
  seo: Seo;
  hero: Hero & { cta: WhatsAppCta };
  browse: SectionCopy;
  cta: { title: string; text: string };
}

export interface DepartmentTemplate {
  hero: { label: string; cta: string };
  services: SectionCopy;
  conditions: SectionCopy;
  careTeam: {
    label: string;
    titleOne: string;
    titleMany: string;
    titleNone: string;
    timings: string;
    winterSuffix: string;
    teamTitle: string;
    noDoctorTitle: string;
    noDoctorText: string;
  };
  faqs: { label: string; title: string };
  related: SectionCopy;
}

export interface DoctorsPage {
  seo: Seo;
  hero: Hero;
  today: SectionCopy;
  cta: { title: string; text: string };
}

export interface DoctorTemplate {
  seo: Seo;
  breadcrumb: string;
  aboutTitle: string;
  clinicsTitle: string;
  qualificationsTitle: string;
  conditionsTitle: string;
  conditionsNote: string;
  followTitle: string;
  cta: { title: string; text: string };
}

export interface PatientGuidePage {
  seo: Seo;
  hero: Hero & { photo: string };
  booking: SectionCopy;
  checklist: SectionCopy;
  emergency: { enabled: boolean; title: string; text: string; button: string };
  faqs: { label: string; title: string };
}

export interface ContactPage {
  seo: Seo;
  hero: Hero & { photo: string };
  ways: (TitledEntry & { icon: string })[];
  follow: { enabled: boolean; title: string; text: string };
}

export type LegalBlock = { type: 'paragraph'; text: string } | { type: 'list'; items: string[] };

export interface PrivacyPage {
  seo: Seo;
  title: string;
  updatedLabel: string;
  notices: (Entry & { text: string })[];
  sections: (Entry & { heading: string; blocks: LegalBlock[] })[];
  backLink: Link;
}

export interface NotFoundPage {
  title: string;
  text: string;
  links: LinkEntry[];
  cta: string;
}

export interface Pages {
  home: HomePage;
  about: AboutPage;
  departments: DepartmentsPage;
  department: DepartmentTemplate;
  doctors: DoctorsPage;
  doctor: DoctorTemplate;
  'patient-guide': PatientGuidePage;
  contact: ContactPage;
  privacy: PrivacyPage;
  'not-found': NotFoundPage;
}
