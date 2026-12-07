# Luna Base Alpha

Shackleton Crater rim — Starship-compatible infrastructure for permanent lunar presence.

## What this is

Design documentation for a modular lunar base built entirely from Starship-diameter payloads. Every component arrives via **Starboost** — a reusable Earth–Moon transfer bus that performs trans-lunar injection, releases its payload at lunar approach, and free-returns to LEO for refuelling.

## Modules

32 deployable Stage 3 modules across 11 classes:

| Class | Modules |
|-------|---------|
| **Airlock** | Starbay |
| **Anchor** | Starpiles, Starscrew |
| **Habitat** | Starcafe, Starcare, Stargym, Starhome, Starhospital, Staroffice, Startheater, Startent, Starwash |
| **ISRU** | Starcrete, Starhelium, Starlox, Starmethane, Starmirror |
| **Life Support** | Starbano, Stargarden, Starox |
| **Mobility** | Starhopper |
| **Power** | Starfusion, Starpower |
| **Research** | Starlab |
| **Tunnel** | Startube |
| **Workshop** | Stargarage, Starworkshop |
| **Utility** | Stardozer, Starheater, Starpotash, Startrack |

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

To contribute, see [CONTRIBUTING.md](CONTRIBUTING.md).
