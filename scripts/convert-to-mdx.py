#!/usr/bin/env python3
"""
Convert 5 module .md docs to .mdx with JscadViewer embedded.
Run from repo root: python3 scripts/convert-to-mdx.py
"""

import re
import os

DOCS_DIR = 'site/docs/modules'

VIEWER_HEADER = (
    "Drag to pan · scroll to zoom · right-drag to orbit. "
    "Click the Edit button to edit the model live."
)

MODULES = [
    {
        'id': 'starfusion',
        'source_url': '/models/starfusion.jscad.js',
        'modes': [
            {
                'label': '⚛️ Exterior',
                'params': {'mode': 'exterior'},
                'prompt': 'helium-3 fusion reactor module on the moon surface, Starship-derived silver cylinder with torus coil rings around the equator, glowing plasma chamber indicator, regolith berm ring for radiation shielding, photorealistic cinematic lighting',
            },
            {
                'label': '🔬 Interior',
                'params': {'mode': 'interior'},
                'prompt': 'cross-section of a lunar fusion reactor module showing glowing cyan plasma vessel, superconducting coil rings, power converter equipment, cryogenic fuel spheres, photorealistic technical lighting',
            },
            {
                'label': '🚀 Descent',
                'params': {'mode': 'descent'},
                'prompt': 'cylindrical lunar fusion reactor module under an Apollo-style escape tower in powered descent above the moon surface, engine plumes from the tower, photorealistic',
            },
        ],
    },
    {
        'id': 'stargov',
        'source_url': '/models/stargov.jscad.js',
        'modes': [
            {
                'label': '🏛️ Exterior',
                'params': {'mode': 'exterior'},
                'prompt': 'lunar base governance and civil administration module on the moon surface, Starship-derived cylinder with dark civic facade panel, row of chamber windows, Startube ports, photorealistic cinematic lighting',
            },
            {
                'label': '🪑 Interior',
                'params': {'mode': 'interior'},
                'prompt': "cross-section of a lunar governance chamber showing rows of delegate seats, central dais and podium, Mayors office partition wall, warm civic interior lighting, photorealistic",
            },
            {
                'label': '🚀 Descent',
                'params': {'mode': 'descent'},
                'prompt': 'cylindrical lunar governance module under an Apollo-style escape tower in powered descent above the moon surface, engine plumes from the tower, photorealistic',
            },
        ],
    },
    {
        'id': 'starmail',
        'source_url': '/models/starmail.jscad.js',
        'modes': [
            {
                'label': '📦 Exterior',
                'params': {'mode': 'exterior'},
                'prompt': 'lunar base shipping and logistics module on the moon surface, Starship-derived cylinder with wide cargo bay door recess and telescoping robotic arm on the upper hull, photorealistic cinematic lighting',
            },
            {
                'label': '🗃️ Interior',
                'params': {'mode': 'interior'},
                'prompt': 'cross-section of a lunar mail and shipping module showing tall warehouse shelf racks with stacked cargo containers, manifest terminal desk, cargo airlock stub, photorealistic technical lighting',
            },
            {
                'label': '🚀 Descent',
                'params': {'mode': 'descent'},
                'prompt': 'cylindrical lunar shipping module under an Apollo-style escape tower in powered descent above the moon surface, engine plumes from the tower, photorealistic',
            },
        ],
    },
    {
        'id': 'starpotash',
        'source_url': '/models/starpotash.jscad.js',
        'modes': [
            {
                'label': '⚗️ Exterior',
                'params': {'mode': 'exterior'},
                'prompt': 'potash production module on the moon surface, Starship-derived cylinder with external leach tank, tall evaporator column, electrolysis box and filter column attached to the hull, photorealistic cinematic lighting',
            },
            {
                'label': '🔬 Interior',
                'params': {'mode': 'interior'},
                'prompt': 'cross-section of a lunar potash extraction module showing large interior leach tub with heating coil rings, filtration rack, pipe runs, photorealistic technical lighting',
            },
            {
                'label': '🚀 Descent',
                'params': {'mode': 'descent'},
                'prompt': 'cylindrical lunar potash production module under an Apollo-style escape tower in powered descent above the moon surface, engine plumes from the tower, photorealistic',
            },
        ],
    },
    {
        'id': 'starburrow',
        'source_url': '/models/starburrow.jscad.js',
        'modes': [
            {
                'label': '🌑 Surface',
                'params': {'mode': 'surface'},
                'prompt': 'subterranean lunar base hub viewed from above, only the collar ring and six tunnel dock ports visible above the regolith surface, dusty grey lunar landscape, photorealistic cinematic lighting',
            },
            {
                'label': '🏗️ Interior',
                'params': {'mode': 'interior'},
                'prompt': 'cross-section of a buried lunar underground hub module showing three gallery floors inside a pressurised cylinder sunk into regolith, central structural column, ladder-access levels, photorealistic',
            },
            {
                'label': '🚀 Transit',
                'params': {'mode': 'transit'},
                'prompt': 'Starship-derived cylinder with shipping ring descending toward the moon surface for burial, an Apollo-style escape tower on top, photorealistic',
            },
        ],
    },
    {
        'id': 'stardig',
        'source_url': '/models/stardig.jscad.js',
        'modes': [
            {
                'label': '⛏️ Operating',
                'params': {'mode': 'operating'},
                'prompt': 'robotic lunar regolith excavation machine in operation, large tracked yellow and dark grey platform with articulated hydraulic boom arm and rotary drum cutter head, outriggers deployed, photorealistic cinematic lighting',
            },
            {
                'label': '🚀 Transit',
                'params': {'mode': 'transit'},
                'prompt': 'compact excavation machine stowed inside a cylindrical Starship-derived shipping ring on the moon surface, four descent engines on top, photorealistic',
            },
        ],
    },
    {
        'id': 'starheater',
        'source_url': '/models/starheater.jscad.js',
        'modes': [
            {
                'label': '☢️ Exterior',
                'params': {'mode': 'exterior'},
                'prompt': 'nuclear thermal distribution module on the moon surface, Starship-derived dark grey cylinder with yellow and black hazard stripes, four insulated hot-water pipe stubs radiating outward at base level, regolith berm ring, green reactor status indicator on roof, photorealistic cinematic lighting',
            },
            {
                'label': '🚀 Descent',
                'params': {'mode': 'descent'},
                'prompt': 'cylindrical nuclear heating module under an Apollo-style escape tower in powered descent above the moon surface, engine plumes from the tower, photorealistic',
            },
        ],
    },
    {
        'id': 'starhelium',
        'source_url': '/models/starhelium.jscad.js',
        'modes': [
            {
                'label': '🔴 Operating',
                'params': {'mode': 'operating'},
                'prompt': 'large helium-3 mining vehicle on the moon surface, six-wheel drive dark grey chassis with front bucket-wheel excavator, horizontal rotary kiln with tall vent chimney, rear cryogenic separator tower, blue helium-3 storage sphere, photorealistic cinematic lighting',
            },
            {
                'label': '🚀 Transit',
                'params': {'mode': 'transit'},
                'prompt': 'helium-3 mining vehicle stowed inside a Starship-derived shipping ring on the moon surface, four descent engines on top of the ring, photorealistic',
            },
        ],
    },
    {
        'id': 'starhopper',
        'source_url': '/models/starhopper.jscad.js',
        'modes': [
            {
                'label': '🌕 Landed',
                'params': {'mode': 'landed'},
                'prompt': 'sub-orbital hopper rocket landed on the moon surface, silver cylinder with tapered nose cone, four deployable landing legs spread wide, six engine bells at the base, cargo hatch on the side, photorealistic cinematic lighting',
            },
            {
                'label': '🚀 Flight',
                'params': {'mode': 'flight'},
                'prompt': 'sub-orbital hopper rocket in powered flight above the moon surface, silver cylinder with nose cone, six engine bells firing bright orange plumes, legs folded, photorealistic cinematic lighting',
            },
        ],
    },
    {
        'id': 'starmirror',
        'source_url': '/models/starmirror.jscad.js',
        'modes': [
            {
                'label': '🌙 Stowed',
                'params': {'mode': 'stowed'},
                'prompt': 'compact solar reflector station on a lunar crater rim, short grey base module with tall mast, flat mirror panel lying horizontal on top of the mast in stowed position, photorealistic cinematic lighting',
            },
            {
                'label': '☀️ Deployed',
                'params': {'mode': 'deployed'},
                'prompt': 'deployed solar concentrator station on a lunar crater rim, short grey base module with tall structural mast, large rectangular aluminised mirror panel angled at 45 degrees to reflect sunlight, guy wire cables to ground anchors, photorealistic cinematic lighting',
            },
        ],
    },
    {
        'id': 'starpiles',
        'source_url': '/models/starpiles.jscad.js',
        'modes': [
            {
                'label': '🚀 Transit',
                'params': {'mode': 'transit'},
                'prompt': 'foundation anchor vehicle in Starship-derived cylinder configuration, twelve steel anchor rods pointing downward from the base, ready for crash-landing deployment, photorealistic cinematic lighting',
            },
            {
                'label': '⚓ Anchored',
                'params': {'mode': 'anchored'},
                'prompt': 'lunar crash-landing foundation anchor after impact, twelve steel pile rods driven into grey regolith, crushed expended hull remnant above surface with orange hazard stripe, photorealistic',
            },
        ],
    },
    {
        'id': 'starscrew',
        'source_url': '/models/starscrew.jscad.js',
        'modes': [
            {
                'label': '🚀 Transit',
                'params': {'mode': 'transit'},
                'prompt': 'helical screw anchor vehicle ready for deployment, dark steel cylinder with large helical thread flights, pointed conical drill tip at the base, wide head disc with four tangential spin nozzles at the top, photorealistic cinematic lighting',
            },
            {
                'label': '⚓ Anchored',
                'params': {'mode': 'anchored'},
                'prompt': 'giant helical screw anchor driven halfway into the grey lunar regolith, upper thread flights and head plate with spin nozzles visible above the surface, photorealistic',
            },
        ],
    },
    {
        'id': 'startent',
        'source_url': '/models/startent.jscad.js',
        'modes': [
            {
                'label': '📦 Stowed',
                'params': {'mode': 'stowed'},
                'prompt': 'compact lunar radiation shelter module on the moon surface, grey cylinder with flat-packed tent membrane bundle on the roof, photorealistic cinematic lighting',
            },
            {
                'label': '🏕️ Deployed',
                'params': {'mode': 'deployed'},
                'prompt': 'fully deployed lunar radiation protection tent on the moon surface, four tall dark grey mast towers supporting a vast flat bright silver membrane over a wide area, central control module, guy wire cables, photorealistic cinematic lighting',
            },
        ],
    },
    {
        'id': 'startrack',
        'source_url': '/models/startrack.jscad.js',
        'modes': [
            {
                'label': '🚀 Transit',
                'params': {'mode': 'transit'},
                'prompt': 'mass driver rail section compact transit package on the moon surface, grey rectangular block with descent engine nozzles at the base, photorealistic cinematic lighting',
            },
            {
                'label': '🛤️ Deployed',
                'params': {'mode': 'deployed'},
                'prompt': 'long electromagnetic mass driver rail section deployed flat on the lunar surface, steel I-beam rail with copper conductor strip on top, concrete tie blocks spaced along the rail, levelling feet, photorealistic cinematic lighting',
            },
        ],
    },
    {
        'id': 'startruck',
        'source_url': '/models/startruck.jscad.js',
        'modes': [
            {
                'label': '🚛 Operating',
                'params': {'mode': 'operating'},
                'prompt': 'intra-base electric cart train on the moon surface, yellow and orange drive unit tractor with LiDAR pod on roof, two grey flatbed cargo carts hitched behind, small wheels, photorealistic cinematic lighting',
            },
        ],
    },
]


