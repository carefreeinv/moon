---
name: regenerate-images
description: >
  Remake the Grok Imagine renders for all viewer pages or chosen ones
  (--page=*|slug,slug). Paid API; always ask the operator before calling it.
---

# /regenerate-images — remake the Grok Imagine renders

Remakes the photoreal renders shown over the 3D viewers (and on catalogue
tiles). **These API calls cost money**, so the operator approves every run.

The text after the command is: `--page=*` or
`--page=<slug>[,<slug>…]`. A slug is a viewer page's file name, such as
`starbay`. With no `--page`, ask which pages; do not assume all.

## Run

1. Dry run (free, writes nothing):

   ```bash
   npm --prefix site run regenerate-images -- --page=starbay --dry-run
   ```

2. Show the operator the number of renders and their names, and ask for a yes.
   Without one, stop here.
3. After the yes:

   ```bash
   npm --prefix site run regenerate-images -- --page=starbay --yes
   ```

4. Report failures by name. A failed render keeps its old image, and a later
   `npm --prefix site run renders` retries only what failed or is missing.
5. Have the operator look at the new images, then commit them **and**
   `site/static/img/grok-renders/.cache.json`.

## Rules

- Quote `'*'` in a shell: `--page='*'`.
- Never add `--yes` before the operator has approved this run's count.
- Needs `XAI_API_KEY` in the environment or `site/.env`. Do not read, print or
  ask for the key; if the run says it is not set, say so and stop.
- Prompts are the `imaginePrompt` values in each page's `<JscadViewer>`. To fix
  a poor image, edit that prompt and rerun the page.
- `/build-images` differs: it only fills in missing or out-of-date artwork.
