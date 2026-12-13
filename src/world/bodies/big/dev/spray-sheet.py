"""THE SPRAY AT THE END OF A BIG BODY'S DEATH, TICK BY TICK: one sheet of the dev page's own strips.

    python3 src/world/bodies/big/dev/spray-sheet.py "<main>" "<name>=<folder>:<fight>" [...] [times=3] [every=2]

Each folder is what `still.mjs --replay <a ride> --fight <n> --fall standing:<share>:<cells a row>` wrote:
`fall-built-wide-1x.png`, the body's FALL TICK BY TICK AS BUILT (dev.ts, fall, 'built'), and FACTS-fight<n>.json
(the strip's sha256, its cells, each cell's tick and key, the ticks of the freeze, of a key and of the fall).
A STRIP IS ONE BODY ALONE ON A FLAT GROUND, drawn by the game's painter through a sink of the page's own: NO RULES
AND NO SCENE, no claim at play. What it shows is what the painter lays for a dead item tick by tick: the body's own
keys and, over its last key's fade, the spray the effects' painter lays when the body's painter calls it
(painter.ts, deathSprayOf; src/world/effects/index.ts, bigDeathSpray).
Laid, a block a body: at TRUE SIZE the tick before the fade and every `every`-th tick of it to the last; under
them three ticks of the fade (a quarter, a half and three quarters through) with each pixel laid `times` times
(nearest: no pixel is made here).
Written under assets-src/body-la1-giant-boar-raider/proof/ as a JPEG of quality 92, with SPRAY-la1.json beside it.
Reads no clock and no random number.
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
OUT = 'assets-src/body-la1-giant-boar-raider/proof'
HEAD = "Dusk Knight - Work In Progress - The spray at the end of a big body's death, tick by tick, on the dev page"
MOST = 3_000_000   # the lead's rule: a proof file of no more bytes than this
INK, PAPER, DIM, MARK = (236, 232, 222), (24, 22, 26), (170, 164, 176), (232, 176, 84)
PAD = 14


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


def strip(folder, fight):
    facts = json.load(open(os.path.join(ROOT, folder, f'FACTS-fight{fight}.json')))
    s = [x for x in facts['stills'] if x.get('fall') == 'built' and not x.get('second')]
    if len(s) != 1:
        raise SystemExit(f'spray sheet: {folder} holds {len(s)} strips of the fall as built')
    s = s[0]
    path = os.path.join(ROOT, folder, os.path.basename(s['file']))
    if hashlib.sha256(open(path, 'rb').read()).hexdigest() != s['sha256']:
        raise SystemExit(f'spray sheet: {path} is not the file its facts name')
    im = Image.open(path).convert('RGB')
    if im.size != (s['width'], s['height']):
        raise SystemExit(f'spray sheet: {path} is {im.size}, its facts say {s["width"]}x{s["height"]}')
    return im, s, facts


def main():
    more = dict(a.split('=', 1) for a in sys.argv[2:] if '=' in a)
    if len(sys.argv) < 3 or len(more) != len(sys.argv) - 2:
        raise SystemExit(__doc__)
    main_sha = sys.argv[1]
    times, every = int(more.pop('times', '3')), int(more.pop('every', '2'))
    small, body, head = font(15), font(17), font(22)
    record = {'main': main_sha, 'tree': tree(), 'times': times, 'every': every, 'bodies': []}
    blocks = []
    for name, where in more.items():
        folder, fight = where.rsplit(':', 1)
        im, s, facts = strip(folder, fight)
        cw, ch, per = round(s['cellW']), round(s['cellH']), s['perRow']
        total = len(s['labels'])
        # the last key's fade: the fall's last ticks, as many as a key stands (big.ts, deathSprayShare, read of the
        # same clips); the strip's facts say the freeze, a key's ticks and the fall's
        first = int(s['hitstop'] + s['fallTicks'] - s['stand'])
        if not 0 < first < total:
            raise SystemExit(f'spray sheet: {folder}: the fade would begin at the tick {first} of {total}')
        cell = lambda t: im.crop(((t % per) * cw, (t // per) * ch, (t % per) * cw + cw, (t // per) * ch + ch))
        ticks = [first - 1] + list(range(first, total, every))
        if ticks[-1] != total - 1:
            ticks.append(total - 1)
        span = total - first
        large = [first + round(span * q) for q in (0.25, 0.5, 0.75)]
        true = [(cell(t), s['labels'][t] + (', before the fade' if t < first else '')) for t in ticks]
        big = [(cell(t).resize((cw * times, ch * times), Image.NEAREST), f"{s['labels'][t]}, each pixel {times} times") for t in large]
        title = f"{name} ({s['body']}): the freeze {s['hitstop']:g} ticks, the fall {s['fallTicks']:g}, the spray from the tick {first} to the fall's last ({total - 1})"
        under = f"strip {folder}/{os.path.basename(s['file'])}, {s['pxPerL']:.4g} px a L, sha256 {s['sha256'][:16]}; ride {facts['replay']}; pack {facts['pack']}"
        blocks.append((title, under, true, big))
        record['bodies'].append({
            'name': name, 'body': s['body'], 'folder': folder, 'fight': int(fight), 'replay': facts['replay'], 'pack': facts['pack'],
            'strip': os.path.basename(s['file']), 'sha256': s['sha256'], 'pxPerL': s['pxPerL'], 'cell': [cw, ch],
            'hitstop': s['hitstop'], 'stand': s['stand'], 'fallTicks': s['fallTicks'], 'ticks': total, 'sprayFrom': first,
            'trueSize': [s['labels'][t] for t in ticks], 'enlarged': [s['labels'][t] for t in large],
        })
    lines = [
        "DUSK KNIGHT, WORK IN PROGRESS: the spray at the end of a big body's death, tick by tick (a working look, not yet seen by Brandon)",
        f"A PAGE OF MY OWN, NOT THE LEVEL: one body alone on a flat ground, the game's painter through the dev page's own sink. NO RULES AND NO SCENE, no claim at play.",
        f"Made on the tree {record['tree']}; the main under it {main_sha}.",
        "The spray is the effects painter's (src/world/effects, bigDeathSpray); the big bodies' painter calls it over the last key's fade, at the middle of that key.",
    ]
    width = max(max(sum(t.width for t, _ in row) + PAD * (len(row) + 1) for b in blocks for row in (b[2], b[3])), 1500)
    height = PAD + 30 + 22 * (len(lines) - 1) + PAD
    for _, _, true, big in blocks:
        height += 24 + 20 + max(t.height for t, _ in true) + 22 + max(t.height for t, _ in big) + 22 + PAD
    sheet = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    d.text((PAD, y), lines[0], font=head, fill=MARK)
    y += 30
    for l in lines[1:]:
        d.text((PAD, y), l, font=small, fill=INK)
        y += 22
    y += PAD
    for title, under, true, big in blocks:
        d.text((PAD, y), title, font=body, fill=INK)
        y += 24
        d.text((PAD, y), under, font=small, fill=DIM)
        y += 20
        for row in (true, big):
            x, tall = PAD, max(t.height for t, _ in row)
            for t, label in row:
                sheet.paste(t, (x, y))
                # a label no wider than its cell: the key's name is said once, by the title's ticks
                short = label if d.textlength(label, font=small) <= t.width else label.split(':')[0] + (', before' if 'before' in label else '')
                d.text((x, y + tall + 3), short, font=small, fill=DIM if 'before' in label else MARK)
                x += t.width + PAD
            y += tall + 22
        y += PAD
    for f in os.listdir(os.path.join(ROOT, OUT)):
        if f.startswith(HEAD):
            os.remove(os.path.join(ROOT, OUT, f))
    file = f"{HEAD} - {sheet.width}x{sheet.height}.jpg"
    path = os.path.join(ROOT, OUT, file)
    sheet.save(path, 'JPEG', quality=92)
    size = os.path.getsize(path)
    if size > MOST:
        raise SystemExit(f'spray sheet: {file} is {size} B, more than {MOST}')
    record['sheet'] = {'file': f'{OUT}/{file}', 'bytes': size, 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'coding': 'JPEG, quality 92'}
    json.dump(record, open(os.path.join(ROOT, OUT, 'SPRAY-la1.json'), 'w'), indent=1)
    print(f'spray sheet: {OUT}/{file}  {size} B')


if __name__ == '__main__':
    main()
