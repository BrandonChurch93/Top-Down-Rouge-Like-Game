#!/usr/bin/env python3
"""A LORD IN HIS OWN LEVEL, as his painter lays him (src/world/bodies/lord.ts): cuts of the game's own window at
the first tick or two of each step of each phase of his fight, three over each break and six over his death,
with the step the scene's item says and the key the painter laid under every cut. The level, the seed and the
rider are the stills' own (src/world/bodies/dev/lord-still.mjs writes them and LORD.json).

Run: node src/world/bodies/dev/lord-still.mjs --seed 20261202 --level LA1.10 --windows wide,phoneUpright
     MAIN=<short sha> CARD=<the fight's card> NAME='Castellan Vane' PART=body-la1-castellan-vane python3 assets-src/body-common/lord-proof.py

PROVEN before a sheet is written (differ.py): the cuts of one break that lay two keys, and of the death, are not
one picture; a break lays its three keys and the death its six, in order. The cut's room about the body
(REACH_UP, REACH_DOWN, REACH_SIDE, in parts of the body's drawn length) and ACROSS are the sheet's own layout; the
body's length is the part's own (part.json, size.L), the px a L each still's own.
"""
import json, os, sys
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
    for window in lord['windows']:
        stills = [s for s in lord['stills'] if s['window'] == window and s['card'] == CARD]
        if not stills:
            sys.exit(f'STOPPED: {window}: no still of the fight of {CARD}')
        said.append(f'{S.WINDOWS[window]}: {len(stills)} cuts at {min(s["at"]["pxPerL"] for s in stills):.2f} to {max(s["at"]["pxPerL"] for s in stills):.2f} px a L '
                    f'(the fight\'s camera; {stills[0]["at"]["basePxPerL"]:.2f} at rest), his drawn length {drawn_l} L = {drawn_l * min(s["at"]["pxPerL"] for s in stills):.0f} to {drawn_l * max(s["at"]["pxPerL"] for s in stills):.0f} px')
        cells = {}
        for s in stills:
            a = s['at']
            if a is None:
                sys.exit(f'STOPPED: {s["file"]}: the painter was handed no body')
            k = a['pxPerL']
            x0, x1 = round(a['px'] - REACH_SIDE * drawn_l * k), round(a['px'] + REACH_SIDE * drawn_l * k)
            y0, y1 = round(a['py'] - REACH_UP * drawn_l * k), round(a['py'] + REACH_DOWN * drawn_l * k)
            im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
            cut = Image.new('RGB', (x1 - x0, y1 - y0), S.BAND)
            cut.paste(im.crop((max(0, x0), max(0, y0), min(im.width, x1), min(im.height, y1))), (max(0, -x0), max(0, -y0)))
            step = s['pose'] + (' (open)' if s['open'] else '')
            cells.setdefault(s['phase'], []).append((s, cut, captioned(cut, [f'{step}', f'tick {s["tick"]} (+{s["tick"] - s["since"]})', a['key'] or 'NO KEY LAID'], small)))
            if s['pose'] not in TIMED:
                held.setdefault(f'{s["pose"]}{" open" if s["open"] else ""}', set()).add(a['key'])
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
        'WHAT HE SHOWS TODAY: the rules write no `act` on a lord\'s body, so the item says his step and his phase and neither the card nor the step\'s ticks: through TELL, STRIKE and RECOVERY he is held in the phase\'s guard key (an open recovery in the phase\'s open key); his painted tells, strikes and recoveries are packed and NOT YET SHOWN (asked of the lords\' builder; tests/world/bodies/lord.test.ts names the held keys and goes red the day the line lands). The gates and the death play their keys by the plan\'s times from the hit that began them.',
        'The steps held in one key, as laid here: ' + '; '.join(f'{k}: {", ".join(sorted(v))}' for k, v in sorted(held.items())) + '.',
        'MEASURED: ' + '. '.join(said) + '.',
        f'THE KEYS are generated working pictures of the knight\'s painter, NOT APPROVED (assets-src/{PART}/RECIPE.md). Made on main {MAIN} with the part of its painter\'s branch laid in for the stills alone.',
        'A FRESH EYE WOULD FAULT THESE CUTS: the page\'s rider rides at the lord and stands on him in most; a hit\'s white flash (the game\'s) covers him wherever the rider\'s weapon lands on the cut\'s tick; where the fight stood at the window\'s edge the cut is short. The numbers over him are the game\'s own damage numbers.',
        STATUS,
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {NAME} in his own level as his painter lays him today'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))
    # a sheet a window (both on one are over the limit of a proof)
    for window in lord['windows']:
        sheet = S.legend(stack(rows[window]), f'{NAME}: IN HIS OWN LEVEL AS HIS PAINTER LAYS HIM TODAY, each step of each phase of his fight, his two gates and his death; {S.WINDOWS[window]} at 100 percent', lines)
        name = f'{stem}, each step of each phase, the gates and the death, {S.WINDOWS[window]} at 100 percent (main {MAIN}) - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(folder, name))
        print(f'{name}  {size} bytes')
    print('\n'.join(said))


if __name__ == '__main__':
    main()
