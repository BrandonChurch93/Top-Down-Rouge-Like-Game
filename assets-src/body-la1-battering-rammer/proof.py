#!/usr/bin/env python3
"""The 27 cut keys of the Battering Rammer (`enemy_la1_battering_rammer`, EN2-2), each with its outline pair laid
over it as the game lays it, at the game's size on land 1's painted floor beside the approved EN2-2.

Run: python3 assets-src/body-la1-battering-rammer/proof.py <FACTS of a still of the game>

One sheet (JPEG, quality 92, the legend on the picture): a row a clip, the approved figure first at the plan's
drawn length and then the clip's keys in order, at 100 percent of the still's px a L on the evenest clean cut of
that still's floor; then the same rows at 300 percent, nearest pixel. The sizes are read (the plan's table in
src/data, part.json, keys/index.json), none typed. PROVED before the sheet is written: the approved figure's
painted length is the plan's within a pixel; every key of part.json's sets is there; no two cells are one picture.
The search of the floor and the figure at the plan's length are look-proof.py's and body-common/sheet.py's.
"""
import hashlib, importlib.util, json, os, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S  # noqa: E402

spec = importlib.util.spec_from_file_location('look_proof', os.path.join(HERE, 'look-proof.py'))
LP = importlib.util.module_from_spec(spec)
spec.loader.exec_module(LP)

NAME, REF = 'Battering Rammer', 'EN2-2'
PAD, ZOOM, LABEL = 6, 3, 78
FOOT = 0.9
ROOM_W, ROOM_H = 2.0, 1.2     # a cell in drawn lengths: the charge's stretch reaches far to one side of the foot point; the tallest key under its top


def font(px):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, px)
    return ImageFont.load_default()


