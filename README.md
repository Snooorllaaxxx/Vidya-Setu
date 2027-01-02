# Vidya Setu

Vidya Setu is an offline-first rural K–12 learning prototype with structured courses, teaching-hub demonstrations and per-login session resume.

## Features

- Eleven visual concept topics across mathematics, science, English and digital safety
- Three structured courses with weighted progress and local nomination demonstrations
- Teaching-hub planning, audience filters, invitation drafts and local status tracking
- Per-login task and quiz resume on the current device
- Rule-based adaptive quizzes, randomized mathematics questions and progressive hints
- English, Hindi and Kannada interface and concept translations, with browser read-aloud where supported
- Shared-device profiles, XP, weekly goals and date-based review reminders
- Downloadable local topic snapshots and an offline application shell
- Retryable anonymous practice-summary sync to Supabase
- Weekly aggregate analytics, a copyable educator digest, a local roster and CSV export
- Downloadable, compressed learning packs with local theory, revision cards and practice
- On-demand cloud Qwen drafting, learning priorities and mixed-topic review
- Draft English, Hindi and Kannada packs for eight topics, including Grades 4, 6 and 7
- A local educator review desk with exportable decisions and a pilot checklist
- Device-level school summaries and paired delayed-practice comparisons

Profiles, names, proposals, nominations, teacher orders and the roster stay in browser storage. The nomination and hub screens are demonstrations and do not submit to government or contact teachers. Login IDs select local example sessions. Supabase receives anonymous practice summaries and supplies curriculum, course and venue reference data. School reports use local profiles on the current device. Quiz text in the main catalog and some interface labels remain English. Downloadable packs include translated lessons and questions. Read-aloud voice availability depends on the browser and device.

## Run locally

Install Node.js 22 or newer. No package installation is required.

1. Copy `.env.example` to `.env.local`.
2. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for the Vidya Setu Supabase project.
3. Run `npm start` or `node --env-file-if-exists=.env.local server.mjs`.
4. Open http://localhost:3000.

The app can open without database configuration using bundled content. Sync remains queued until the database is available. Offline shell caching requires a successful initial visit on HTTPS or localhost. The offline toggle also supports demonstrating the workflow while connected.

## Database

Versioned SQL is in `supabase/migrations`. The first migration creates the topic catalog and anonymous practice-event tables. The second seeds five topics. The third normalizes subjects, concept cards, glossary terms and fixed quiz questions. The fourth adds three topics, courses, ordered course-topic links and a hub-venue directory. These migrations were applied to the connected VidyaSetu project.

The fifth migration adds plant parts, ratios and percentages with cards, glossary terms and six fixed questions per topic. The curriculum tables use PostgreSQL identity sequences for their primary keys. Topics reference subjects, and cards, glossary terms and questions reference topics. The catalog endpoint assembles its response from these records. The program-directory endpoint reads course and venue reference data. Topic metadata remains in `vidya_set_catalog`. Some math questions are generated in the browser.

For another Supabase project, apply the migrations in filename order using the Supabase migration workflow. Keep the application environment values outside the repository. The catalog contains the complete card and question content. Randomized math generators run locally.

## Learning packs and educator tools

### Interface design

The responsive interface adapts the visual direction of the
[Modern, Clean SaaS Company Figma Community site](https://www.figma.com/site/PLBHgau1mXj3wfTJdBxPQX/Modern--Clean-SaaS-Company--Community-).
The education-specific layouts use a sky-to-cream introduction, editorial
headings, bordered workspace cards and yellow accents. Styles live in
`public/saas-theme.css` and landing content in `public/landing-design.js`.
The public reference was viewed in Figma’s site editor. The implementation
is an adaptation to Vidya Setu’s workflows.

### Newton’s laws demonstration

Open Student App → Learn and select **Newton’s Laws of Motion (Grade 9)**.
Use the three law buttons to switch diagrams. On the second law, adjust mass
and net force to see the calculated acceleration. Select Quiz for adaptive
practice. English, Hindi and Kannada draft ZIPs are available under Offline
Packs. Download a pack while connected to study it later.

The lesson uses the NASA Glenn explanation as a reference. The calculator
shows theoretical values for constant mass and net force. The lesson and
translations await independent teacher review. Rebuild the ZIPs with
`node content-pipeline/build-motion.mjs`.

Open Student App → Offline Packs to download a ZIP, study its extracted content offline and practise. The multilingual packs are original drafts, awaiting independent teacher review. A successful first online visit is required to cache the application shell.

Open Educator → Content review desk to inspect a pack, record checks and export review decisions. Import the exported JSON on another device or record it in the repository with `node content-pipeline/record-reviews.mjs exported-reviews.json`. This ledger does not verify reviewer identity or automatically publish content. School reports and delayed-practice pairs use local history and are not a controlled measure of learning gains. See [the pilot guide](content-pipeline/PILOT-AND-PARTNERS.md) for a proposed field process.

Regenerate the original multilingual packs with `node content-pipeline/build-multilingual.mjs` from the app directory. Python 3 is required for ZIP creation. Increase the pack version when changing published content. Cloud batch definitions are tracked in `content-pipeline/cloud-jobs.json`. A new enabled batch ID runs during the Vercel build and saves its draft artifact. Existing completed batches are reused. See the [pipeline guide](content-pipeline/README.md) for operational details.

## Tests

The Grade 5 English fractions, water cycle, village shop mathematics, field
geometry and English agreement prototypes are available under Student App →
Offline Packs. Each ZIP is about 1 KB and
extracts the lesson into IndexedDB. After the initial
online visit, the cached app and downloaded lesson can be used offline. Three-question
practice updates local progress and queues an anonymous Supabase summary for sync.
The packs are drafts awaiting independent teacher review.

See [the content pipeline guide](content-pipeline/README.md) to fetch permitted
sources, run a local model, review a draft and build additional packs.

Run `npm test` or `node --test tests/*.test.js`. The tests cover review dates, weekly resets, generated questions and API behavior using a mocked database. For an end-to-end check, complete a quiz, inspect the summary, and open the educator view. Toggle offline mode to check queued sync.

## Deploy on Vercel

Import this repository as a Vercel project. The included `vercel.json` serves `public` and the functions under `api`. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the production and preview environments, then deploy. The local development server is not used by Vercel.

## Project layout

- `public/` contains the interface, learning logic and offline shell.
- `api/` contains the catalog, program directory, practice-sync and weekly-summary endpoints.
- `lib/` contains the database request helper and relational catalog assembly.
- `supabase/migrations/` contains schema and curriculum changes.
- `tests/` contains the Node.js test suite.
- `content-pipeline/` contains source import, generation, review and ZIP build tools.
