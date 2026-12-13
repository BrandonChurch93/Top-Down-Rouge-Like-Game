#!/usr/bin/env python3
"""The sheet of takes for four enemy missiles that are no quarrel, the regular Skirmishers' of Lands 5 to 8: the
Rime Javelineer's javelin (fx-javelin), the Cinder Acolyte's cinder (fx-cinder), the Will-o'-Wisp's lantern bolt
(fx-wispbolt), the Choir Cantor's bolt of sound (fx-chime). The lead's GO of Dec 11, 2026, 11:36 PM MT (fx144):
"GO for ONE sheet of eight takes, two a missile ... each model named, the sheet shown to me before any take is kept,
cut or built; working looks under the guard; no take beyond the eight without a new word".

usage, from the repo root:
  python3 assets-src/fx-javelin/takes_sheet.py --main <sha> [--look]

It is the sheet of assets-src/fx-thorn/takes_sheet.py for other parts: it calls that script's own readers and
checks (paint_box, block_model, danger, small) and STOPS as that one does: unless each file is the one its
prompts.json holds by sha256 and no two are the same file; each is RGBA with a transparent ground and its paint
clear of the edge; the model named in the call agrees with the file's own block (the family alone is said so); the
danger colour is not on it; each small drawing, read back from the drawn tile, is as long as the sheet says.
No game number is typed (shot_body_max_len_L; the px a length of my own measured stills). It writes no take and
cuts, keeps and builds none.
"""
import argparse
import hashlib
import importlib.util
import json
import sys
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


T = load('thorn_takes', ROOT / 'assets-src/fx-thorn/takes_sheet.py')
S = T.S

