---
name: build-images
description: >
  Regenerate the committed module artwork (thumbnails, textures, Grok renders)
  locally via /build-images. Missing-only by default; the paid render step is
  skipped cleanly when XAI_API_KEY is absent. Use when a module is added or its
  JSCAD source/prompt changes and its images are missing or stale.
argument-hint: "[--help]"
disable-model-invocation: false
metadata:
  short-description: "Local, missing-only regeneration of committed module art"
---

# /build-images — regenerate module artwork locally

Images on the public site are **static files committed to git**. Nothing
generates them at build time or request time. This skill regenerates them on a
contributor's machine.

## Run

```bash
npm --prefix site run build-images            # missing-only
npm --prefix site run build-images -- --help  # what it does, without running
```

The script (`site/scripts/build-images.js`) runs, in order:

1. `generate-thumbnails.js`: isometric SVGs in `site/static/img/thumbnails/`
2. `generate-textures.js`: UV-wrap SVGs in `site/static/img/textures/`
3. `generate-grok-renders.js`: photoreal JPEGs in `site/static/img/grok-renders/`

## Rules

- **Missing-only.** Existing thumbnails and textures are skipped. Renders are
  made only when the JPEG is missing or its prompt, model or camera changed
  (`grok-renders/.cache.json`). To remake chosen pages use
  `/regenerate-images`. Never wipe a whole directory.
- **Paid renders are confirmed.** The render step asks before calling the API.
  Without a terminal it makes nothing; get the operator's approval, then run
  `npm --prefix site run renders -- --yes`.
- **No key, no paid step.** Without `XAI_API_KEY` (env or `site/.env`) the render
  step prints a skip line and the run still succeeds. Do not ask for a key just
  to finish; report which renders are still missing.
- **Commit the output.** After a run, review `git status site/static/img` and
  commit new or changed images **and** `grok-renders/.cache.json`. If they are
  not committed, the next contributor regenerates them and pays again.
- Do not wire this into `prebuild`, CI, or the Express server.
