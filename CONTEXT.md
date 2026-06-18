# CONTEXT.md

This file documents the current state of the LinkedIn Post Assistant project — architecture, data flow, known constraints, and open work. Intended for future development sessions.

---

## What this app does

A single-page web application that generates ready-to-post LinkedIn drafts. The user describes a topic, sets four style regulators, optionally attaches an image, and clicks Generate. The backend composes a prompt from the inputs, sends it to the Claude API, and returns a structured post with a hook and hashtags.

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + TypeScript, scaffolded with Vite |
| Backend | Node.js + Express (plain JavaScript, ES modules) |
| AI | Anthropic Claude API via `@anthropic-ai/sdk` |
| API proxy | Corporate API proxy (URL configured via `ANTHROPIC_BASE_URL` in `.env`) |

---

## Project structure

```
practice_app/
├── package.json                  ← root convenience scripts only
├── .gitignore
├── CLAUDE.md
├── CONTEXT.md                    ← this file
├── regulator_buttons.txt         ← source of truth for regulator label names
├── frontend/                     ← Vite + React + TypeScript
│   ├── vite.config.ts            ← proxies /api → localhost:3001
│   └── src/
│       ├── types.ts              ← GenerateRequest, GenerateResponse interfaces
│       ├── App.tsx               ← top-level state: result, loading, error
│       ├── api/
│       │   └── generatePost.ts   ← fetch wrapper for POST /api/generate
│       └── components/
│           ├── PostForm.tsx      ← topic textarea, 4 regulators, image upload, submit
│           ├── ScaleRegulator.tsx ← reusable draggable 1–5 track-and-ball control
│           └── PostOutput.tsx    ← displays post, hook, hashtags, copy + share buttons
└── backend/
    ├── .env                      ← ANTHROPIC_API_KEY, ANTHROPIC_BASE_URL, PORT (not committed)
    ├── .env.example              ← blank template
    └── src/
        ├── server.js             ← Express app, CORS, middleware, health route
        ├── routes/
        │   └── generate.js       ← POST /api/generate — validates input, calls service
        ├── services/
        │   └── claudeService.js  ← Anthropic SDK call, image assembly, JSON extraction
        └── prompts/
            └── promptBuilder.js  ← descriptor arrays + buildPrompt()
```

---

## Dev commands

Run from the project root (`practice_app/`):

```bash
npm run install:all      # install dependencies in both sub-projects
npm run dev:backend      # start Express on http://localhost:3001
npm run dev:frontend     # start Vite on http://localhost:5173
```

Always open the app at **http://localhost:5173** — never open `index.html` directly (causes CORS errors because the Vite proxy isn't involved).

Check which ports are in use:
```powershell
netstat -ano | findstr ":3001 :5173"
```

---

## Data flow

```
PostForm.tsx
  │  { topic, tone, hashtags, emojis, length, imageBase64? }
  │  POST /api/generate
  ▼
Vite proxy (port 5173 → 3001)
  ▼
generate.js          — validates all fields; passes full object to service
  ▼
claudeService.js     — calls buildPrompt(); assembles text-only or text+image content block
  ▼
promptBuilder.js     — composes system prompt + user message from descriptor arrays
  ▼
Anthropic Claude API (via corporate API proxy, URL set in ANTHROPIC_BASE_URL)
  ▼
claudeService.js     — extracts JSON from response text using regex /\{[\s\S]*\}/
  ▼
generate.js          — res.json({ post, hook, hashtags, imageDropped? })
  ▼
App.tsx → PostOutput.tsx
```

No data is persisted anywhere. All inputs exist only as local variables inside the route handler for the duration of one request.

---

## The four regulators

Defined in `frontend/src/components/PostForm.tsx` as constant arrays, passed as props to `ScaleRegulator.tsx`. Labels sourced from `regulator_buttons.txt`.

| Regulator | Default | Effect in prompt |
|-----------|---------|-----------------|
| Tone | 3 | Controls energy level from reluctant (1) to evangelical (5) |
| Hashtags | 2 | Controls count from none (1) to 12+ (5) |
| Emojis | 1 | Controls density from none (1) to every sentence (5) |
| Length | 3 | Controls word count from ~25 words (1) to ~250 words (5) |

The `ScaleRegulator` component renders a horizontal track with a draggable ball. Clicking anywhere on the track or on a tick number snaps the value. Hovering a tick number fades in the label as a tooltip.

---

## Prompt architecture

`promptBuilder.js` exports four descriptor arrays (`TONE_DESCRIPTORS`, `HASHTAG_DESCRIPTORS`, `EMOJI_DESCRIPTORS`, `LENGTH_DESCRIPTORS`) — each with 5 natural-language instruction strings — and a `buildPrompt(data)` function that composes:

- **System prompt:** fixed instruction telling Claude to return a JSON object with keys `post`, `hook`, `hashtags`
- **User message:** topic text + one instruction line per regulator, assembled by indexing into the descriptor arrays with `value - 1`

Claude's output is parsed with `rawText.match(/\{[\s\S]*\}/)` to handle cases where it wraps the JSON in a markdown code fence.

---

## Image upload

Images are selected via a file input in `PostForm.tsx`, converted to a base64 data URL using `FileReader`, and sent as `imageBase64` in the JSON POST body. Files over 5 MB are rejected client-side before submission.

In `claudeService.js`, when `imageBase64` is present the SDK message content becomes an array with an image block (base64 source) followed by the text block — this is the Anthropic vision API format.

**Known constraint:** The corporate API proxy (`ANTHROPIC_BASE_URL`) blocks image payloads and returns a 400 error. The code handles this gracefully: on a 400 with an image present, it retries the request without the image and sets `imageDropped: true` in the response. The frontend displays a yellow warning banner when this flag is set. Image support will work correctly with a direct Anthropic API key.

---

## Export / sharing

Available in `PostOutput.tsx`:
- **Copy Post** — `navigator.clipboard.writeText()`, button label flips to "Copied!" for 2 seconds
- **Share on X** — opens `https://x.com/intent/post?text=<encoded>` in a new tab, pre-fills compose box
- **Share via Email** — opens default mail client via `mailto:` with post as body

LinkedIn direct text sharing is not supported by their platform (their share URL only accepts a webpage URL, not raw text). The intended LinkedIn flow is: Copy Post → open LinkedIn → paste.

---

## Environment variables

Stored in `backend/.env` (not committed to git):

```
ANTHROPIC_API_KEY=<your-api-key>
ANTHROPIC_BASE_URL=<your-proxy-url>
PORT=3001
```

The API key and proxy URL are company-managed — do not commit them. The key must never appear in any frontend file — Vite bundles frontend code and ships it to the browser.

---

## Open work / Phase 2

- Image support end-to-end (blocked by corporate proxy; code is ready)
- Refine prompt descriptor wording after real-world testing
- Mobile layout pass (regulators may need touch-drag support)
