# GitHub Pages: deploy runbook

Public site: **https://carefreeinv.com/moon/**. The site is static Docusaurus,
served by GitHub Pages from the public repo `carefreeinv/moon`. It requires no
login, secrets, or Node process in production.

## How it works

`.github/workflows/deploy-pages.yml` runs on every push to `main`. It installs
both package trees, then lints, runs the site tests and builds `site/build/`. It
publishes the result with `actions/upload-pages-artifact` +
`actions/deploy-pages`. A failing lint, test or build blocks the deploy.

The build needs **no environment variables**. All artwork (thumbnails, textures,
Grok renders) is committed under `site/static/img/`, and nothing calls an image
API at build or request time. To regenerate art, use `/build-images` locally
(`npm --prefix site run build-images`) and commit the output. The share cards under
`site/static/img/social/` are made the same way, locally, from the committed
infographics with `npm --prefix site run social-cards`.

Node is pinned by `/.node-version`. Every workflow reads that file, so bump the
version there.

## URL shape

| Setting (`site/docusaurus.config.js`) | Value | Why |
| --- | --- | --- |
| `url` | `https://carefreeinv.com` | canonical host |
| `baseUrl` | `/moon/` | GitHub Pages serves a project repo at `/<repo-name>/`, so the repo is named `moon` |
| `trailingSlash` | `false` | docs use relative links like `./modules/starmail/` that only resolve from extensionless parents; the build emits `docs/starboost.html`, which Pages serves at `/moon/docs/starboost` |

Components that reference static files by site-absolute path (`/img/…`,
`/models/…`) must resolve them through `useBaseUrl` / `useBaseUrlUtils`.
`<Link to>` and Markdown links get the prefix automatically. A raw `fetch('/models/x')` or
`<img src="/img/x">` does not get it, and breaks under `/moon/`.

## One-time setup (repo owner)

1. Create the **public** repo `carefreeinv/moon` and push `main`.
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main` (or run the workflow manually). Check that the run's `deploy` job
   prints the page URL. Before a custom domain is set, that URL is
   `https://carefreeinv.github.io/moon/`.
4. **Custom domain.** `carefreeinv.com/moon/` works when `carefreeinv.com` is the
   custom domain of the `carefreeinv` **user** Pages site
   (`carefreeinv/carefreeinv.github.io`). Every project repo of that account
   is then served under that domain at `/<repo-name>/`. Do not set a custom domain on
   the `moon` repo itself. If the apex is hosted somewhere other than GitHub Pages,
   proxy `/moon/*` to `https://carefreeinv.github.io/moon/*` at that host instead.

## Verify a deploy

```bash
curl -sI https://carefreeinv.com/moon/ | head -1        # or the github.io URL
curl -sI https://carefreeinv.com/moon/docs/intro | head -1
curl -sI https://carefreeinv.com/moon/img/grok-renders/starbay.jpg | head -1
```

Then check these in a browser:
- `/moon/docs/modules`: catalogue tiles show images
- a module page: the 3D viewer loads its model
- `/moon/game`: the game loads

To check locally under the same prefix:

```bash
npm run build
mkdir -p /tmp/pages && ln -sfn "$PWD/site/build" /tmp/pages/moon
python3 -m http.server 8000 --directory /tmp/pages   # open http://localhost:8000/moon/
```

## Rollback

Revert the bad commit on `main` and push. To republish an earlier build,
re-run that commit's workflow run (**Actions → Deploy to GitHub Pages → run →
Re-run all jobs**).

## Local Express server (contributors only)

`npm start` runs `site/server.js`, which serves `site/build/` at `/moon/` (after
`npm run build`), with `/_health` and `/_ready` probes. It has no login, so
anyone who can reach the port can read the site. It is **not** part of the
public deployment.
