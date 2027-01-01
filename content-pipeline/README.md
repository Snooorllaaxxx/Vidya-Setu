# Learning pack workflow

The model runs on the content creator's computer. Students download only the
compressed lesson and need no model, API key or continuous connection.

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

## 2. Run a small model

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
