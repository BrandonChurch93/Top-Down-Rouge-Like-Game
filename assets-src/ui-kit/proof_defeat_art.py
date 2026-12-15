#!/usr/bin/env python3
"""The working sheet of the Defeat art (OWED O796; the lead's word of Dec 3, 2026, 6:12 PM MT: "the working
sheet of the four windows, the cuts as drawn, no take, under references/working/ with its recipe ... The two
tall boxes that cannot hold the knight whole: show both ways on the sheet (the cut centred on cloak and helm;
the box as the screens would change it), no box changed").

    python3 assets-src/ui-kit/proof_defeat_art.py [--rev <commit>]

With no --rev the picked picture is read from HEAD, the commit the seat stands on (KIT 195, row O2899: the PICK at
`take` of pipeline/art/ui_kit.mjs).

NOTHING IS GENERATED AND NOTHING IS PAINTED: every px of art on the sheet is a px of the picture Brandon picked
(game-plan/LEAD-RULINGS.md l.101, LR75; game-plan/SCREENS-run.md l.856), cut and scaled; where the picture
holds no field (its own painted panel lies there) the sheet shows a flat hatched tone that says so.

Reads: the picked picture's clean copy from git (references/ is not checked out), held to the sha256 below; the
four stills of the game's Defeat screen as the build draws it today (`rm -rf dist; node tests/world/kit/stills.mjs
defeat/defeat_standard`, out/work/stills/kit/defeat/); the boxes of `PLACEHOLDER Defeat art` (upright phone:
`PLACEHOLDER Defeat background: the knight here`) and of `Defeat panel` from src/ui/layouts/defeat/.

How a window is put together: (1) the picked picture is laid over the whole window, scaled to cover it, its
left edge on the window's left edge and its middle row on the window's middle row; (2) the still is laid over
it, the still's placeholder ground keyed out (the placeholder is the only purple in the still: a px is ground by
how far its red and blue stand over its green), so the game's own panel, words and buttons stay as the build
draws them; (3) the art box is filled with a cut of the picture. No number here is a number of the game: the
boxes are read from the layouts, the windows are the stills' own sizes; the numbers typed below are places on
the picked picture, READ on it (the recipe says how), and the look of the sheet.

Writes: references/working/<the sheet> and the wide window whole beside it; a byte copy of both under
assets-src/ui-kit/proof/. Needs Pillow and numpy. Reads no clock and no random number.

THE SHEET KEPT IS A JPEG (the lead's word of Dec 3, 2026, 10:06 PM MT: the PNG of 5,398,326 bytes out of the
tree at both places, "a JPEG under 3,000,000 bytes in their place"; no proof over 3 MB, his rule of 8:41 PM MT):

    python3 assets-src/ui-kit/proof_defeat_art.py --lighten <a rev that holds the PNG>

reads the PNG from git at that rev, holds it to SHEET_SHA256, and writes it again as a JPEG at the first of
QUALITIES that comes under LIGHT bytes, to both places; the PNG on disk at either place is removed. Nothing is
composed again by this: the px are the PNG's, through one JPEG encoding. The run above still writes PNGs.
"""
import hashlib, io, json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
PICKED = 'references/drafts/round-4/clean/Rouge lite Game - Round 4 UI11-4 - Clean - 1672x941.png'
PICKED_SHA256 = '9d9f8591d318082fb6c8bb56d2fd35756ce8177348c8134adfeac1fbe01dc976'
STILLS = 'out/work/stills/kit/defeat/defeat_standard_{window}.png'
LAYOUT = 'src/ui/layouts/defeat/defeat_standard_{shape}.json'
SHAPES = {'wide': 'computer', 'ipad': 'ipad', 'phoneSideways': 'sideways_phone', 'phoneUpright': 'upright_phone'}
SAYS = {'wide': 'Wide', 'ipad': 'iPad', 'phoneSideways': 'Sideways phone', 'phoneUpright': 'Upright phone'}
ART_NAMES = ('PLACEHOLDER Defeat art', 'PLACEHOLDER Defeat background: the knight here')
WORKING = 'references/working'
NAME = 'Dusk Knight - Working - Defeat art, the four windows, cuts as drawn, no take'
NAME_WIDE = 'Dusk Knight - Working - Defeat art, the wide window whole, cuts as drawn, no take'

