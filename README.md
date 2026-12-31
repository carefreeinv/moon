# Luna Base Alpha

Shackleton Crater rim — Starship-compatible infrastructure for permanent lunar presence.

## What this is

Design documentation for a modular lunar base built entirely from Starship-diameter payloads. Every component arrives via **Starboost** — a reusable Earth–Moon transfer bus that performs trans-lunar injection, releases its payload at lunar approach, and free-returns to Earth, then aerobrakes to LEO for refuelling.

## Accuracy: help wanted

Most figures in these docs have not been checked against sources, and a first pass found real errors. Every page has an audit plan in [`.plans/features/`](.plans/features) (`claims-audit-*.md`). If you can spare some time, or some AI inference, [pick a page and check it](https://carefreeinv.com/moon/docs/contributing#help-check-the-pages).

## Modules

Deployable Stage 3 modules covering habitat, life support, medical, power, ISRU, mobility and infrastructure. Browse them in the [module catalogue](https://carefreeinv.com/moon/docs/modules); the sources are in `site/docs/modules/`.

## Vehicles

- **Starboost** — reusable Stage 2 Earth–Moon transfer bus; also configures as a lateral cluster for rotating transit stations and high-ΔV Mars sprints

## Infrastructure

- **Startower** — ground transit and service tower at the launch site
- **Transit System** — surface mass driver and transit network

## Docs site

Live at **https://carefreeinv.com/moon/**. It is deployed to GitHub Pages on every push to `main`; see [GITHUB_PAGES.md](GITHUB_PAGES.md).

Run it locally:

```bash
npm install && npm --prefix site install
npm --prefix site start      # http://localhost:3000/moon/
```

To contribute, see [CONTRIBUTING.md](CONTRIBUTING.md). To help fund the project, [donate](https://donate.stripe.com/28E6oHeq8fxQ5p7fmBdjO01).

## License

[Apache License 2.0](LICENSE).
