#!/usr/bin/env python3
"""
Add humanFigure() helper + 2 human scale figures to the first floor of
each interior module.  Run from repo root:  python3 scripts/add-humans.py
"""
import re, pathlib, sys

MODELS = pathlib.Path("site/static/models")

# humanFigure function text to insert before each module's interior fn.
# Uses the locally-defined SCALE constant (present in every module file).
HUMAN_FN = """\
// ---------------------------------------------------------------------------
// Human-scale figure (~1.8 m tall: torso/legs cylinder + head sphere)
// Placed at first-floor positions to provide visual scale reference.
// ---------------------------------------------------------------------------
function humanFigure (cx, cy, zFloor) {
  const body = colorize([0.80, 0.65, 0.55, 1.0],
    cylinder({ radius: 0.22 * SCALE, height: 1.45 * SCALE, segments: 8,
               center: [cx, cy, zFloor + 0.725 * SCALE] }))
  const head = colorize([0.80, 0.65, 0.55, 1.0],
    sphere({ radius: 0.18 * SCALE, segments: 8,
             center: [cx, cy, zFloor + 1.63 * SCALE] }))
  return union(body, head)
}

"""

# Per-module config:
#   fn      – name of the interior assembly function to patch
#   floor   – JS expression for first-floor Z (string used verbatim in source)
#   pos     – list of (cx, cy) tuples for human placements (SCALE multiples)
MODULES = {
    "starbano": {
        "fn":    "banoInterior",
        "floor": "ADAPTER_H + 2.0 * SCALE",
        "pos":   [(-1.5, -2.0), (2.0, 1.0)],
    },
    "starcafe": {
        "fn":    "cafeInterior",
        "floor": "ADAPTER_H + 3.0 * SCALE",
        "pos":   [(-2.5, 0.0), (1.5, 2.0)],
    },
    "starcare": {
        "fn":    "careInterior",
        "floor": "ADAPTER_H + 2.2 * SCALE",
        "pos":   [(-2.0, -1.5), (2.0, 0.5)],
    },
    "stardata": {
        "fn":    "dataInterior",
        "floor": "ADAPTER_H + 2.0 * SCALE",
        "pos":   [(-2.0, -1.0), (2.0, -1.0)],
    },
    "stargarden": {
        "fn":    "gardenInterior",
        "floor": "ADAPTER_H + 1.5 * SCALE",
        "pos":   [(-2.5, 0.0), (2.5, 0.0)],
    },
    "stargym": {
        "fn":    "gymInterior",
        "floor": "ADAPTER_H + 3.5 * SCALE",
        "pos":   [(-3.0, 0.0), (3.0, 0.0)],
    },
    "starhospital": {
        "fn":    "hospitalInterior",
        "floor": "ADAPTER_H + 2.0 * SCALE",
        "pos":   [(-2.0, -1.5), (2.0, 1.0)],
    },
    "starlab": {
        "fn":    "labInterior",
        "floor": "ADAPTER_H + 2.0 * SCALE",
        "pos":   [(-1.5, -2.0), (2.5, 0.5)],
    },
    "staroffice": {
        "fn":    "officeInterior",
        "floor": "ADAPTER_H + 3.0 * SCALE",
        "pos":   [(-2.0, -1.0), (2.0, 1.5)],
    },
    "starstudio": {
        "fn":    "studioInterior",
        "floor": "ADAPTER_H + 3.0 * SCALE",
        "pos":   [(-2.5, -1.0), (1.0, 1.5)],
    },
    "startheater": {
        "fn":    "theaterInterior",
        "floor": "ADAPTER_H + 2.0 * SCALE",
        "pos":   [(-3.0, 0.5), (0.0, 0.5)],
    },
    "starwash": {
        "fn":    "washInterior",
        "floor": "ADAPTER_H + 2.2 * SCALE",
        "pos":   [(-2.0, -1.5), (2.0, 1.0)],
    },
    "starworkshop": {
        "fn":    "workshopInterior",
        "floor": "ADAPTER_H + 2.0 * SCALE",
        "pos":   [(-2.5, 0.0), (1.5, -1.5)],
    },
}

