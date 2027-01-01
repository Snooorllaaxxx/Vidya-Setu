# Learning pack workflow

Content generation can run on demand in the Vercel build through AI Gateway.
Students download only compressed lessons and need no model or continuous
connection. The local workflow below remains available as an optional tool.

## Cloud generation

The cloud job in `cloud-job.json` uses the free gateway model
`nvidia/nemotron-3.5-lightning-free`. The exact local Qwen 0.5B model is not
listed as a gateway chat model. The free model is a different model and its
provider may retain prompts and responses. Use public or original content only.
Availability and pricing can change. The build checks the live catalog and
stops if the selected model is not listed as free.

The first cloud trial returned HTTP 403 because the Vercel team requires a
payment method to use free AI Gateway credits. Generation is paused until
the team has access. The website continues serving its existing packs.
Adding a payment method or changing billing requires the account owner's
decision. The Vercel AI Gateway dashboard is at
https://vercel.com/idt-vdsetu/~/ai-gateway?modal=add-credit-card.

Once Gateway access is available, request a draft by setting the job to enabled with a new ID, source file and model,
then deploy through the connected Vercel project. The build uses the project's
Vercel OIDC token or an AI Gateway key configured in the build environment.
It writes a draft to `public/cloud-drafts/<id>.json`. The draft is outside the
student pack catalog. Commit the generated artifact after reviewing it so
later builds skip the same job. Set `enabled` to false to pause generation.
Use a new ID for each new draft.

Review all generated facts and answers before building a student pack.
No local model process is needed for this workflow.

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

## 2. Optional local generation

The prototype was generated with [Qwen2.5-0.5B-Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF)
using [llama.cpp](https://github.com/ggml-org/llama.cpp). The Q4_K_M model is
about 491 MB. Obtain the runtime and model separately. They are not included
in the website or repository.

The current English prototypes cover fractions, the water cycle and village
shop mathematics. Each has an original source, a preserved model draft and
an edited lesson. See `drafts/REVIEW.md` for corrections and review status.

```powershell
llama-server --model C:\models\qwen2.5-0.5b-instruct-q4_k_m.gguf --host 127.0.0.1 --port 8087 --ctx-size 4096
```

In a second terminal

```powershell
$env:LLM_BASE_URL = "http://127.0.0.1:8087/v1"
$env:LLM_MODEL = "local-qwen"
$env:LLM_JSON_SCHEMA = "1"
node content-pipeline/generate.mjs content-pipeline/sources/fractions-en.txt draft.json
```

The generator also accepts an OpenAI-compatible endpoint through
`LLM_BASE_URL`, `LLM_MODEL` and optionally `LLM_API_KEY`. Enable
`LLM_JSON_SCHEMA` only when the endpoint supports that response format.
The generated raw response is saved beside the draft. Invalid JSON or lesson
structure stops the workflow.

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
