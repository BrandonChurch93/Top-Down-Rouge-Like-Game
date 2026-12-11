#!/usr/bin/env python3
"""THE LEAF OF THE METHOD'S OWN CHECK (kit/03-METHOD.md l.153: "the fixed stills of each land beside its land
painting (`npm run compare`) agree in colour and mood"): the first land's stills in the three forms (the game as
it is, the light, the named fallback), at the states named, each held against the approved land painting LA1 by
the kit's own command, which judges nothing and writes the measures of each and their difference. NOT the unit's
files of tools/views.mjs (the built page, where the light is not yet): the dev page's stills, at the unit's four
fixed views when the states handed are those (config/showcase.json, units.land-1.views).
  python3 tests/world/light/dev/compare-leaf.py <the records of tools/compare.mjs> <state>=<stills> ... [--see <file>]
The stills: node tests/world/light/dev/light-still.mjs --windows <one window> ... --cost 0 --out <dir>; the records:
node tools/compare.mjs --frame <dir>/light-<window>-<form>.png --picture <LA1> --out <records>/<state>-<form>.png
Every figure on the leaf is read from those records; the leaf's own record is ../proof/compare-leaf.json."""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, OUT, NAMES, fit  # noqa: E402

TALL = 640
NAME = "Dusk Knight - Working - the first land's four fixed views beside its land painting, as it is, lit and in the fallback"
VIEWS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'config', 'showcase.json')))['units']['land-1']['views']
FORMS = [('today', 'THE GAME AS IT IS (no light)'), ('light', 'THE LIGHT, THE GRADE AND THE CODED SHADOWS'), ('fallback', 'THE NAMED FALLBACK (no light map; the grade and the coded shadows)')]


def said(m):
    lu, c = m['luminance'], m['colour']
    return f"luminance: mean {lu['mean']}, the darkest 5% under {lu['p5']}, the brightest 5% over {lu['p95']}, spread {lu['deviation']}; mean colour {c['red']}, {c['green']}, {c['blue']}; dark px {m['dark']:.1%}, light px {m['light']:.1%}"


def drifted(d):
    lu, c = d['luminance'], d['colour']
    s = lambda v: f"{v:+g}"
    return f"LESS THE PAINTING'S: luminance mean {s(lu['mean'])}, darkest 5% {s(lu['p5'])}, brightest 5% {s(lu['p95'])}, spread {s(lu['deviation'])}; colour {s(c['red'])}, {s(c['green'])}, {s(c['blue'])} of 255; dark px {s(round(d['dark'] * 100, 2))} points, light px {s(round(d['light'] * 100, 2))} points"


def main():
    args = sys.argv[1:]
    seen = args[args.index('--see') + 1] if '--see' in args else None
    if seen: args = args[:args.index('--see')]
    recs, states = args[0], [a.split('=', 1) for a in args[1:]]
    facts = {s: json.load(open(os.path.join(d, 'FACTS.json'))) for s, d in states}
    dirs = dict(states)
    win = {s: next(iter(facts[s]['windows'])) for s in facts}
    rec = {s: {f: json.load(open(os.path.join(recs, f'{s}-{f}.png.json'))) for f, _ in FORMS} for s in dirs}
    painting = rec[states[0][0]]['today']['picture']
    for s in rec:
        for f in rec[s]:
            assert rec[s][f]['picture']['sha256'] == painting['sha256']
            w = facts[s]['windows'][win[s]]['stills'][f]
            assert os.path.basename(rec[s][f]['frame']['file']) == w['file'] and rec[s][f]['frame']['sha256'] == w['sha256'], (s, f)
    asked = lambda s: facts[s]['made'].split('light-still.mjs')[1].split('--out')[0].strip()
    record = {'made': 'python3 tests/world/light/dev/compare-leaf.py ' + ' '.join(sys.argv[1:]), 'by': 'node tools/compare.mjs (npm run compare): it judges nothing',
              'stills': {s: facts[s]['made'] for s in facts}, 'painting': painting,
              'frames': {s: {f: {'sha256': rec[s][f]['frame']['sha256'], 'measures': rec[s][f]['frame']['measures'], 'drift': rec[s][f]['drift']} for f in rec[s]} for s in rec},
              'whatTheyAre': "Stills of this seat's dev page (tests/world/light/dev, source-served), the light put in by the page's stand-in of R2. Where a state is named still1 to still4 it is the unit land-1's fixed view of config/showcase.json (units.land-1.views): its replay of judged/, its window, its second times sim_step_hz as the step. They are NOT the files tools/views.mjs makes on the built page: the light is not in the game yet.",
              'label': "MEASURED by the kit's own command on these stills, software drawing. A frame is a view of the game in play, the painting a view of the land with its ruins and water: what each holds differs, so the measures are a reading, not a judgement.",
              'pages': []}
    page = Page("Dusk Knight, working: the first land's stills beside its land painting, by the kit's own command (the light and the grade, P6)")
    page.text('kit/03-METHOD.md l.153, the verification of the light: "the fixed stills of each land beside its land painting (`npm run compare`) agree in colour and mood". '
              "Each still below was held against the approved land painting LA1 by `node tools/compare.mjs --frame <still> --picture <LA1>`; the command judges nothing and writes the measures of each "
              f"and the frame's less the painting's. Drawn by {facts[states[0][0]]['drawing']}; R2 by {facts[states[0][0]]['windows'][win[states[0][0]]]['r2']}; the land's look as it stands (a working pick, not approved). "
              "WHAT THESE STILLS ARE: the unit land-1's four fixed views of config/showcase.json (units.land-1.views: the replay of judged/, the window and the second of each; the step is the second times the rules' steps a second), "
              "drawn by this seat's dev page with the light put in by the page's stand-in. NOT the files tools/views.mjs makes on the built page: the light is not in the game yet.", 17)
    page.y += 8
    for s, _ in states:
        w = facts[s]['windows'][win[s]]
        shows = VIEWS.get(s, {}).get('shows')
        page.text(f"{s.upper().replace('-', ' ')}{' (' + shows + ')' if shows else ''}: {NAMES[win[s]]} {w['width']}x{w['height']}; {asked(s)}", 16, True)
        pic = lambda f: Image.open(os.path.join(dirs[s], w['stills'][f]['file'])).convert('RGB')
        small = (lambda im: fit(im)) if w['width'] >= w['height'] else (lambda im: im.resize((round(im.width * TALL / im.height), TALL), Image.LANCZOS))
        page.row([(label, small(pic(f)), [drifted(rec[s][f]['drift'])]) for f, label in FORMS])
    page.row([('THE LAND PAINTING LA1 (approved), the whole of it', fit(Image.open(painting['file']).convert('RGB')), [said(painting['measures'])]),
              ('', Image.new('RGB', (1, 1), (244, 242, 236)), []), ('', Image.new('RGB', (1, 1), (244, 242, 236)), [])])
    page.text('WHAT I SEE, not a ruling: ' + (open(seen).read().strip() if seen else 'NOT LOOKED AT YET.'), 16)
    for old in os.listdir(OUT):
        if old.startswith(NAME + ' - '): os.remove(os.path.join(OUT, old))
    page.save(NAME, record)
    json.dump(record, open(os.path.join(OUT, 'compare-leaf.json'), 'w'), indent=1)
    open(os.path.join(OUT, 'compare-leaf.json'), 'a').write('\n')


if __name__ == '__main__':
    main()
