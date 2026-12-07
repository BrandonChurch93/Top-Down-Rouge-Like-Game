#!/usr/bin/env python3
"""A HIT ON A BODY THE ICE HOLDS: the record and the sheet of one part (the lead's word of Dec 6, 2026, 5:29 PM MT, two
readings STATED by the knight's painter: "(1) a Brigand Crossbowman hit while held in the ice shows no white shape, with
Flashing on and reduced alike; (2) a frozen Warhorn Herald is drawn white inside the ice ... look, say whether each is a
fault by the plan with the line named").

Reads what src/world/bodies/dev/held-hit-still.mjs wrote under out/work/bodies/heldhit/ for --part: for each window and
each word of the player's `flashing`, the real level ridden to the rules' first hit on a regular of the part the ice
holds, and up to four stills of that one body: `free` (after its hold, no flash), `held` (in its hold, no flash), `hit`
(the hit's tick as the game lays it), `withheld` (the same tick, every shape of a flash held back by the page).

WHAT THE GAME LAYS OF THE FLASH is the difference of `hit` and `withheld` in the body's box, counted here and never
read from the state. Where the two are one and the same picture the sheet SAYS so in the row's own title: that is the
measure, and the script does not stop on it. It stops, and writes nothing, where the measure is not of a clean tree or
a still named by the record is not there.

Writes assets-src/body-common/proof/held-hit-<part>.json and one sheet.

  python3 assets-src/body-common/held-hit-proof.py --part body-la1-brigand-crossbowman [--fault "<line>"]
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S
import differ as D

PART = sys.argv[sys.argv.index('--part') + 1] if '--part' in sys.argv else sys.exit('--part <part> is asked')
WHO = {'body-la1-brigand-crossbowman': 'Brigand Crossbowman', 'body-la1-warhorn-herald': 'Warhorn Herald'}.get(PART, PART)
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'heldhit')
PROOF = os.path.join(HERE, 'proof')
STEM = f"Dusk Knight - A hit on a {WHO} the ice holds, the body free, held, hit, and the hit with its flash held back by the page, Flashing on and reduced"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
# THE SHEET'S OWN, no number of the game: the box cut round the body's ground point, in L each way and how far over it
# its middle lies; the enlarged cell; a pixel is BLOWN OUT where its L* is at least this (a measure by lightness: the
# lead's ruling of Dec 6, 2026, 10:52 PM MT; the count of before, darkest channel at least 230, reads 0 for a warm white).
SIDE_L, LIFT_L, LARGE, BLOWN_L = 1.6, 0.35, 3, 90
PAD, GAP = 10, 16
GROUND, WORDS = (24, 24, 26), (236, 236, 236)
WINDOWS = {'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone', 'wide': 'computer', 'ipad': 'iPad'}
STILLS = [('free', 'FREE, after its hold'), ('held', 'HELD, no hit'), ('hit', 'HELD AND HIT, as the game lays it'), ('withheld', 'the same tick, the flash held back by the page')]


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def stop(why):
    sys.exit(f'STOPPED, nothing written: {why}')


def light(im):
    """(mean L* of the picture, share of its pixels that are blown out: L* at least BLOWN_L), each of the inner half of the box: the body."""
    a = np.asarray(im.convert('RGB'), dtype=np.float64)
    h, w = a.shape[:2]
    a = a[h // 4: h - h // 4, w // 4: w - w // 4]
    c = a / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    y = lin @ np.array([0.2126, 0.7152, 0.0722])
    l = np.where(y > 216 / 24389, 116 * np.cbrt(y) - 16, y * 24389 / 27)
    near = float((l >= BLOWN_L).mean())
    return round(float(l.mean()), 1), round(near * 100, 1)


def hexa(rgb):
    return f'#{rgb:06X}'


def colour_read(said):
    """The colour the game lays a hit's shape in, as the tool read it of the page (the setting HitFlash_rgb, addendum 047)."""
    if said.get('pulse') is None:
        stop('the stills name no colour of the hit: made by a tool of before the wiring of addendum 047')
    return hexa(said['pulse'])


