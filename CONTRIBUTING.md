# Contributing to Luna Base Alpha

Welcome! This document outlines how to set up the project, run tests, and contribute changes. The same guide is on the docs site at [https://carefreeinv.com/moon/docs/contributing](https://carefreeinv.com/moon/docs/contributing).

## Most wanted: fact checks

Most pages have not been checked against sources. Each has an audit plan in [`.plans/features/`](.plans/features) (`claims-audit-*.md`). [Help check the pages](https://carefreeinv.com/moon/docs/contributing#help-check-the-pages) explains how to take one, by hand or with an AI coding tool.

## Local Setup

### Prerequisites
- Node.js — the version in [`.node-version`](.node-version) (CI uses the same file)
- npm 8+

### Installation

Fork [carefreeinv/moon](https://github.com/carefreeinv/moon) on GitHub, then:

```bash
git clone https://github.com/<you>/moon.git
cd moon

# Install root dependencies
npm install

# Install site dependencies
npm --prefix site install
```

### Development Workflow

1. **Create a branch** for your changes:
   ```bash
   git checkout -b feature/my-feature
   ```

2. **Make your changes** and test locally

3. **Lint your code**:
   ```bash
   npm run lint
   ```

4. **Format the files you changed** (optional). Run Prettier on those paths
   only: the repository is not yet Prettier-clean, so `npm run format` would
   rewrite hundreds of unrelated files.
   ```bash
   npx prettier --write <changed files>
   ```

5. **Build the site** to verify everything works:
   ```bash
   npm run build
   ```

6. **Run the tests**:
   ```bash
   npm run test
   ```

7. **Start the dev server** to preview:
   ```bash
   npm --prefix site start
   ```
   Visit http://localhost:3000/moon/ in your browser.

8. **Open a pull request** from your fork's branch against `main`.

## Key Commands

| Command | Purpose |
|---------|---------|
| `npm run lint` | Check code quality with ESLint |
| `npm run format` | Auto-format the whole repository with Prettier (touches many unrelated files today) |
| `npm run format:check` | Report formatting differences without changing files (currently reports pre-existing issues) |
| `npm run test` | Run the site test suite (Vitest) |
| `npm run build` | Full build pipeline (generate assets + Docusaurus build) |
| `npm run validate-build` | Lint + build (full validation) |
| `npm run serve` | Serve static build locally |
| `npm run check-deps` | List all dependencies (both root and site) |

## Asset Generation

Module artwork (SVG thumbnails, SVG textures, photorealistic Grok renders) is
**committed to git** and served as static files. The public site never
generates images, and the build makes no image API calls. The build's
`prebuild` step does create any **missing** SVG thumbnail (existing ones are
left alone). To regenerate artwork, run `/build-images`
locally (agent skill), or call the script it wraps directly:

```bash
npm --prefix site run build-images            # missing-only
npm --prefix site run build-images -- --help  # what it does
```

- Thumbnails and textures that already exist are skipped. To force a
  regeneration, delete the file.
- Grok renders need `XAI_API_KEY` in `site/.env` (paid API). Without the key the step is skipped and the run still succeeds. The script says how many renders it needs and asks before calling the API; without a terminal it makes nothing unless given `--yes`.
- There is one render per 3D viewer mode, drawn over the viewer until the reader touches it. Its prompt is that mode's `imaginePrompt`, and its reference image is a snapshot of the model. A render is made when its JPEG is missing or its prompt, model or camera changed.
- To remake chosen pages, run `/regenerate-images`, or `npm --prefix site run regenerate-images -- --page=starbay,starhome` (`--page='*'` for all; add `--dry-run` to list them without calling the API).
- Commit the new images **and** `site/static/img/grok-renders/.cache.json`.

STL files are different: `prebuild` regenerates all of them from source on
every build, and they are not committed.

### Diagrams

Never draw ASCII art. Draw flows and relationships as ```mermaid blocks. Draw technical figures where shape matters (cross-sections, plans, stacks, and a module built up or deployed in stages, one panel per stage) as patent-style SVGs: add them to `site/scripts/figures.js`, run `npm run figures`, commit the SVG, and embed it with the `Figure` component, giving its name, alt text and the SVG's width and height (the test only counts a figure as used when a page embeds it that way). `flowchart TB` reads best on phones; break long labels with `<br/>`. A flow where nothing changes shape stays a Mermaid block. Chemical equations and numbered procedures stay as plain text; a figure of a staged assembly is followed by its numbered stage list. `npm run test` checks that every diagram parses, but look at it in the browser too.

### Process infographics

A few process diagrams also have an illustrated scene, wide and tall, shown above the Mermaid block (which stays on the page in a collapsed section, as the record of what the process says). The picture is an impression of the process with a few short captions; the exact labels, numbers and units live in the Mermaid block and the alt text.

- The diagrams, scenes and captions are listed in `site/scripts/generate-infographics.js`. Write a scene only from what the page says; add no hardware it does not describe.
- Add `<Infographic id="…" alt="…" />` above the block, with alt text that carries the same facts, and wrap the block in `<details>`. Look at a page for the layout.
- `npm --prefix site run infographics` makes the missing or out-of-date images (paid, needs `XAI_API_KEY` in `site/.env`, asks before calling the API; `--dry-run` lists them, `--id=a,b` picks diagrams, `--force` remakes). An image is flagged out of date when the scene, captions, model or the page's Mermaid text change, so someone checks the picture still matches the diagram; if it does, `--adopt` records it as current without a paid call.
- Check each new image for misspelled or invented captions before committing. Commit the images **and** `site/static/img/infographics/.cache.json`; `npm run test` fails if an entry is out of date.

### Sidebar Configuration

Modules are listed once, in [site/data/modules.js](site/data/modules.js). The
sidebar and the module catalogue grid both read it (see
[MODULE_SYSTEM.md](MODULE_SYSTEM.md)). Each module needs:
- An entry in `site/data/modules.js` (id, title, class, purpose, tags, description)
- A module doc file in `site/docs/modules/{id}.mdx`
- A `mod('{id}')` line in [site/sidebars.js](site/sidebars.js), under its category

When adding a new module:
1. Add it to `site/data/modules.js`, and create `site/docs/modules/mynewmodule.mdx` with frontmatter:
   ```yaml
   ---
   title: My New Module
   description: Brief description
   tags: [habitat]
   ---
   ```

   Use tags from the `categories` list in the manifest, and give the page the same tags as its manifest entry.

2. Add it to its category in [site/sidebars.js](site/sidebars.js). The label and
   filter tags come from the manifest:
   ```javascript
   mod('mynewmodule'),
   ```

3. Add the model to the generator manifests, run `npm --prefix site run build-images`, and commit the new artwork

## Before Pushing

Ensure the following passes:
- ✅ `npm run lint` (no errors)
- ✅ `npm run test` (all tests pass)
- ✅ `npm run build` (completes successfully)
- ✅ No broken sidebar entries (sidebar loads without console errors)

The CI pipeline will also run these checks on your pull request.

## Deployment

Every push to `main` is linted, tested and built by the `Deploy to GitHub
Pages` workflow, which then publishes the result to
**https://carefreeinv.com/moon/**. No secrets are involved. Contributors
don't deploy anything. See [GITHUB_PAGES.md](GITHUB_PAGES.md) for the runbook.

## Troubleshooting

### Build fails with "BrowserOnly is not defined"
- Remove stale Docusaurus cache: `npm --prefix site run clear`
- Reinstall dependencies: `npm --prefix site ci`

### Grok renders fail or timeout
- Check `XAI_API_KEY` in `site/.env`
- Rate limits (HTTP 429), server errors and failures to connect are retried up to 3 times, honouring `Retry-After` up to 120 s; other errors, including a connection dropped mid-request, are not retried, and the script exits 1 if any render failed
- To retry one module, delete only its JPEG and re-run:
  ```bash
  rm site/static/img/grok-renders/<id>.jpg
  npm --prefix site run build-images
  ```
  Keep `.cache.json` committed. If a merge leaves conflict markers in it, the render script stops; resolve it to valid JSON (either side is fine) before re-running.

### Lint errors in generated files
- Regenerate with `npm --prefix site run build-images`; STLs regenerate on every build
- These files are not linted; lint errors should be in source code only

## Questions?

See the [README.md](README.md) for project overview, or review `site/scripts/` for how asset generation works.

## License

The project is licensed under the [Apache License 2.0](LICENSE). Contributions you submit are under the same license.
