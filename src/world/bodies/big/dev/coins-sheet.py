"""THE FOX PLUNDER-RIDER'S LOOSE COINS AT PLAY, TODAY BESIDE THE LAYER: one sheet of the game's own stills.

    python3 src/world/bodies/big/dev/coins-sheet.py "<main>" <window>=<today folder>,<layer folder> [...]
        [knight.<window>=<dx>,<dy>] [fall=<folder>] [times=<4>]

Each folder is what `still.mjs --replay <a ride> --fight 0 --moment <state>:<card>:<share> --nth seen
[--windows <window>]` wrote: `fight0-<window>-rules.png`, the GAME ITSELF playing the ride at that moment in that
window, one device pixel a pixel, and FACTS-fight0.json (the step, the body's place, the view, the pack entered).
  today   `--pack committed`: the packs the tree holds (public/assets/), as the game enters them: the keys as
          packed before the knight's painter cut the coins out of them, and no coin to hang
  layer   the packs this tool made of assets-src/ under out/ (NOT the game's pack: the sheets' builder packs it):
          the cut keys, and the one coin hung by fox.ts at each place of the key shown
Laid, ONE SHEET A WINDOW, the same step in both: the still at TRUE SIZE, cut to one box round the Fox and the knight
(the whole still where it is no wider than the box), today beside the layer; then the Fox alone, each pixel laid
so many times (`times` at the most; nearest: no pixel is made here), today beside the layer.
`knight.<window>=dx,dy`: how far the knight stands from the Fox's feet in L, as the run said it (`seen`): the
true-size box is then laid round both.
`fall=<folder>`: also his death out of the strips every run writes beside its stills (strip-wide-1x.png and -4x.png:
ONE body alone on a flat ground, drawn by the game's painter through a sink of the page's own: NO RULES AND NO SCENE,
no claim at play): each key of the death at true size, and the last, with its ring of coins, each pixel four times.
Written under assets-src/body-la1-giant-boar-raider/proof/ (the Fox's own part folder is the knight's painter's) as a
JPEG of quality 92, with COINS-la1-fox-plunder-rider.json beside it. Reads no clock and no random number.
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
OUT = 'assets-src/body-la1-giant-boar-raider/proof'
PART = 'la1-fox-plunder-rider'
MOST = 3_000_000   # the lead's rule: a proof file of no more bytes than this
INK, PAPER, DIM, MARK = (236, 232, 222), (24, 22, 26), (170, 164, 176), (232, 176, 84)
PAD = 14
NAMES = {'wide': 'computer', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone', 'ipad': 'iPad'}
# the box round the Fox alone, in shares of his drawn length about his feet (left, up, right, down): the code's own
FOX_BOX = (1.2, 1.7, 1.2, 0.45)
# the widest a true-size cut is laid, in px: a still wider than this is cut to the box round the Fox and the knight
WIDEST = 900


def tree():
    git = lambda *a: subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    dirty = [l for l in git('status', '--porcelain', '--', 'src', 'assets-src').splitlines() if '/proof/' not in l]
    return f"{git('rev-parse', 'HEAD')}, {len(dirty)} uncommitted file(s) of src/ or assets-src/"


def font(size):
    for name in ('DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def still(folder, window):
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS-fight0.json')))
    s = [x for x in facts['stills'] if x.get('painter') == 'rules' and x['window'] == window]
    if len(s) != 1:
        raise SystemExit(f'coins sheet: {folder} holds {len(s)} stills of the rules in the window {window}')
    s = s[0]
    path = os.path.join(ROOT, folder, os.path.basename(s['file']))
    im = Image.open(path).convert('RGB')
    if im.size != (s['width'], s['height']):
        raise SystemExit(f'coins sheet: {path} is {im.size}, its facts say {s["width"]}x{s["height"]}')
    if hashlib.sha256(open(path, 'rb').read()).hexdigest() != s['sha256']:
        raise SystemExit(f'coins sheet: {path} is not the file its facts name')
    return im, s, facts


def main():
    more = dict(a.split('=', 1) for a in sys.argv[2:] if '=' in a)
    if len(sys.argv) < 3 or len(more) != len(sys.argv) - 2:
        raise SystemExit(__doc__)
    main_sha = sys.argv[1]
    most = int(more.pop('times', '4'))
    fall = more.pop('fall', None)
    # knight.<window>=dx,dy: how far the knight stands from the Fox's feet in L, as the run said it (`seen`)
    knights = {k.split('.', 1)[1]: tuple(float(v) for v in more.pop(k).split(',')) for k in [k for k in more if k.startswith('knight.')]}
    drawn = json.load(open(os.path.join(ROOT, 'assets-src', f'body-{PART}', 'part.json')))['size']['L']
    small, body, head = font(15), font(17), font(22)
    rows, record = [], {'main': main_sha, 'tree': tree(), 'windows': {}}
    for window, pair in more.items():
        today, layer = pair.split(',')
        (a, sa, fa), (b, sb, fb) = still(today, window), still(layer, window)
        for k in ('step', 'tick', 'phase', 'attack', 'replay', 'pxPerL'):
            if sa[k] != sb[k]:
                raise SystemExit(f'coins sheet: {window}: the two stills differ in {k}: {sa[k]} and {sb[k]}')
        if sa['body'] != sb['body'] or sa['view'] != sb['view']:
            raise SystemExit(f'coins sheet: {window}: the two stills do not show the same body in the same view')
        per = sa['pxPerL']
        # the view's place is its middle (still.mjs says the body's place from the view's middle by the same two)
        fx, fy = a.width / 2 + (sa['body']['x'] - sa['view']['x']) * per, a.height / 2 + (sa['body']['y'] - sa['view']['y']) * per
        if not (0 <= fx <= a.width and 0 <= fy <= a.height):
            raise SystemExit(f'coins sheet: {window}: the body is not inside the still by its facts')
        unit = drawn * per
        fox = tuple(round(v) for v in (fx - FOX_BOX[0] * unit, fy - FOX_BOX[1] * unit, fx + FOX_BOX[2] * unit, fy + FOX_BOX[3] * unit))
        fox = (max(fox[0], 0), max(fox[1], 0), min(fox[2], a.width), min(fox[3], a.height))
        rows.append((window, a, b, sa, fa, fb, fox, per, (fx, fy)))
        record['windows'][window] = {
            'replay': sa['replay'], 'step': sa['step'], 'tick': sa['tick'], 'said': f"{sa['phase']} {sa['attack']}".strip(), 'pxPerL': per,
            'still': [sa['width'], sa['height']], 'today': {'folder': today, 'pack': fa['pack'], 'sha256': sa['sha256']},
            'layer': {'folder': layer, 'pack': fb['pack'], 'sha256': sb['sha256']}, 'foxBox': list(fox),
        }
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    blocks = []
    for window, a, b, s, fa, fb, fox, per, fxy in rows:
        # the true-size cut: the whole still where it is narrow, else the box round the Fox and the knight
        if a.width <= WIDEST:
            cut = (0, 0, a.width, a.height)
            what = 'the whole still'
        else:
            # the knight, where the run said how far from the Fox's feet he stands (still.mjs, `seen`): one box round both
            kx, ky = (fxy[0] + knights[window][0] * per, fxy[1] + knights[window][1] * per) if window in knights else fxy
            x0, x1 = min(fox[0], kx - per * 2), max(fox[2], kx + per * 2)
            y0, y1 = min(fox[1], ky - per * 2.5), max(fox[3], ky + per * 1.5)
            mid = (x0 + x1) / 2
            x0, x1 = (mid - WIDEST / 2, mid + WIDEST / 2) if x1 - x0 < WIDEST else (x0, x1)
            cut = (round(max(x0, 0)), round(max(y0, 0)), round(min(x1, a.width)), round(min(y1, a.height)))
            what = 'cut to one box round the Fox and the knight' if window in knights else 'cut to a box round the Fox'
        record['windows'][window]['trueSizeCut'] = list(cut)
        # the Fox alone, each pixel so many times: `times` at the most, fewer where the tile would be wider than the true-size cut may be
        times = max(1, min(most, WIDEST // (fox[2] - fox[0])))
        record['windows'][window]['times'] = times
        big = lambda im: im.crop(fox).resize(((fox[2] - fox[0]) * times, (fox[3] - fox[1]) * times), Image.NEAREST)
        tiles = [(a.crop(cut), 'TODAY, true size'), (b.crop(cut), 'THE LAYER, true size'), (big(a), f'TODAY, the Fox, each pixel {times} times'), (big(b), f'THE LAYER, the Fox, each pixel {times} times')]
        title = f"{window}: {s['width']}x{s['height']} px, {per:g} px a L; step {s['step']}, tick {s['tick']}: the rules say {s['phase']} {s['attack']}".rstrip() + f"; {what}"
        blocks.append((window, title, f"ride {s['replay']}   today's pack {fa['pack']}   the layer's pack {fb['pack']}", tiles))
    record['knights'] = {k: list(v) for k, v in knights.items()}
    for f in os.listdir(os.path.join(ROOT, OUT)):
        if f.startswith('Dusk Knight - Work In Progress - Fox Plunder-Rider, the loose coins at play'):
            os.remove(os.path.join(ROOT, OUT, f))
    record['sheets'] = []
    for window, title, under, tiles in blocks:
        # one sheet a window; the death's keys ride on the computer's
        fall_tiles = fall_cells(fall, window, record) if fall and window == 'wide' else []
        width = max(sum(t.width for t, _ in tiles) + PAD * (len(tiles) + 1), sum(t.width for t, _ in fall_tiles) + PAD * (len(fall_tiles) + 1), 1200)
        lines = [
            f"DUSK KNIGHT, WORK IN PROGRESS: the Fox Plunder-Rider's loose coins at play, {NAMES.get(window, window)}, today beside the layer (O1497)",
            f"The game itself playing a ride, the painter told by the rules. Made on the tree {record['tree']}; the main under it {main_sha}.",
            "TODAY: the game's packs (public/assets/), keys as packed before the coins were cut out. THE LAYER: packs made of assets-src/ by this tool under out/,",
            "NOT the game's pack (the sheets' builder packs it): the cut keys, and the one coin hung by fox.ts behind the chest at each place of the key shown.",
        ]
        height = PAD + 30 + 22 * (len(lines) - 1) + PAD + 24 + 20 + max(t.height for t, _ in tiles) + 22 + PAD
        if fall_tiles:
            height += 24 + 20 + max(t.height for t, _ in fall_tiles) + 22 + PAD
        sheet = Image.new('RGB', (width, height), PAPER)
        d = ImageDraw.Draw(sheet)
        y = PAD
        d.text((PAD, y), lines[0], font=head, fill=MARK)
        y += 30
        for l in lines[1:]:
            d.text((PAD, y), l, font=small, fill=INK)
            y += 22
        y += PAD

        def lay(title, under, tiles, y):
            d.text((PAD, y), title, font=body, fill=INK)
            y += 24
            d.text((PAD, y), under, font=small, fill=DIM)
            y += 20
            x, tall = PAD, max(t.height for t, _ in tiles)
            for t, label in tiles:
                sheet.paste(t, (x, y))
                d.text((x, y + tall + 3), label, font=small, fill=MARK if 'LAYER' in label or 'ring' in label else DIM)
                x += t.width + PAD
            return y + tall + 22 + PAD
        y = lay(title, under, tiles, y)
        if fall_tiles:
            lay("His death, key by key, and the ring of coins of the last (O2607): ONE body alone on a flat ground, the game's painter through the page's own sink",
                f"NO RULES AND NO SCENE, no claim at play; the ring is a working look, not yet seen by Brandon. The strips of {record['fall']['folder']}", fall_tiles, y)
        name = f"Dusk Knight - Work In Progress - Fox Plunder-Rider, the loose coins at play, {NAMES.get(window, window)}, today beside the layer - {sheet.width}x{sheet.height}.jpg"
        path = os.path.join(ROOT, OUT, name)
        sheet.save(path, 'JPEG', quality=92)
        size = os.path.getsize(path)
        if size > MOST:
            raise SystemExit(f'coins sheet: {name} is {size} B, more than {MOST}')
        record['sheets'].append({'window': window, 'file': f'{OUT}/{name}', 'bytes': size, 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'coding': 'JPEG, quality 92'})
        print(f'coins sheet: {OUT}/{name}  {size} B')
    json.dump(record, open(os.path.join(ROOT, OUT, f'COINS-{PART}.json'), 'w'), indent=1)


def fall_cells(folder, window, record):
    """The cells of his death out of the strips every run of still.mjs writes: one body alone, the page's own sink."""
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS-fight0.json')))
    out, said = [], {}
    for zoom in ('1x', '4x'):
        s = [x for x in facts['stills'] if x['file'].endswith(f'strip-{window}-{zoom}.png')]
        if len(s) != 1:
            raise SystemExit(f'coins sheet: {folder} holds {len(s)} strips {zoom} of the window {window}')
        s = s[0]
        im = Image.open(os.path.join(ROOT, folder, os.path.basename(s['file']))).convert('RGB')
        cw, ch, per = s['cellW'], s['cellH'], s['perRow']
        deaths = [(i, l) for i, l in enumerate(s['labels']) if l.startswith('death')]
        if zoom == '4x':
            deaths = [d for d in deaths if d[1] == LAST_LABEL(s['labels'])]
        for i, l in deaths:
            x, y = round((i % per) * cw), round((i // per) * ch)
            out.append((im.crop((x, y, x + round(cw), y + round(ch))), f"{l}, {'true size' if zoom == '1x' else 'each pixel 4 times: the ring'}"))
        said[zoom] = {'strip': os.path.basename(s['file']), 'sha256': s['sha256'], 'cells': [l for _, l in deaths]}
    record['fall'] = {'folder': folder, 'strips': said}
    return out


def LAST_LABEL(labels):
    """The last key of the death that is laid whole: the label before the fading one."""
    whole = [l for l in labels if l.startswith('death') and 'fading' not in l]
    return whole[-1]


if __name__ == '__main__':
    main()
