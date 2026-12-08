# Repo scripts

`aider-qwen.sh` is a live launcher for a local Aider + Ollama session (`--help`).

The Python scripts are **one-shot codemods** that have already been applied. They
are kept as provenance for how the current files were produced. **Do not re-run
them**: they are not maintained, and they edit tracked files in place.

| Script | Edited |
|--------|--------|
| `add-humans.py` | human scale figures in `site/static/models/` |
| `add-paint-bands.py` | category colour bands in `site/static/models/` |
| `add-roof-accessories.py` | rooftop equipment in `site/static/models/` |
| `strip-protrusions.py` | removed protruding parts in `site/static/models/` |
| `convert-to-mdx.py` | module docs, `.md` to `.mdx`, in `site/docs/modules/` |

Re-running `add-paint-bands.py` rewrites model files again. `convert-to-mdx.py`
fails while its `.md` sources are absent; if they are restored, it overwrites the
matching hand-edited `.mdx` files.