def main():
    path = os.path.join(OUT, f'HELDHIT-{PART}.json')
    if not os.path.exists(path):
        stop(f'{path} is not there: run src/world/bodies/dev/held-hit-still.mjs --part {PART}')
    said = json.load(open(path))
    if 'no uncommitted file' not in said['tree']:
        stop(f"the measure is not of a clean tree: {said['tree']}")
    font = ImageFont.load_default(size=17)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    rows, cases, lines = [], [], []
    for c in said['cases']:
        window, word, hit = WINDOWS.get(c['window'], c['window']), c['word'], c['hit']
        if hit is None:
            cases.append({'window': c['window'], 'word': word, 'hit': None})
            lines.append(f"{window}, Flashing {word}: the rules landed NO hit on a held regular of him well inside the view within {said['within']} s: nothing to show.")
            continue
        side = round(SIDE_L * hit['pxPerL'])
        crops, facts, off = {}, {}, []
        for name, _ in STILLS:
            s = c['stills'].get(name)
            if s is None:
                continue
            f = os.path.join(ROOT, s['file'])
            if not os.path.exists(f) or sha(f) != s['sha256']:
                stop(f"{s['file']} is not the still the record names")
            im = Image.open(f).convert('RGB')
            x, y = round(s['px'] - side / 2), round(s['py'] - LIFT_L * hit['pxPerL'] - side / 2)
            if x < 0 or y < 0 or x + side > im.width or y + side > im.height:
                # the view went on with the knight and the body's box is no longer whole in the window: no cell of it
                if name in ('hit', 'withheld'):
                    stop(f"{s['file']}: the body's box is not whole in the window at the hit's tick")
                off.append(name)
                continue
            crops[name] = im.crop((x, y, x + side, y + side))
            l, near = light(crops[name])
            facts[name] = {'file': os.path.basename(s['file']), 'sha256': s['sha256'], 'tick': s['tick'], 'box': [x, y, side, side], 'meanL': l, 'blownPct': near}
        laid = D.measure(crops['hit'], crops['withheld'])
        beside = D.measure(crops['hit'], crops['held']) if 'held' in crops else None
        own = c['flashesAtBody']
        flash = 'ONE AND THE SAME PICTURE as with the flash held back: NO SHAPE OF A FLASH IS LAID ON HIM' if laid[0] == 0 else f"{laid[0]} px of the box differ from the flash held back ({laid[1]} by more than {D.SEEN} on a channel)"
        case = {'window': c['window'], 'word': word, 'hit': {k: hit[k] for k in ('tick', 'id', 'key', 'weapon', 'until', 'flash', 'tried', 'pxPerL')}, 'handedWithTheFlash': hit['flash'], 'flashesAtBody': own,
                'stills': facts, 'flashLaidPx': {'differ': laid[0], 'seen': laid[1]}, 'hitBesideHeldPx': None if beside is None else {'differ': beside[0], 'seen': beside[1]}}
        cases.append(case)
        title = f"{window}, Flashing {word}: tick {hit['tick']}, body {hit['id']}, key {hit['key']}, hit by {hit['weapon']}; of {hit['tried']} hit(s) on a held body the scene handed {'this one WITH the flash' if hit['flash'] else 'NOT ONE with the flash'}; the painter laid at his place: {', '.join(own) if own else 'no flash'}; the hit's tick is {flash}."
        lines.append(f"{window}, Flashing {word}: " + '; '.join(f"{n} mean L* {v['meanL']}, blown out {v['blownPct']} %" for n, v in facts.items()) + f"; the flash as laid: {laid[0]} px differ, {laid[1]} seen" + ('' if beside is None else f"; hit beside held: {beside[0]} px differ, {beside[1]} seen") + (f"; no cell of {', '.join(off)}: the view went on with the knight and the body's box was no longer whole in the window" if off else '') + '.')
        cells = []
        for name, what in STILLS:
            if name in crops:
                im = crops[name]
                cells += [(im, f"{what}, 100 %")]
                # the free body is set beside for its colours alone: no enlarged cell of it (a sheet stays under its 3 MB)
                if name != 'free':
                    cells += [(im.resize((side * LARGE, side * LARGE), Image.NEAREST), f"{what.split(',')[0]}, each pixel {LARGE} times")]
        widths = [max(im.width, int(probe.textlength(t, font=font)) + 4) for im, t in cells]
        width = sum(widths) + GAP * (len(cells) - 1)
        head = S.wrap(probe, title, font, width)
        top = 24 * len(head) + 6
        row = Image.new('RGB', (width, top + 26 + max(im.height for im, _ in cells)), GROUND)
        draw, x = ImageDraw.Draw(row), 0
        for n, t in enumerate(head):
            draw.text((0, 24 * n), t, font=font, fill=(255, 214, 120))
        for (im, t), w in zip(cells, widths):
            draw.text((x, top + 2), t, font=font, fill=WORDS)
            row.paste(im, (x, top + 26))
            x += w + GAP
        rows.append(row)
    if not rows:
        stop(f'no case of {PART} holds a hit on a held body: ' + ' '.join(lines))
    body = Image.new('RGB', (max(r.width for r in rows) + 2 * PAD, sum(r.height for r in rows) + GAP * (len(rows) - 1) + 2 * PAD), GROUND)
    y = PAD
    for r in rows:
        body.paste(r, (PAD, y))
        y += r.height + GAP
    words = [
        f"THE REAL LEVEL: land 1, {said['level']}, as the game draws it in the bodies' page (the game's painted floor, marks, knight and weapons), seed {said['seed']}, the starter that chills ({said['starter']}), the page's rider ({said['rider']}), the knight kept alive; {said['page']}. The rules were ridden to their first hit on a regular {WHO} THE ICE HOLDS well inside the view (the first of at most {said['tries']} such hits that the scene handed its painter with the flash). Every cell is the body's own box of {SIDE_L} L, cut from the game's window at 100 percent.",
        "WHAT THE GAME LAYS OF THE FLASH is counted as the difference of the hit's tick as the game lays it and the same tick with every shape of a flash held back by the page. " + f"BLOWN OUT: a pixel whose L* is at least {BLOWN_L}, a measure by lightness (the lead's ruling of Dec 6, 2026, 10:52 PM MT; the count of before, a pixel whose darkest channel is at least 230, reads 0 for a warm white whose blue is 222), counted in the inner half of the box (the body). THE COLOUR OF THE HIT'S SHAPE, READ of the page's painters: {colour_read(said)}, the setting HitFlash_rgb (src/world/bodies/plan.ts, hitPulseRgb; kit/addenda/047-a-hits-pulse-is-warm-white.md); under reduced the same colour at the capped share.",
        "MEASURED: " + ' '.join(lines),
        "THE PLAN: game-plan/ENEMIES-animation.md l.87, \"enemies play a 0.05 s HitFlash and recoil\", and l.112, \"HitFlash lasts 0.05 s\"; game-plan/BALANCE-build.md l.94 (LR80), \"When a regular or an elite freezes, its body and all its clocks stop\"; the plan names no other look of a hit on a frozen body.",
        "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): not yet said: the sheet is looked at whole first.",
        STATUS,
    ]
    return said, cases, body, words