# The kept sheet as a JPEG (`--lighten`): the PNG it is made from, the bytes it must come under, the qualities
# tried from the best down (this script's own).
SHEET_PNG = 'Dusk Knight - Working - Defeat art, the four windows, cuts as drawn, no take - 4492x2344.png'
SHEET_SHA256 = 'f557953da39e5daa4f2765eb3dfda2668758fb8fa13b505ffc59d012e41f85ee'
LIGHT = 3_000_000
QUALITIES = (95, 93, 91, 89, 87, 85, 80)

# PLACES ON THE PICKED PICTURE, in its own px (1672 x 941), READ on it (brightness along rows and columns, and
# by eye on a gridded enlargement; RECIPE): where its painted panel and that panel's shadow lie, where the
# panel's seal stands above it, the fallen knight without and with his sword, and the middle of cloak and helm.
PANEL = (460, 40, 1206, 892)
SEAL = (758, 14, 896, 56)
FIELD_TO = PANEL[0]                    # the field left of the painted panel ends here
KNIGHT = (65, 425, 452, 552)
KNIGHT_AND_SWORD = (50, 418, 460, 612)
CLOAK_AND_HELM = (310, 488)

# THE LOOK OF THE SHEET (no number of the game).
KEY_FROM, KEY_TO = 4, 24               # purple over green: under KEY_FROM the still's own px, over KEY_TO ground
NOT_HELD = (26, 24, 22)
HATCH = (58, 54, 48)
SCALE = 0.5
GAP, PAD = 36, 48
INK, DIM, GROUND = (236, 228, 208), (168, 160, 144), (16, 15, 14)


def sha256(b):
    return hashlib.sha256(b).hexdigest()


def boxes(shape):
    """-> (the layout's whole width in pt, the art box, the panel's box), boxes as [x, y, w, h] in pt"""
    d = json.load(open(os.path.join(ROOT, LAYOUT.format(shape=shape)), encoding='utf8'))
    top = {e.get('name'): e for e in d['elements']}
    art = next(top[n] for n in ART_NAMES if n in top)
    return top['backdrop']['box'][2], art['box'], top['Defeat panel']['box']


