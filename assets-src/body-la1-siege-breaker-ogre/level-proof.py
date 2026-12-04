#!/usr/bin/env python3
"""Makes the proof pictures of the Siege-Breaker Ogre in the level (proof/), from the stills, the strips and the
clip that src/world/bodies/big/dev/still.mjs wrote under out/, and the two approved pictures.

Run: node src/world/bodies/big/dev/still.mjs --replay <replay> --fight 1 --moment tell:smash:0.85 --clip 5 --lead 1 --out <out>
     python3 assets-src/body-la1-siege-breaker-ogre/level-proof.py <out> <approved FX7-1> [<the attack's name>]

With no third word the pictures are the Overhead Smash's, named as they were. With one ("Breaker Charge", from
`--moment strike:charge:0.62 --clip 5 --lead 2`) every picture of the still and of the clip carries the attack's
name, so the Smash's stay beside them.

  a sheet of the wide window (JPEG, quality 92; no other window's still is made a proof picture, PROVED below): the still with the painted Ogre told by the rules, FX7-1 beside it and the
     approved Ogre of EN4 (passed-in/EN4-1-siege-breaker-ogre-crop.png), each at the still's own height (under one
     another at the still's own width where the window stands upright);
  the close look (wide): the Ogre in the still at 100 percent and at 400 percent (nearest
     pixel), beside the approved Ogre cut from EN4 at the size the game draws it, at 100 and 400 percent, on
     the still's own ground;
  the three sayings: the scene's stand-in, the painted Ogre as the scene's item says it today, the painted
     Ogre as the rules say it, the same tick, at 400 percent;
  the strips of the body alone: every key, at the wide window's size and at 400 percent;
  the clip's frames, every one of the attack, the Ogre alone at 200 percent, and the clip itself (MP4: in proof/
     where it is at most 3 MB, else under the run's folder of out/, see film()).

No size is typed: the stills' pixels a L, the body's place and the view are read from FACTS-fight1.json and the
drawn length from the part (part.json, which tests/world/bodies/big/keys.test.ts holds to the plan's table).
The pictures hold no word: the file names say what each holds.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PROOF = os.path.join(HERE, 'proof')
PAD = 16
BODY = 'Siege-Breaker Ogre'
ATTACK = 'Overhead Smash'
# The page's own: the room about the body in a close look and in the clip's strip, in drawn lengths (the club
# stands far above the head at the top of the Smash).
CLOSE, STRIP = 2.4, 2.2
LABEL = {'wide': 'wide', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}
# The one window whose stills are proof: a committed replay is a ride of the wide window's shape, and drawn in
# another window it is that ride's view cut to the window, not what that window shows (MEASURED Dec 3, 2026; the
# lead's ruling of 5:21 PM MT: the capture agent's rides show the iPad and the two phones).
PROVED = 'wide'


# The proof rule's most a sheet (STATED by the sheets' painter, Dec 3, 2026, 7:15 PM MT: 3 MB a file; the floors'
# proof scripts hold the same line): a sheet over it is made again of fewer pixels, never at a lower quality.
MOST = 3_000_000


def save(im, what, kind='jpg'):
    name = f'Dusk Knight - {what} - {im.width}x{im.height}.{kind}'
    for old in os.listdir(PROOF):
        if old.startswith(f'Dusk Knight - {what} - '):
            os.remove(os.path.join(PROOF, old))
    path = os.path.join(PROOF, name)
    if kind == 'jpg':
        im.convert('RGB').save(path, quality=92)  # a side by side sheet (the lead's rule of Dec 3, 1:03 AM MT)
    else:
        im.save(path, optimize=True)
    size = os.path.getsize(path)
    print(f'{name}  {size} bytes{"  OVER 3 MB" if size > MOST else ""}')
    return path


def save_rows(sheet, what, rows, tall):
    """A sheet of `rows` rows, each `tall` pixels with PAD above, as the fewest sheets of whole rows that are each
    at most MOST bytes at quality 92: one where the whole fits, else `what, sheet 1 of n` and so on, the rows
    shared as evenly as they go. Every sheet keeps the size its pictures were laid at."""
    for old in os.listdir(PROOF):
        if old.startswith(f'Dusk Knight - {what} - ') or old.startswith(f'Dusk Knight - {what}, sheet '):
            os.remove(os.path.join(PROOF, old))
    for n in range(1, rows + 1):
        per = -(-rows // n)
        cuts = [sheet.crop((0, i * (tall + PAD), sheet.width, min(i + per, rows) * (tall + PAD) + PAD)) for i in range(0, rows, per)]
        if n == rows or all(len(jpeg(c)) <= MOST for c in cuts):
            break
    for i, c in enumerate(cuts):
        save(c, what if len(cuts) == 1 else f'{what}, sheet {i + 1} of {len(cuts)}')


def jpeg(im):
    import io
    b = io.BytesIO()
    im.convert('RGB').save(b, 'JPEG', quality=92)
    return b.getvalue()


def film(clip, per_second, name, beside):
    """The clip's frames as a film (MP4). It is laid in proof/ where it is at most MOST bytes; a film over that is
    laid in `beside` (the run's folder under out/) and is no file of proof/: the lead's word of Dec 3, 2026,
    7:43 PM MT (the Captain's clip out of the tree, sent with the rev's mail), taken by me for every film over the
    proof rule's most a file. Says the path, the bytes and the sha256."""
    import hashlib
    path = os.path.join(beside, name)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(per_second), '-i', os.path.join(clip, '%04d.png'),
                    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', path], check=True)
    held = os.path.join(PROOF, name)
    if os.path.exists(held):
        os.remove(held)
    size = os.path.getsize(path)
    if size <= MOST:
        os.replace(path, held)
        path = held
    sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    print(f'{os.path.relpath(path, ROOT)}  {size} bytes, sha256 {sha}{"" if path == held else "  OVER 3 MB: under out/, not in proof/"}')
    return path


def ground_of(im):
    px = np.array(im.convert('RGB')).reshape(-1, 3)
    vals, counts = np.unique(px, axis=0, return_counts=True)
    return tuple(int(v) for v in vals[counts.argmax()])


def place(f):
    """The body's foot point in the still, in pixels (the view is told by its centre)."""
    v, b, px = f['view'], f['body'], f['pxPerL']
    return f['width'] / 2 + (b['x'] - v['x']) * px, f['height'] / 2 + (b['y'] - v['y']) * px


def box_about(f, part, w, h):
    """A box of w by h around the drawn body: its feet a quarter of the box above the box's foot."""
    x, y = place(f)
    tall = part['size']['L'] * f['pxPerL']
    left = round(x - w / 2)
    top = round(y - tall * 0.8 - h / 2)   # the club reaches far above the head: the feet stand low in the box
    left = min(max(left, 0), f['width'] - w)
    top = min(max(top, 0), f['height'] - h)
    return left, top, left + w, top + h


def main():
    out, fx7_path = sys.argv[1], sys.argv[2]
    attack = sys.argv[3] if len(sys.argv) > 3 else ATTACK
    who = f'{BODY} {attack}' if len(sys.argv) > 3 else BODY
    out = out if os.path.isabs(out) else os.path.join(ROOT, out)
    facts = json.load(open(os.path.join(out, 'FACTS-fight1.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    fx7 = Image.open(fx7_path).convert('RGB')
    approved = Image.open(os.path.join(HERE, 'passed-in/EN4-1-siege-breaker-ogre-crop.png')).convert('RGB')
    cut = Image.open(os.path.join(HERE, 'passed-in/EN4-1-siege-breaker-ogre-cut.png')).convert('RGBA')
    cut = cut.crop(cut.getbbox())
    stills = {}
    for f in facts['stills']:
        if 'painter' in f and 'file' in f:
            stills.setdefault(f['window'], {})[f['painter']] = f
    opened = lambda f: Image.open(os.path.join(ROOT, f['file'])).convert('RGB')

    # ---- a sheet a window ----
    for window, by in stills.items():
        if window != PROVED:
            continue
        f = by['rules']
        on = opened(f)
        g = ground_of(on)
        if on.height > on.width:
            fx = fx7.resize((on.width, round(fx7.height * on.width / fx7.width)), Image.LANCZOS)
            ap = approved.resize((on.width, round(approved.height * on.width / approved.width)), Image.LANCZOS)
            sheet = Image.new('RGB', (PAD * 3 + on.width * 2, PAD * 2 + max(on.height, fx.height + PAD + ap.height)), g)
            sheet.paste(on, (PAD, PAD))
            sheet.paste(fx, (PAD * 2 + on.width, PAD))
            sheet.paste(ap, (PAD * 2 + on.width, PAD * 2 + fx.height))
        else:
            fx = fx7.resize((round(fx7.width * on.height / fx7.height), on.height), Image.LANCZOS)
            ap = approved.resize((round(approved.width * on.height / approved.height), on.height), Image.LANCZOS)
            sheet = Image.new('RGB', (PAD * 4 + on.width + ap.width + fx.width, PAD * 2 + on.height), g)
            sheet.paste(on, (PAD, PAD))
            sheet.paste(ap, (PAD * 2 + on.width, PAD))
            sheet.paste(fx, (PAD * 3 + on.width + ap.width, PAD))
        save(sheet, f'{who} in its ring {LABEL[window]} beside the approved EN4-1 Ogre and FX7-1')

    # ---- the close look, and the three sayings ----
    for window in (PROVED,):
        if window not in stills:
            continue
        by = stills[window]
        f = by['rules']
        on = opened(f)
        g = ground_of(on)
        tall = part['size']['L'] * f['pxPerL']
        bw = bh = int(round(tall * CLOSE / 4) * 4)
        b = box_about(f, part, bw, bh)
        c1 = on.crop(b)
        c4 = c1.resize((bw * 4, bh * 4), Image.NEAREST)
        k = tall / cut.height
        small = cut.resize((max(1, round(cut.width * k)), max(1, round(cut.height * k))), Image.LANCZOS)
        cell = Image.new('RGBA', (bw, bh), g + (255,))
        cell.alpha_composite(small, ((bw - small.width) // 2, (bh - small.height) // 2))
        e4 = cell.resize((bw * 4, bh * 4), Image.NEAREST)
        sheet = Image.new('RGB', (PAD * 5 + bw * 2 + bw * 8, PAD * 2 + bh * 4), g)
        sheet.paste(c1, (PAD, PAD))
        sheet.paste(cell.convert('RGB'), (PAD, PAD * 2 + bh))
        sheet.paste(c4, (PAD * 2 + bw, PAD))
        sheet.paste(e4.convert('RGB'), (PAD * 3 + bw * 5, PAD))
        save(sheet, f'{who} {LABEL[window]} at 100 and 400 percent beside the approved Ogre at the game size')
        if window == 'wide':
            row = Image.new('RGB', (PAD * 4 + bw * 4 * 3, PAD * 2 + bh * 4), g)
            for i, mode in enumerate(('off', 'item', 'rules')):
                row.paste(opened(by[mode]).crop(b).resize((bw * 4, bh * 4), Image.NEAREST), (PAD + i * (PAD + bw * 4), PAD))
            save(row, f'{who} wide at 400 percent stand-in then as the item says today then as the rules say')

    # ---- the strips ----
    for f in facts['stills']:
        if f.get('window') == 'wide' and 'zoom' in f:
            im = Image.open(os.path.join(ROOT, f['file'])).convert('RGB')
            what = f'{BODY} every key alone at {f["zoom"] * 100} percent of the wide window'
            # over the proof rule's most, the strip is cut between its own rows of keys (the page's cell height,
            # read from the facts), never made at a lower quality
            rows = max(1, round(im.height / f['cellH'])) if 'cellH' in f else 1
            for old in os.listdir(PROOF):
                if old.startswith(f'Dusk Knight - {what}, sheet '):
                    os.remove(os.path.join(PROOF, old))
            for n in range(1, rows + 1):
                per = -(-rows // n)
                edges = [round(i * im.height / rows) for i in range(0, rows, per)] + [im.height]
                cuts = [im.crop((0, edges[i], im.width, edges[i + 1])) for i in range(len(edges) - 1)]
                if n == rows or all(len(jpeg(c)) <= MOST for c in cuts):
                    break
            if len(cuts) == 1:
                save(im, what)
            else:
                for old in os.listdir(PROOF):
                    if old.startswith(f'Dusk Knight - {what} - '):
                        os.remove(os.path.join(PROOF, old))
                for i, c in enumerate(cuts):
                    save(c, f'{what}, sheet {i + 1} of {len(cuts)}')

    # ---- the clip ----
    for f in facts['stills']:
        if 'clip' not in f:
            continue
        frames = sorted(n for n in os.listdir(os.path.join(ROOT, f['clip'])) if n.endswith('.png'))
        wide = stills['wide']['rules']
        tall = part['size']['L'] * wide['pxPerL']
        phases = f['phases']
        first = next((p['frame'] for p in phases if p['now'].startswith('tell')), 0)
        after = next((p['frame'] for p in phases if p['frame'] > first and not p['now'].split(' ')[0] in ('tell', 'strike', 'recovery')), len(frames))
        w = h = int(round(tall * STRIP / 2) * 2)
        every = 3
        picks = list(range(max(first - every * 2, 0), min(after + every * 2, len(frames)), every))
        per = 10
        rows = -(-len(picks) // per)
        g = ground_of(Image.open(os.path.join(ROOT, f['clip'], frames[0])))
        sheet = Image.new('RGB', (PAD + per * (w * 2 + PAD), PAD + rows * (h * 2 + PAD)), g)
        # the body runs the lane in a Charge: each frame's box is about the body's own place in that frame (the
        # clip's track), or about its place at the still where the clip gives no track
        track = f.get('track') or []
        for i, n in enumerate(picks):
            at = track[n] if n < len(track) else None
            b = box_about({**wide, **at} if at else wide, part, w, h)
            im = Image.open(os.path.join(ROOT, f['clip'], frames[n])).convert('RGB').crop(b).resize((w * 2, h * 2), Image.NEAREST)
            sheet.paste(im, (PAD + (i % per) * (w * 2 + PAD), PAD + (i // per) * (h * 2 + PAD)))
        save_rows(sheet, f'{BODY} {attack} from tell to recovery every third tick at 200 percent', rows, h * 2)
        film(os.path.join(ROOT, f['clip']), f['perSecond'], f'Dusk Knight - {BODY} {attack} from tell to recovery, 5 seconds - {wide["width"]}x{wide["height"]}.mp4', out)
        print(f'attack frames {first} to {after}; phases {phases}')


if __name__ == '__main__':
    main()
