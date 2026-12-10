# Module System Guide

## Overview

Luna Base Alpha contains **57 modules** organized by class and shared infrastructure function. This guide explains how the module system works and how to add new modules.

## Single Source of Truth: `site/data/modules.js`

The file `site/data/modules.js` exports a complete module manifest containing:

- **57 modules** with metadata (id, title, class, purpose, tags, description, and an optional docId)
- **12 categories** for filtering (habitat, daily-life, health-safety, mobility, work, life-support, power, isru, construction, deployment, infrastructure, governance)
- **Interface specification template** (`interfaceSpec`): descriptive power, data, thermal and mechanical headings; no code reads it

This manifest is the **single source of truth** for module information:

- `site/sidebars.js` builds each module's sidebar entry with `mod('<id>')`, which takes the label and filter tags from the manifest.
- The catalogue grid (`site/src/components/ModuleCatalogueGrid`) shows one tile per manifest entry, using `title`, `class` and `purpose`.
- `site/src/components/ModuleCatalogueGrid/__tests__/manifest.test.js` (part of `npm run test`) fails if:
  - an id is duplicated;
  - a module has no page, or a page under `docs/modules/` has no module;
  - a tag is not a declared category;
  - a module is missing its title, class, purpose or tags;
  - a module's sidebar entry is missing, or its filter tags differ from the manifest;
  - a page's front-matter tags differ from the manifest;
  - a module page's `**Class:**` line differs from the manifest `class`.

## Adding a New Module

To add a new module to Luna Base Alpha:

### Step 1: Define Module in Manifest

Edit `site/data/modules.js` and add a new entry to the `modules` array:

```javascript
{
  id: 'starmodule',              // Unique identifier (lowercase, no spaces)
  title: 'Starmodule',           // Display name
  class: 'Infrastructure / Type', // Functional classification
  purpose: 'Brief description of primary function',
  tags: ['habitat'],             // Category ids from the categories array
  description: 'Longer description of module purpose and capabilities',
}
```

**Required fields:**
- `id`: Unique identifier, matches filename (e.g., `starmodule.mdx`)
- `title`: Human-readable display name; also the default sidebar label
- `purpose`: One line, shown on the catalogue tile
- `class`: Functional classification (e.g., "Habitat", "Life Support / ISRU", etc.)
- `tags`: Array of category tags (must be from the `categories` array)
- `description`: 1-2 sentence summary

**Optional:** `docId` when the page is not `docs/modules/<id>` (e.g. `docId: 'starboost'` for `docs/starboost.mdx`).

### Step 2: Create Module Documentation

Create `site/docs/modules/starmodule.mdx`. The `tags` and the `**Class:**` line must match the manifest entry, or the tests fail. Keep the viewer lines only if you add a model (Step 4):

```mdx
---
title: Starmodule
description: Longer description of module purpose and capabilities
tags: [habitat]
---

import JscadViewer from '@site/src/components/JscadViewer';

# Starmodule

**Class: Infrastructure / Type**

## Overview

Main description of the module.

## Key Features

- Feature 1
- Feature 2

## Specifications

| Spec | Value |
|------|-------|
| Diameter | X m |
| Length | Y m |
| Mass | Z kg |

## 3D Model

<JscadViewer sourceUrl="/models/starmodule.jscad.js" />

## References

- External documentation link
```

### Step 3: Update Sidebar Configuration

Edit `site/sidebars.js` and add the module under the appropriate category:

```javascript
mod('starmodule'),
```

`mod()` reads the label and the filter tags from `site/data/modules.js`, so change tags there, not in the sidebar. To show a different label, pass one: `mod('starbay', { label: 'Starbay (Airlock)' })`.

### Step 4: Create 3D Model (Optional)

If adding a 3D visualization:

1. Create `site/static/models/starmodule.jscad.js` (JSCAD v2 format; see the existing models in that folder)
2. Register it in the `MANIFEST` arrays of `site/scripts/generate-stl.js` (STL download) and `site/scripts/generate-thumbnails.js` (catalogue thumbnail)
3. Generate the missing artwork: `npm --prefix site run build-images` (photoreal renders run only when `XAI_API_KEY` is set; see [CONTRIBUTING.md](CONTRIBUTING.md#asset-generation))
4. Commit the new thumbnail with the model

### Step 5: Verify

Run:

```bash
npm run build                    # Full build and validation
npm --prefix site run lint       # Check for errors
npm run serve                    # Test locally before merge
```

## Using the Manifest Programmatically

The manifest can be imported and used in components or build scripts:

```javascript
const manifest = require('../data/modules.js');

// Get all modules
manifest.modules.forEach(mod => console.log(mod.title));

// Filter by tag
const habitats = manifest.modules.filter(m => m.tags.includes('habitat'));

// Get category display info
const catInfo = manifest.categories.find(c => c.id === 'habitat');
```

## Validation Rules

When maintaining `site/data/modules.js`:

1. **Module IDs must be unique** and match their `.mdx` filename (without extension)
2. **Tags must be from the categories array** — adding a new tag requires updating both the module entry and the categories array
3. **Class field should follow the pattern:** `"Type"` or `"Type / Subtype"` (e.g., "Habitat", "Life Support / ISRU")
4. **Sidebar module entries use `mod('<id>')`** — it throws at build time if the id is not in the manifest

## CI/CD Validation

The build system validates:

1. **Sidebar syntax:** `node -c site/sidebars.js` (what CI runs); `mod()` also throws at build time on an unknown id
2. **Lint:** `npm run lint` checks for style issues
3. **Manifest consistency:** `npm run test` checks the manifest against `docs/` and the sidebar, including that every tag is a declared category

## Questions?

Refer to [CONTRIBUTING.md](CONTRIBUTING.md) for general development workflow and GitHub Actions CI/CD details.
