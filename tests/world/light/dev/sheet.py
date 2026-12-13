#!/usr/bin/env python3
"""The sheet of the light and the grade (the lead's fb38 and fb39 of Dec 10, 2026): level one of the first land
in each window, ONE state drawn three ways (the game as it is | the light, the grade and the coded shadows | the
named fallback: the grade and the coded shadows alone), beside SC1, LA1 and FX7-1; under each column the time of
a picture in this machine's software drawing. One page a window, and one page of what was read.

  python3 tests/world/light/dev/sheet.py <the stills' folder of light-still.mjs> <the references' folder> \
      [--offer <a second stills' folder, made with --look>] [--blend <read-blend's json>] [--land <read-land's json>]

It lays what light-still.mjs, read-land.py and read-blend.py wrote, and measures nothing itself but the pages'
own size. The pages go to tests/world/light/proof/ as JPEG under 3 MB each, with a record of them.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'proof')
PAPER, INK, DIM = (244, 242, 236), (20, 20, 22), (90, 90, 96)
LIMIT_B = 3_000_000
PAD, GAP, COL = 28, 14, 780
W = 2 * PAD + 3 * COL + 2 * GAP
# The lead's mail of Dec 4, 2026, 8:47 AM MT, (ii): the line a sheet carries, word for word.
CLOSING = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line "
           "before Brandon's word in writing.")
MODES = (('today', 'THE GAME AS IT IS (no light)'), ('light', 'THE LIGHT, THE GRADE AND THE CODED SHADOWS'),
         ('fallback', 'THE NAMED FALLBACK (kit/03-METHOD.md l.154): no light map, the grade and the coded shadows alone'))
REFS = (('SC1.png', 'SC1, approved (the target of the bodies and their shadows)'), ('LA1.png', 'LA1, approved (the land: its day, its ground)'),
        ('FX7-1.png', 'FX7-1, approved (the effects: what a weapon lights)'))
NAMES = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', size)


def wrap(dr, text, f, width):
    out, line = [], ''
    for word in text.split():
        t = (line + ' ' + word).strip()
        if dr.textlength(t, font=f) <= width or not line: line = t
        else: out.append(line); line = word
    if line: out.append(line)
    return out


class Page:
    def __init__(self, title):
        self.im = Image.new('RGB', (W, 9000), PAPER)
        self.dr = ImageDraw.Draw(self.im)
        self.y = PAD
        self.text(title, 30, True)
        self.y += 6

    def text(self, t, size=16, bold=False, x=PAD, width=W - 2 * PAD, ink=INK):
        f = font(size, bold)
        for ln in wrap(self.dr, t, f, width):
            self.dr.text((x, self.y), ln, font=f, fill=ink)
            self.y += int(size * 1.36)

    def row(self, cells):
        """cells: (label, picture, under) each a column wide; every label and under-line laid whole."""
        f, fu = font(16, True), font(15)
        tops = [wrap(self.dr, c[0], f, COL) for c in cells]
        top = max(len(t) for t in tops) * 22 + 6
        tall = max(c[1].height for c in cells)
        unders = [sum((wrap(self.dr, u, fu, COL) for u in c[2]), []) for c in cells]
        for i, c in enumerate(cells):
            x = PAD + i * (COL + GAP)
            for k, ln in enumerate(tops[i]): self.dr.text((x, self.y + k * 22), ln, font=f, fill=INK)
            self.im.paste(c[1], (x, self.y + top))
            for k, ln in enumerate(unders[i]): self.dr.text((x, self.y + top + tall + 8 + k * 20), ln, font=fu, fill=INK)
        self.y += top + tall + 8 + max(len(u) for u in unders) * 20 + 18

    def save(self, name, record):
        self.y += 6
        self.text(CLOSING, 20, True)
        sheet = self.im.crop((0, 0, W, self.y + PAD))
        full = f'{name} - {sheet.width}x{sheet.height}.jpg'
        path = os.path.join(OUT, full)
        for q in (90, 86, 82, 78, 74):
            sheet.save(path, 'JPEG', quality=q)
            if os.path.getsize(path) < LIMIT_B: break
        size = os.path.getsize(path)
        assert size < LIMIT_B, (full, size)
        record['pages'].append({'file': full, 'bytes': size, 'quality': q, 'size': [sheet.width, sheet.height]})
        print(full, size, 'quality', q)


def fit(im, width=COL):
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


def about(im, cx, cy, w, h, zoom=1):
    w0, h0 = w // zoom, h // zoom
    x = min(max(cx - w0 // 2, 0), im.width - w0); y = min(max(cy - h0 // 2, 0), im.height - h0)
    c = im.crop((x, y, x + w0, y + h0))
    return c if zoom == 1 else c.resize((w, h), Image.NEAREST)


def ms(cost, mode):
    c = cost.get(mode)
    if not c: return ['no time was taken']
    return [f"MEASURED, a picture in software: {c['median']:.1f} ms (median of {c['n']}; {c['least']:.1f} to {c['most']:.1f})" + (f"; of it the light's own table {c['beginMedian']:.2f} ms" if mode != 'today' else ''),
            'On a real phone: UNKNOWN until a probe reads it.']


def settings(look):
    s = look['shadow']
    return (f"THE SETTINGS USED (src/core/look/index.ts, LA1; every one a PICK): ambient {look['ambient']}, grade {look['grade']}, the key throws a shadow on the screen to x {look['keyTo']['x']}, y {look['keyTo']['y']} "
            f"(x right, y down); a live weapon's light: colour {look['weapon']['colour']}, reach {look['weapon']['reachL']} L, gain {look['weapon']['gain']}; a gem's: colour {look['gem']['colour']}, reach {look['gem']['reachL']} L, "
            f"gain {look['gem']['gain']}; all lights together add at most {look['most']} at a place; of the light above white {look['glow']} is laid back on the floor as glow, never above the plan's weapon_ground_alpha_max; a body's coded shadow, in its own radius: half length {s['longR']}, half width {s['wideR']}, its middle {s['offR']} from the foot, "
            f"{s['ofContact']} of the plan's contact shadow's strength; one cell of the light's table is {look['cellL']} L.")


def main():
    argv = sys.argv[1:]
    opt = {}
    for k in ('--offer', '--blend', '--land'):
        if k in argv:
            i = argv.index(k); opt[k] = argv[i + 1]; del argv[i:i + 2]
    stills, refs = argv[0], argv[1]
    facts = json.load(open(os.path.join(stills, 'FACTS.json')))
    os.makedirs(OUT, exist_ok=True)
    record = {'made': 'python3 tests/world/light/dev/sheet.py', 'stills': facts['made'], 'browser': facts['browser'], 'drawing': facts['drawing'], 'seed': facts['seed'],
              'holdS': facts['holdS'], 'look': facts['look'], 'windows': {}, 'pages': []}
    ref = [(label, Image.open(os.path.join(refs, f)).convert('RGB')) for f, label in REFS]
    for name, win in facts['windows'].items():
        w, h = win['width'], win['height']
        ims = {m: Image.open(os.path.join(stills, win['stills'][m]['file'])).convert('RGB') for m, _ in MODES}
        lit = win['stills']['light']['facts']
        p = Page(f"Dusk Knight, working: the light and the grade, first sheet. Level one of the first land, {NAMES.get(name, name)}, {w}x{h}")
        p.text(f"ONE state of a run of the real rules (seed {facts['seed']}, the knight held still {facts['holdS']} s of the rules' clock, tick {win['held']['tick']}; {win['held']['enemies']} enemies, {win['held']['gems']} gems; live: {', '.join(win['held']['shapes']) or 'no shape'}), "
               f"drawn three ways on the build's own scene and render path. R2 IS NOT CUT YET: the light is laid by {win['r2']} of R2 (tests/world/light/dev/light.ts), in the form agreed with the scene's builder. "
               f"The packs are this disk's own cut of the sources (the committed pack of land 1 is behind them). The light of this picture: {lit['lights']} lights, {lit['shadows']} coded shadows, a table of {lit['cols']} by {lit['rows']} cells.")
        p.text(settings(facts['look']))
        p.y += 8
        p.row([(label, fit(ims[m]), ms(win['cost'], m)) for m, label in MODES])
        cw, ch = COL, 520
        # where the light lies on the page: the middle of the box of the cells that glow (the still tool's own
        # facts), which is where the knight and his weapons are; the window's middle where nothing glows
        cx, cy = w // 2, h // 2
        v, gb = win['stills']['light']['view'], lit.get('glowBox')
        if gb:
            cx = round((lit['x0'] + (gb['c0'] + (gb['cols'] - 1) / 2) * lit['cellL'] - v['x']) * v['pxPerL'] + w / 2)
            cy = round((lit['y0'] + (gb['r0'] + (gb['rows'] - 1) / 2) * lit['cellL'] - v['y']) * v['pxPerL'] + h / 2)
        p.row([(f'The same, about the middle of the light, one px of the game for one px of the page', about(ims[m], cx, cy, cw, ch), []) for m, _ in MODES])
        p.row([(f'The same, twice the size', about(ims[m], cx, cy, cw, ch, 2), []) for m, _ in MODES])
        p.row([(label, fit(im), []) for label, im in ref])
        record['windows'][name] = {'size': [w, h], 'held': win['held'], 'r2': win['r2'], 'cost': {m: {k: v for k, v in c.items() if k not in ('ms', 'beginMs')} for m, c in win['cost'].items()},
                                   'todayAgainSame': win['todayAgainSame'], 'light': lit, 'sha256': {m: win['stills'][m]['sha256'] for m, _ in MODES}}
        p.save(f'Dusk Knight - Working - the light and the grade, first sheet, {NAMES.get(name, name)}', record)
    # the page of what was read
    p = Page('Dusk Knight, working: the light and the grade, first sheet. What was read, and what the ambient light costs')
    if '--land' in opt:
        land = json.load(open(opt['--land']))
        L = land['land']; b = L['beside_stone']; sf = L['stone_faces']
        record['land'] = {'file': L['file'], 'shaded_faces_towards': b['shadows_fall_towards'], 'stone_lit': L['stone_lit'], 'stone_shaded': L['stone_shaded'], 'lit_over_shaded_linear': L['lit_over_shaded_linear'],
                          'ground': L['ground'], 'stills': [{'file': s['file'], 'ground': s['ground']} for s in land['stills']]}
        p.text('THE LIGHT OF LA1, AS READ FROM ITS PIXELS (tests/world/light/dev/read-land.py; a reading of one picture by the reader\'s own thresholds, STATED until a test holds it):', 17, True)
        p.text(f"DIRECTION: on its stone the shaded faces lie towards x {b['shadows_fall_towards']['x']}, y {b['shadows_fall_towards']['y']} of the lit ones (x right, y down; {b['shadows_fall_towards']['deg']} degrees): DOWN the page. The key stands high and behind the scene. "
               f"Whether the shadows lean left or right is NOT settled: the reader says a little left, the eye on single blocks a little right, and SC1's bodies throw their pools down and a little right. PICK: down and a little right, as SC1.")
        p.text(f"TEMPERATURE: the lit stone is {L['stone_lit']['mean_srgb']} (red over blue {L['stone_lit']['red_over_blue']}), the shaded stone {L['stone_shaded']['mean_srgb']} (red over blue {L['stone_shaded']['red_over_blue']}): "
               f"a near white key, a little warm, and shades warmer still; no cool fill is read. Lit over shaded in linear light: {L['lit_over_shaded_linear']}. Fill and rim: UNKNOWN, not read.")
        said = ('the game as it is', 'with the light (the ambient white)', "with the light at ACE2's ambient")
        g = [f"{said[i] if len(land['stills']) == len(said) else s['file'][:40]}: {s['ground']['mean_srgb']}" for i, s in enumerate(land['stills'])]
        p.text(f"THE GROUND: LA1's own ground (grass and earth) is {L['ground']['mean_srgb']} in the mean; the game's, in the wide window's stills of this sheet: {'; '.join(g)}. The floor is painted from LA1 and already holds its day: so the ambient light of this land is WHITE and its grade is white (PICKS).")
        p.y += 8
    if '--blend' in opt:
        bl = json.load(open(opt['--blend']))
        record['blend'] = bl
        c = bl['corners']
        p.text('LINEAR OR sRGB, AS MEASURED (tests/world/light/dev/read-blend.py, on the two stills below):', 17, True)
        p.text(f"The light is multiplied over the floor IN THE PICTURES' OWN BYTES (sRGB), not in linear light: far from every light, in the four corners of the wide window, "
               f"the lit still is the still as today times the table's byte over 255 within one of 255 on {min(x['held_as_bytes'] for x in c) * 100:.1f} to {max(x['held_as_bytes'] for x in c) * 100:.1f} in a hundred of the pixels; "
               f"read as linear light the same holds on {min(x['held_as_linear'] for x in c) * 100:.1f} to {max(x['held_as_linear'] for x in c) * 100:.1f} in a hundred. The render path has no linear step (src/core/renderer.ts: one renderer, no pass, no filter).")
        p.y += 8
    if '--offer' in opt:
        of = json.load(open(os.path.join(opt['--offer'], 'FACTS.json')))
        win = of['windows']['wide']
        a = Image.open(os.path.join(opt['--offer'], win['stills']['today']['file'])).convert('RGB')
        b2 = Image.open(os.path.join(opt['--offer'], win['stills']['light']['file'])).convert('RGB')
        record['offer'] = {'look': of['look'], 'made': of['made'], 'cost': {m: {k: v for k, v in c.items() if k not in ('ms', 'beginMs')} for m, c in win['cost'].items()}}
        p.text('WHAT AN AMBIENT LIGHT UNDER WHITE DOES (not my pick; shown so that it can be ruled):', 17, True)
        p.text(f"With the ambient light of ACE2 ({of['look']['ambient']}; research/motion-test/README.md) the weapon lights the bodies near it, which a white ambient cannot do (a tint only darkens: under a white ambient the ground is lit by the glow and no figure is lit). "
               f"It costs the day: the ground stands a tenth and more under LA1's, and yellower. The wide window, the same state:")
        p.y += 6
        p.row([('THE GAME AS IT IS', fit(a), ms(win['cost'], 'today')), (f"THE LIGHT WITH ACE2'S AMBIENT {of['look']['ambient']}", fit(b2), ms(win['cost'], 'light')), (ref[1][0], fit(ref[1][1]), [])])
        p.row([('about the window\'s middle, one px for one px', about(a, a.width // 2, a.height // 2, COL, 520), []), ('about the window\'s middle, one px for one px', about(b2, a.width // 2, a.height // 2, COL, 520), []),
               ('LA1, one px for one px', about(ref[1][1], 1100, 700, COL, 520), [])])
    p.text('NOT BUILT IN THIS FORM: the light of what lives only in the scene\'s memory (a burst, a spark, a trace); a colour of light for each weapon; the lights of the land\'s props; cast shadows of walls and props (their own shadows are in their pictures); '
           'the thinning by graphics_quality and by flashing; R2 itself (the scene builder\'s). LIMITS: one colour a figure; a tint can only darken, so a figure is never lit above its own picture; the outline pair is in the bodies\' pictures: '
           'a black outline stays black under any tint, a pale line would be dimmed with its body. The slot lies under hazard, warning, arena and ring (R33): none of them is dimmed.')
    p.save('Dusk Knight - Working - the light and the grade, first sheet, what was read', record)
    with open(os.path.join(OUT, 'first-sheet.json'), 'w') as f:
        json.dump(record, f, indent=1); f.write('\n')


if __name__ == '__main__':
    main()