PARTS = [
    ('fx-javelin', 'THE RIME JAVELINEER\'S JAVELIN', 'Frostpeak Pass (Land 5), the regular Skirmisher; game-plan/ENEMIES-rosters.md l.515, l.516: "hurls a crimson-tipped ice javelin", "seen in flight with its dark edge and ground shadow"'),
    ('fx-cinder', 'THE CINDER ACOLYTE\'S CINDER', 'Ashen Citadel (Land 6), the regular Skirmisher; ENEMIES-rosters.md l.627, l.628: "hurling a blazing crimson fire orb", "slings a fast danger-coloured cinder bolt"'),
    ('fx-wispbolt', 'THE WILL-O\'-WISP\'S LANTERN BOLT', 'Gloaming Glade (Land 7), the regular Skirmisher, its body "to be drawn"; ENEMIES-rosters.md l.741, l.742: a wrought-iron cage-lantern with indigo tatters and a pale-gold core, "fires a sharp danger-coloured lantern bolt"'),
    ('fx-chime', 'THE CHOIR CANTOR\'S BOLT', 'Highdawn Terrace (Land 8), the regular Skirmisher, its body "to be drawn"; ENEMIES-rosters.md l.855, l.856: midnight-blue vestments, a bronze sceptre and a notched bronze halo, "releases a singing danger-coloured beam-bolt"'),
]
FAULTS = HERE / 'takes_faults.txt'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--main', required=True)
    ap.add_argument('--look', action='store_true')
    a = ap.parse_args()
    length_l = S.setting('shot_body_max_len_L')
    px_per_l = json.loads((ROOT / T.MEASURED_SCALE).read_text())['cells'][0]['pxPerL']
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
            box = T.paint_box(im)
            if box[0] < 8 or box[1] < 8 or box[2] > im.width - 8 or box[3] > im.height - 8:
                S.die(f'{file}: the paint runs to the picture\'s edge')
            if (al <= T.ALPHA_SEEN).mean() < 0.3:
                S.die(f'{file}: the ground is not transparent')
            said = T.block_model(raw)
            named = row['model'].replace('_', '-').replace('gpt-image-2-6', 'gpt-image-2.6')
            if said is None:
                S.die(f'{file}: no content credentials block')
            if said and said != named and said != 'gpt-image':
                S.die(f'{file}: the call named {named}, the file\'s block says {said}')
            takes.append({'part': part, 'take': n, 'file': f'assets-src/{part}/original/{file}', 'model': row['model'], 'theFilesBlockSaysOfTheModel': said or 'no model',
                          'theBlockNamesTheCallsModel': said == named, 'sha256': sha, 'bytes': len(raw), 'size': [im.width, im.height], 'paintBoxPx': list(box),
                          'lengthOverBreadth': round((box[2] - box[0]) / (box[3] - box[1]), 2), 'im': im})
    got = T.danger([ROOT / t['file'] for t in takes], a.main)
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
            k = T.BIG_W / t['im'].width
            if k > 1:
                S.die('a picture is never drawn larger than its file')
            pics.append((f'{part} TAKE {t["take"]}: {t["file"]}. Model named in the call: {t["model"]}; the file\'s own block says: {t["theFilesBlockSaysOfTheModel"]}'
                         + ('' if t['theBlockNamesTheCallsModel'] else ' (the family alone: the call\'s model is STATED, not read from the file)')
                         + f'. {t["size"][0]}x{t["size"][1]} RGBA, {t["bytes"]:,} B, sha256 {t["sha256"][:16]}; its paint {t["paintBoxPx"][2] - t["paintBoxPx"][0]} by {t["paintBoxPx"][3] - t["paintBoxPx"][1]} px, '
                         f'{t["lengthOverBreadth"]} times as long as broad. The danger colour: {t["danger"]["inTheDangerWindow"]} of {t["danger"]["bodyPx"]:,} px in the window: {t["danger"]["word"]}.',
                         S.on_grey(t['im'], k)))
        rows.append((f'{title}. {what}. The takes as the tool handed them, shrunk to {T.BIG_W} px wide on grey.', pics))
        pics = []
        for t in mine:
            for times in T.TIMES:
                for gname, tone in T.GROUNDS:
                    tile, (lx, ly), (sx, sy) = T.small(t['im'], base * times, tone)
                    if abs(lx - base * times) > T.EDGE:
                        S.die(f'{t["file"]} at {times}x: drawn {lx} px long for {base * times}')
                    measured.append({'file': t['file'], 'times': times, 'ground': gname, 'wantedLengthPx': base * times, 'drawnLengthPx': lx, 'drawnBreadthPx': ly, 'seenLengthPx': sx, 'seenBreadthPx': sy})
                    pics.append((f'take {t["take"]}, {times}x: drawn {lx} by {ly} px, seen {sx} by {sy}', tile))
        for name, rel in T.BESIDE:
            im = Image.open(ROOT / rel).convert('RGBA')
            for times in T.TIMES:
                tile, (lx, ly), (sx, sy) = T.small(im, base * times, T.GROUNDS[0][1])
                measured.append({'file': rel, 'times': times, 'ground': T.GROUNDS[0][0], 'wantedLengthPx': base * times, 'drawnLengthPx': lx, 'drawnBreadthPx': ly, 'seenLengthPx': sx, 'seenBreadthPx': sy})
                pics.append((f'{name.split(" (")[0]}, {times}x: drawn {lx} by {ly} px, seen {sx} by {sy}', tile))
        rows.append((f'{title} AT THE SIZE DRAWN on the computer ({base:g} px long: shot_body_max_len_L {length_l:g} L at {px_per_l:g} px a L) and at three times it, on a dark and on a pale flat ground; beside them '
                     f'{T.BESIDE[0][0]} and {T.BESIDE[1][0]} at the same length. Lengths and breadths are read back from the tiles: drawn = where the tile differs from its bare ground at all; seen = where it differs by more than {T.SEEN} of 255.', pics))
    blocks = sorted(set(f'{t["model"]}: {t["theFilesBlockSaysOfTheModel"]}' for t in takes))
    head = [
        'WHAT IT IS: eight takes, two a missile, for the shots of the regular Skirmishers of Lands 5 to 8, which fly today as the Crossbowman\'s quarrel (shots.ts: a shot\'s item says whose it is by the word `by`, ct86; '
        'the Sun-Cult Archer of Land 4 shoots an arrow and keeps the quarrel). NONE IS KEPT, CUT OR BUILT: the sheet is shown first (the lead\'s fx144). Take 1 of each by `gpt_image_2_6_flare`, take 2 by `gpt_image_2_6_sunburst`, '
        'each named in its call; never the tool\'s default, never seedream_5. Made Dec 11, 2026, 11:39 PM MT, the eight calls side by side; 16:9 and a transparent ground asked. '
        'ONE CALL REFUSED, said plainly: the first call for the lantern bolt\'s take 1 was refused by the tool (it made no picture); the same call was made once more at 11:40 PM with the prompt worded anew; both prompts stand in its prompts.json. Eight pictures made, eight shown.',
        'Passed in, by its place: image 1, an approved picture for the painted style: for Lands 5 and 6 the creature\'s own (EN18, EN20) and its materials; for Lands 7 and 8, whose bodies are "to be drawn", '
        'the land\'s approved picture (LA7, LA8), for the style and the ground alone; image 2, my kept take of the quarrel, for the layout alone. Nothing rejected was passed in.',
        'THE COLOUR: the plan gives each of the four a danger-coloured head or bolt. In flight the CODE lays the danger lines round the painted missile (LR474 (8); BALANCE-feel.md l.203), and no picture holds the danger colour '
        'on a weapon: each take was asked without it and each is MEASURED clear of it. So the javelin\'s crystal is ice-pale and the cinder amber, not crimson, by the rule.',
        'MEASURED by the script, which stops otherwise: each file is the one its prompts.json holds by sha256 and no two are the same file; each is RGBA with a transparent ground and its paint clear of the edge; '
        f'the model named in the call against the file\'s own block ({"; ".join(blocks)}); the danger colour 0 px on all eight; '
        f'every small drawing as long on its tile as the sheet says, within {T.EDGE} px (drawn: any difference from the bare ground); what is SEEN of it (more than {T.SEEN} of 255) is shorter where a take ends in thin or pale paint, and is said under each tile.',
        'NOT ON THE SHEET: a floor of Lands 5 to 8 (none is in the pack of this tree: the two flat tones are sheet tones and no floor; how each reads on snow, ash, moss or marble is UNKNOWN); the code\'s two lines and tail round the missile (that is the build); '
        'a still of the game; the upright phone; the bodies that throw them (two are not drawn yet).',
        S.LINE,
        'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.',
    ]
    faults = FAULTS.read_text().strip() if FAULTS.exists() else 'not yet written (a look)'
    im = S.build_sheet('DUSK KNIGHT. EIGHT TAKES FOR FOUR ENEMY MISSILES: THE JAVELIN, THE CINDER, THE LANTERN BOLT, THE CANTOR\'S BOLT. working pictures, none kept, none built', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number), and my pick: ' + faults])
    S.OUT = (S.WORK / 'takes-sheet-2') if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - Eight takes for four enemy missiles, the javelin, the cinder, the lantern bolt, the Cantors bolt, none kept - main {a.main[:8]}')
    out = {'main': a.main, 'lengthL': length_l, 'pxPerL': px_per_l, 'thePxPerLIsOf': T.MEASURED_SCALE, 'picks': {'ALPHA_SEEN': T.ALPHA_SEEN, 'BIG_W': T.BIG_W, 'TIMES': T.TIMES, 'GROUNDS': T.GROUNDS, 'EDGE': T.EDGE},
           'takes': [{k: v for k, v in t.items() if k != 'im'} for t in takes], 'smallDrawings': measured, 'leaf': {'file': name, 'bytes': size}, 'faults': faults}
    if not a.look:
        (S.OUT / 'takes-sheet.measures.json').write_text(json.dumps(out, indent=1) + '\n')
    for t in takes:
        print(t['part'], t['take'], t['model'], t['theFilesBlockSaysOfTheModel'], t['lengthOverBreadth'], t['danger']['word'])
    print(json.dumps(out['leaf']))


if __name__ == '__main__':
    main()
