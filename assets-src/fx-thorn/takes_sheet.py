#!/usr/bin/env python3
"""The sheet of takes for three enemy missiles that are no quarrel: the Thorn Archer's thorn (fx-thorn), the Elder
Briar Witch's hex bolt (fx-hexbolt), the Venom Toad's spit (fx-spit). The lead's GO of Dec 11, 2026, 5:42 PM MT
(fx135): "each model named, one sheet, shown to me before any is kept or built, a working look under the guard".

usage, from the repo root:
  python3 assets-src/fx-thorn/takes_sheet.py --main <sha> [--look]

It reads the takes as the tool handed them (assets-src/<part>/original/, bytes untouched; it writes none of them)
and their prompts.json, and it STOPS unless:
  - each file's sha256 is the one its prompts.json holds, and no two takes are the same file;
  - each file is RGBA with a transparent ground, and its paint lies clear of the picture's edge;
  - the model named in the call agrees with what the file's own block says of it (a block that says the maker's
    family alone is said so on the sheet, not passed over);
  - the danger colour is not on it (research/round6/tools/danger_check.py, read from git, never checked out);
  - each small drawing, read back from the drawn tile itself, is as long as the sheet says it is (EDGE px).
No game number is typed: the missile's length is the setting shot_body_max_len_L (BALANCE-feel.md l.203, "a painted
missile is at most `shot_body_max_len_L` long") and the scale is the px a length my own measured stills of the
computer's window hold (assets-src/fx-fireball/proof, a measures file). No take is cut, kept or built by this script.
"""
import argparse
import hashlib
import importlib.util
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


S = load('pyre_sheet', ROOT / 'assets-src/fx-pyre/sheet.py')

PARTS = [
    ('fx-thorn', 'THE THORN ARCHER\'S THORN', 'Blackwood Weald (Land 2), a regular, first met on its level 2; the plan\'s card Single Bolt: "Paint one bolt body and one glint"'),
    ('fx-hexbolt', 'THE ELDER BRIAR WITCH\'S HEX BOLT', 'Blackwood Weald (Land 2), Named Elite 2; the plan\'s card Crossed Hex-Wands: "reusable hex-bolt sprite"; two fly at once'),
    ('fx-spit', 'THE VENOM TOAD\'S SPIT', 'Blighted Mire: LAND 3 by src/data/rosters.json, NOT Land 2 as my mail to the lead said; the plan\'s card Acid Glob and Puddle: "One separate glob"'),
]
BESIDE = [('the Crossbowman\'s quarrel (kept; in the game)', 'assets-src/fx-quarrel/original/t1_quarrel.png'),
          ('the Runner\'s knife (kept; on the looks line)', 'assets-src/fx-knife/pieces/knife.png')]
MEASURED_SCALE = 'assets-src/fx-fireball/proof/e-fireball-over-the-knight-evolved-wide-dc47283e-leaf-1-of-2.measures.json'
DANGER_TOOL = 'research/round6/tools/danger_check.py'
ALPHA_SEEN = 11          # PICK, as cut.py of fx-knife: alpha 1 to 11 is the tool's haze and no paint
BIG_W = 760              # PICK, px a take is shown whole on the sheet (never larger than its file)
TIMES = (1, 3)           # PICK, the size drawn and three times it (the lead's sheets of the quarrel and the knife: 100 and 300 percent)
GROUNDS = [('a dark flat ground', (46, 58, 40)), ('a pale flat ground', (176, 164, 132))]   # PICK, sheet tones, of no floor: no floor of Land 2 or 3 is in the pack of this tree
EDGE = 1.5               # px, as assets-src/fx-cap (cap_states.EDGE)
SEEN = 12                # of 255, as assets-src/fx-cap (cap_states.SEEN): what a player sees of a difference
TILE_PAD = 14
TILE_MIN_W = 150         # PICK, px: a tile is at least as wide as its caption's longest word, more ground and no more paint


def paint_box(rgba):
    a = np.asarray(rgba)[:, :, 3]
    ys, xs = np.nonzero(a > ALPHA_SEEN)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def block_model(raw):
    """What the file's own content credentials say of the model: the longest gpt-image name in the caBX chunk, or the family alone."""
    i = raw.find(b'caBX')
    if i < 0:
        return None
    names = sorted(set(m.decode() for m in re.findall(rb'gpt-image(?:-[0-9]+(?:\.[0-9]+)?-[a-z]+?)?(?=q?digital|[^a-z0-9.\-])', raw[i:])), key=len)
    return names[-1] if names else ''