def main():
    facts_path = sys.argv[1]
    facts = json.load(open(facts_path))
    st = next(s for s in facts['stills'] if s.get('window') == 'wide' and s.get('painter') == 'item')
    still_file = os.path.join(os.path.dirname(os.path.abspath(facts_path)), os.path.basename(st['file']))
    if hashlib.sha256(open(still_file, 'rb').read()).hexdigest() != st['sha256']:
        sys.exit('STOPPED, no sheet written: the still is not the file its FACTS name (sha256 differs)')
    still = Image.open(still_file).convert('RGB')
    top = round(still.height * facts['topStrip']['wide']) if facts.get('topStrip') else 0
    game = st['pxPerL']
    part = json.load(open(os.path.join(HERE, 'part.json')))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    drawn_l = LP.plan_length()
    if part['size']['L'] != drawn_l:
        sys.exit(f'STOPPED: part.json says {part["size"]["L"]} L, the plan {drawn_l}')
    k = drawn_l * game / part['size']['px']
    cw, ch = round(drawn_l * game * ROOM_W), round(drawn_l * game * ROOM_H)

    a = np.asarray(still).astype(np.int16)
    foul = ((a[..., 2] - a[..., 0] > LP.BLUE) & (a[..., 2] - a[..., 1] > 0)) | (a.max(axis=2) < LP.DARK)
    step = max(1, round(ch * LP.STEP))
    cuts = []
    for y in range(top, still.height - ch + 1, step):
        for x in range(0, still.width - cw + 1, step):
            if not foul[y:y + ch, x:x + cw].any():
                cuts.append((float(a[y:y + ch, x:x + cw].astype(np.float64).mean(axis=2).std()), x, y))
    if not cuts:
        sys.exit('STOPPED, no sheet written: the still holds no clean cut of the floor as large as a cell')
    cuts.sort()
    _, fx, fy = cuts[0]
    floor = still.crop((fx, fy, fx + cw, fy + ch))
    ground = tuple(int(v) for v in np.asarray(floor).reshape(-1, 3).mean(axis=0))
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    ref, got = S.at_length(approved, drawn_l * game, False, ground, f'{NAME}, the game\'s still')
    foot_y, foot_x = round(ch * FOOT), cw // 2
    ax, ay = part['anchor']

    def cell_of(fig, x, y):
        c = floor.copy()
        c.paste(fig, (x, y), fig)
        return c

    def key_cell(name):
        key = Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA')
        key.alpha_composite(Image.open(os.path.join(HERE, 'edge', name + '.png')).convert('RGBA'))
        box = key.getbbox()
        fig = key.crop(box)
        fig = fig.resize((max(1, round(fig.width * k)), max(1, round(fig.height * k))), Image.LANCZOS)
        x, y = round(foot_x + (box[0] - ax) * k), round(foot_y + (box[1] - ay) * k)
        if x < 0 or y < 0 or x + fig.width > cw:
            sys.exit(f'STOPPED: {name} does not fit its cell')
        return cell_of(fig, x, y), (fig.width, fig.height)

    ref_cell = cell_of(ref, foot_x - ref.width // 2, foot_y - ref.height)
    sets = part['looks'][0]['sets']
    rows, sizes, seen = [], {}, set()
    for clip, names in sets.items():
        cells = [ref_cell]
        for n in names:
            if n not in index['keys']:
                sys.exit(f'STOPPED: {n} is no cut key')
            c, size = key_cell(n)
            raw = c.tobytes()
            if raw in seen:
                sys.exit(f'STOPPED, no sheet written: {n} is the same picture as another cell')
            seen.add(raw)
            sizes[n] = size
            cells.append(c)
        rows.append((clip, names, cells))
    widest = max(len(c) for _, _, c in rows)
    f1, f2 = font(11), font(13)

    def block(zoom):
        w = LABEL + widest * (cw * zoom + PAD) + PAD
        out = Image.new('RGB', (w, len(rows) * (ch * zoom + PAD) + PAD), S.BAND)
        d = ImageDraw.Draw(out)
        for r, (clip, names, cells) in enumerate(rows):
            y = PAD + r * (ch * zoom + PAD)
            d.text((PAD, y + 2), clip, font=f2, fill=S.TITLE)
            d.text((PAD, y + 20), f'{len(names)} keys', font=f1, fill=S.WORDS)
            for i, c in enumerate(cells):
                out.paste(c if zoom == 1 else c.resize((cw * zoom, ch * zoom), Image.NEAREST), (LABEL + i * (cw * zoom + PAD), y))
        return out

    small, big = block(1), block(ZOOM)
    sheet = Image.new('RGB', (max(small.width, big.width), small.height + big.height), S.BAND)
    sheet.paste(small, (0, 0))
    sheet.paste(big, (0, small.height))
    walk = [sizes[n][1] for n in sets['move']]
    plan_px = drawn_l * game
    tall = max(sizes.values(), key=lambda s: s[1])[1]
    out = S.legend(sheet, f'{NAME}: its {len(sizes)} cut keys at the game\'s size on land 1\'s painted floor beside the approved {REF}. WORKING PICTURES, not approved.', [
        f'A ROW A CLIP: {", ".join(f"{c} {len(n)}" for c, n in sets.items())} (the clip table\'s column Heavy, game-plan/ENEMIES-behaviours.md l.624 on; wind-up, strike and recovery are the card Ram\'s, l.203 to l.212). FIRST COLUMN of every row: the approved {REF} (a cut of the approved sheet EN2, NOT a take), at the plan\'s drawn length. Then the clip\'s keys in order, each with its dark and ivory outline pair laid over it as the game lays it.',
        f'UPPER BLOCK: 100 percent of the wide window as the game drew it in the committed replay {st["replay"]} at tick {st["tick"]} ({game:.2f} px a L, the window pulled back for the giant\'s fight), on the evenest clean cut of that still\'s floor: the game\'s own pixels. LOWER BLOCK: the same at {ZOOM}00 percent, nearest pixel.',
        f'SIZE, for Brandon: the body keeps ONE scale in all {len(sizes)} keys, set so that the approved lunge {REF} is as long as the plan\'s {drawn_l} L ({plan_px:.1f} px here; painted {got} px). Standing in his walk he is taller than his lunge is long: {min(walk)} to {max(walk)} px, {min(walk) / plan_px * 100 - 100:.0f} to {max(walk) / plan_px * 100 - 100:.0f} percent over the plan\'s length. The tallest key of all stands {tall} px.',
        'NOT BUILT: cut and outlined by script and laid on the floor by this script; no shadow; in no pack; NOT in the game. The code that plays a 1.4x regular\'s six-key walk and four-key death (the column Heavy) is the bodies\' builder\'s and is not landed.',
        f'MEASURED before this sheet was written: the approved figure\'s painted length is the plan\'s within 1 px; {len(sizes)} keys of {len(sizes)} named by part.json, {len(seen)} different pictures.',
        'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
    ])
    stem = f'Dusk Knight - Work In Progress - {NAME} all cut keys at the game size on land 1\'s painted floor beside {REF}, 100 percent and 300'
    folder = os.path.join(HERE, 'proof')
    for old in os.listdir(folder):
        if old.startswith(stem):
            os.remove(os.path.join(folder, old))
    name = f'{stem} - {out.width}x{out.height}.jpg'
    size = S.write(out, os.path.join(folder, name))
    json.dump({'tree': S.tree(), 'drawnL': drawn_l, 'planPx': plan_px, 'approvedPx': got,
               'still': {'file': st['file'], 'sha256': st['sha256'], 'replay': st['replay'], 'tick': st['tick'], 'pxPerL': game, 'floorAtPx': [fx, fy], 'cellPx': [cw, ch]},
               'keysPx': {n: list(s) for n, s in sizes.items()}, 'sheet': name, 'bytes': size},
              open(os.path.join(folder, 'keys-measures.json'), 'w'), indent=1)
    print(f'MEASURED: walk {walk} px tall, plan {plan_px:.1f} px; tallest {tall}')
    print(f'{name}  {size} bytes')


if __name__ == '__main__':
    main()
