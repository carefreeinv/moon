#!/usr/bin/env python3
"""
Strip solar panels, utility ports, tube ports and starlox-specific protruding
plumbing from all JSCAD module exterior/interior assemblies.

These are launch-vehicle payloads — the hull must be smooth and aerodynamic.
Solar panels, utility port collars and tube port stubs are all post-landing
deployables; they have no place on the exterior or interior cutaway view.

Function *definitions* are left intact so they can be reinstated for a future
"deployed surface" mode. Only the *calls* in assembly lists are removed.

Run from repo root:  python3 scripts/strip-protrusions.py
"""
import re, pathlib, sys

MODELS = pathlib.Path("site/static/models")

# ---------------------------------------------------------------------------
# Replacement rules — applied in order via str.replace (not regex).
# Each rule is (old_str, new_str).  Rules are module-agnostic unless the
# module name is given in the per-file overrides below.
# ---------------------------------------------------------------------------

# Pattern A: standard single-line exteriorParts (most modules)
RULE_EXT_SINGLE = (
    'return [habitatShell(), baseAdapter(), windows(), utilityPorts(), tubePorts(), solarPanels()]',
    'return [habitatShell(), baseAdapter(), windows()]',
)

# Pattern B: multi-line block of the three calls (starcafe, staroffice, starstudio)
RULE_ML_3 = (
    '    utilityPorts(),\n    tubePorts(),\n    solarPanels(),\n',
    '',
)

# Pattern C: interior-mode single-line that keeps roofCap (many modules)
RULE_INT_SOLAR_SINGLE = (
    'windows(), tubePorts(), solarPanels(), roofCap(),',
    'windows(), roofCap(),',
)

# Pattern D: interior-mode multi-line tubePorts + solarPanels (starcafe, staroffice)
RULE_INT_ML_2 = (
    '      tubePorts(),\n      solarPanels(),\n',
    '',
)

# Pattern E: starstudio interior-mode (slightly different indentation)
RULE_INT_STUDIO = (
    '      tubePorts(),\n      solarPanels(),\n      roofCap(),',
    '      roofCap(),',
)

# ---------------------------------------------------------------------------
# Per-module override rules (applied in addition to any matching globals)
# ---------------------------------------------------------------------------

MODULE_RULES = {
    # starlox: remove full protruding plumbing from exteriorParts
    'starlox': [
        (
            'return [habitatShell(), baseAdapter(), mliBands(), loxTransferCoupling(), h2OfftakePipe(), utilityPorts(), solarPanels()]',
            'return [habitatShell(), baseAdapter(), mliBands()]',
        ),
        # interior mode: keep mliBands + ventStack; remove coupling and solar
        (
            'mliBands(), loxTransferCoupling(), solarPanels(), roofCap(), ventStack(),',
            'mliBands(), roofCap(), ventStack(),',
        ),
    ],

    # stargarden: sharedNonHullParts() and interior mode
    'stargarden': [
        (
            'return [baseAdapter(), windows(), utilityPorts(), tubePorts(), solarPanels()]',
            'return [baseAdapter(), windows()]',
        ),
        (
            'windows(), tubePorts(), solarPanels(), roofCap(),',
            'windows(), roofCap(),',
        ),
    ],

    # starhome: habitatParts() has the three calls on separate lines
    'starhome': [
        (
            '    utilityPorts(),\n    tubePorts(),\n    solarPanels(),\n',
            '',
        ),
    ],

    # starworkshop: standard single-line + interior-mode single-line
    # (handled by global rules)

    # starbano: standard single-line + interior-mode single-line
    # (handled by global rules)

    # startheater: standard single-line + interior-mode single-line
    # (handled by global rules)

    # starwash: standard single-line + interior-mode single-line
    # (handled by global rules)
}

# Global rules applied to every file
GLOBAL_RULES = [
    RULE_EXT_SINGLE,
    RULE_ML_3,
    RULE_INT_SOLAR_SINGLE,
    RULE_INT_ML_2,
    RULE_INT_STUDIO,
]

MODULES = [
    'starbano', 'starcafe', 'starcare', 'stardata',
    'stargarden', 'stargym', 'starhome', 'starhospital', 'starlox',
    'starlab', 'staroffice', 'starstudio', 'startheater', 'starwash',
    'starworkshop',
]


def patch(module):
    fpath = MODELS / f'{module}.jscad.js'
    if not fpath.exists():
        print(f'  SKIP (not found): {module}')
        return

    src = fpath.read_text()
    original = src

    rules = list(GLOBAL_RULES) + MODULE_RULES.get(module, [])

    for old, new in rules:
        if old in src:
            src = src.replace(old, new)

    if src == original:
        print(f'  unchanged: {module}')
    else:
        fpath.write_text(src)
        # Count how many rules fired
        fired = sum(1 for old, _ in rules if old in original)
        print(f'  patched:   {module}  ({fired} rule(s))')


def main():
    import os
    os.chdir(pathlib.Path(__file__).parent.parent)
    print('Stripping exterior protrusions from JSCAD models…')
    for m in MODULES:
        patch(m)
    print('Done.')


if __name__ == '__main__':
    main()
