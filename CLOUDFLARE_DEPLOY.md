# Cloudflare Pages + Access — Deploy Checklist

Target: **https://luna.carefreeinv.com** — a private Docusaurus site, static-hosted on
Cloudflare Pages, gated for the whole world by Cloudflare Access.

This supersedes `DEPLOYMENT_PLAN.md` (which describes the older cPanel/Apache/PM2
route). Work top to bottom; steps 1–2 are the ones that will actually bite you.

---

## Architecture, in one paragraph

Cloudflare Pages clones this repo on every push to `main`, runs the build, and
serves `site/build/` as static files from the edge. There is **no Node process in
production** — `site/server.js` is not deployed. Authentication is no longer
HTTP Basic auth in Express; Cloudflare Access sits in front of the hostname and
challenges every request at the edge before Pages ever sees it.

---

## 1. Commit the repo — do this first

**This is the blocker.** Cloudflare builds from git, not from your working
directory. Right now the repo has **one commit and ~231 untracked files**,
including all 55 module doc pages, 56 model sources, the React components, and
the rendered images. A Pages build against the current `HEAD` fails immediately.

- [ ] Confirm what is missing:
      ```bash
      git ls-files | wc -l                          # 82 tracked today
      git ls-files --others --exclude-standard | wc -l   # ~231 NOT tracked
      ```
- [ ] Confirm nothing secret is about to be added. `site/.env` (real credentials)
      and `node_modules/`, `site/build/`, `.docusaurus/`, `static/models/*.stl`
      are all gitignored — verify with `git status --porcelain | grep -i env`
      (should be empty except `.env.example`).
- [ ] Stage and commit everything:
      ```bash
      git add -A
      git status            # review — especially site/static/img/
      git commit -m "Add site sources, docs, and rendered assets"
      ```
- [ ] Push to a **private** GitHub repo. Verify it is private before pushing —
      the rendered assets and docs go with it.

> **Why the images are committed:** `generate-grok-renders.js` calls the paid xAI
> API. Its 24 output JPEGs are committed so Cloudflare never needs `XAI_API_KEY`
> and builds stay deterministic. Regenerate locally with
> `npm --prefix site run renders` when source art changes, then commit the result.
>
> Commit `site/static/img/grok-renders/.cache.json` **along with** the JPEGs.
> `shouldRegenerate()` in `site/scripts/lib/asset-manager.js` treats a missing
> cache entry as "regenerate" *before* checking whether the output file already
> exists, so without the cache a fresh clone re-renders all 24 images against the
> paid API for nothing.

---

## 2. Create the Pages project

Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.

- [ ] Select the private repo. Authorise the Cloudflare GitHub app for it.
- [ ] Production branch: `main`
- [ ] Set the build configuration **exactly** as below:

| Setting | Value |
| --- | --- |
| Framework preset | **None** (do *not* pick Docusaurus — it assumes a single-package repo) |
| Build command | `npm --prefix site ci && npm run build` |
| Build output directory | `site/build` |
| Root directory | `/` (leave as repo root) |

> **Why the unusual build command:** this repo has two package trees
> (`/package.json` and `/site/package.json`). Cloudflare's automatic install only
> covers the root one, so `site/node_modules` would be missing and `docusaurus`
> would not be found. The `npm --prefix site ci` prefix installs it explicitly.
> This exact command was verified end-to-end from a clean install.

- [ ] Environment variables: **none required.** Do not copy anything from
      `site/.env` — `AUTH_USER`/`AUTH_PASS`/`XAI_API_KEY` are for the local Express
      server only and are useless (and a needless secret exposure) on Pages.
- [ ] Node version is pinned by `/.node-version` (`20.12.2`); no dashboard setting
      needed. If you ever bump it, bump that file — `.github/workflows/build-on-main.yml`
      reads the same file so CI and Pages can't drift.
- [ ] Save and Deploy. First build takes a few minutes (STL + thumbnail
      generation runs in `prebuild`).
- [ ] Confirm the build log ends with `[SUCCESS] Generated static files in "build"`.

---

## 3. Attach the custom domain

- [ ] The zone `carefreeinv.com` must already be on Cloudflare DNS.
- [ ] Pages project → **Custom domains** → **Set up a custom domain** →
      `luna.carefreeinv.com`. Cloudflare creates the CNAME and it must stay
      **proxied (orange cloud)** — Access cannot protect a grey-clouded record.
