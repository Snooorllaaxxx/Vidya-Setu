# Vidya Setu

Vidya Setu is a lightweight, offline-first learning prototype for rural K–12 learners. It preserves the original high-contrast interface and adds a Supabase curriculum catalog and anonymous practice-summary sync.

## Features

- Five visual concept cards across mathematics, science, English and digital safety
- Rule-based adaptive quizzes, randomized mathematics questions and progressive hints
- English, Hindi and Kannada interface and concept translations, with browser read-aloud where supported
- Shared-device profiles, XP, weekly goals and date-based review reminders
- Downloadable local topic snapshots and an offline application shell
- Retryable anonymous practice-summary sync to Supabase
- Weekly aggregate analytics, a copyable educator digest, a local roster and CSV export

Profiles, names, goals and the roster stay in browser storage on the device. Supabase receives only a random attempt ID, topic and score. Analytics combine connected devices and do not distinguish schools. The initial profiles and roster are sample data. Institutional verification and cross-device profile sharing are outside this prototype. Quiz text and some interface labels remain English. Read-aloud voice availability depends on the browser and device.

## Run locally

Install Node.js 22 or newer. No package installation is required.

1. Copy `.env.example` to `.env.local`.
2. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for the Vidya Setu Supabase project.
3. Run `npm start` or `node --env-file-if-exists=.env.local server.mjs`.
4. Open http://localhost:3000.

The app can open without database configuration using bundled content. Sync remains queued until the database is available. Offline shell caching requires a successful initial visit on HTTPS or localhost. The offline toggle also supports demonstrating the workflow while connected.

## Database

Versioned SQL is in `supabase/migrations`. The first migration creates the topic catalog and anonymous practice-event tables. The second seeds five topics. The third normalizes subjects, concept cards, glossary terms and fixed quiz questions into related tables. All three were applied to the connected VidyaSetu project.

The new tables use PostgreSQL identity sequences for their primary keys. Topics reference subjects, and cards, glossary terms and questions reference topics. The catalog endpoint assembles its response from these records. Edit the related records to change card text, glossary entries or fixed questions. Topic metadata remains in `vidya_set_catalog`. Math questions are generated in the browser.

For another Supabase project, apply the migrations in filename order using the Supabase migration workflow. Keep the application environment values outside the repository. The catalog contains the complete card and question content. Randomized math generators run locally.

## Tests

Run `npm test` or `node --test tests/*.test.js`. The tests cover review dates, weekly resets, generated questions and API behavior using a mocked database. For an end-to-end check, complete a quiz, inspect the summary, and open the educator view. Toggle offline mode to check queued sync.

## Deploy on Vercel

Import this repository as a Vercel project. The included `vercel.json` serves `public` and the functions under `api`. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the production and preview environments, then deploy. The local development server is not used by Vercel.

## Project layout

- `public/` contains the interface, learning logic and offline shell.
- `api/` contains the catalog, practice-sync and weekly-summary endpoints.
- `lib/` contains the database request helper and relational catalog assembly.
- `supabase/migrations/` contains schema and curriculum changes.
- `tests/` contains the Node.js test suite.
