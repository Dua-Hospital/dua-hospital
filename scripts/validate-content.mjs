#!/usr/bin/env node
// Checks the content in /data before every build (`npm run build` runs it first; `npm run check:content` runs it alone).
// Errors stop the build. Warnings are printed and the build continues.
//
// It checks that:
// - every collection item has a unique `id`, an `enabled` true/false and a numeric `order`
// - departments and doctors have a URL-safe `slug` equal to their `id`
// - every reference points at something that exists: photos, doctors, departments, audiences
// - page files reference real photos, departments and WhatsApp messages
// - clinic times are 24h "HH:MM" and weekdays are 0–6
// - icons exist in components/Icon.tsx

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'data');

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

function load(rel) {
  const file = join(DATA, rel);
  if (!existsSync(file)) {
    err(rel, 'file is missing');
    return null;
  }
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    err(rel, `is not valid JSON (${e.message})`);
    return null;
  }
}

const COLLECTIONS = ['departments', 'doctors', 'faqs', 'photos', 'audiences', 'goals', 'standards', 'team-roles', 'visit-steps', 'checklist'];
const PAGES = ['home', 'about', 'departments', 'department', 'doctors', 'doctor', 'patient-guide', 'contact', 'privacy', 'not-found'];

const site = load('settings/site.json');
load('settings/labels.json');
load('settings/story.json');
const col = Object.fromEntries(COLLECTIONS.map((n) => [n, load(`collections/${n}.json`) ?? []]));
const pages = Object.fromEntries(PAGES.map((n) => [n, load(`pages/${n}.json`) ?? {}]));

const iconSource = readFileSync(join(ROOT, 'components/Icon.tsx'), 'utf8');
const ICONS = new Set([...iconSource.matchAll(/^\s{2}(\w+): /gm)].map((m) => m[1]));

/* ---------- entry shape ---------- */

function checkEntries(where, items, { routable = false } = {}) {
  if (!Array.isArray(items)) return err(where, 'must be a list');
  const ids = new Set();
  items.forEach((it, i) => {
    const at = `${where}[${i}]${it?.id ? ` "${it.id}"` : ''}`;
    if (!it || typeof it !== 'object') return err(at, 'must be an object');
    if (typeof it.id !== 'string' || !it.id) err(at, 'needs an "id"');
    else if (ids.has(it.id)) err(at, `duplicate id "${it.id}"`);
    else ids.add(it.id);
    if (typeof it.enabled !== 'boolean') err(at, '"enabled" must be true or false');
    if (typeof it.order !== 'number') err(at, '"order" must be a number');
    if (routable) {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(it.slug ?? '')) err(at, `"slug" must be lowercase words joined by hyphens (got "${it.slug}")`);
      if (it.slug !== it.id) err(at, `"slug" and "id" must match ("${it.slug}" vs "${it.id}")`);
    }
    if ('icon' in it && !ICONS.has(it.icon)) err(at, `unknown icon "${it.icon}". Available: ${[...ICONS].join(', ')}`);
  });
}

for (const n of COLLECTIONS) checkEntries(`collections/${n}`, col[n], { routable: n === 'departments' || n === 'doctors' });
if (site) {
  checkEntries('settings/site social.links', site.social?.links ?? []);
  checkEntries('settings/site navigation.main', site.navigation?.main ?? []);
  checkEntries('settings/site navigation.footer', site.navigation?.footer ?? []);
}

/* ---------- references ---------- */

const ids = (n) => new Set(col[n].map((x) => x.id));
const enabledIds = (n) => new Set(col[n].filter((x) => x.enabled).map((x) => x.id));
const PHOTOS = ids('photos');
const PHOTOS_ON = enabledIds('photos');
const DOCTORS = ids('doctors');
const DEPARTMENTS = ids('departments');
const AUDIENCES = ids('audiences');
const usedPhotos = new Set();

function photoRef(where, id) {
  if (!id) return;
  usedPhotos.add(id);
  if (!PHOTOS.has(id)) err(where, `photo "${id}" does not exist in collections/photos.json`);
  else if (!PHOTOS_ON.has(id)) warn(where, `photo "${id}" is disabled, so nothing will show`);
}

