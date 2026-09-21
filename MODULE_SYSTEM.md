# Module System Guide

## Overview

Luna Base Alpha contains **46 deployed modules** organized by class and shared infrastructure function. This guide explains how the module system works and how to add new modules.

## Single Source of Truth: `site/data/modules.js`

The file `site/data/modules.js` exports a complete module manifest containing:

- **46 deployed modules** with metadata (id, title, class, purpose, tags, description)
- **12 categories** for filtering (habitat, daily-life, health-safety, mobility, work, life-support, power, isru, construction, deployment, infrastructure, governance)
- **Interface specification template** for future tooling (power, data, thermal, mechanical)

This manifest should be the **single source of truth** for all module-related information. Sidebar entries and catalog grid entries should derive from this manifest rather than being manually maintained.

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
  tags: ['tag1', 'tag2'],        // Category tags for filtering (see categories array)
  description: 'Longer description of module purpose and capabilities',
}
```

**Required fields:**
- `id`: Unique identifier, matches filename (e.g., `starmodule.mdx`)
- `title`: Human-readable display name
- `class`: Functional classification (e.g., "Habitat", "Life Support / ISRU", etc.)
- `tags`: Array of category tags (must be from the `categories` array)
- `description`: 1-2 sentence summary

### Step 2: Create Module Documentation

Create `site/docs/modules/starmodule.mdx`:

```mdx
# Starmodule

*Short one-liner purpose.*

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

<JscadViewer model="starmodule" />

## References

- External documentation link
```

### Step 3: Update Sidebar Configuration

Edit `site/sidebars.js` and add the module entry under the appropriate category:

```javascript
{
  type: 'doc',
  id: 'modules/starmodule',
  label: 'Starmodule',
  customProps: { tags: ['tag1', 'tag2'] },
}
```

**IMPORTANT:** The `customProps.tags` must match the tags in `site/data/modules.js`. These are used for the sidebar filtering feature.

### Step 4: Create 3D Model (Optional)

If adding a 3D visualization:

1. Create `site/scripts/models/starmodule.jscad.js` using OpenJSCAD format
2. Generate thumbnail: `npm --prefix site run gen-thumbnails`
3. (Optional) Generate Grok render: `npm --prefix site run gen-grok-renders`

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
4. **Sidebar entries must reference documented modules** — the sidebar entry's ID should match a module's `id`

## Future Enhancements

The manifest template includes placeholders for:

- **Interface specifications** (power, data, thermal, mechanical) — enables tooling to validate module interconnections
- **Deployment status** — track which modules are operational, in development, or planned
- **Compatibility matrix** — document which modules can be co-located or share infrastructure

These can be extended by adding fields to the `modules` array as needed.

## CI/CD Validation

The build system validates:

1. **Sidebar syntax:** `npm --prefix site run check-sidebars` ensures all sidebar entries are valid markdown references
2. **Module coverage:** Run `npm run build` to verify all referenced modules exist
3. **Lint and format:** `npm run lint` checks for style issues

## Questions?

Refer to [CONTRIBUTING.md](../CONTRIBUTING.md) for general development workflow and GitHub Actions CI/CD details.