- [ ] Wait for the certificate to go **Active**, then confirm the site loads
      (it will still be publicly reachable at this point — that's step 4).

---

## 4. Put Cloudflare Access in front

Zero Trust dashboard (`one.dash.cloudflare.com`) → **Access** → **Applications** →
**Add an application** → **Self-hosted**.

- [ ] Application name: `Luna Base Alpha`
- [ ] Session duration: pick deliberately — `24 hours` is a reasonable default for
      a docs site; shorter means re-authenticating more often.
- [ ] Public hostname: `luna.carefreeinv.com` (path left empty, so the whole site
      is covered including `/assets/*` and `/models/*`).
- [ ] Identity provider: **One-time PIN** works with no setup and emails a code.
      Add Google/GitHub OAuth instead if you'd rather not paste codes.
- [ ] Add an **Allow** policy:
      - Action: `Allow`
      - Include → `Emails` → your address(es), **or** `Emails ending in` →
        `@yourdomain.com` for a whole team.
- [ ] Save. Then confirm in a **private/incognito window** that
      `https://luna.carefreeinv.com` shows the Cloudflare Access login screen and
      *not* the site.

### 4b. Close the `*.pages.dev` back door — don't skip this

A Pages project is also served at `<project>.pages.dev`, and every preview
deployment gets its own URL. An Access app on the custom domain **does not**
cover those, so the private site would stay world-readable there.

- [ ] Pages project → **Settings** → **General** → enable Access protection for
      **preview deployments** (this creates a managed Access app covering
      `*.<project>.pages.dev`), and attach the same email policy.
- [ ] Also add a self-hosted Access application for the production
      `<project>.pages.dev` hostname with the same policy, or disable that
      subdomain if you don't need it.
- [ ] Verify in incognito that the `.pages.dev` URL also challenges you.

---

## 5. Verify the deployment

- [ ] Log in through Access, then walk the site:
      - `/` loads, dark theme applies
      - `/docs/intro` renders
      - `/docs/modules` — the catalogue grid shows images, and **tiles link to
        `/docs/modules/<id>`, not `/docs/<id>`** (this was a real bug, fixed)
      - open 2–3 module pages; STL viewers and thumbnails load
      - `/game` loads
- [ ] Check a wrong URL (`/docs/nope`) serves the styled Docusaurus 404 page.
      Note this is a behaviour change: the old Express server returned the
      homepage for unknown paths, Pages returns `404.html`.
- [ ] Confirm response headers from `site/static/_headers` are applied:
      ```bash
      curl -sI https://luna.carefreeinv.com | grep -iE 'x-robots-tag|x-frame|x-content'
      ```
      (Run this *after* authenticating, or you'll be inspecting the Access
      redirect instead.)
- [ ] Confirm `/api/imagine` returns 404 — it needs Node and no longer exists.

---

## 6. Ongoing operation

- **Deploys:** push to `main`. Pages builds and publishes automatically. Pull
  requests get preview URLs (Access-protected per step 4b).
- **Rollback:** Pages project → **Deployments** → pick a previous successful
  deployment → **Rollback**. Instant, no rebuild.
- **The GitHub Actions workflow** (`.github/workflows/build-on-main.yml`) only
  verifies the build so breakage shows as a red check on the commit. It
  deliberately has no deploy step — Cloudflare owns publishing.
- **Adding a module:** add `site/docs/modules/<id>.mdx`, add the entry to
  `MODULES` in `site/src/components/ModuleCatalogueGrid/index.jsx`, add
  `site/static/models/<id>.jscad.js`. The STL is generated at build time; the
  thumbnail is generated once and committed; the Grok render is neither — run
  `npm --prefix site run renders` and commit the result.

- **Changing an existing model's art — read this.** `generate-thumbnails.js`
  skips any thumbnail already present on disk (`generate-thumbnails.js:432`,
  file-existence check only, no source hashing). Because the SVGs are committed,
  editing a `.jscad.js` source will **not** refresh its thumbnail — the stale one
  stays forever. Delete `site/static/img/thumbnails/<id>.svg` and rebuild to
  regenerate it. STLs are unaffected (rebuilt from source every build).

---

## What is no longer used in production

| Thing | Status |
| --- | --- |
| `site/server.js` (Express) | Local/VM only. Not deployed. |
| `ecosystem.config.js` (PM2) | Superseded by Pages. |
| `AUTH_USER` / `AUTH_PASS` basic auth | Replaced by Cloudflare Access. |
| `POST /api/imagine` | Needs Node; unavailable on static hosting (was already disabled). |
| `GET /_health`, `/_ready` | Express-only. If you need uptime monitoring, point it at `/` with an Access **service token**, or at a path you deliberately bypass. |
| `site/static/.htaccess` | Deleted — Apache-only, ignored by Cloudflare. Replaced by `site/static/_headers`. |

---

## Known loose ends (non-blocking)

- `npm --prefix site run lint` reports 7 pre-existing errors in
  `src/components/OrbitalGraph/__tests__/setup.js` (`vi` not declared as an
  ESLint global) and a quote-style warning in `src/pages/game.js`. These do not
  affect the build; the Pages build command does not run lint.
- `sharp` and `@rolldown/binding-linux-x64-gnu` are devDependencies that nothing
  imports. Dropping them would speed up the Pages install; left in place to avoid
  an unrelated lockfile churn.
- `site/static/img/textures/` is generated by `scripts/generate-textures.js`,
  which is *not* part of `prebuild`. Those 19 SVGs are committed, so the build is
  fine — just remember the script is manual if you change them.