def build_modes_jsx(modes):
    lines = []
    for m in modes:
        params_entries = ', '.join(f"mode: '{v}'" if k == 'mode' else f"{k}: '{v}'"
                                   for k, v in m['params'].items())
        lines.append(
            f"    {{ label: '{m['label']}', params: {{ {params_entries} }},\n"
            f"      imaginePrompt: '{m['prompt']}' }},"
        )
    return '\n'.join(lines)


def convert(module):
    src = os.path.join(DOCS_DIR, f"{module['id']}.md")
    dst = os.path.join(DOCS_DIR, f"{module['id']}.mdx")

    with open(src, encoding='utf-8') as f:
        text = f.read()

    # Split out frontmatter
    fm_match = re.match(r'^(---\n.*?\n---)\n', text, re.DOTALL)
    if not fm_match:
        print(f"ERROR: no frontmatter found in {src}")
        return
    frontmatter = fm_match.group(1)
    body = text[fm_match.end():]

    # Find # Title and **Class:** lines and everything after
    lines = body.split('\n')
    title_line = ''
    class_line = ''
    content_after_idx = 0

    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped.startswith('# ') and not title_line:
            title_line = stripped
        elif stripped.startswith('**Class:') and not class_line:
            class_line = stripped
            content_after_idx = i + 1
            break

    remaining = '\n'.join(lines[content_after_idx:])

    modes_jsx = build_modes_jsx(module['modes'])

    mdx = (
        f"{frontmatter}\n"
        f"\n"
        f"import JscadViewer from '@site/src/components/JscadViewer';\n"
        f"\n"
        f"{title_line}\n"
        f"\n"
        f"{class_line}\n"
        f"\n"
        f"## 3D model\n"
        f"\n"
        f"{VIEWER_HEADER}\n"
        f"\n"
        f"<JscadViewer\n"
        f"  sourceUrl=\"{module['source_url']}\"\n"
        f"  height={{500}}\n"
        f"  modes={{[\n"
        f"{modes_jsx}\n"
        f"  ]}}\n"
        f"/>\n"
        f"{remaining}"
    )

    with open(dst, 'w', encoding='utf-8') as f:
        f.write(mdx)
    print(f"Created {dst}")


if __name__ == '__main__':
    for m in MODULES:
        convert(m)
    print("Done.")
