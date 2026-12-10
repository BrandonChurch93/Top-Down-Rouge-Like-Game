# The outlines of the game's name for the boot mark (index.html draws them before any script or file comes).
#   python3 pipeline/art/dev/boot-name.py            prints whether pipeline/art/boot-name.json is what it makes
#   python3 pipeline/art/dev/boot-name.py --write    and writes it
# The words are the Title's own (the text key menu.title.logo of src/data/strings); the type is the page's own
# file, at its heaviest weight; the letters stand apart by TRACKING of the type's em. Needs fontTools (not a
# part of the game's build: the made file is committed, and tests/page/boot-mark.test.ts holds the page to it).
import json, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import fontTools

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'pipeline/art/boot-name.json'
TYPE = 'public/assets/ui/fonts/Vollkorn-wght.ttf'
WORDS = 'DUSK KNIGHT'
TRACKING_EM = 0.06

font = TTFont(str(ROOT / TYPE))
WEIGHT = int(next(a for a in font['fvar'].axes if a.axisTag == 'wght').maxValue)
font = instancer.instantiateVariableFont(font, {'wght': WEIGHT})
glyphs = font.getGlyphSet()
cmap = font.getBestCmap()
em = font['head'].unitsPerEm
pen = SVGPathPen(glyphs)
bounds = BoundsPen(glyphs)
x = 0
for ch in WORDS:
    name = cmap[ord(ch)]
    for p in (pen, bounds):
        glyphs[name].draw(TransformPen(p, (1, 0, 0, -1, x, 0)))
    x += glyphs[name].width + TRACKING_EM * em
x0, y0, x1, y1 = bounds.bounds
made = {
    'what': "The outlines of DUSK KNIGHT in the page's own type, drawn by index.html over the boot mark before any file comes.",
    'words': WORDS, 'type': TYPE, 'weight': WEIGHT, 'tracking_em': TRACKING_EM,
    'made_by': f"pipeline/art/dev/boot-name.py with fontTools {fontTools.version} (varLib.instancer wght={WEIGHT}, the glyphs' outlines at the type's own units, y turned down)",
    'box': [round(x0), round(y0), round(x1 - x0), round(y1 - y0)],
    'd': pen.getCommands(),
}
have = json.loads(OUT.read_text()) if OUT.exists() else {}
same = all(have.get(k) == made[k] for k in ('words', 'type', 'weight', 'tracking_em', 'box', 'd'))
print(f"boot-name: {len(made['d'])} bytes of path, box {made['box']}, weight {WEIGHT}: {'the file is what this makes' if same else 'THE FILE DIFFERS'}")
if '--write' in sys.argv:
    OUT.write_text(json.dumps(made, indent=1) + '\n')
    print(f'boot-name: wrote {OUT.relative_to(ROOT)}')
sys.exit(0 if same or '--write' in sys.argv else 1)