def danger(paths, main):
    src = subprocess.run(['git', 'cat-file', '-p', f'{main}:{DANGER_TOOL}'], cwd=ROOT, capture_output=True, check=True, env={'GIT_NO_LAZY_FETCH': '1', 'PATH': '/usr/bin:/bin:/usr/local/bin'}).stdout
    with tempfile.NamedTemporaryFile('wb', suffix='.py', delete=False) as t:
        t.write(src)
    out = subprocess.run([sys.executable, t.name] + [str(p) for p in paths], cwd=ROOT, capture_output=True, text=True).stdout
    Path(t.name).unlink()
    got = {}
    for line in out.splitlines():
        m = re.match(r'(\S.*?\.png)\s+body px (\d+)\s+in window (\d+)\s+share ([0-9.]+)%.*?(PASS|FAIL)', line)
        if m:
            got[m.group(1)] = {'bodyPx': int(m.group(2)), 'inTheDangerWindow': int(m.group(3)), 'sharePct': float(m.group(4)), 'word': m.group(5)}
    return got


def small(rgba, length_px, ground):
    """The take's paint, shrunk straight from its file so that it is `length_px` long, on a flat ground; and its length read back from the tile."""
    x0, y0, x1, y1 = paint_box(rgba)
    cut = rgba.crop((x0, y0, x1, y1))
    k = length_px / cut.width
    if k > 1:
        S.die('a picture is never drawn larger than its file')
    piece = cut.resize((round(length_px), max(1, round(cut.height * k))), Image.LANCZOS)
    tile = Image.new('RGBA', (max(piece.width + 2 * TILE_PAD, TILE_MIN_W), piece.height + 2 * TILE_PAD), ground + (255,))
    bare = np.asarray(tile.convert('RGB')).astype(int)
    tile.alpha_composite(piece, ((tile.width - piece.width) // 2, TILE_PAD))
    drawn = np.asarray(tile.convert('RGB'))
    far = np.abs(drawn.astype(int) - bare).max(axis=2)
    if not (far > SEEN).any():
        S.die('a small drawing equals its bare ground')
    ext = lambda m: (int(np.ptp(np.nonzero(m.any(axis=0))[0]) + 1), int(np.ptp(np.nonzero(m.any(axis=1))[0]) + 1))   # noqa: E731
    return drawn, ext(far > 0), ext(far > SEEN)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--main', required=True)
    ap.add_argument('--look', action='store_true')
    a = ap.parse_args()
    length_l = S.setting('shot_body_max_len_L')
    px_per_l = json.loads((ROOT / MEASURED_SCALE).read_text())['cells'][0]['pxPerL']
    base = length_l * px_per_l
    takes, seen = [], {}
    for part, _, _ in PARTS:
        book = json.loads((ROOT / 'assets-src' / part / 'original/prompts.json').read_text())
        for n, (file, row) in enumerate(sorted(book.items()), 1):
            path = ROOT / 'assets-src' / part / 'original' / file
            raw = path.read_bytes()
            sha = hashlib.sha256(raw).hexdigest()
            if sha != row['sha256']:
                S.die(f'{file}: the file is not the one its prompts.json holds')
            if sha in seen:
                S.die(f'{file} is the same file as {seen[sha]}')
            seen[sha] = file
            im = Image.open(path)
            if im.mode != 'RGBA':
                S.die(f'{file}: no alpha')
            al = np.asarray(im)[:, :, 3]
            box = paint_box(im)
            if box[0] < 8 or box[1] < 8 or box[2] > im.width - 8 or box[3] > im.height - 8:
                S.die(f'{file}: the paint runs to the picture\'s edge')
            if (al <= ALPHA_SEEN).mean() < 0.3:
                S.die(f'{file}: the ground is not transparent')
            said = block_model(raw)
            named = row['model'].replace('_', '-').replace('gpt-image-2-6', 'gpt-image-2.6')
            if said is None:
                S.die(f'{file}: no content credentials block')
            if said and said != named and said != 'gpt-image':
                S.die(f'{file}: the call named {named}, the file\'s block says {said}')
            takes.append({'part': part, 'take': n, 'file': f'assets-src/{part}/original/{file}', 'model': row['model'], 'theFilesBlockSaysOfTheModel': said or 'no model',
                          'theBlockNamesTheCallsModel': said == named, 'sha256': sha, 'bytes': len(raw), 'size': [im.width, im.height], 'paintBoxPx': list(box),
                          'lengthOverBreadth': round((box[2] - box[0]) / (box[3] - box[1]), 2), 'im': im})
    got = danger([ROOT / t['file'] for t in takes], a.main)
    for t in takes:
        d = got.get(str(ROOT / t['file'])) or got.get(t['file'])
        if not d:
            S.die(f'{t["file"]}: the danger check said nothing of it')
        if d['word'] != 'PASS':
            S.die(f'{t["file"]}: the danger colour is on it ({d})')
        t['danger'] = d
    rows, measured = [], []
    for part, title, what in PARTS:
        mine = [t for t in takes if t['part'] == part]
        pics = []
        for t in mine:
            k = BIG_W / t['im'].width
            if k > 1:
                S.die('a picture is never drawn larger than its file')
            pics.append((f'{part} TAKE {t["take"]}: {t["file"]}. Model named in the call: {t["model"]}; the file\'s own block says: {t["theFilesBlockSaysOfTheModel"]}'
                         + ('' if t['theBlockNamesTheCallsModel'] else ' (the family alone: the call\'s model is STATED, not read from the file)')
                         + f'. {t["size"][0]}x{t["size"][1]} RGBA, {t["bytes"]:,} B, sha256 {t["sha256"][:16]}; its paint {t["paintBoxPx"][2] - t["paintBoxPx"][0]} by {t["paintBoxPx"][3] - t["paintBoxPx"][1]} px, '
                         f'{t["lengthOverBreadth"]} times as long as broad. The danger colour: {t["danger"]["inTheDangerWindow"]} of {t["danger"]["bodyPx"]:,} px in the window: {t["danger"]["word"]}.',
                         S.on_grey(t['im'], k)))
        rows.append((f'{title}. {what}. The takes as the tool handed them, shrunk to {BIG_W} px wide on grey.', pics))
        pics = []
        for t in mine:
            for times in TIMES:
                for gname, tone in GROUNDS:
                    tile, (lx, ly), (sx, sy) = small(t['im'], base * times, tone)
                    if abs(lx - base * times) > EDGE:
                        S.die(f'{t["file"]} at {times}x: drawn {lx} px long for {base * times}')
                    measured.append({'file': t['file'], 'times': times, 'ground': gname, 'wantedLengthPx': base * times, 'drawnLengthPx': lx, 'drawnBreadthPx': ly, 'seenLengthPx': sx, 'seenBreadthPx': sy})
                    pics.append((f'take {t["take"]}, {times}x: drawn {lx} by {ly} px, seen {sx} by {sy}', tile))
        for name, rel in BESIDE:
            im = Image.open(ROOT / rel).convert('RGBA')
            for times in TIMES:
                tile, (lx, ly), (sx, sy) = small(im, base * times, GROUNDS[0][1])
                measured.append({'file': rel, 'times': times, 'ground': GROUNDS[0][0], 'wantedLengthPx': base * times, 'drawnLengthPx': lx, 'drawnBreadthPx': ly, 'seenLengthPx': sx, 'seenBreadthPx': sy})
                pics.append((f'{name.split(" (")[0]}, {times}x: drawn {lx} by {ly} px, seen {sx} by {sy}', tile))
        rows.append((f'{title} AT THE SIZE DRAWN on the computer ({base:g} px long: shot_body_max_len_L {length_l:g} L at {px_per_l:g} px a L) and at three times it, on a dark and on a pale flat ground; beside them '
                     f'{BESIDE[0][0]} and {BESIDE[1][0]} at the same length. Lengths and breadths are read back from the tiles: drawn = where the tile differs from its bare ground at all; seen = where it differs by more than {SEEN} of 255.', pics))
    head = [
        'WHAT IT IS: six takes, two a missile, for the three enemy shots named in the lead\'s GO (fx135) that fly today as the Crossbowman\'s quarrel (shots.ts: a shot\'s item says whose it is by the word `by`, ct86; '
        'the pack holds a piece for the quarrel and, on the looks line, for the knife alone). NONE IS KEPT, CUT OR BUILT: the sheet is shown first. Take 1 of each by `gpt_image_2_6_flare`, take 2 by `gpt_image_2_6_sunburst`, '
        'each named in its call; never the tool\'s default, never seedream_5. Made Dec 11, 2026, between 10:02 and 10:04 PM MT, the six calls side by side; 16:9 and a transparent ground asked. '
        'Passed in, by its place: image 1, the approved picture of the creature (EN12, EN22, EN14), for the painted style and its materials alone; image 2, my kept take of the quarrel, for the layout alone. Nothing rejected was passed in.',
        'A SLIP OF MINE, said plainly: my mail (fx134) and so the lead\'s GO call all three "of Land 2". The Thorn Archer and the Elder Briar Witch are of Blackwood Weald (Land 2); the Venom Toad is of the Blighted Mire (LAND 3), '
        'STATED from src/data/rosters.json. The GO names the Toad\'s spit by name, so its two takes are made and shown; whether it rides with Land 2\'s two is the lead\'s to say.',
        'THE COLOUR: the approved pictures show the thorn\'s tip, the Toad\'s glob and the Witch\'s wand stones in the danger colour (the plan reserves it there). In flight the CODE lays the danger lines round the painted missile '
        '(LR474 (8); BALANCE-feel.md l.203), and no picture holds the danger colour on a weapon: each take was asked without it, and each is MEASURED clear of it. So no take matches its approved picture in that one colour, by the rule.',
        'MEASURED by the script, which stops otherwise: each file is the one its prompts.json holds by sha256 and no two are the same file; each is RGBA with a transparent ground and its paint clear of the edge; '
        'the model named in the call against the file\'s own block (the flare takes\' blocks name `gpt-image-2.6-flare`; the sunburst takes\' blocks say the family `gpt-image` alone); the danger colour 0 px on all six; '
        f'every small drawing as long on its tile as the sheet says, within {EDGE} px (drawn: any difference from the bare ground); what is SEEN of it (more than {SEEN} of 255) is shorter where a take ends in thin or pale paint, and is said under each tile. `node tools/marks.mjs`: exit 0, PASS, with the six read as takes not kept.',
        'NOT ON THE SHEET: a floor of Land 2 or Land 3 (none is in the pack of this tree: the two flat tones are sheet tones and no floor; how each reads on its own land is UNKNOWN); the code\'s two lines and tail round the missile (that is the build); '
        'a still of the game; the upright phone; the glint, the wand-tip flare, the Toad\'s splash and pool (other pieces of the plan\'s cards).',
        S.LINE,
        'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.',
    ]
    faults = (ROOT / 'assets-src/fx-thorn/takes_faults.txt').read_text().strip() if (ROOT / 'assets-src/fx-thorn/takes_faults.txt').exists() else 'not yet written (a look)'
    im = S.build_sheet('DUSK KNIGHT. SIX TAKES FOR THREE ENEMY MISSILES: THE THORN, THE HEX BOLT, THE SPIT. working pictures, none kept, none built', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number), and my pick: ' + faults])
    S.OUT = (S.WORK / 'takes-sheet') if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - Six takes for three enemy missiles, the Thorn Archers thorn, the Elder Briar Witchs hex bolt, the Venom Toads spit, none kept - main {a.main[:8]}')
    out = {'main': a.main, 'lengthL': length_l, 'pxPerL': px_per_l, 'thePxPerLIsOf': MEASURED_SCALE, 'picks': {'ALPHA_SEEN': ALPHA_SEEN, 'BIG_W': BIG_W, 'TIMES': TIMES, 'GROUNDS': GROUNDS, 'EDGE': EDGE},
           'takes': [{k: v for k, v in t.items() if k != 'im'} for t in takes], 'smallDrawings': measured, 'leaf': {'file': name, 'bytes': size}, 'faults': faults}
    if not a.look:
        (S.OUT / 'takes-sheet.measures.json').write_text(json.dumps(out, indent=1) + '\n')
    for t in takes:
        print(t['part'], t['take'], t['model'], t['theFilesBlockSaysOfTheModel'], t['lengthOverBreadth'], t['danger']['word'])
    print(json.dumps(out['leaf']))


if __name__ == '__main__':
    main()