def human_calls(pos_list, floor_expr):
    """Return JS humanFigure call lines for given positions."""
    lines = []
    for cx, cy in pos_list:
        cx_s = f"{cx:.1f} * SCALE"
        cy_s = f"{cy:.1f} * SCALE"
        lines.append(f"    humanFigure({cx_s}, {cy_s}, {floor_expr}),")
    return "\n".join(lines)


def patch_file(module_name, cfg):
    fpath = MODELS / f"{module_name}.jscad.js"
    if not fpath.exists():
        print(f"  SKIP (not found): {fpath}")
        return

    src = fpath.read_text()

    # ── 1. Guard: skip if already patched ─────────────────────────────────
    if "function humanFigure" in src:
        print(f"  SKIP (already patched): {module_name}")
        return

    fn_name = cfg["fn"]
    floor_expr = cfg["floor"]
    pos_list = cfg["pos"]

    # ── 2. Insert humanFigure helper before the interior function ──────────
    marker = f"function {fn_name} ()"
    if marker not in src:
        print(f"  ERROR: marker '{marker}' not found in {module_name}")
        sys.exit(1)
    src = src.replace(marker, HUMAN_FN + marker, 1)

    # ── 3. Append human calls inside the interior union ────────────────────
    # The interior fn body is one of:
    #   return union(A, B, C)                        ← single-line
    #   return union(\n    A,\n    B,\n    C\n  )    ← multi-line
    # Strategy: find "function <fn> ()" block, locate the closing ")" of
    # the union call, and insert human calls just before it.

    calls = human_calls(pos_list, floor_expr)

    # Locate the function in the (already-modified) source
    fn_start = src.index(f"function {fn_name} ()")
    # Find the end of the function body by tracking brace depth
    brace_depth = 0
    i = fn_start
    fn_body_end = None
    while i < len(src):
        c = src[i]
        if c == '{':
            brace_depth += 1
        elif c == '}':
            brace_depth -= 1
            if brace_depth == 0:
                fn_body_end = i
                break
        i += 1

    if fn_body_end is None:
        print(f"  ERROR: could not find end of {fn_name} in {module_name}")
        sys.exit(1)

    fn_body = src[fn_start:fn_body_end + 1]

    # Find the last ")" before the closing "}" — that closes the union() call
    # We look for the pattern:  ...last_item()\n  )\n}
    # or:  ...last_item())\n}  (single-line)
    # Replace the last content before the closing of union.

    # Pattern A: multi-line union — ends with "  )\n}"
    # Pattern B: single-line union — ends with "...last())"
    # Approach: insert calls text before the last standalone ")" in the fn body.

    # Find the last ")" that closes the union call.
    # It will be the rightmost ")" followed only by whitespace + "\n}"
    # Use a regex on the fn_body.

    # multi-line: "  )\n}" at end
    ml_pattern = re.compile(r'(\n  )\)\n\}$')
    sl_pattern = re.compile(r'(\))\n\}$')

    if ml_pattern.search(fn_body):
        new_fn_body = ml_pattern.sub(
            lambda m: f",\n{calls}{m.group(1)})\n}}",
            fn_body
        )
    elif sl_pattern.search(fn_body):
        # single-line: union(A, B, C)  → union(A, B, C, humanFigure(...))
        new_fn_body = sl_pattern.sub(
            lambda m: f",\n{calls}\n  )\n}}",
            fn_body
        )
    else:
        print(f"  ERROR: could not find union closing pattern in {fn_name} [{module_name}]")
        print(f"  fn_body tail: {repr(fn_body[-120:])}")
        sys.exit(1)

    src = src[:fn_start] + new_fn_body + src[fn_body_end + 1:]

    # ── 4. Write back ──────────────────────────────────────────────────────
    fpath.write_text(src)
    print(f"  OK: {module_name}  ({len(pos_list)} figures @ {floor_expr})")


def main():
    import os
    os.chdir(pathlib.Path(__file__).parent.parent)  # repo root
    print("Adding human figures to interior models…")
    for module_name, cfg in MODULES.items():
        patch_file(module_name, cfg)
    print("Done.")


if __name__ == "__main__":
    main()