for (const d of col.departments) {
  const at = `collections/departments "${d.id}"`;
  photoRef(at, d.photo);
  for (const doc of d.doctors ?? []) if (!DOCTORS.has(doc)) err(at, `doctor "${doc}" does not exist in collections/doctors.json`);
  for (const a of d.audiences ?? []) if (!AUDIENCES.has(a)) err(at, `audience "${a}" does not exist in collections/audiences.json`);
  if (!d.seo?.title || !d.seo?.description) err(at, 'needs seo.title and seo.description');
  if (!d.services?.length) warn(at, 'has no services');
}

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
for (const d of col.doctors) {
  const at = `collections/doctors "${d.id}"`;
  photoRef(at, d.photo);
  if (!DEPARTMENTS.has(d.department)) err(at, `department "${d.department}" does not exist in collections/departments.json`);
  else if (!col.departments.find((x) => x.id === d.department)?.doctors?.includes(d.id))
    warn(at, `is not listed in the "doctors" of department "${d.department}", so it won't show on that department page`);
  const s = d.schedule ?? {};
  if (!Array.isArray(s.weekdays) || s.weekdays.some((n) => !Number.isInteger(n) || n < 0 || n > 6)) err(at, 'schedule.weekdays must be numbers 0 (Sunday) to 6 (Saturday)');
  for (const season of ['winter', 'summer']) {
    if (!HHMM.test(s[season]?.from ?? '') || !HHMM.test(s[season]?.to ?? '')) err(at, `schedule.${season} needs "from" and "to" as 24h HH:MM`);
  }
  for (const c of d.clinics ?? []) {
    if (!['seasonal', 'fixed'].includes(c.hours?.type)) err(`${at} clinic "${c.id}"`, 'hours.type must be "seasonal" or "fixed"');
  }
}

/* ---------- pages ---------- */

if (!/^\d{10,15}$/.test(site?.contact?.whatsapp ?? '')) err('settings/site contact.whatsapp', 'must be digits only, with country code (e.g. 923001234567)');
const MESSAGES = new Set(Object.keys(site?.whatsappMessages ?? {}));
const msgRef = (where, key) => key && !MESSAGES.has(key) && err(where, `WhatsApp message "${key}" does not exist in settings/site.json whatsappMessages`);

const { home, about } = pages;
photoRef('pages/home hero.photo', home.hero?.photo);
photoRef('pages/home featured.photo', home.featured?.photo);
(home.team?.photos ?? []).forEach((p) => photoRef('pages/home team.photos', p));
if (home.featured?.department && !DEPARTMENTS.has(home.featured.department)) err('pages/home featured.department', `department "${home.featured.department}" does not exist`);
msgRef('pages/home featured.cta', home.featured?.cta?.whatsappMessage);
for (const list of ['facts']) checkEntries(`pages/home hero.${list}`, home.hero?.[list] ?? []);
checkEntries('pages/home featured.points', home.featured?.points ?? []);
photoRef('pages/about hero.photo', about.hero?.photo);
(about.team?.photos ?? []).forEach((p) => photoRef('pages/about team.photos', p));
msgRef('pages/departments hero.cta', pages.departments.hero?.cta?.whatsappMessage);
photoRef('pages/patient-guide hero.photo', pages['patient-guide'].hero?.photo);
photoRef('pages/contact hero.photo', pages.contact.hero?.photo);
checkEntries('pages/contact ways', pages.contact.ways ?? []);
checkEntries('pages/privacy notices', pages.privacy.notices ?? []);
checkEntries('pages/privacy sections', pages.privacy.sections ?? []);
checkEntries('pages/not-found links', pages['not-found'].links ?? []);
usedPhotos.add('hero-care'); // header mega menu

/* ---------- photo files and housekeeping ---------- */

for (const p of col.photos) {
  if (p.src?.startsWith('/') && !existsSync(join(ROOT, 'public', p.src))) err(`collections/photos "${p.id}"`, `file public${p.src} does not exist`);
  if (!p.alt) warn(`collections/photos "${p.id}"`, 'has no alt text');
  if (p.enabled && !usedPhotos.has(p.id)) warn(`collections/photos "${p.id}"`, 'is not used anywhere');
}
const stock = col.photos.filter((p) => p.enabled && p.stock && usedPhotos.has(p.id)).map((p) => p.id);
if (stock.length) warn('photos', `${stock.length} placeholder stock photos still in use: ${stock.join(', ')}`);

/* ---------- report ---------- */

for (const w of warnings) console.warn(`  warn  ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`  ERROR ${e}`);
  console.error(`\nContent check failed: ${errors.length} error(s). Fix the files in /data and build again.`);
  process.exit(1);
}
console.log(`Content OK: ${COLLECTIONS.length} collections, ${PAGES.length} pages, ${warnings.length} warning(s).`);
