# Site content

Every word, list and photo on the website lives in this folder. Pages hold no content of their own: they ask the
content API (`lib/api/`) for data and render what comes back. The content model (every field of every file) is
defined in [`lib/api/types.ts`](../lib/api/types.ts). That file is the blueprint to copy when setting up a CMS.

```
data/
  settings/      one-of-a-kind, site-wide documents
    site.json      name, address, phone, WhatsApp, emergency number, menus, social links,
                   pre-written WhatsApp messages, default call-to-action, SEO defaults, legal date
    labels.json    small interface wording: button text, "Who is in today", filters, footer headings …
    story.json     mission, vision
  collections/   lists of things; each item has id, enabled, order
    departments.json   each department, its services, questions and lead doctors → /departments/<slug>/
    doctors.json       each doctor, clinics, schedule, conditions treated        → /doctors/<slug>/
    faqs.json          general questions (showOnHome also puts one on the homepage)
    photos.json        every photo the site uses, by id
    audiences.json     Women / Children / Adults filters
    goals.json         "What we work towards"
    standards.json     "What you can expect, every visit"
    team-roles.json    Consultants, Nursing & delivery, …
    visit-steps.json   the booking steps
    checklist.json     "What to bring"
  pages/         the wording of each page (headings, intros, section text, SEO title and description)
    home, about, departments, department (shared by every department page), doctors,
    doctor (shared by every doctor profile), patient-guide, contact, privacy, not-found
```

## Rules every file follows

| Rule | Example |
|---|---|
| Every item in a list has `id`, `enabled` and `order` | `{ "id": "fever", "enabled": true, "order": 1, … }` |
| `id` is lowercase words joined by hyphens, and never changes | `well-baby-nursery` |
| Things with their own page also have `slug` (the URL), equal to `id` | `/departments/well-baby-nursery/` |
| Links between things use the other item's `id` | doctor `"department": "general-medicine"`, department `"doctors": ["dr-hasan-aziz"]`, `"photo": "stethoscope"` |
| Text can use placeholders, filled in by the site | `{phone}`, `{emergency}`, `{hospital}`, `{address}`, `{landmark}`, `{city}` … |
| Long text (Privacy page) supports `**bold**` and `[link text](url)` | |
| Times are 24-hour `HH:MM`, weekdays are numbers (0 = Sunday … 6 = Saturday) | `"from": "17:00"` |

## Turn something off

Set `"enabled": false`. It disappears everywhere on the next build: menus, homepage, lists, footer, its own page
(which then returns "page not found"), structured data and the sitemap. A disabled doctor also leaves their
department page and "Who is in today". A disabled department hides the homepage feature that points to it.

## Change the order

Change the `order` numbers. Lower numbers come first.

## Add something

- **Department:** copy an entry in `collections/departments.json`. Give it a new `id` and the same `slug`, pick a
  `photo` id from `photos.json`, and list its doctors' ids in `doctors`.
- **Doctor:** copy an entry in `collections/doctors.json`. Put the portrait in `public/images/doctors/`, add it to
  `photos.json`, then set the doctor's `photo` and `department`. Add the doctor's id to that department's `doctors`.
- **Photo:** add an entry to `collections/photos.json`. Use a path such as `/images/team/x.jpg` for files in `public/`.
  Set `"stock": false` for Dua's own photos, and `focus` (for example `"50% 25%"`) to keep faces in frame.
- **Question, goal, standard, step, checklist item:** add an entry to the matching collection.

## Check your changes

```
npm run check:content
```

This also runs automatically before every build, and stops the build on mistakes: a duplicate `id`, a doctor
pointing at a department that doesn't exist, a missing photo file, a wrong time format, an unknown icon.
It also warns about photos nobody uses and lists the placeholder stock photos still on the site.

## Moving to a CMS

1. Create one CMS model per file, with the fields in `lib/api/types.ts`: settings and pages as single documents
   ("singletons"), collections as repeatable entries with `id`, `enabled` and `order`.
2. Import the current JSON files as the starting content.
3. Expose each file at `${CONTENT_API_URL}/<folder>/<name>`, for example `/collections/doctors`, returning the same JSON shape.
4. Set `CONTENT_API_URL` (and `CONTENT_API_TOKEN` if needed) in Vercel, and point the CMS "publish" webhook at a Vercel deploy hook.

Each build then pulls the CMS content into this folder (`scripts/pull-content.mjs`), checks it, and builds.
The pages and components don't change.
