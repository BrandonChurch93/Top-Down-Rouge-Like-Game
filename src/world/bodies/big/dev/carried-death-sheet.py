#!/usr/bin/env python3
"""THE WARCHIEF KILLED WITH THE STANDARD IN HIS HANDS, KEY BY KEY: the sheet of carried-death.mjs's strip.

  python3 src/world/bodies/big/dev/carried-death-sheet.py <FACTS-carried-death.json> <rows at 200, comma separated> "<what is seen>"

<FACTS-carried-death.json> is what carried-death.mjs wrote WITH --zoom 1, its strip beside it (carried-death.png):
a row a key of the card that is painted with the standard in his fist, and in each row the same cells (alive the
tick before; the tick he dies with the hit told; the hitstop's last tick; each key of his fall; the fade), each
drawn by the game's two painters, his standard's first and his after it, on the dev page's flat ground.

This script lays NOTHING over the strip's pixels. It cuts each cell narrower about his ground point (a cell of the
strip is as wide as a lying standard to BOTH sides, most of it bare ground): the cuts are the sheet's own, in L, and
PROVED before a sheet is written: every pixel of a cell outside its cut is the ground's one colour, so no cut
loses a painted pixel. ABOVE: every row at 100 percent, each pixel once, at the pixels a L the facts name (the
window's own while he fights). BELOW: the rows named at 200 percent (each pixel twice, nearest), their cells up to
the last one in which the standard still stands on its foot.

NOT AT PLAY: no scene, no rules, no camera, no floor, no knight; the dev page's own sink (the hit's shape is laid by
a filter of the page, not by the scene's batch). What the game shows at play is claimed by no line of this sheet.

Writes `Dusk Knight - Work In Progress - <what>, <main> - <W>x<H>.jpg` (JPEG, quality 92) and carried-death-sheet.json
into the standard's proof/. Reads no clock and no random number; no number of the game is typed.
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'body-common'))
from sheet import main_of  # noqa: E402  which main the tree stands on

PROOF = 'assets-src/body-la1-warchief-standard/proof'
GROUND = (0x62, 0x6e, 0x24)        # the strips' flat ground (still.mjs)
LEFT_L, RIGHT_L = 1.7, 2.0         # the sheet's own: the cut of a cell about his ground point while the standard stands
PAD, GAP, LABEL, MOST, TIMES = 28, 10, 22, 3_000_000, 2
INK, PAPER, FAINT = (238, 232, 213), (24, 24, 28), (160, 156, 140)
WHAT = "The Skull-Banner Warchief killed with the standard in his hands, key by key, the game's two painters on the dev page, NOT AT PLAY, 100 and 200 percent"


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def git(*a):
    return subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    facts_path, at200, seen = sys.argv[1], [int(x) for x in sys.argv[2].split(',')], sys.argv[3]
    facts = json.load(open(os.path.join(ROOT, facts_path)))
    strip_path = os.path.join(ROOT, os.path.dirname(facts_path), 'carried-death.png')
    if facts['zoom'] != 1 or sha(strip_path) != facts['sha256']:
        sys.exit('carried death sheet: the strip is not the facts\' own at zoom 1')
    strip = Image.open(strip_path).convert('RGB')
    per, px, cw, ch = facts['perRow'], facts['pxPerL'], facts['cellW'], facts['cellH']
    rows = len(facts['labels']) // per
    part, standard = facts['part'], 'body-la1-warchief-standard'
    key_of = lambda cell: next(n for n in cell if n.startswith(part + '/') and '/edge-' not in n)[len(part) + 1:]
    stands = lambda cell: any(n.startswith(standard + '/stand-') for n in cell)
    lies = lambda cell: any(n.startswith(standard + '/lie-') for n in cell)
    # every cell holds exactly one standard
    for i, cell in enumerate(facts['cells']):
        n = sum(1 for x in cell if x.startswith(standard + '/') and '/edge-' not in x)
        if n != 1:
            sys.exit(f"carried death sheet: the cell \"{facts['labels'][i]}\" holds {n} standards")
    # the cut of each column: about his ground point; a column in which a standard lies keeps the cell's whole right half
    cuts = []
    for c in range(per):
        lying = any(lies(facts['cells'][r * per + c]) for r in range(rows))
        mid = c * cw + cw / 2
        cuts.append((round(mid - LEFT_L * px), round(c * cw + cw) if lying else round(mid + RIGHT_L * px)))
    # PROVED: outside its cut a cell is bare ground
    for r in range(rows):
        for c in range(per):
            x0, x1 = cuts[c]
            y0, y1 = round(r * ch), round((r + 1) * ch)
            for box in ((round(c * cw), y0, x0, y1), (x1, y0, round((c + 1) * cw), y1)):
                if box[2] > box[0] and strip.crop(box).getcolors(1) != [((box[2] - box[0]) * (box[3] - box[1]), GROUND)]:
                    sys.exit(f"carried death sheet: the cut of the cell \"{facts['labels'][r * per + c]}\" would lose a painted pixel")
    cell = lambda r, c: strip.crop((cuts[c][0], round(r * ch), cuts[c][1], round((r + 1) * ch)))
    # no two neighbours of a row are one picture but the cells of the freeze, which must be one but for the hit's shape
    for r in range(rows):
        for c in range(per - 1):
            a, b = strip.crop((round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch))), strip.crop((round((c + 1) * cw), round(r * ch), round((c + 2) * cw), round((r + 1) * ch)))
            if a.tobytes() == b.tobytes():
                sys.exit(f"carried death sheet: two neighbours are one picture: \"{facts['labels'][r * per + c]}\" and the next")
    col_words = [l.split(': ', 1)[1] for l in facts['labels'][:per]]
    row_words = [f"{facts['labels'][r * per].split(':', 1)[0]}  (his key alive: {key_of(facts['cells'][r * per])})" for r in range(rows)]
    last_standing = max(c for c in range(per) if all(stands(facts['cells'][r * per + c]) for r in range(rows)))
    font, small, big = ImageFont.load_default(size=17), ImageFont.load_default(size=15), ImageFont.load_default(size=24)
    w100 = sum(x1 - x0 for x0, x1 in cuts) + GAP * (per - 1)
    w200 = sum((x1 - x0) * TIMES for x0, x1 in cuts[:last_standing + 1]) + GAP * last_standing
    width = max(w100, w200) + 2 * PAD
    main_words, tree = main_of(), git('rev-parse', 'HEAD').strip()
    changed = sorted(l[3:] for l in git('status', '--porcelain', '--', 'src/world/bodies/big').splitlines())
    head = [
        f"NOT AT PLAY. The game's own two painters (his, and his standard's own line laid first as the scene lists it) on the dev page's flat ground: no scene, no rules, no camera, no floor.",
        f"A row a key of the Rallying Roar ({facts['card']}) that is painted with the standard in his fist. The dead part's item still says 'held'; his own says no state and " + ("NO word of his last state, as a scene before the head 441f48b3 lays it." if facts.get('word') == 'none' else "the word of his last state (diedIn, with its card and ticks), as the scene's head 441f48b3 lays it."),
        f"{round(px, 2)} px a L: the {facts['window']} window's while he fights (the facts of a ride of part-ride.mjs). The hitstop: {facts['hitstop']} ticks. Made from {main_words}, the tree {tree[:8]} with this commit's own dev files.",
        f"SEEN (STATED): {seen}",
    ]
    lines_h = 34 + len(head) * 22 + 10
    block = lambda times, r_list: sum(round(ch) * times + LABEL * 2 + GAP for _ in r_list) + 30
    height = PAD + lines_h + block(1, range(rows)) + block(TIMES, at200) + PAD
    sheet = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), 'DUSK KNIGHT, WORK IN PROGRESS: the Skull-Banner Warchief killed with the standard in his hands, key by key', font=big, fill=INK)
    y = PAD + 34
    for line in head:
        d.text((PAD, y), line, font=small, fill=INK if line.startswith(('NOT AT PLAY', 'SEEN')) else FAINT)
        y += 22
    y += 10

    def lay(times, r_list, cols, title):
        nonlocal y
        d.text((PAD, y), title, font=font, fill=INK)
        y += 30
        for r in r_list:
            d.text((PAD, y), row_words[r], font=small, fill=INK)
            y += LABEL
            x = PAD
            for c in cols:
                cut = cell(r, c)
                if times != 1:
                    cut = cut.resize((cut.width * times, cut.height * times), Image.NEAREST)
                sheet.paste(cut, (x, y))
                d.text((x + 2, y + cut.height + 2), col_words[c], font=small, fill=FAINT)
                x += cut.width + GAP
            y += round(ch) * times + LABEL + GAP

    lay(1, range(rows), range(per), 'AT 100 PERCENT (each pixel once): every key that holds it, from the last tick he lives to the fade')
    lay(TIMES, at200, range(last_standing + 1), f'AT {TIMES}00 PERCENT (each pixel {TIMES} times, nearest): the rows in which he holds it over his head, to the last cell the standard stands on its foot')
    what = f'{WHAT}, {main_words}'
    name = f'Dusk Knight - Work In Progress - {what} - {sheet.width}x{sheet.height}.jpg'
    os.makedirs(os.path.join(ROOT, PROOF), exist_ok=True)
    out = os.path.join(ROOT, PROOF, name)
    sheet.save(out, 'JPEG', quality=92)
    size = os.path.getsize(out)
    if size > MOST:
        os.remove(out)
        sys.exit(f'carried death sheet: {size} B is over {MOST}')
    record = {'sheet': name, 'bytes': size, 'sha256': sha(out), 'main': main_words, 'tree': tree, 'dirty': bool(changed),
              'madeWith': {p: sha(os.path.join(ROOT, p)) for p in changed if os.path.isfile(os.path.join(ROOT, p))},
              'notAtPlay': True, 'card': facts['card'], 'window': facts['window'], 'pxPerL': px, 'hitstop': facts['hitstop'], 'rows': row_words, 'cells': col_words, 'rowsAt200': at200,
              'cutL': {'left': LEFT_L, 'right': RIGHT_L}, 'stripSha256': facts['sha256'], 'factsSha256': sha(os.path.join(ROOT, facts_path)), 'browser': facts['browser'], 'seen': seen}
    json.dump(record, open(os.path.join(ROOT, PROOF, 'carried-death-sheet.json'), 'w'), indent=1)
    open(os.path.join(ROOT, PROOF, 'carried-death-sheet.json'), 'a').write('\n')
    print(f'carried death sheet: {PROOF}/{name}  {size} B')


if __name__ == '__main__':
    main()
