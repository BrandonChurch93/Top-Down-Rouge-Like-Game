#!/usr/bin/env python3
"""A LORD IN HIS OWN LEVEL, as his painter lays him (src/world/bodies/lord.ts): cuts of the game's own window at
the first tick or two of each step of each phase of his fight, three over each break and six over his death,
with the step the scene's item says and the key the painter laid under every cut. The level, the seed and the
rider are the stills' own (src/world/bodies/dev/lord-still.mjs writes them and LORD.json).

Run, a window at a time where the disk is short (the stills of a window are some 150 MB):
     node src/world/bodies/dev/lord-still.mjs --seed 20261202 --level LA1.10 --windows wide --card 'Castellan Vane' --out out/work/bodies/lord-wide
     MAIN=<short sha> FROM=out/work/bodies/lord-wide CARD='Castellan Vane' NAME='Castellan Vane' PART=body-la1-castellan-vane python3 assets-src/body-common/lord-proof.py

It writes a sheet a window and the record of the windows run so far (proof/lord-level.json: each still's step, phase,
tick, card and key, his foot point, his height and his top on the picture by the laid key's own height in the pack;
tests/world/bodies/lord-level.test.ts holds it).

PROVEN before a sheet is written (differ.py): the cuts of one break that lay two keys, and of the death, are not
one picture; a break lays its three keys and the death its six, in order. The cut's room about the body
(REACH_UP, REACH_DOWN, REACH_SIDE, in parts of the body's drawn length) and ACROSS are the sheet's own layout; the
body's length is the part's own (part.json, size.L), the px a L each still's own.
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S   # noqa: E402
import differ       # noqa: E402

STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
MAIN = os.environ.get('MAIN') or S.main_of().removeprefix('main ')
CARD = os.environ['CARD']
NAME = os.environ['NAME']
PART = os.environ['PART']
FROM = os.environ.get('FROM', 'out/work/bodies/lord')
REACH_UP, REACH_DOWN, REACH_SIDE = 1.25, 0.3, 0.95
ACROSS = 9
TIMED = ('break', 'dying')
WHAT = ("A LORD IN HIS OWN LEVEL, MEASURED BY A BROWSER (src/world/bodies/dev/lord-still.mjs, a run a window; "
        "assets-src/body-common/lord-proof.py): each still of his fight with the step and the phase the rules said, the tick, "
        "the card and the key his painter laid, the place of his foot point in the window, the px a L of the view, and his "
        "height and his top on the picture by the laid key's own height in the pack. tests/world/bodies/lord-level.test.ts holds it.")


def captioned(cell, words, font):
    out = Image.new('RGB', (cell.width, cell.height + round(font.size * 1.4) * len(words)), S.BAND)
    out.paste(cell, (0, 0))
    d = ImageDraw.Draw(out)
    for i, w in enumerate(words):
        d.text((2, cell.height + round(font.size * 1.4) * i), w, font=font, fill=S.WORDS)
    return out


def row_of(cells, gap=4):
    out = Image.new('RGB', (sum(c.width + gap for c in cells) + gap, max(c.height for c in cells) + 2 * gap), S.BAND)
    x = gap
    for c in cells:
        out.paste(c, (x, gap))
        x += c.width + gap
    return out


def titled(row, words, font):
    wide = 16 + round(ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(words, font=font))
    out = Image.new('RGB', (max(row.width, wide), row.height + round(font.size * 1.6)), S.BAND)
    ImageDraw.Draw(out).text((8, round(font.size * 0.3)), words, font=font, fill=S.TITLE)
    out.paste(row, (0, round(font.size * 1.6)))
    return out


def stack(rows):
    out = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), S.BAND)
    y = 0
    for r in rows:
        out.paste(r, (0, y))
        y += r.height
    return out


def main():
    lord = json.load(open(os.path.join(ROOT, FROM, 'LORD.json')))
    drawn_l = json.load(open(os.path.join(ROOT, 'assets-src', PART, 'part.json')))['size']['L']
    small = ImageFont.load_default(size=11)
    head = ImageFont.load_default(size=16)
    rows, said, held = {}, [], {}
    frames = json.load(open(os.path.join(ROOT, 'public', 'assets', lord['level'].split('.')[0].lower(), 'pack.json')))['frames']
    tree = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    rec_path = os.path.join(HERE, 'proof', 'lord-level.json')
    rec = json.load(open(rec_path)) if os.path.exists(rec_path) else {}
    rec.update({'what': WHAT, 'part': PART, 'card': CARD, 'level': lord['level'], 'seed': lord['seed'], 'rider': lord['rider'], 'keptAlive': lord['keptAlive']})
    rec.setdefault('windows', {})
    counted = []
    for window in lord['windows']:
        stills = [s for s in lord['stills'] if s['window'] == window and s['card'] == CARD]
        if not stills:
            sys.exit(f'STOPPED: {window}: no still of the fight of {CARD}')
        said.append(f'{S.WINDOWS[window]}: {len(stills)} cuts at {min(s["at"]["pxPerL"] for s in stills):.2f} to {max(s["at"]["pxPerL"] for s in stills):.2f} px a L '
                    f'(the fight\'s camera; {stills[0]["at"]["basePxPerL"]:.2f} at rest), his drawn length {drawn_l} L = {drawn_l * min(s["at"]["pxPerL"] for s in stills):.0f} to {drawn_l * max(s["at"]["pxPerL"] for s in stills):.0f} px')
        cells = {}
        noted = []
        for s in stills:
            a = s['at']
            if a is None:
                sys.exit(f'STOPPED: {s["file"]}: the painter was handed no body')
            k = a['pxPerL']
            x0, x1 = round(a['px'] - REACH_SIDE * drawn_l * k), round(a['px'] + REACH_SIDE * drawn_l * k)
            y0, y1 = round(a['py'] - REACH_UP * drawn_l * k), round(a['py'] + REACH_DOWN * drawn_l * k)
            im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
            cut = Image.new('RGB', (x1 - x0, y1 - y0), S.BAND)
            # a cut whose room lies off the window (the lord outside the view on that tick) stays the band's colour
            box = (max(0, x0), max(0, y0), min(im.width, x1), min(im.height, y1))
            if box[2] > box[0] and box[3] > box[1]:
                cut.paste(im.crop(box), (max(0, -x0), max(0, -y0)))
            else:
                print(f'OFF THE WINDOW: {window}, tick {s["tick"]}, {s["pose"]}: his foot point ({a["px"]:.0f}, {a["py"]:.0f}) of {im.width}x{im.height}')
            step = s['pose'] + (' (open)' if s['open'] else '')
            cells.setdefault(s['phase'], []).append((s, cut, captioned(cut, [f'{step}', f'tick {s["tick"]} (+{s["tick"] - s["since"]})', a['key'] or 'NO KEY LAID'], small)))
            f = frames.get(f'{PART}/{a["key"]}')
            if f is None:
                sys.exit(f'STOPPED: {s["file"]}: the key {a["key"]} is no frame of the pack')
            tall = f['hL'] * k
            noted.append({'phase': s['phase'], 'step': s['pose'], 'open': bool(s['open']), 'tick': s['tick'], 'since': s['since'], 'card': a['card'] or '', 'key': a['key'],
                          'flash': bool(a['flash']), 'pxPerL': round(k, 4), 'footPx': [round(a['px'], 2), round(a['py'], 2)], 'heightPx': round(tall, 2), 'topPx': round(a['py'] - f['ay'] * tall, 2)})
            if s['pose'] not in TIMED:
                held.setdefault(f'{s["pose"]}{" open" if s["open"] else ""}', set()).add(a['key'])
        fight = [int(w.split(':')[0]) for w in lord['fights'][window] if int(w.split(':')[1]) == stills[0]['fight']]
        rec['windows'][window] = {'tree': tree, 'main': MAIN, 'width': stills[0]['width'], 'height': stills[0]['height'], 'basePxPerL': stills[0]['at']['basePxPerL'],
                                  'fightFirstTick': min(fight), 'dyingFromTick': max(fight), 'steps': len(fight), 'stills': noted}
        off = [n for n in noted if n['topPx'] < 0 or n['footPx'][1] > stills[0]['height']]
        counted.append(f'{S.WINDOWS[window]}: {len(noted)} cuts; his height {min(n["heightPx"] for n in noted):.0f} to {max(n["heightPx"] for n in noted):.0f} px; '
                       f'{sum(n["flash"] for n in noted)} with the hit\'s pulse on him; {sum(n["step"] in ("rest", "approach") and "-flinch-" in n["key"] for n in noted)} of rest or approach in a flinch key; '
                       f'{len(off)} with his top or his foot outside the window' + (f' ({", ".join(n["step"] + " p" + str(n["phase"]) for n in off)})' if off else ''))
        for phase in sorted(cells):
            # PROVEN: the keys of a break and of the death are laid in order, and their cuts are not one picture
            for pose in TIMED:
                run = [(s, cut) for s, cut, _ in cells[phase] if s['pose'] == pose]
                keys = [s['at']['key'] for s, _ in run]
                if run and keys != sorted(set(keys)):
                    sys.exit(f'STOPPED: {window}, phase {phase}, {pose}: the keys laid are {keys}')
                for (sa, ca), (sb, cb) in zip(run, run[1:]):
                    if ca.size == cb.size:
                        differ.must_differ(ca, cb, f'{window}, phase {phase}: {sa["at"]["key"]} and {sb["at"]["key"]}')
                if run:
                    said.append(f'{S.WINDOWS[window]}, phase {phase}, {pose}: keys {", ".join(keys)}')
            line = [c for _, _, c in cells[phase]]
            for i in range(0, len(line), ACROSS):
                rows.setdefault(window, []).append(titled(row_of(line[i:i + ACROSS]), f'{S.WINDOWS[window].upper()} at 100 percent of the fight\'s own camera. PHASE {phase}' + (f', cuts {i + 1} to {min(len(line), i + ACROSS)}' if len(line) > ACROSS else ''), head))
    lines = [
        f'EVERY CUT IS THE GAME\'S OWN WINDOW in level {lord["level"]}, seed {lord["seed"]}, the real rules, the game\'s painted floor and marks, the bodies\' dev page\'s meeting rider kept alive (the contract\'s test switch); the lord laid by his painter (src/world/bodies/lord.ts) from the pack made of assets-src/. Under each: the step the scene\'s item says, the tick (and how far into the step), the key laid.',
        'WHAT HE SHOWS: the item says his step, his phase and, through a card, the card and the step\'s two ticks (src/world/bodies/lord.ts): the key under each cut is the one his painter laid on that tick.',
        'The steps held in one key, as laid here: ' + '; '.join(f'{k}: {", ".join(sorted(v))}' for k, v in sorted(held.items())) + '.',
        'MEASURED: ' + '. '.join(said) + '.',
        f'THE KEYS are generated working pictures of the knight\'s painter, NOT APPROVED (assets-src/{PART}/RECIPE.md). Made on main {MAIN}; the part is the tree\'s own.',
        'COUNTED ON THESE CUTS, for a fresh eye: ' + '; '.join(counted) + '. The page\'s rider rides at the lord and stands by him or on him in the cuts (the page\'s own, not the game\'s play).',
        STATUS,
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {NAME} in his own level as his painter lays him today'
    for f in os.listdir(folder):
        # the sheets of this run's windows alone: a window is run by itself where the disk is short
        if f.startswith(stem) and any(f', {S.WINDOWS[w]} at 100 percent' in f for w in lord['windows']):
            os.remove(os.path.join(folder, f))
    json.dump(rec, open(rec_path, 'w'), indent=1)
    open(rec_path, 'a').write('\n')
    # a sheet a window (both on one are over the limit of a proof)
    for window in lord['windows']:
        sheet = S.legend(stack(rows[window]), f'{NAME}: IN HIS OWN LEVEL AS HIS PAINTER LAYS HIM TODAY, each step of each phase of his fight, his two gates and his death; {S.WINDOWS[window]} at 100 percent', lines)
        name = f'{stem}, each step of each phase, the gates and the death, {S.WINDOWS[window]} at 100 percent (main {MAIN}) - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(folder, name))
        print(f'{name}  {size} bytes')
    print('\n'.join(said))


if __name__ == '__main__':
    main()
