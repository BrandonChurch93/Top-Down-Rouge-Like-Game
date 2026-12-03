#!/usr/bin/env python3
"""The proof of FX 16: the three marks of a body on the scene's kind `status` (slowed, stunned, gold), the
Blight Curse's thread, the storm line's sparks, the holy line's wings, the blight line's puff, and the
reading of the ground effects that lie on each other (game-plan/BALANCE-weapons.md l.1211).

Run from the repository's root, after the stills (each run packs the art first into its own out folder):

  THE MARKS, in a scratch worktree that is NOT main and is never pushed: this branch merged by hand with
  origin/agent/scene-29 (the kind `status`, kit/REQUESTS.md R62) and origin/agent/weapons, then copied to
  out/work/fx16/status of this tree:
    node src/world/effects/dev/still.mjs --want frost_horn,longbow --tick 7080 --stun 2 --more 7650 \
        --field wide --windows wide,ipad,phoneUpright,phoneSideways --out out/work/fx16/status
  THE SHAPES, on this branch:
    for c in storm,curse holy,spread blight,return; do node src/world/effects/dev/still.mjs --tick 3000 \
        --pulse 3010 --more 3011,3013,3016 --flash $c --field wide \
        --windows wide,ipad,phoneUpright,phoneSideways --out out/work/fx16/$(echo $c | tr , -); done
  THE GROUND, on this branch:
    node src/world/effects/dev/still.mjs --want censer,fireball --read 600,13800,30 --field wide --windows wide --out out/work/fx16/ground
    node src/world/effects/dev/still.mjs --want censer,fireball --read 11400,11701,2 --field wide --windows wide --out out/work/fx16/ground3
    node src/world/effects/dev/still.mjs --want censer,thunder_bell,iron_bulwark --read 600,13800,30 --field wide --windows wide --out out/work/fx16/ground2
    python3 assets-src/fx-trail/ground_read.py out/work/fx16/ground --cap <weapon_ground_alpha_max of src/data>   (and ground2, ground3)
    node src/world/effects/dev/still.mjs --want censer,fireball --tick 11696 --field wide --windows wide --out out/work/fx16/smoke-trail
    python3 assets-src/fx-status/marks_proof.py

The stills are the real rules ridden by the dev page's own rider, seed of the facts (NOT a committed
replay). What no ride of the page lays is shown to the scene by the dev page in a copy of the state and is
said so on its row (dev.ts: `stunHere`, `flashHere`). One JPEG of quality 90 into
assets-src/fx-status/proof/. Nothing is repainted.
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-steel'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-greatsword'))
from level_proof import WORDS, git_picture  # noqa: E402  (assets-src/fx-steel/level_proof.py)
from swing_proof import BG, INK, PAD, ROOT, font  # noqa: E402

W = 2800                      # the sheet's width, in pixels: the page's own
WINDOWS = ('wide', 'ipad', 'phoneUpright', 'phoneSideways')
STATUS, T_STATUS, T_CROWD = 'status', 7080, 7650
FLASHES = (('storm-curse', "the storm line's sparks (mutation_storm, a circle at the knight for one tick) and the Blight Curse's thread to the nearest body (blight_curse, a capsule of no width)"),
           ('holy-spread', "the holy line's wings (mutation_holy, a box out from each flank) and the blight line's spread at a death (mutation_blight, a circle at the nearest body)"),
           ('blight-return', "the blight line's own puff (mutation_blight, a circle at the knight) and a Curse's return (blight_curse, both ends on the one body)"))
T_FLASH, T_MID = (3011, 3013, 3016), 3013
RIDE_S = "the dev page's own rider, seed 20261202 (NOT a committed replay), asked to take frost_horn, longbow"
RIDE_F = "the dev page's own rider, seed 20261202 (NOT a committed replay)"
RIDE_G = "the dev page's own rider, seed 20261202 (NOT a committed replay), asked to take censer, fireball"


APPROVED = subprocess.run(['git', 'ls-tree', '-r', '--name-only', 'origin/main', 'references/approved/'], cwd=ROOT, capture_output=True, check=True, text=True).stdout.splitlines()


def facts(folder):
    out = []
    d = os.path.join(ROOT, 'out', 'work', 'fx16', folder)
    for f in sorted(os.listdir(d)):
        if f.startswith('FACTS'):
            out += [r for r in json.load(open(os.path.join(d, f))).get('stills', []) if isinstance(r, dict)]
    return out


def fact(folder, name, tick, mode='painted'):
    for r in facts(folder):
        if str(r.get('file', '')).endswith(f'level-{name}-t{tick}-{mode}.png'):
            return r
    raise SystemExit(f'no fact of {name} at tick {tick} ({mode}) in out/work/fx16/{folder}')


def still(folder, name, tick, mode='painted'):
    return Image.open(os.path.join(ROOT, 'out', 'work', 'fx16', folder, f'level-{name}-t{tick}-{mode}.png')).convert('RGB')


def about(im, cx, cy, w, h=None):
    """A cut of w by h pixels about a place, pushed back inside the picture."""
    h = h or w
    w, h = min(w, im.width), min(h, im.height)
    x = min(max(round(cx - w / 2), 0), im.width - w)
    y = min(max(round(cy - h / 2), 0), im.height - h)
    return im.crop((x, y, x + w, y + h))


def big(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def row(label, images=(), gap=PAD):
    f = font(26)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines, line = [], ''
    for word in label.split(' '):
        if line and probe.textlength(f'{line} {word}', font=f) > W - 2 * PAD:
            lines.append(line)
            line = word
        else:
            line = f'{line} {word}' if line else word
    lines.append(line)
    top = PAD + 34 * len(lines) + 6
    need = sum(i.width for i in images) + gap * (len(images) + 1)
    if need > W:
        raise SystemExit(f'a row of {need} px is wider than the sheet ({W}): {label[:60]}')
    sheet = Image.new('RGB', (W, top + (max(i.height for i in images) + PAD if images else 0)), BG)
    d = ImageDraw.Draw(sheet)
    for n, text in enumerate(lines):
        d.text((PAD, PAD + 34 * n), text, fill=INK, font=f)
    x = gap
    for i in images:
        sheet.paste(i, (x, top))
        x += i.width + gap
    return sheet


def marked(r, look, alone=False):
    """The bodies of a still's facts that carry a mark, the nearest to the window's middle first."""
    got = [b for b in r['inView'] if look in b['marks'] and (not alone or b['marks'] == [look])]
    return sorted(got, key=lambda b: (b['px'] - r['width'] / 2) ** 2 + (b['py'] - r['height'] / 2) ** 2)


def ground(folder):
    return json.load(open(os.path.join(ROOT, 'out', 'work', 'fx16', folder, 'ground-read.json')))


def main():
    rows = []
    r = fact(STATUS, 'wide', T_STATUS)
    held = r['stun']['ids']
    rows.append(row("FX 16, effects_painter, Dec 3 2026. THE THREE MARKS OF A BODY on the scene's kind `status` (kit/REQUESTS.md R62): a slowed body's ring, a stunned body's stars, a gold carrier's glint. No new picture: "
                    "the ring is the Iron Bulwark's wave (fx-bulwark) made small and laid in frost's pale blue, the stars are the gem's light and the glint the pickup's (fx-rings). THESE STILLS ARE NOT OF MAIN: a scratch "
                    f"worktree, this branch merged by hand with agent/scene-29 (the kind `status`) and agent/weapons, never pushed. The ride: {RIDE_S}; LA1.1, tick {T_STATUS}. NO RIDE OF THREE FROZE A BODY, so the "
                    f"stunned mark is not of a ride: the dev page showed the scene a copy of the state with the two bodies nearest the knight held (ids {held[0]} and {held[1]}; dev.ts, stunHere). "
                    f"The slowed and the gold bodies are the ride's own. The register answered a painter for every status mark of every still below (the facts' counts)."))
    # 1. each mark at the wide window, 300 percent, painted and the scene's stand-in
    px = r['pxPerL']
    side = round(1.75 * px)
    picks = [('slowed', marked(r, 'slowed', True)[0]), ('stunned', marked(r, 'stunned')[0]), ('gold', marked(r, 'gold')[0])]
    cuts = []
    for look, b in picks:
        for mode in ('painted', 'standin'):
            cuts.append(big(about(still(STATUS, 'wide', T_STATUS, mode), b['px'], b['py'] - (0.4 * px if look == 'stunned' else 0), side), 3))
    rows.append(row(f"EACH MARK at the wide window 1920x1080, {px:.0f} px a L, a square of 1.75 L at 300 percent. In pairs, the painter then the scene's stand-in: SLOWED (a body of the ride, "
                    f"{picks[0][1]['body']}, radius {picks[0][1]['rPx']} px; the cream disc on it is not a mark: an enemy's shot in flight, the scene's stand-in, the one unpainted thing of the facts' counts beside a health bar); STUNNED (held by the dev page, also slowed; the stand-in is a dash over the head); GOLD (a body of the ride, {picks[2][1]['body']}; "
                    "the stand-in is a dot on it).", cuts))
    # 2. the four windows at 100 percent, about the two held bodies
    cuts, words = [], []
    for name in WINDOWS:
        f = fact(STATUS, name, T_STATUS)
        bs = [b for b in f['inView'] if b['id'] in held]
        cx, cy = sum(b['px'] for b in bs) / len(bs), sum(b['py'] for b in bs) / len(bs)
        im = still(STATUS, name, T_STATUS)
        c = about(im, cx, cy, round(5 * f['pxPerL']))
        cuts.append(c)
        words.append(f"{WORDS[name]} {im.width}x{im.height} at {f['pxPerL']:.2f} px a L ({c.width} px)")
    rows.append(row("THE RING AND THE STARS AT THE FOUR WINDOWS, 100 percent, a square of 5 L about the two held bodies (the knight beside them): " + '; '.join(words)
                    + ". The stars' mark has the size of an overhead status mark (the data's status_icon_L, its floor status_icon_min_pt): the same share of a body at every window but where the floor lifts it.", cuts))
    cuts, words = [], []
    for name in WINDOWS:
        f = fact(STATUS, name, T_STATUS)
        g = marked(f, 'gold')
        if not g:
            words.append(f'{WORDS[name]}: no gold carrier in the window')
            continue
        c = about(still(STATUS, name, T_STATUS), g[0]['px'], g[0]['py'], round(2.5 * f['pxPerL']))
        cuts.append(c)
        words.append(f"{WORDS[name]} ({c.width} px)")
    rows.append(row("THE GLINT AT THE FOUR WINDOWS, 100 percent, a square of 2.5 L about the gold carrier nearest the window's middle: " + '; '.join(words) + '.', cuts))
    # 3. a crowd, later in the same ride
    f = fact(STATUS, 'wide', T_CROWD)
    ms = [b for b in f['inView'] if b['marks']]
    cx, cy = (min(b['px'] for b in ms) + max(b['px'] for b in ms)) / 2, (min(b['py'] for b in ms) + max(b['py'] for b in ms)) / 2
    n = {k: sum(1 for b in ms if k in b['marks']) for k in ('slowed', 'stunned', 'gold')}
    rows.append(row(f"IN THE CROWD, the same ride at tick {T_CROWD}, the wide window at 100 percent, 1800x760 about the marked bodies (the ride's own, none held): slowed {n['slowed']}, gold {n['gold']} in the window.",
                    [about(still(STATUS, 'wide', T_CROWD), cx, cy, 1800, 760)]))
    # 4. the shapes: three ticks at the wide window, and the middle one at 200 percent
    for folder, what in FLASHES:
        f = fact(folder, 'wide', T_MID)
        px = f['pxPerL']
        cuts = [about(still(folder, 'wide', t), 960, 540, round(7 * px)) for t in T_FLASH]
        cuts.append(big(about(still(folder, 'wide', T_MID), 960, 540, round(3.5 * px)), 2))
        laid = '; '.join(f"{l['what']}: {l['weapon']} {json.dumps(l['shape'])}" for l in f['pulse']['laid'])
        rows.append(row(f"THE SHAPES, NOT OF A RIDE: {what}. The wide window, 100 percent, 7 L about the window's middle at ticks {T_FLASH[0]}, {T_FLASH[1]}, {T_FLASH[2]}; then tick {T_MID} at 200 percent (3.5 L). "
                        f"The ride to there: {RIDE_F}; at tick {f['pulse']['tick']} the dev page showed the scene, in a copy of the list of shapes, what the rules would lay (dev.ts, flashHere; the data's numbers, "
                        f"no growth of the mount's power): {laid}. The scene keeps a shape of one tick on for its own short time.", cuts))
    # 4b. the approved keys of the three lines, for their colours
    keys = (('MU7-4', 'Storm step 1'), ('MU6-5', 'Holy step 2'), ('MU7-2', 'Blight step 2'))
    cuts = []
    for k, _ in keys:
        ref = git_picture(next(p for p in APPROVED if f'Approved - {k} ' in p))
        box = ref.point(lambda v: 255 if v > 24 else 0).getbbox()
        c = ref.crop(box)
        cuts.append(c.resize((round(c.width * 560 / c.height), 560), Image.LANCZOS))
    rows.append(row("THE APPROVED KEYS of the three lines, " + ', '.join(f'{k} ({w})' for k, w in keys) + ", each cut to its paint and scaled to 560 px high: NOT the game's size, set here for the colours alone. "
                    "They show the mount as the line changes it (the rider's painter's); no approved picture shows what the mount lays on the field, nor a slowed, a stunned or a gold-carrying body.", cuts))
    # 5. the shapes at the other three windows
    for name, side_l in (('ipad', 6), ('phoneUpright', 4.5), ('phoneSideways', 6)):
        f = fact(FLASHES[0][0], name, T_MID)
        im = still(FLASHES[0][0], name, T_MID)
        cuts = [about(still(folder, name, T_MID), im.width / 2, im.height / 2, round(side_l * f['pxPerL'])) for folder, _ in FLASHES]
        rows.append(row(f"THE SAME THREE at the {WORDS[name]} {im.width}x{im.height}, {f['pxPerL']:.2f} px a L, tick {T_MID}, 100 percent, a square of {side_l} L about the window's middle ({cuts[0].width} px): "
                        "sparks and thread; wings and spread; puff and return.", cuts))
    # 6. the ground effects that lie on each other: the reading and one still
    g, g3, g2 = ground('ground'), ground('ground3'), ground('ground2')
    cap = g['cap']
    st, sm = g3['pairs']['smoke+trail'], g3['kinds']['smoke']
    f = fact('smoke-trail', 'wide', 11696)
    px = f['pxPerL']
    cuts = [big(about(still('smoke-trail', 'wide', 11696, m), 960, 540, round(4 * px)), 3) for m in ('painted', 'standin')]
    rows.append(row(f"THE GROUND EFFECTS, MEASURED (game-plan/BALANCE-weapons.md l.1211: never above {cap} anywhere). The ride: {RIDE_G}; the knight carries the Censer from the start of the reading and the fire line's "
                    f"trail from about tick 11560, the run ends at tick {g['to']}. Read by assets-src/fx-trail/ground_read.py on what the painters handed the scene's sink, with the pack's own frames, at 32 places a L. "
                    f"THE CENSER'S SMOKE ALONE: one cloud listed in every picture of three rides ({g['kinds']['smoke']['pictures']}, {g2['kinds']['smoke']['pictures']} and {sm['pictures']} pictures; the most listed {max(g['kinds']['smoke']['mostListed'], g2['kinds']['smoke']['mostListed'], sm['mostListed'])}), "
                    f"the most drawn {sm['most']}: at the cap and never over it, so there is no control that differs from the game. THE TRAIL ALONE: {g3['kinds']['trail']['most']} (capped as one, FX 15). "
                    f"TWO KINDS ON EACH OTHER, smoke and trail: every 2 ticks from tick {g3['from']} to {g3['to']}, both listed in {st['bothListed']} of {g3['pictures']} pictures, a place shared in {st['pictures']}, "
                    f"over the cap in {st['overCapPictures']}; the most drawn {st['most']} at tick {st['mostAtTick']}; the most ground shared {st['sharedL2Most']} L2, the most over the cap {st['overCapL2Most']} L2. "
                    f"The whole ride at one picture every 30 ticks: both listed in {g['pairs']['smoke+trail']['bothListed']} of {g['pictures']}, over the cap in {g['pairs']['smoke+trail']['overCapPictures']}. "
                    f"The Fireball's blast ({g3['kinds']['blast']['pictures']} pictures, the most drawn {g3['kinds']['blast']['most']}: an explosion's light for the ticks it hurts, not a thing that lies on the ground; the rules lay no scorch) "
                    f"shared no place with the smoke or the trail in this ride. BELOW: tick 11696 at the wide window, 4 L about the window's middle at 300 percent: the game, then the scene's stand-ins. NOTHING IS BUILT for two kinds: the lead rules on this measure.", cuts))
    sheet = Image.new('RGB', (W, sum(x.height for x in rows)), BG)
    y = 0
    for x in rows:
        sheet.paste(x, (0, y))
        y += x.height
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    path = os.path.join(HERE, 'proof', f'Dusk Knight - The three marks of a body the curse thread and the mutation shapes in the real level and the ground read - {sheet.width}x{sheet.height}.jpg')
    sheet.save(path, quality=90)
    print(path, os.path.getsize(path))


if __name__ == '__main__':
    main()
