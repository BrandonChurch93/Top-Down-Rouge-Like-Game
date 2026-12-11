#!/usr/bin/env python3
"""THE LEAF OF THE METHOD'S OWN CHECK (kit/03-METHOD.md l.153: "the fixed stills of each land beside its land
painting (`npm run compare`) agree in colour and mood"): the first land's stills in the three forms (the game as
it is, the light, the named fallback), early and late in its first level, each held against the approved land
painting LA1 by the kit's own command, which judges nothing and writes the measures of each and their difference.
  python3 tests/world/light/dev/compare-leaf.py <early stills> <late stills> <the records of tools/compare.mjs>
The stills: node tests/world/light/dev/light-still.mjs --windows wide ... --cost 0 --out <dir>; the records:
node tools/compare.mjs --frame <dir>/light-wide-<form>.png --picture <LA1> --out <records>/<early|late>-<form>.png
Every figure on the leaf is read from those records; the leaf's own record is ../proof/compare-leaf.json."""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, OUT, NAMES, fit  # noqa: E402

WINDOW = 'wide'
FORMS = [('today', 'THE GAME AS IT IS (no light)'), ('light', 'THE LIGHT, THE GRADE AND THE CODED SHADOWS'), ('fallback', 'THE NAMED FALLBACK (no light map; the grade and the coded shadows)')]


def said(m):
    lu, c = m['luminance'], m['colour']
    return f"luminance: mean {lu['mean']}, the darkest 5% under {lu['p5']}, the brightest 5% over {lu['p95']}, spread {lu['deviation']}; mean colour {c['red']}, {c['green']}, {c['blue']}; dark px {m['dark']:.1%}, light px {m['light']:.1%}"


def drifted(d):
    lu, c = d['luminance'], d['colour']
    s = lambda v: f"{v:+g}"
    return f"LESS THE PAINTING'S: luminance mean {s(lu['mean'])}, darkest 5% {s(lu['p5'])}, brightest 5% {s(lu['p95'])}, spread {s(lu['deviation'])}; colour {s(c['red'])}, {s(c['green'])}, {s(c['blue'])} of 255; dark px {s(round(d['dark'] * 100, 2))} points, light px {s(round(d['light'] * 100, 2))} points"


def main():
    early, late, recs = sys.argv[1:4]
    facts = {'early': json.load(open(os.path.join(early, 'FACTS.json'))), 'late': json.load(open(os.path.join(late, 'FACTS.json')))}
    dirs = {'early': early, 'late': late}
    rec = {s: {f: json.load(open(os.path.join(recs, f'{s}-{f}.png.json'))) for f, _ in FORMS} for s in dirs}
    painting = rec['early']['today']['picture']
    for s in rec:
        for f in rec[s]:
            assert rec[s][f]['picture']['sha256'] == painting['sha256']
            w = facts[s]['windows'][WINDOW]['stills'][f]
            assert os.path.basename(rec[s][f]['frame']['file']) == w['file'], (rec[s][f]['frame']['file'], w['file'])
    record = {'made': 'python3 tests/world/light/dev/compare-leaf.py ' + ' '.join(sys.argv[1:]), 'by': 'node tools/compare.mjs (npm run compare): it judges nothing',
              'stills': {s: facts[s]['made'] for s in facts}, 'painting': painting,
              'frames': {s: {f: {'sha256': rec[s][f]['frame']['sha256'], 'measures': rec[s][f]['frame']['measures'], 'drift': rec[s][f]['drift']} for f in rec[s]} for s in rec},
              'label': "MEASURED by the kit's own command on these stills: one window, two states of one level, software drawing. The frame is a view of the game in play, the painting a view of the land with its ruins and water: what each holds differs, so the measures are a reading, not a judgement.",
              'pages': []}
    page = Page("Dusk Knight, working: the first land's stills beside its land painting, by the kit's own command (the light and the grade, P6)")
    w0 = facts['early']['windows'][WINDOW]
    page.text('kit/03-METHOD.md l.153, the verification of the light: "the fixed stills of each land beside its land painting (`npm run compare`) agree in colour and mood". '
              f"Each still below was held against the approved land painting LA1 by `node tools/compare.mjs --frame <still> --picture <LA1>`; the command judges nothing and writes the measures of each "
              f"and the frame's less the painting's. {NAMES[WINDOW]} {w0['width']}x{w0['height']}, drawn by {facts['early']['drawing']}; R2 by {w0['r2']}; the land's look as it stands (a working pick, not approved).", 17)
    page.y += 8
    names = {'early': f"EARLY: {facts['early']['made'].split('light-still.mjs')[1].split('--out')[0].strip()}", 'late': f"LATE: {facts['late']['made'].split('light-still.mjs')[1].split('--out')[0].strip()}"}
    for s in ('early', 'late'):
        page.text(names[s], 16, True)
        page.row([(label, fit(Image.open(os.path.join(dirs[s], facts[s]['windows'][WINDOW]['stills'][f]['file'])).convert('RGB')), [drifted(rec[s][f]['drift'])]) for f, label in FORMS])
    page.row([('THE LAND PAINTING LA1 (approved), the whole of it', fit(Image.open(painting['file']).convert('RGB')), [said(painting['measures'])]),
              ('', Image.new('RGB', (1, 1), (243, 242, 238)), []), ('', Image.new('RGB', (1, 1), (243, 242, 238)), [])])
    see = open(sys.argv[4]).read().strip() if len(sys.argv) > 4 else 'NOT LOOKED AT YET.'
    page.text('WHAT I SEE, not a ruling: ' + see, 16)
    page.save("Dusk Knight - Working - the first land's stills beside its land painting, as it is, lit and in the fallback, early and late", record)
    json.dump(record, open(os.path.join(OUT, 'compare-leaf.json'), 'w'), indent=1)
    open(os.path.join(OUT, 'compare-leaf.json'), 'a').write('\n')


if __name__ == '__main__':
    main()