def write(said, cases, body, words, fault=None):
    if fault:
        words = [w if not w.startswith('WHAT A FRESH EYE') else fault for w in words]
    windows = ' and '.join(WINDOWS.get(w, w) for w in said['windows'])
    out = S.legend(body, f"A HIT ON A {WHO.upper()} THE ICE HOLDS: the body free, held, hit, and the hit with its flash held back by the page; Flashing on and reduced; {windows}", words)
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    file = f"{STEM}, {windows}, {S.main_of()} - {out.width}x{out.height}.jpg"
    size = S.write(out, os.path.join(PROOF, file))
    record = {'tree': said['tree'], 'browser': said['browser'], 'drawing': said['drawing'], 'page': said['page'], 'part': PART, 'seed': said['seed'], 'level': said['level'], 'starter': said['starter'], 'rider': said['rider'],
              'from': said['from'], 'within': said['within'], 'tries': said['tries'], 'boxL': SIDE_L, 'hitColour': colour_read(said), 'blownFromL': BLOWN_L, 'seenOver': D.SEEN, 'cases': cases, 'sheet': file}
    name = f'held-hit-{PART}.json'
    json.dump(record, open(os.path.join(PROOF, name), 'w'), indent=1)
    open(os.path.join(PROOF, name), 'a').write('\n')
    print(f'WROTE {file} ({size} bytes) and {name}')
    for c in cases:
        print(json.dumps({k: c[k] for k in c if k != 'stills'})[:400])


if __name__ == '__main__':
    fault = sys.argv[sys.argv.index('--fault') + 1] if '--fault' in sys.argv else None
    write(*main(), fault=fault)
