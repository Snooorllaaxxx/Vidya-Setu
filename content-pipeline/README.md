# Learning pack workflow

The current library includes original English, Hindi and Kannada drafts for
eight topics. Regenerate these with `node content-pipeline/build-multilingual.mjs`.
Review translations with fluent teachers. The educator review desk exports
decisions that can be recorded with
`node content-pipeline/record-reviews.mjs exported-reviews.json`. The ledger
matches pack IDs and versions and does not automatically publish approvals.
See [the field pilot guide](PILOT-AND-PARTNERS.md).

Content generation runs on demand on the Vercel build machine. Students
download only compressed lessons and need no model or continuous connection.

## Cloud generation

The build downloads the public project catalog, adds original lesson text
and fetches the configured OpenStax reference excerpts. It runs the pinned
quantized Qwen model using Transformers.js on the build machine. Reference
attribution is recorded in the output. No Gateway key or local model is needed.
The earlier Gateway trial returned 403 and is no longer used.

Add a job file to `cloud-jobs.json` and set `enabled` to request a batch.
Use a new ID for a new batch and optionally specify `topicIds`. New generation
runs only on Vercel. The build writes `public/cloud-drafts/<id>.json` with its status,
source material, focus objectives and draft explanations. A failed batch
leaves the existing student site available. Check the status before using
the output. The model cache stays outside the website output.

The first batch completed on Vercel. Its drafts contain errors and are pending
review. The health explanation is withheld. See
[cloud batch review](drafts/CLOUD-REVIEW.md). Two source-based, corrected
draft packs cover field geometry and English agreement.

An optional `artifactUrl` reuses a completed published batch on later builds.
Preserve the generated artifact in the repository when maintaining an archive.
Set `enabled` to false
to pause the job. Review every explanation and reference before creating
student packs. See [learning design](LEARNING-DESIGN.md) for the prioritization
and practice methods.

## 1. Select a source

Use original, openly licensed or otherwise permitted textbook sections and
question banks. Record the title, URL, license and required attribution. Check
individual figures and third-party material separately. The included fractions
source is original project content.

To import a text or HTML page on Windows, run the following from the repo root.

```powershell
node content-pipeline/fetch-source.mjs "https://openstax.org/books/prealgebra-2e/pages/4-1-visualize-fractions" section.txt "OpenStax Prealgebra 2e, section 4.1" "CC BY 4.0, OpenStax"
```

This saves the extracted text and a `.source.json` attribution file. Inspect
the text for navigation, missing equations and formatting before using it.
For PDFs or scanned books, extract and check the relevant section first.

## 2. Inspect the generated batch

The English prototypes cover fractions, the water cycle and village shop
mathematics. Each has an original source, a preserved model draft and an
edited lesson. See `drafts/REVIEW.md` for corrections and review status.
The cloud batch produces draft explanations for eligible catalog topics.
It does not automatically publish them to the student library.

## 3. Review the content

Check every fact, answer, explanation, translation and age-appropriate example
against the source. The small model produced incorrect fraction answers in the
first run. The original output and the corrected sample are in `drafts/`.
Independent teacher review is still pending. Keep the manifest status as
`draft` until an actual reviewer has approved it. A reviewed manifest requires
a reviewer name or identifier.

## 4. Build and publish a pack

Create a manifest based on `sources/fractions-manifest.json`. Give each
topic-language pack a unique ID, increment its version when publishing changes,
and use an existing catalog topic ID for progress sync. Copy the source
attribution into the manifest. The build requires Python 3 and Node.js 22+.

```powershell
node content-pipeline/build.mjs content-pipeline/sources/fractions-manifest.json content-pipeline/drafts/fractions-edited.json
node --test tests/*.test.js
```

The build writes a compressed ZIP and updates `public/packs/index.json`.
Lessons support 3–30 questions. Each practice session samples three questions
from the bank. Commit the ZIP and index with the reviewed source and deploy
the site. The current sample is English only. Hindi and Kannada packs can be
added after language review.

## 5. Verify on a device

Visit Student App → Offline Packs while online, download the ZIP, open it and
complete practice. Disconnect, reopen the app and study the downloaded pack.
Reconnect to retry queued summaries. Initial shell caching requires HTTPS or
localhost. Browser storage may be cleared by the device. Supabase receives
anonymous scores through the existing practice endpoint. The lesson content
and model are not sent to Supabase.
