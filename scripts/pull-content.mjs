#!/usr/bin/env node
// Downloads content from a CMS into /data before a build. Does nothing unless CONTENT_API_URL is set.
//
// The CMS (or a small adapter in front of it) must answer these URLs with exactly the JSON shape of the
// matching file in /data:
//   ${CONTENT_API_URL}/settings/site        -> data/settings/site.json
//   ${CONTENT_API_URL}/collections/doctors  -> data/collections/doctors.json
//   ${CONTENT_API_URL}/pages/home           -> data/pages/home.json
//   … one URL per file listed below.
// Optional: CONTENT_API_TOKEN is sent as a Bearer token.
// After pulling, scripts/validate-content.mjs checks everything before Next.js builds.

import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.CONTENT_API_URL?.replace(/\/$/, '');
if (!BASE) {
  console.log('Content: using the files in /data (CONTENT_API_URL not set).');
  process.exit(0);
}

const DATA = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const FILES = [
  'settings/site',
  'settings/labels',
  'settings/story',
  'collections/departments',
  'collections/doctors',
  'collections/faqs',
  'collections/photos',
  'collections/audiences',
  'collections/goals',
  'collections/standards',
  'collections/team-roles',
  'collections/visit-steps',
  'collections/checklist',
  'pages/home',
  'pages/about',
  'pages/departments',
  'pages/department',
  'pages/doctors',
  'pages/doctor',
  'pages/patient-guide',
  'pages/contact',
  'pages/privacy',
  'pages/not-found',
];

const headers = process.env.CONTENT_API_TOKEN ? { Authorization: `Bearer ${process.env.CONTENT_API_TOKEN}` } : {};

for (const name of FILES) {
  const res = await fetch(`${BASE}/${name}`, { headers });
  if (!res.ok) {
    console.error(`Content: ${name} returned ${res.status}. Build stopped.`);
    process.exit(1);
  }
  const json = await res.json();
  mkdirSync(dirname(join(DATA, `${name}.json`)), { recursive: true });
  writeFileSync(join(DATA, `${name}.json`), JSON.stringify(json, null, 2) + '\n');
}
console.log(`Content: pulled ${FILES.length} files from ${BASE}.`);
