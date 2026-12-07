# Luna Base Alpha v0.1.0 is public

Luna Base Alpha now has a public home at **https://carefreeinv.com/moon/**. It
documents a modular lunar base on the Shackleton Crater rim, built entirely
from Starship-diameter payloads, and it is open for anyone to read, fork and
improve.

## What's on the site

The site has 59 parametric JSCAD module models, each viewable in an in-browser
3D viewer with exterior, interior and descent modes. It also has a module
catalogue with photorealistic renders, an orbital mechanics graph, a
nose-descent planner and a playable `/game` page. Every module page is MDX, so
prose and models sit side by side.

## A static site with no secrets

The site is plain static files on GitHub Pages. Each push to `main` is linted,
tested, built and deployed by one workflow (`.github/workflows/deploy-pages.yml`).
The build needs no API keys: all artwork is committed, and nothing generates
images at request time.

## Regenerating artwork

Contributors who change a model's art run one command locally:

```bash
npm --prefix site run build-images
```

It fills in only missing thumbnails, textures and renders. Without an
`XAI_API_KEY` it skips the paid render step, and the run still succeeds. Commit
the output and the site picks it up on the next deploy.

## Get involved

Fork [carefreeinv/moon](https://github.com/carefreeinv/moon) and read
[CONTRIBUTING.md](../../CONTRIBUTING.md) for the fork, test and pull-request
workflow. If you'd like to support the project, the site footer has a Donate
link.
