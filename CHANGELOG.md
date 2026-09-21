# Changelog

All notable changes to Luna Base Alpha are recorded here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Lint, format and test tooling: `npm run lint`, `npm run format`, `npm run format:check` at the repo root and in `site/`, plus `npm --prefix site run test` (Vitest).
- GitHub Actions workflows for pull-request lint/build, build verification on `main`, and a weekly dependency audit.
- Health and readiness endpoints on the Express server (`GET /_health`, `GET /_ready`), structured request logging, and rate limiting on the image endpoint.
- 59 parametric JSCAD module models under `/models/`, each supporting exterior, interior and descent modes.
- Asset generation is cache-aware and regenerates only missing or stale files; `npm --prefix site run renders` is opt-in and never runs during `build`.
- The 3D model viewer gains mode switching, named camera views and a live editable source tab.
- Interactive components: an orbital mechanics graph, a module catalogue grid and a nose-descent planner.
- 22 new module pages, a Mission Plan page and a Low Lunar Orbit section; all module docs are now MDX with an embedded 3D viewer.
- Contributor documentation: `CONTRIBUTING.md` and `MODULE_SYSTEM.md`.

### Changed
- Site canonical URL is now `https://luna.carefreeinv.com` with `trailingSlash: false`.
- Cloudflare Pages responses now carry `X-Robots-Tag`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy` via `site/static/_headers`.