def marked(picked, font):
    """the picked picture with the px it does not hold as field (its painted panel, the shadow, the seal) laid flat and said"""
    out = picked.copy(); d = ImageDraw.Draw(out)
    for (x0, y0, x1, y1) in (PANEL, SEAL):
        d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=NOT_HELD)
    x0, y0, x1, y1 = PANEL
    for k in range(x0 - (y1 - y0), x1, 14):
        d.line([(max(k, x0), y0 + max(0, x0 - k)), (min(k + (y1 - y0), x1 - 1), y0 + min(y1 - y0, x1 - 1 - k))], fill=HATCH, width=1)
    for ty in range(y0 + 4, y1 - 14, 44):
        for tx in range(x0 + 10 + ((ty - y0) // 44 % 2) * 120, x1 - 200, 250):
            d.text((tx, ty), 'not held by the picture', font=font, fill=DIM)
    return out


def cover(picture, w, h):
    """the picture scaled to cover w x h: its left edge on the left edge, its middle row on the middle row"""
    s = max(w / picture.width, h / picture.height)
    big = picture.resize((round(picture.width * s), round(picture.height * s)), Image.LANCZOS)
    top = (big.height - h) // 2
    return big.crop((0, top, w, top + h)), s


def largest(aspect, centre, within):
    """the largest region of that aspect (w over h) inside `within`, as near `centre` as it can lie"""
    x0, y0, x1, y1 = within
    w = min(x1 - x0, (y1 - y0) * aspect); h = w / aspect
    cx = min(max(centre[0], x0 + w / 2), x1 - w / 2); cy = min(max(centre[1], y0 + h / 2), y1 - h / 2)
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)


def window(picked, shown, name, way):
    """-> (the window as a picture, what was done as words)"""
    still = Image.open(os.path.join(ROOT, STILLS.format(window=name))).convert('RGB')
    W, H = still.size
    pt_w, art, panel = boxes(SHAPES[name])
    k = W / pt_w
    ground, s = cover(shown, W, H)
    a = np.asarray(still).astype(np.float32)
    purple = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    alpha = np.clip((purple - KEY_FROM) / (KEY_TO - KEY_FROM), 0, 1)[..., None]
    out = Image.fromarray((a * (1 - alpha) + np.asarray(ground).astype(np.float32) * alpha).round().astype(np.uint8))
    bx, by, bw, bh = [round(v * k) for v in art]
    field = (0, 0, FIELD_TO, picked.height)
    if way == 'as it lies':
        # The box shows the picture where the picture already lies: the ground itself, the placeholder's words gone.
        out.paste(ground.crop((bx, by, bx + bw, by + bh)), (bx, by))
        said = f'the art box {art[2]:g} x {art[3]:g} pt is the picked picture where it already lies (scaled {s:.3f}): its left {bw / s:.0f} px, left of its painted panel at {FIELD_TO}'
    elif way == 'cover':
        r = largest(bw / bh, CLOAK_AND_HELM, field)
        cut = picked.crop(tuple(round(v) for v in r)).resize((bw, bh), Image.LANCZOS)
        out.paste(cut, (bx, by))
        lost = [max(0, r[0] - KNIGHT[0]), max(0, r[1] - KNIGHT[1]), max(0, KNIGHT[2] - r[2]), max(0, KNIGHT[3] - r[3])]
        said = f'A, the box as the layout has it ({art[2]:g} x {art[3]:g} pt), filled by a cut centred on cloak and helm: the picture\'s x {r[0]:.0f} to {r[2]:.0f}, y {r[1]:.0f} to {r[3]:.0f}, scaled {bw / (r[2] - r[0]):.3f}; of the knight ({KNIGHT[2] - KNIGHT[0]} x {KNIGHT[3] - KNIGHT[1]} px) it cuts off {lost[0]:.0f} px on the left, {lost[2]:.0f} on the right, {lost[1]:.0f} above, {lost[3]:.0f} below'
    else:
        # The knight whole, with his sword: the cut keeps its own shape and is as wide (a tall box) or as tall (a
        # lying box) as the layout's box; the box the screens would have to change to is the cut's own.
        r = KNIGHT_AND_SWORD if bh > bw else (KNIGHT_AND_SWORD[0], KNIGHT[1] - 7, KNIGHT_AND_SWORD[2], KNIGHT[3] + 7)
        f = min(bw / (r[2] - r[0]), bh / (r[3] - r[1]))
        cw, ch = round((r[2] - r[0]) * f), round((r[3] - r[1]) * f)
        cut = picked.crop(r).resize((cw, ch), Image.LANCZOS)
        cx, cy = bx + (bw - cw) // 2, by + (bh - ch) // 2
        out.paste(ground.crop((bx, by, bx + bw, by + bh)), (bx, by))
        out.paste(cut, (cx, cy))
        said = f'B, the knight whole{" with his sword" if bh > bw else ""}: the picture\'s x {r[0]} to {r[2]}, y {r[1]} to {r[3]}, scaled {f:.3f}; the box would be {cw / k:.1f} x {ch / k:.1f} pt where the layout has {art[2]:g} x {art[3]:g} (not changed: the screens\'), the rest of the old box shows the ground'
    return out, said


def main(argv):
    rev = argv[argv.index('--rev') + 1] if '--rev' in argv else 'HEAD'
    raw = subprocess.run(['git', '-C', ROOT, 'show', f'{rev}:{PICKED}'], check=True, capture_output=True).stdout
    if sha256(raw) != PICKED_SHA256:
        raise SystemExit(f'{PICKED} at {rev} is not the picture the places below were read on (sha256)')
    picked = Image.open(io.BytesIO(raw)).convert('RGB')
    face = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
    shown = marked(picked, ImageFont.truetype(face, 13))
    font, small, title = ImageFont.truetype(face, 32), ImageFont.truetype(face, 26), ImageFont.truetype(face, 56)

    asked = [('wide', 'as it lies'), ('ipad', 'cover'), ('ipad', 'whole'), ('ipad', 'as it lies'), ('phoneSideways', 'cover'), ('phoneSideways', 'whole'), ('phoneSideways', 'as it lies'), ('phoneUpright', 'cover'), ('phoneUpright', 'whole')]
    made = {}
    for name, way in asked:
        made[(name, way)] = window(picked, shown, name, way)
        print(f'{SAYS[name]}: {"C (not asked), " if way == "as it lies" and name != "wide" else ""}{made[(name, way)][1]}')

    def small_of(key):
        im = made[key][0]
        return im.resize((round(im.width * SCALE), round(im.height * SCALE)), Image.LANCZOS)

    tiles = {key: small_of(key) for key in made}
    cap = 50
    wide, ipad, side, up = tiles[('wide', 'as it lies')], tiles[('ipad', 'cover')], tiles[('phoneSideways', 'cover')], tiles[('phoneUpright', 'cover')]
    head = 176
    left_w = 3 * ipad.width + 2 * GAP
    y_wide = head
    y_ipad = y_wide + wide.height + cap + GAP
    y_side = y_ipad + ipad.height + cap + GAP
    x_up = PAD + left_w + GAP
    sheet_w = max(PAD + 3 * side.width + 2 * GAP + PAD, x_up + 2 * up.width + GAP + PAD)
    sheet_h = max(y_side + side.height + cap, head + up.height + cap) + PAD
    sheet = Image.new('RGB', (sheet_w, sheet_h), GROUND); d = ImageDraw.Draw(sheet)

    def say(xy, words, f, fill):
        d.text(xy, words, font=f, fill=fill, features=['lnum'])

    say((PAD, 30), 'Defeat: the art as Brandon picked it (Round 4, UI11-4), cut as drawn. Nothing generated, nothing painted.', title, INK)
    say((PAD, 108), 'A working picture, not approved. The game\'s panel is the build\'s own, as it draws today. Hatched and marked "not held": where the picked picture has its own painted panel and no field.', small, DIM)

    def put(key, x, y, words):
        sheet.paste(tiles[key], (x, y))
        say((x, y + tiles[key].height + 6), words, font, INK)

    put(('wide', 'as it lies'), PAD, y_wide, 'Wide 1920 x 1080: the picture laid whole; the art box is its own left part.')
    x_note = PAD + wide.width + GAP
    notes = [
        'What this sheet shows',
        'Each window is the game\'s Defeat screen with the picked picture under it, scaled to cover the window, never redrawn.',
        '',
        'Wide: the knight, the horse and the sword stand left of the panel exactly as in the picked picture.',
        'Only a strip above the game\'s panel is not held.',
        '',
        'iPad and sideways phone: the layout has a tall narrow box beside the panel, and the knight is wide.',
        'A fills that box as it is and cuts him at both sides. B keeps him whole in a short box (the box would have to change).',
        'C was not asked: no cut at all, the picture simply laid whole as in the wide window.',
        'In A and B the picture under the panel already shows part of the horse and the knight, so the cut repeats them.',
        '',
        'Upright phone (1179 x 2556): the layout has a low band above the panel. A fills it and trims the cloak a little above and below.',
        'B keeps him whole and narrower.',
        '',
        'A clean plate of the field behind the panel needs one generated picture. It is held until this sheet has been seen.',
    ]
    for i, line in enumerate(notes):
        say((x_note, y_wide + i * 36), line, font if i == 0 else small, INK if i == 0 else DIM)
    put(('ipad', 'cover'), PAD, y_ipad, 'iPad 2048 x 1536, A: the tall box filled, centred on cloak and helm.')
    put(('ipad', 'whole'), PAD + ipad.width + GAP, y_ipad, 'iPad, B: the knight whole in a short box.')
    put(('ipad', 'as it lies'), PAD + 2 * (ipad.width + GAP), y_ipad, 'iPad, C (not asked): no cut, the picture laid whole.')
    put(('phoneSideways', 'cover'), PAD, y_side, 'Sideways phone 2556 x 1179, A: the tall box filled, centred on cloak and helm.')
    put(('phoneSideways', 'whole'), PAD + side.width + GAP, y_side, 'Sideways phone, B: the knight whole in a short box.')
    put(('phoneSideways', 'as it lies'), PAD + 2 * (side.width + GAP), y_side, 'Sideways phone, C (not asked): no cut, the picture laid whole.')
    put(('phoneUpright', 'cover'), x_up, head, 'Upright phone, A: the band filled.')
    put(('phoneUpright', 'whole'), x_up + up.width + GAP, head, 'Upright phone, B: the knight whole.')

    os.makedirs(os.path.join(ROOT, WORKING), exist_ok=True)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    whole = made[('wide', 'as it lies')][0]
    for im, stem in ((sheet, NAME), (whole, NAME_WIDE)):
        file = f'{stem} - {im.width}x{im.height}.png'
        im.save(os.path.join(ROOT, WORKING, file), optimize=True)
        shutil.copyfile(os.path.join(ROOT, WORKING, file), os.path.join(HERE, 'proof', file.replace('Dusk Knight - Working - ', 'Dusk Knight - ')))
        print(f'{WORKING}/{file}: {os.path.getsize(os.path.join(ROOT, WORKING, file))} bytes, sha256 {sha256(open(os.path.join(ROOT, WORKING, file), "rb").read())}')
    print(f'the picked picture: {PICKED} at {rev}, {picked.width} x {picked.height}, sha256 {sha256(raw)}')
    return 0


def lighten(rev):
    """The kept sheet's PNG, read from git at `rev`, written again as a JPEG under LIGHT bytes at both places."""
    raw = subprocess.run(['git', 'show', f'{rev}:{WORKING}/{SHEET_PNG}'], cwd=ROOT, capture_output=True, check=True).stdout
    if sha256(raw) != SHEET_SHA256:
        raise SystemExit(f'{WORKING}/{SHEET_PNG} at {rev} is not the sheet this script holds (sha256 {sha256(raw)})')
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    for quality in QUALITIES:
        out = io.BytesIO()
        im.save(out, 'JPEG', quality=quality, subsampling=0, optimize=True)
        if out.tell() < LIGHT:
            break
    else:
        raise SystemExit(f'no quality of {QUALITIES} brings the sheet under {LIGHT} bytes')
    data = out.getvalue()
    file = SHEET_PNG[:-len('png')] + 'jpg'
    os.makedirs(os.path.join(ROOT, WORKING), exist_ok=True)
    for folder, name, old in ((os.path.join(ROOT, WORKING), file, SHEET_PNG), (os.path.join(HERE, 'proof'), file.replace('Dusk Knight - Working - ', 'Dusk Knight - '), SHEET_PNG.replace('Dusk Knight - Working - ', 'Dusk Knight - '))):
        open(os.path.join(folder, name), 'wb').write(data)
        if os.path.exists(os.path.join(folder, old)):
            os.remove(os.path.join(folder, old))
    print(f'{WORKING}/{file}: {im.width} x {im.height}, JPEG quality {quality}, {len(data)} bytes, sha256 {sha256(data)}; from the PNG of {len(raw)} bytes, sha256 {SHEET_SHA256}, at {rev}')
    return 0


if __name__ == '__main__':
    sys.exit(lighten(sys.argv[2]) if sys.argv[1:2] == ['--lighten'] else main(sys.argv[1:]))
