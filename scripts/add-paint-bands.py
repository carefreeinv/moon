#!/usr/bin/env python3
"""
add-paint-bands.py
Injects a category-colour paintBand() accent function into each standard
cylinder module so a coloured anodised ring appears just proud of the hull
at 22% and 78% of body height.

Only models with BODY_RADIUS and ADAPTER_H (standard Starboost Stage 3
cylinder) are modified.  Tower / tube / nose are skipped.
"""
import os, pathlib, re

MODELS_DIR = pathlib.Path(__file__).resolve().parent.parent / 'site' / 'static' / 'models'

# --------------------------------------------------------------------------
# Module → accent colour [R, G, B]  (0.0 – 1.0, anodised metal palette)
# --------------------------------------------------------------------------
ACCENTS = {
    'starhome':     (0.75, 0.28, 0.10),   # habitat      — terracotta
    'starcafe':     (0.12, 0.62, 0.22),   # food/dining  — forest green
    'stargarden':   (0.15, 0.70, 0.20),   # garden       — vivid green
    'starbano':     (0.20, 0.65, 0.30),   # sanitation   — warm green
    'stargym':      (0.05, 0.68, 0.68),   # fitness      — electric teal
    'starcare':     (0.05, 0.38, 0.85),   # medical      — cobalt blue
    'starhospital': (0.05, 0.38, 0.85),   # medical      — cobalt blue
    'starlab':      (0.55, 0.08, 0.80),   # science      — deep violet
    'stardata':     (0.00, 0.42, 0.92),   # data/compute — electric blue
    'staroffice':   (0.85, 0.55, 0.05),   # operations   — amber
    'starworkshop': (0.90, 0.50, 0.05),   # workshop     — orange-amber
    'startheater':  (0.65, 0.00, 0.75),   # entertainment — vivid purple
    'starstudio':   (0.65, 0.00, 0.75),   # entertainment — vivid purple
    'starlox':      (0.38, 0.72, 0.90),   # cryo/ISRU    — icy blue
    'starwash':     (0.05, 0.72, 0.72),   # hygiene      — fresh cyan
    'starquiver':   (0.90, 0.72, 0.05),   # logistics    — bright gold
}

# Models that don't have a standard cylindrical hull — skip
SKIP = {'startower', 'startube', 'starnose', 'starboost'}


def paint_band_func(r, g, b):
    return (
        '\n/** Category-colour accent rings — anodised electro-effect */'
        '\nfunction paintBand () {'
        '\n  const r  = BODY_RADIUS + 1'
        '\n  const h  = 0.30 * SCALE'
        '\n  const z1 = ADAPTER_H + BODY_HEIGHT * 0.22'
        '\n  const z2 = ADAPTER_H + BODY_HEIGHT * 0.78'
        '\n  const ring = (z) => cylinder({ radius: r, height: h, segments: 32,'
        '\n                                 center: [0, 0, z + h / 2] })'
       f'\n  return colorize([{r:.2f}, {g:.2f}, {b:.2f}, 1.0], union(ring(z1), ring(z2)))'
        '\n}\n'
    )


def inject(content, slug):
    if 'function paintBand' in content:
        return content, 'already has paintBand — skipped'

    if 'BODY_RADIUS' not in content or 'ADAPTER_H' not in content:
        return content, 'no standard cylinder dims — skipped'

    r, g, b = ACCENTS[slug]
    pb_func = paint_band_func(r, g, b)

    # ── 1. Inject paintBand() call into exteriorParts() / habitatParts() ──

    func_name = None
    if 'function exteriorParts' in content:
        func_name = 'exteriorParts'
    elif 'function habitatParts' in content:
        func_name = 'habitatParts'

    if func_name is not None:
        fn_start = content.index(f'function {func_name} (')

        # Pattern A: multi-line return array ending with \n  ]\n}
        close_pos = content.find('\n  ]\n}', fn_start)
        if close_pos != -1:
            content = content[:close_pos] + '\n    paintBand(),' + content[close_pos:]
        else:
            # Pattern B: single-line return  return [...]\n}
            # Find "  return [" on a single line inside the function
            import re
            fn_body = content[fn_start:]
            m = re.search(r'(  return \[)(.*?)(\]\n\})', fn_body, re.DOTALL)
            if m and '\n' not in m.group(2):
                # It's a single-line array — append paintBand() before ]
                old_line = m.group(0)
                new_line = m.group(1) + m.group(2) + ', paintBand()' + m.group(3)
                content = content[:fn_start] + fn_body.replace(old_line, new_line, 1)
            else:
                return content, f'cannot find closing "]" of {func_name} — skipped'
    else:
        # No exteriorParts/habitatParts — try injecting into main()'s exterior mode
        # Pattern: "return [gardenExteriorHull(), ..., attachmentStubs()]"
        # (stargarden and similar unique modules)
        import re
        # Find the exterior-mode single-line return in main()
        m = re.search(r"(  if \(mode === 'exterior'\) \{\n    return \[)([^\n]+)(\]\n  \})", content)
        if m:
            old_line = m.group(0)
            new_line = m.group(1) + m.group(2) + ', paintBand()' + m.group(3)
            content = content.replace(old_line, new_line, 1)
        else:
            return content, 'no injection point found — skipped'

    # ── 2. Insert paintBand function definition before function main ──
    main_pos = content.find('\nfunction main (')
    if main_pos == -1:
        main_pos = content.find('\nfunction main(')
    if main_pos == -1:
        return content, 'cannot find function main — skipped'

    content = content[:main_pos] + pb_func + content[main_pos:]
    return content, 'ok'


def main():
    files = sorted(f for f in os.listdir(MODELS_DIR) if f.endswith('.jscad.js'))
    for fname in files:
        slug = fname.replace('.jscad.js', '')
        if slug in SKIP:
            print(f'  skip:  {fname} (not a standard cylinder)')
            continue
        if slug not in ACCENTS:
            print(f'  skip:  {fname} (no accent defined)')
            continue

        path = os.path.join(MODELS_DIR, fname)
        src  = open(path).read()
        new_src, msg = inject(src, slug)
        if new_src is src and 'ok' not in msg:
            print(f'  skip:  {fname} — {msg}')
            continue
        if new_src == src:
            print(f'  skip:  {fname} — {msg}')
            continue
        open(path, 'w').write(new_src)
        print(f'  fixed: {fname} — {msg}')


if __name__ == '__main__':
    main()
