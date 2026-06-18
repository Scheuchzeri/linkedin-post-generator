# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**LinkedIn Post Assistant** — an AI-powered web app built for an AI learning workshop. Users input a topic, tone, and target audience; the app generates a LinkedIn post draft, hook, and hashtags via a Claude API integration.

The stack has not been chosen yet. When initializing the project, prefer a simple setup: a Vite + React (TypeScript) frontend with a lightweight Node/Express backend (or Next.js as a full-stack alternative). The Claude API (`@anthropic-ai/sdk`) should be called server-side to keep the API key out of the browser.

## Planned Features

**MVP**
- Input form: topic, tone (dropdown), audience
- "Generate Post" button
- Formatted output: post draft + hook + hashtags

**Enhancements (post-MVP)**
- Tone selector with creative options (e.g., "Introvert", "Professional", "Motivated Professional", "Highly Motivated Professional", "It's 2010")
- Hashtag density slider/selector
- Shorter / longer version toggle
- Image upload that the AI incorporates into the post copy

## Commands

> Update this section once the tech stack is initialized.

Once a `package.json` exists, expected commands will be something like:

```bash
npm install          # install dependencies
npm run dev          # start dev server
npm run build        # production build
npm run lint         # lint
npm test             # run tests
```

## Architecture (to be established)

- **Frontend:** form inputs → POST to `/api/generate` → render streamed or full response
- **Backend:** receives inputs, constructs prompt, calls Claude API, returns structured JSON (`{ post, hook, hashtags }`)
- **AI integration:** use `@anthropic-ai/sdk` server-side; store `ANTHROPIC_API_KEY` in `.env` (never commit it)
