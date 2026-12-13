#!/usr/bin/env python3
"""The sheets of RIDER 12 (work/manager/BUILD-31.md): the hit under the three values of Flashing, the golden aura
of a rise, the fall of the death moment. Each is cut from pictures of the level in the wide window, at the
level's own pixels, made by src/world/rider/dev/proof.mjs; the words on a sheet are laid by this script.

  flashing <hit> "<words of the tree>"
      node src/world/rider/dev/proof.mjs --strip <hit-1> --ticks 8 --only [--flashing reduced|off]
      python3 assets-src/rider/hurt-proof.py keep <on|reduced|off> <hit> flashing        (after each of the three)
  aura <step> "<words of the tree>"
      node src/world/rider/dev/proof.mjs --strip <step-1> --rise <step> --ticks 124 --only
      python3 assets-src/rider/hurt-proof.py keep rise <step> aura
  revive <step> "<words of the tree>"
  end <step> "<words of the tree>"
      node src/world/rider/dev/proof.mjs --revive <step> --replay replays/la1-1-all-seed-0.json --last 8,3   (the ticks round the end of the rise's safety)
      node src/world/rider/dev/proof.mjs --revive <step> --replay replays/la1-1-all-seed-0.json [--reduce on]   (a ride whose start bought the Revive)
  lord <step> "<words of the tree>"
      node src/world/rider/dev/proof.mjs --lord LA1.10 --replay replays/la1-1-all-seed-0.json   (and again with --reduce on --flashing reduced)
  fall <step> "<words of the tree>"
      node src/world/rider/dev/proof.mjs --death <step> --ages 0,8,16,24,32,40,70,108     (a death by the rules; the scene says `down` and `sinceEnd`)
      or, on a tree whose scene says neither: --fall <step> --ages ...                    (the world stood still by the page's hand)

No number of the game is typed here: the lengths are read by name from src/data, the cap from src/world/rider/rig.json.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BAR, GROUND = 30, (18, 20, 16)
mode, at, tree_words = sys.argv[1], int(sys.argv[2]), sys.argv[3]
settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
prose = json.load(open(os.path.join(ROOT, 'src/data/views.json')))['prose']
rig = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))
hz = settings['sim_step_hz']['value']
font = ImageFont.truetype(FONT, 15)

def new(w, h):
    sheet = Image.new('RGB', (w, h), GROUND)
    return sheet, ImageDraw.Draw(sheet)
def bar(d, w, y, words):
    if d.textlength(words, font=font) > w - 16: sys.exit(f'these words are wider than the sheet by {d.textlength(words, font=font) - w + 16:.0f} px: {words}')
    d.text((8, y + BAR // 2), words, font=font, fill=(232, 230, 222), anchor='lm')
def kept(folder, which, step, w, h, lift=0, left=0):
    im = Image.open(os.path.join(ROOT, f'out/work/rider/hurt/{folder}/{which}/{step:05d}.png'))
    cx, cy = im.width // 2 - left, im.height // 2 - lift
    return im.crop((cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2))
# No new proof over 3,000,000 B a file (the lead's rule of Dec 3, 8:41 PM MT): a sheet whose PNG is larger is
# written as a JPEG of the same pixels, at the best quality that stays under it.
MOST = 3_000_000


# A sheet that sets two states side by side is a JPEG of quality 92 (the rule as Q1 names it; row O1106): `beside`.
BESIDE = 92


def save(sheet, words, beside=False):
    import io
    name = f'Dusk Knight - {words} - {sheet.width}x{sheet.height}'
    buf = io.BytesIO()
    kind = 'jpg' if beside else 'png'
    if not beside: sheet.save(buf, 'PNG', optimize=True)
    if beside or buf.tell() > MOST:
        kind = 'jpg'
        for q in range(BESIDE if beside else 95, 40, -1):
            buf = io.BytesIO()
            sheet.convert('RGB').save(buf, 'JPEG', quality=q, subsampling=0, optimize=True)
            if buf.tell() <= MOST:
                break
        else:
            raise SystemExit(f'{name}: no JPEG of it under {MOST} B')
        if beside: print(f'a JPEG of quality {q}, no colour subsampling' + (f': at {BESIDE} it is over {MOST:,} B' if q != BESIDE else ''))
    with open(os.path.join(HERE, 'proof', f'{name}.{kind}'), 'wb') as f:
        f.write(buf.getvalue())
    return f'{name}.{kind}'


if mode == 'again':
    # A SHEET WRITTEN AS A PNG BEFORE THE RULE, WRITTEN AGAIN AS THE JPEG THE RULE ASKS (row O1106): the committed
    # sheet's own pixels, where its stills were made on a tree whose look is gone (the second sheet of the golden
    # aura: RIDER 20's offers) and so cannot be drawn again. `moment-proof.py again 0 "<the PNG's name in proof/>"`.
    # It says how far the JPEG's pixels stand from the PNG's, and takes the PNG away.
    import numpy as np
    was = os.path.join(HERE, 'proof', tree_words)
    old = Image.open(was).convert('RGB')
    words = tree_words[len('Dusk Knight - '):tree_words.rindex(' - ')]
    new = save(old, words, beside=True)
    d = np.abs(np.asarray(Image.open(os.path.join(HERE, 'proof', new)).convert('RGB')).astype(int) - np.asarray(old).astype(int))
    if Image.open(os.path.join(HERE, 'proof', new)).size != old.size: raise SystemExit('the JPEG is not the size of the PNG')
    print(new, os.path.getsize(os.path.join(HERE, 'proof', new)), 'B; against the PNG the greatest difference of a channel is', int(d.max()), 'of 255, the mean', round(float(d.mean()), 3))
    _removes_nothing(was)
    sys.exit(0)
if mode == 'flashing':
    flash = round(prose['flash_hit_pulse_s']['value'] * hz)
    cap = round(rig['look']['flashCap'] * 100)
    shown = list(range(flash * 2))
    CW, CH, BIG, BW, BH = 320, 200, 4, 160, 150
    rows = [('on', f'FLASHING ON: the flat white figure for the flash\'s {flash} ticks, the outline round it. Ticks after the hit: {shown[0]} to {shown[-1]} ({hz} a second). 100 percent of the wide window.'),
            ('reduced', f'FLASHING REDUCED: the pulse capped. The white shape is laid at {cap} percent (look.flashCap of rig.json: the painter\'s pick, Brandon\'s lever), so his own colours stand under it.'),
            ('off', 'FLASHING OFF: never a white shape. The outline and the recoil tell the hit.')]
    W = CW * len(shown)
    H = (BAR + CH) * len(rows) + BAR + BH * BIG + BAR
    sheet, d = new(W, H)
    for r, (which, words) in enumerate(rows):
        bar(d, W, r * (BAR + CH), words)
        for i, t in enumerate(shown):
            sheet.paste(kept(f'h{at}-flashing', which, at + t, CW, CH), (i * CW, r * (BAR + CH) + BAR))
    y = (BAR + CH) * len(rows)
    bar(d, W, y, f'{BIG}00 percent, tick 1 after the hit. Left on, middle reduced, right off. A FRESH EYE WOULD FAULT: reduced reads as a paler knight more than as a flash; off, the hit is told by the line and the throw alone.')
    for i, (which, _) in enumerate(rows):
        sheet.paste(kept(f'h{at}-flashing', which, at + 1, BW, BH, 15).resize((BW * BIG, BH * BIG), Image.NEAREST), (i * BW * BIG, y + BAR))
    bar(d, W, H - BAR, tree_words)
    save(sheet, f'Knight hit under the three values of Flashing, replay la1-1-none-seed-0 hit at step {at}')
elif mode == 'aura':
    life = round(settings['revive_safety_s']['value'] * hz)
    ticks = [0, 2, 6, life // 4, life // 2, life * 3 // 4, life - 1, life]
    CW, CH, BIG, BW, BH = 240, 200, 4, 240, 170
    late = life * 5 // 6
    W = CW * len(ticks)
    H = BAR + CH + BAR + BH * BIG + BAR
    sheet, d = new(W, H)
    bar(d, W, 0, f'THE GOLDEN AURA OF A RISE, on his own picture, nothing of it on the floor: widest on the tick of the rise, drawn in. Ticks after it: {", ".join(str(t) for t in ticks)} ({hz} a second). 100 percent.')
    for i, t in enumerate(ticks):
        sheet.paste(kept(f'h{at}-aura', 'rise', at + t, CW, CH), (i * CW, BAR))
    bar(d, W, BAR + CH, f'{BIG}00 percent. Left tick 2, right tick {late}. Gone on tick {life}, the end of revive_safety_s. A FRESH EYE WOULD FAULT: over grass the added gold reads yellow more than gold; a soft halo round a crisp rig; it is the elite\'s rim gold.')
    for i, t in enumerate((2, late)):
        sheet.paste(kept(f'h{at}-aura', 'rise', at + t, BW, BH, 15).resize((BW * BIG, BH * BIG), Image.NEAREST), (i * BW * BIG, BAR + CH + BAR))
    bar(d, W, H - BAR, tree_words)
    save(sheet, f'Golden aura after a rise, own ride of la1-1-none-seed-0 risen at step {at} by the proof page')
elif mode == 'fall':
    folder = os.path.join(ROOT, 'out/work/rider/fall')
    fact = json.load(open(os.path.join(folder, 'fall.json')))
    ages, death = fact['ages'], round(fact['deathTicks'])
    cx, cy = round(fact['rider']['x']), round(fact['rider']['y'])
    CW, CH, ACROSS, BIG, BW, BH, LEFT, LIFT = 480, 300, 4, 3, 212, 150, 50, 55
    large = [ages[0], min(ages, key=lambda a: abs(a - death * 2 / 9)), ages[-1]]   # the first, one in the air, the last
    W = CW * ACROSS
    down = -(-len(ages) // ACROSS)
    H = BAR + CH * down + BAR + BH * BIG + BAR
    sheet, d = new(W, H)
    def cut(age, w, h):
        im = Image.open(os.path.join(folder, f'{age:05d}.png')).convert('RGB')
        return im.crop((cx - LEFT - w // 2, cy - LIFT - h // 2, cx - LEFT + w // 2, cy - LIFT + h // 2))
    bar(d, W, 0, f'THE FALL{" WITH REDUCE MOTION ON (it plays the same)" if fact.get("reduce") == "on" else ", A WORKING PICTURE"}: the horse rears, the knight is thrown and lies. Ticks since the end: {", ".join(str(a) for a in ages)} of the {death} of death_moment_s ({hz} a second). The world stands still.')
    for i, age in enumerate(ages):
        sheet.paste(cut(age, CW, CH), ((i % ACROSS) * CW, BAR + (i // ACROSS) * CH))
    y = BAR + CH * down
    bar(d, W, y, f'{BIG}00 percent: ticks {", ".join(str(a) for a in large)}. A FRESH EYE WOULD FAULT: on tick 0 he is at once in the thrown pose (pop); one painted pose in the air, turned; a step of shape where he lands; the horse has two rearing keys.')
    gap = (W - BW * BIG * len(large)) // (len(large) + 1)
    for i, age in enumerate(large):
        sheet.paste(cut(age, BW, BH).resize((BW * BIG, BH * BIG), Image.LANCZOS), (gap + i * (BW * BIG + gap), y + BAR))
    bar(d, W, H - BAR, tree_words)
    how = f"ended by death at step {fact['step']}" if fact.get('endRoute') == 'death' else f'stood still at step {at}'
    if fact.get('reduce') == 'on': how = 'with Reduce Motion on ' + how
    save(sheet, f'Knight falls in the death moment, a working picture, own ride of la1-1-none-seed-0 {how}')
elif mode == 'revive':
    # the revive prompt and the rise by the rules: out/work/rider/revive/ of `proof.mjs --revive <step>`
    folder = os.path.join(ROOT, 'out/work/rider/revive')
    fact = json.load(open(os.path.join(folder, 'revive.json')))
    ages, ticks = fact['promptAges'], fact['riseTicks']
    if 'lastTicks' in fact:
        # a run with --last: of the ticks round the safety's end this sheet keeps its last tick and the tick it ends (the sheet of `end` holds each)
        ticks = [t for t in ticks if t not in fact['lastTicks'] or t in (fact['life'] - 1, fact['life'])]
    cx, cy = round(fact['riseRider']['x']), round(fact['riseRider']['y'])
    reduce = fact.get('reduce') == 'on'
    CW, CH, BIG, BW, BH, LIFT = 240, 200, 4, 240, 170, 30
    across = max(len(ages), len(ticks))
    W = CW * across
    H = (BAR + CH) * 2 + BAR + BH * BIG + BAR
    sheet, d = new(W, H)
    def cut(name, w, h, lift=LIFT):
        im = Image.open(os.path.join(folder, name)).convert('RGB')
        return im.crop((cx - w // 2, cy - lift - h // 2, cx + w // 2, cy - lift + h // 2))
    bar(d, W, 0, f'UNDER THE REVIVE PROMPT (the world stands; the prompt itself is the screens\' and not on this page): steps of the gate since it opened: {", ".join(str(a) for a in ages)}. He is still and faint, in his own colours. 100 percent.')
    for i, a in enumerate(ages):
        sheet.paste(cut(f'prompt-{a:05d}.png', CW, CH), (i * CW, BAR))
    bar(d, W, BAR + CH, f'THE RISE BY THE RULES{", REDUCE MOTION ON: one reach" if reduce else ""}: the golden aura on his own picture. The world\'s ticks after the rise: {", ".join(str(t) for t in ticks)} (the last is the tick the safety ends: gone). The burst and the ring on the floor are the effects\'.')
    for i, t in enumerate(ticks):
        sheet.paste(cut(f'rise-{t:05d}.png', CW, CH), (i * CW, BAR + CH + BAR))
    large = [ticks[1], ticks[len(ticks) // 2], ticks[-3]]
    y = (BAR + CH) * 2
    bar(d, W, y, f'{BIG}00 percent: ticks {", ".join(str(t) for t in large)} after the rise.')
    gap = (W - BW * BIG * len(large)) // (len(large) + 1)
    for i, t in enumerate(large):
        sheet.paste(cut(f'rise-{t:05d}.png', BW, BH, 15).resize((BW * BIG, BH * BIG), Image.NEAREST), (gap + i * (BW * BIG + gap), y + BAR))
    bar(d, W, H - BAR, tree_words)
    save(sheet, f"Revive prompt and rise by the rules{' with Reduce Motion on' if reduce else ''}, own ride of {os.path.basename(fact['replay'])[:-5]} fallen at step {fact['prompt']['step']}")
elif mode == 'end':
    # the last ticks of the safety of a rise by the rules: out/work/rider/revive/ of `proof.mjs --revive <step> --last <before>,<after>`
    folder = os.path.join(ROOT, 'out/work/rider/revive')
    fact = json.load(open(os.path.join(folder, 'revive.json')))
    ticks, life = fact['lastTicks'], fact['life']
    cx, cy = round(fact['riseRider']['x']), round(fact['riseRider']['y'])
    reduce = fact.get('reduce') == 'on'
    large = [t for t in ticks if life - 2 <= t <= life + 1]
    CW, CH, BIG, BW, BH, LIFT = 180, 180, 3, 180, 160, 30
    W = max(CW * len(ticks), BW * BIG * len(large))
    H = BAR + CH + BAR + BH * BIG + BAR
    sheet, d = new(W, H)
    def cut(name, w, h, lift=LIFT):
        im = Image.open(os.path.join(folder, name)).convert('RGB')
        return im.crop((cx - w // 2, cy - lift - h // 2, cx + w // 2, cy - lift + h // 2))
    bar(d, W, 0, f"THE END OF THE GOLDEN AURA, A RISE BY THE RULES{', REDUCE MOTION ON' if reduce else ''}: the world's ticks after the rise, {ticks[0]} to {ticks[-1]}, each one. The safety (revive_safety_s) ends on tick {life}: the aura stands on {life - 1} and is gone on {life}. 100 percent.")
    for i, t in enumerate(ticks):
        sheet.paste(cut(f'rise-{t:05d}.png', CW, CH), (i * CW, BAR))
    bar(d, W, BAR + CH, f"{BIG}00 percent: ticks {', '.join(str(t) for t in large)}. A FRESH EYE WOULD FAULT: it ends at once, from its least reach to nothing in one tick (a pop).")
    for i, t in enumerate(large):
        sheet.paste(cut(f'rise-{t:05d}.png', BW, BH, 15).resize((BW * BIG, BH * BIG), Image.NEAREST), (i * BW * BIG, BAR + CH + BAR))
    bar(d, W, H - BAR, tree_words)
    save(sheet, f"Golden aura ends with the safety of a rise by the rules{' with Reduce Motion on' if reduce else ''}, own ride of {os.path.basename(fact['replay'])[:-5]} fallen at step {fact['prompt']['step']}")
elif mode == 'lord':
    # the hurt's outline after a lord's hit: out/work/rider/lord/ and lord-reduce/ of `proof.mjs --lord <level>` and the same with
    # `--reduce on --flashing reduced` (the pair the app gives by itself: game-plan/GAME-PLAN-settings.md l.36 and l.96)
    rows = []
    for folder, words in (('lord', 'FULL MOTION, Flashing on'), ('lord-reduce', 'REDUCE MOTION ON, Flashing reduced')):
        path = os.path.join(ROOT, 'out/work/rider', folder)
        if os.path.exists(os.path.join(path, 'lord.json')): rows.append((path, words, json.load(open(os.path.join(path, 'lord.json')))))
    fact = rows[0][2]
    hit = fact['hits'][0]
    if hit['step'] != at: sys.exit(f"the lord's hit is at step {hit['step']}, not {at}")
    life = hit['life']
    safe = round(settings['safety_after_hit_s']['value'] * hz)
    grace = round(settings['lord_hit_grace_s']['value'] * hz)
    flash = round(prose['flash_hit_pulse_s']['value'] * hz)
    if life != grace: sys.exit(f"the safety of that hit is {life} ticks, lord_hit_grace_s is {grace}")
    ticks = sorted({0, flash - 1, flash, flash * 2, life // 3, safe - 1, safe, safe + 1, life - 2, life - 1, life, life + 1})
    large = [flash, safe, life - 1, life]
    CW, CH, BIG, BW, BH, LIFT = 180, 180, 3, 180, 140, 30
    W = max(CW * len(ticks), BW * BIG * len(large))
    H = BAR + len(rows) * (BAR + CH) + len(rows) * (BAR + BH * BIG) + BAR
    sheet, d = new(W, H)
    def cut(path, f, t, w, h, lift):
        r = f['hits'][0]['rider']
        cx, cy = round(r['x']), round(r['y'])
        im = Image.open(os.path.join(path, f'lord-{t:03d}.png')).convert('RGB')
        return im.crop((cx - w // 2, cy - lift - h // 2, cx + w // 2, cy - lift + h // 2))
    bar(d, W, 0, f"THE HURT'S OUTLINE AFTER A LORD'S HIT ({hit['attack']}): it lasts the safety that hit began, lord_hit_grace_s, {life} ticks, where another body's hit gives safety_after_hit_s, {safe} ticks. It stands on ticks {safe} and {life - 1} and is gone on tick {life}.")
    y = BAR
    for path, words, f in rows:
        bar(d, W, y, f"{words}, 100 percent: ticks {', '.join(str(t) for t in ticks)} after the hit" + (" (one width from the hit to the safety's end)" if 'REDUCE' in words else " (widest at the hit, drawn in as the safety runs out)"))
        for i, t in enumerate(ticks): sheet.paste(cut(path, f, t, CW, CH, LIFT), (i * CW, y + BAR))
        y += BAR + CH
    for path, words, f in rows:
        bar(d, W, y, f"{words}, {BIG}00 percent: ticks {', '.join(str(t) for t in large)}")
        for i, t in enumerate(large): sheet.paste(cut(path, f, t, BW, BH, 20).resize((BW * BIG, BH * BIG), Image.NEAREST), (i * BW * BIG, y + BAR))
        y += BAR + BH * BIG
    bar(d, W, H - BAR, tree_words)
    save(sheet, f"Hurt outline after a lord's hit lasts the lord's own safety, own ride of {fact['start']['level']} begun at its lord, hit at step {at}")
elif mode in ('windows-rise', 'windows-fall'):
    # the three other judged windows (config/showcase.json): out/work/rider/revive-<key>/ of `proof.mjs --revive <step> --last 3,1 --on yes
    # --window <key>` and out/work/rider/fall-<key>/ of `proof.mjs --death <step> --ages ... --window <key>`; each window rides its own
    # ride (its own field), so the steps differ a window. <step> here is the step the stick was let go at.
    cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    keys = [k for k in cfg if isinstance(cfg[k], dict) and k != 'wide']
    rise = mode == 'windows-rise'
    facts = {k: json.load(open(os.path.join(ROOT, f"out/work/rider/{'revive' if rise else 'fall'}-{k}", 'revive.json' if rise else 'fall.json'))) for k in keys}
    def shot(k, name):
        return Image.open(os.path.join(ROOT, f"out/work/rider/{'revive' if rise else 'fall'}-{k}", name)).convert('RGB')
    def cut(im, cx, cy, w, h):
        return im.crop((cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2))
    if rise:
        CW, CH, BIG, BW, BH, LIFT = 300, 260, 2, 200, 180, 40
        f0 = facts[keys[0]]
        life = f0['life']
        ticks = [t for t in f0['riseTicks'] if t not in f0['lastTicks'] or t in (life - 1, life)]
        ticks = ticks[:2] + ticks[3:5] + ticks[-3:]   # the sheet's own choice of the ticks pictured, so that each is cut at a size that holds him whole
        W = CW * (1 + len(ticks))
        large = [ticks[len(ticks) // 2], life - 1]
        H = BAR + len(keys) * (BAR + CH) + BAR + BH * BIG + BAR
        sheet, d = new(W, H)
        bar(d, W, 0, f"THE REVIVE PROMPT AND THE RISE BY THE RULES IN THE THREE OTHER WINDOWS, 100 percent of each: under the prompt at step {f0['promptAges'][-1]} of the gate, then the world's ticks {', '.join(str(t) for t in ticks)} after the rise (the last: the safety's end).")
        y = BAR
        for k in keys:
            f = facts[k]
            if f['life'] != life: sys.exit(f'{k}: another length of the safety')
            def where(name, lift=LIFT):
                r = f['riders'][name[:-4]]
                return round(r['x']), round(r['y']) - lift
            bar(d, W, y, f"{cfg[k]['name']}, {f['width']}x{f['height']}: its own ride (its own field); the prompt at step {f['prompt']['step']}, tick {f['prompt']['tick']}; risen at tick {f['rise']['tick']}, the safety until {f['rise']['safetyUntil']}; he rides on from the rise.")
            name = f"prompt-{f['promptAges'][-1]:05d}.png"
            sheet.paste(cut(shot(k, name), *where(name), CW, CH), (0, y + BAR))
            for i, t in enumerate(ticks): sheet.paste(cut(shot(k, f'rise-{t:05d}.png'), *where(f'rise-{t:05d}.png'), CW, CH), ((i + 1) * CW, y + BAR))
            y += BAR + CH
        bar(d, W, y, f"{BIG}00 percent: ticks {large[0]} and {large[1]} after the rise, in the order {', '.join(cfg[k]['name'] for k in keys)}. The bursts, rings, cones and numbers are the effects' and the screens'.")
        n = 0
        for t in large:
            for k in keys:
                f = facts[k]
                r = f['riders'][f'rise-{t:05d}']
                sheet.paste(cut(shot(k, f'rise-{t:05d}.png'), round(r['x']), round(r['y']) - LIFT, BW, BH).resize((BW * BIG, BH * BIG), Image.NEAREST), (n * BW * BIG, y + BAR))
                n += 1
        bar(d, W, H - BAR, tree_words)
        save(sheet, f"Revive prompt and rise by the rules in the three other windows, own rides of {os.path.basename(f0['replay'])[:-5]} with the stick let go at step {at}")
    else:
        # the cut is said in L and made at each window's own pixels a L (the sheet's own measures, none of the game's): he and the
        # rearing horse whole, the knight where he is thrown
        WIDE_L, TALL_L, LEFT_L, LIFT_L = 5.8, 3.6, 0, 0.86   # about him: he is thrown behind the horse, to the left or to the right by its facing
        f0 = facts[keys[0]]
        death = round(f0['deathTicks'])
        ages = [a for i, a in enumerate(f0['ages']) if i not in (2, 4, 6)]   # the sheet's own choice of the ticks pictured
        px = max(f['rider']['pxPerL'] for f in facts.values())
        CW, CH = round(WIDE_L * px), round(TALL_L * px)
        W = CW * len(ages)
        H = BAR + len(keys) * (BAR + CH) + BAR
        sheet, d = new(W, H)
        bar(d, W, 0, f"THE FALL IN THE THREE OTHER WINDOWS, A WORKING PICTURE, 100 percent of each: the horse rears, the knight is thrown and lies. Ticks since the end {', '.join(str(a) for a in ages)} of the {death} of death_moment_s ({hz} a second). The world stands still.")
        y = BAR
        for k in keys:
            f = facts[k]
            if any(a not in f['ages'] for a in ages): sys.exit(f'{k}: other ages')
            p = f['rider']['pxPerL']
            cx, cy = round(f['rider']['x'] - LEFT_L * p), round(f['rider']['y'] - LIFT_L * p)
            bar(d, W, y, f"{cfg[k]['name']}, {cfg[k]['width']}x{cfg[k]['height']}, {p:.1f} px a L: its own ride (its own field), ended by the route {f['endRoute']} at step {f['step']}.")
            for i, age in enumerate(ages): sheet.paste(cut(shot(k, f'{age:05d}.png'), cx, cy, CW, CH), (i * CW, y + BAR))
            y += BAR + CH
        bar(d, W, H - BAR, tree_words)
        save(sheet, f"Knight falls in the death moment in the three other windows, a working picture, own rides of {os.path.basename(f0['replay'])[:-5]} with the stick let go at step {at}")
elif mode == 'prompt':
    # The knight under the revive prompt, before and now (BUILD-37 10 (b)): the same ride and step on two trees. `before` is the
    # picture of the tree before the change, kept by hand under out/work/rider/prompt-before/; `now` is out/work/rider/revive/.
    CW, CH, BW, BH, BIG, LIFT = 480, 400, 200, 180, 3, 40
    gate = 120
    W, H = max(2 * CW, 2 * BW * BIG), BAR + CH + BAR + BH * BIG + BAR
    sheet, d = new(W, H)
    facts = []
    for i, folder in enumerate(('prompt-before', 'revive')):
        fact = json.load(open(os.path.join(ROOT, f'out/work/rider/{folder}/revive.json')))
        facts.append(fact)
        im = Image.open(os.path.join(ROOT, f'out/work/rider/{folder}/prompt-{gate:05d}.png')).convert('RGB')
        r = fact['riders'][f'prompt-{gate:05d}']
        x, y = round(r['x']), round(r['y']) - LIFT
        sheet.paste(im.crop((x - CW // 2, y - CH // 2, x + CW // 2, y + CH // 2)), ((W - 2 * CW) // 2 + i * CW, BAR))
        sheet.paste(im.crop((x - BW // 2, y - BH // 2, x + BW // 2, y + BH // 2)).resize((BW * BIG, BH * BIG), Image.NEAREST), (i * BW * BIG, BAR + CH + BAR))
    if facts[0]['prompt'] != facts[1]['prompt'] or at != facts[1]['prompt']['step']: sys.exit(f"not one ride and step: {facts[0]['prompt']} {facts[1]['prompt']}")
    bar(d, W, 0, f"UNDER THE REVIVE PROMPT, step {gate} of the gate, the world standing. Left BEFORE: faint. Right NOW: whole. 100 percent, the wide window.")
    bar(d, W, BAR + CH, f"{BIG}00 percent. The prompt itself is the screens' and not on this page; the body on his place is the foe that felled him.")
    bar(d, W, H - BAR, tree_words)
    print(save(sheet, f"Knight under the revive prompt drawn whole, before and now, own ride of {os.path.basename(facts[1]['replay'])[:-5]} fallen at step {at}"))
elif mode == 'turn':
    # ONE ROW of the turn as it is since BUILD-38 (the plain mirror): a picture a tick from step <at> on, the wide window at
    # 100 percent, cut round the rider (the camera keeps him near the middle). Reads out/work/rider/strip/ as
    # proof.mjs --strip <at> --ticks 16 --only wrote it; the facing's change is read off the pictures by nobody: the steps are
    # named under each and the scan (proof.mjs --scan) names the turn's step, given as the 4th word.
    CW, CH, N = 200, 180, 12
    turned = int(sys.argv[4])
    W, H = CW * N, BAR + CH + BAR + BAR
    sheet, d = new(W, H)
    for i in range(N):
        im = Image.open(os.path.join(ROOT, f'out/work/rider/strip/{at + i:05d}.png')).convert('RGB')
        cx, cy = im.width // 2, im.height // 2 - CH // 6
        sheet.paste(im.crop((cx - CW // 2, cy - CH // 2, cx + CW // 2, cy + CH // 2)), (i * CW, BAR))
        d.text((i * CW + CW // 2, BAR + CH + BAR // 2), f"step {at + i}" + (', HE TURNS' if at + i == turned else ''), font=font, fill=(232, 230, 222), anchor='mm')
    bar(d, W, 0, f"THE TURN AS IT IS (BUILD-38): on the tick his facing changes he is laid mirrored, whole. A picture a tick, 100 percent, the wide window. facing_flip_s {settings['facing_flip_s']['raw']} in this working tree.")
    bar(d, W, H - BAR, tree_words)
    print(save(sheet, f"Rider turn as it is, the plain mirror, one row a tick, own ride of la1-1-none-seed-0 steps {at} to {at + N - 1}"))
elif mode == 'turn-offer':
    # AN OFFER'S SHEET, NOT THE GAME (BUILD-38 3 (d)): the plain mirror tick by tick, and under it the same ticks with the cape
    # and the tail following for some ticks, made by the proof page's hand (proof.mjs --strip <at> --ticks 16 --only --follow <n>,
    # kept by hand as out/work/rider/follow-<n>/; the plain row as out/work/rider/turn-is/strip/). 5th words on: the <n>s.
    CW, CH, N = 200, 180, 12
    turned, ns = int(sys.argv[4]), [int(n) for n in sys.argv[5:]]
    rows = [('turn-is/strip', 'THE PLAIN MIRROR, the turn as it is (BUILD-38): the body, the cape and the tail mirrored on the tick he turns.')]
    rows += [(f'follow-{n}', f'OFFERED, NOT BUILT: the same mirror of the body; the cape and the tail drop on the tick he turns and stream out again over {n} ticks.') for n in ns]
    W, H = CW * N, len(rows) * (BAR + CH) + BAR + BAR
    sheet, d = new(W, H)
    for r, (folder, words) in enumerate(rows):
        y = r * (BAR + CH)
        bar(d, W, y, words)
        for i in range(N):
            im = Image.open(os.path.join(ROOT, f'out/work/rider/{folder}/{at + i:05d}.png')).convert('RGB')
            cx, cy = im.width // 2, im.height // 2 - CH // 6
            sheet.paste(im.crop((cx - CW // 2, cy - CH // 2, cx + CW // 2, cy + CH // 2)), (i * CW, y + BAR))
    for i in range(N):
        d.text((i * CW + CW // 2, H - BAR - BAR // 2), f"step {at + i}" + (', HE TURNS' if at + i == turned else ''), font=font, fill=(232, 230, 222), anchor='mm')
    bar(d, W, H - BAR, tree_words)
    print(save(sheet, f"Rider turn offered, cape and tail following, beside the plain mirror, a sheet and no code of the game, own ride of la1-1-none-seed-0 steps {at} to {at + N - 1}"))
elif mode in ('floor-pick', 'floor'):
    # The aura over the palest and the darkest piece of the floor (BUILD-37 10 (c)). `floor-pick`: from the field's picture of
    # `proof.mjs --floor <step>` (no enemy on it), the mean lightness (Rec. 709 luma of the picture's own 0 to 255) of every piece
    # PIECE_L square, EDGE_L clear of the window's edges and of the rider; prints the two as --place for the second run.
    # `floor`: the sheet. The measures are the sheet's own, none of the game's.
    import numpy as np
    PIECE_L, EDGE_L = 1.25, 2.5
    # a fourth word names another of the four windows: its field lies in out/work/rider/floor-<key>/
    folder = os.path.join(ROOT, 'out/work/rider/floor' + (f'-{sys.argv[4]}' if len(sys.argv) > 4 else ''))
    fact = json.load(open(os.path.join(folder, 'floor.json')))
    if fact['step'] != at or fact['enemies'] != 0: sys.exit(f"the field's picture is of step {fact['step']} with {fact['enemies']} enemies")
    field = Image.open(os.path.join(folder, 'floor.png')).convert('RGB')
    px = np.asarray(field).astype(float)
    luma = 0.2126 * px[..., 0] + 0.7152 * px[..., 1] + 0.0722 * px[..., 2]
    p, rx, ry = fact['rider']['pxPerL'], fact['rider']['x'], fact['rider']['y']
    S, E = int(PIECE_L * p), int(EDGE_L * p)
    def light(cx, cy): return float(luma[round(cy - S / 2):round(cy + S / 2), round(cx - S / 2):round(cx + S / 2)].mean())
    if mode == 'floor-pick':
        pieces = []
        for cy in range(E, field.height - E, 8):
            for cx in range(E, field.width - E, 8):
                if abs(cx - rx) < E and abs(cy - ry) < E: continue
                pieces.append((light(cx, cy), cx, cy))
        pieces.sort()
        dark, pale = pieces[0], pieces[-1]
        print(f"darkest {dark[0]:.1f}, palest {pale[0]:.1f} of 255, over {len(pieces)} pieces")
        print('--place "' + ';'.join(f'{(c[1] - rx) / p:.2f},{(c[2] - ry) / p:.2f}' for c in (pale, dark)) + '"')
    else:
        place = json.load(open(os.path.join(folder, 'place.json')))
        CW, CH, BW, BH, BIG, LIFT = 300, 260, 200, 180, 3, 40
        W, H = max(6 * CW, 2 * BW * BIG), BAR + CH + BAR + BH * BIG + BAR
        sheet, d = new(W, H)
        said = []
        for i, name in enumerate(('palest', 'darkest')):
            r0 = place['plain'][i]
            said.append(f"{name} {light(r0['x'], r0['y']):.1f}")
            x, y = round(r0['x']), round(r0['y']) - LIFT
            x0 = (W - 6 * CW) // 2 + i * 3 * CW
            sheet.paste(field.crop((x - CW // 2, y - CH // 2, x + CW // 2, y + CH // 2)), (x0, BAR))
            for k, kind in enumerate(('plain', 'aura')):
                r = place[kind][i]
                im = Image.open(os.path.join(folder, f'{kind}-{i}.png')).convert('RGB')
                x, y = round(r['x']), round(r['y']) - LIFT
                sheet.paste(im.crop((x - CW // 2, y - CH // 2, x + CW // 2, y + CH // 2)), (x0 + (k + 1) * CW, BAR))
                if kind == 'aura': sheet.paste(im.crop((x - BW // 2, y - BH // 2, x + BW // 2, y + BH // 2)).resize((BW * BIG, BH * BIG), Image.NEAREST), ((W - 2 * BW * BIG) // 2 + i * BW * BIG, BAR + CH + BAR))
        bar(d, W, 0, f"THE GOLDEN AURA OVER THE PALEST (left three) AND THE DARKEST (right three) PIECE OF THE FLOOR seen at step {at}, wide window, 100 percent: the floor alone, the knight laid there, the same with the aura {place['after']} ticks after a rise.")
        bar(d, W, BAR + CH, f"{BIG}00 percent, with the aura. Mean lightness of the piece ({PIECE_L} L square, Rec. 709 luma of 255): {', '.join(said)}. His picture alone is laid there by the proof page; the rise is the page's hand.")
        bar(d, W, H - BAR, tree_words)
        print(save(sheet, f"Golden aura over the palest and the darkest floor, own ride of {os.path.basename(fact['replay'])[:-5]} at step {at}, laid there by the proof page"))
elif mode == 'gilt':
    # THE AURA'S CURE, A SHEET FIRST (BUILD-40, point 7): the aura as built beside the cure the proof page lays (index.ts, `Gilt`),
    # on the palest and the darkest piece of the floor in the four windows, and through a rise by the rules. Stills: aura-cure.sh.
    # THE SHEET IS NOT WRITTEN unless every pair it sets side by side differs, measured here on the stills themselves.
    import numpy as np
    def differ(a, b):
        d = np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).sum(axis=2) > 0
        if not d.any(): return 0, None
        ys, xs = np.where(d)
        return int(d.sum()), (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    WINDOWS = (('wide', 'wide 1920x1080', ''), ('ipad', 'iPad 2048x1536', '-ipad'), ('phoneUpright', 'upright phone 1179x2556', '-phoneUpright'), ('phoneSideways', 'sideways phone 2556x1179', '-phoneSideways'))
    PIECES = ('palest', 'darkest')
    LOOKS = (('aura', 'AS BUILT'), ('gilt-cure', 'CURE'))
    CW, CH, BW, BH, BIG, LIFT, SW, SH = 300, 260, 200, 180, 3, 40, 200, 220
    W = 4 * BW * BIG
    rise = json.load(open(os.path.join(ROOT, 'out/work/rider/revive-cure/revive.json')))
    ticks = [t for t in rise['riseTicks'] if t in (0, 6, 29, 59, 89, 118, 119)]
    RW, RH = W // len(ticks), 250
    H = BAR * 2 + CH + BAR + BH * BIG + BAR + SH + BAR * 2 + RH * 2 + BAR * 6
    sheet, d = new(W, H)
    least, said, boxes = None, [], []
    def pair(a, b, what):
        global least
        n, _ = differ(a, b)
        if n == 0: sys.exit(f'THE SAME, pixel for pixel, and the sheet is not written: {what}')
        least = n if least is None else min(least, n)
    def still(folder, name): return Image.open(os.path.join(ROOT, folder, name + '.png')).convert('RGB')
    def crop(im, r, w, h, lift=LIFT):
        x, y = round(r['x']), round(r['y']) - lift
        return im.crop((x - w // 2, y - h // 2, x + w // 2, y + h // 2))
    stills = {}
    for key, _, tail in WINDOWS:
        folder = f'out/work/rider/floor{tail}'
        place = json.load(open(os.path.join(ROOT, folder, 'place.json')))
        if place['step'] != at or place['enemies'] != 0: sys.exit(f"{folder}: step {place['step']}, {place['enemies']} enemies")
        for i, piece in enumerate(PIECES):
            ims = {look: still(folder, f'{look}-{i}') for look, _ in LOOKS}
            none = still(folder, f'gilt-none-{i}')
            pair(ims['aura'], ims['gilt-cure'], f'{key} {piece}: the aura as built and the cure')
            pair(none, ims['gilt-cure'], f'{key} {piece}: no aura and the cure')
            # the other windows' crops stand on the middle of what the built aura changes (measured), so that none is cut
            bb = differ(none, ims['aura'])[1]
            if bb[2] - bb[0] > SW or bb[3] - bb[1] > SH: sys.exit(f'{key} {piece}: the built aura, {bb[2] - bb[0]}x{bb[3] - bb[1]}, is cut by a crop {SW}x{SH}')
            stills[key, piece] = (ims, place['aura'][i], {'x': (bb[0] + bb[2]) / 2, 'y': (bb[1] + bb[3]) / 2})
            if key == 'wide':
                # the size the sheet claims, measured on the stills: the box of the pixels each look changes against the same moment with no aura
                (nb, bb), (nc, bc) = differ(none, ims['aura']), differ(none, ims['gilt-cure'])
                r = place['aura'][i]
                boxes.append(f"{piece}: as built {nb} px in a box {bb[2] - bb[0]}x{bb[3] - bb[1]}, the cure {nc} px in a box {bc[2] - bc[0]}x{bc[3] - bc[1]}")
                # the place the sheet claims: his picture is drawn there (the still changes round it against the field without him)
                if not (bc[0] <= r['x'] <= bc[2] and bc[1] <= r['y'] - LIFT <= bc[3]): sys.exit(f'{piece}: the cure is not drawn at {r}')
    y = 0
    bar(d, W, y, f"THE AURA AFTER A RISE: AS BUILT (left of each pair) AND THE CURE OFFERED (right), A SHEET AND NO LOOK OF THE GAME YET. Wide window, 100 percent, {place['after']} ticks after a rise by the page's hand: the floor alone, as built, the cure; on the PALEST piece (left three) and the DARKEST (right three).")
    y += BAR
    bar(d, W, y, "AS BUILT: the gold elite_rim_gold_rgb ADDED AS LIGHT round him and over him. THE CURE: his own layers DYED that gold, the gold added as light ON HIS PICTURE ALONE, and round his contour a PAINTED gold line with the rig's dark edge outside it. No light on the floor.")
    y += BAR
    field = still('out/work/rider/floor', 'floor')
    for i, piece in enumerate(PIECES):
        ims, r, _ = stills['wide', piece]
        x0 = (W - 6 * CW) // 2 + i * 3 * CW
        r0 = json.load(open(os.path.join(ROOT, 'out/work/rider/floor/place.json')))['plain'][i]
        sheet.paste(crop(field, r0, CW, CH), (x0, y))
        for k, (look, _) in enumerate(LOOKS): sheet.paste(crop(ims[look], r, CW, CH), (x0 + (k + 1) * CW, y))
    y += CH
    bar(d, W, y, f"{BIG}00 percent, the same four stills: palest as built, palest cure, darkest as built, darkest cure.")
    y += BAR
    for i, piece in enumerate(PIECES):
        ims, r, _ = stills['wide', piece]
        for k, (look, _) in enumerate(LOOKS):
            sheet.paste(crop(ims[look], r, BW, BH).resize((BW * BIG, BH * BIG), Image.NEAREST), ((i * 2 + k) * BW * BIG, y))
    y += BH * BIG
    bar(d, W, y, 'THE THREE OTHER WINDOWS, 100 percent, each on its own palest and darkest piece: ' + '; '.join(w[1] for w in WINDOWS[1:]) + '. In each: palest as built, palest cure, darkest as built, darkest cure.')
    y += BAR
    for w, (key, _, _) in enumerate(WINDOWS[1:]):
        for i, piece in enumerate(PIECES):
            ims, _, mid = stills[key, piece]
            for k, (look, _) in enumerate(LOOKS):
                sheet.paste(crop(ims[look], mid, SW, SH, 0), (((w * 2 + i) * 2 + k) * SW, y))
    y += SH
    folder = 'out/work/rider/revive-cure'
    bar(d, W, y, f"THROUGH A RISE BY THE RULES (own ride of {os.path.basename(rise['replay'])[:-5]}, fallen at step {rise['prompt']['step']}), wide, 100 percent, ticks after the rise: {', '.join(str(t) for t in ticks)} (the last: the safety has ended, nothing stands). Upper row as built, lower row the cure.")
    y += BAR
    bar(d, W, y, "THE RING OF DASHES and the burst on the first ticks are NOT the aura and not the knight's painter's: the scene lists them at the rules' `revived` (kind ring, looks revive and reviveFloor); the effects' painter draws them (src/world/effects/rings.ts, reviveRing).")
    y += BAR
    for i, t in enumerate(ticks):
        a, b = still(folder, f'rise-{t:05d}'), still(folder, f'gilt-cure-rise-{t:05d}')
        if t < ticks[-1]: pair(a, b, f'the rise, tick {t}')
        elif differ(a, b)[0] != 0: sys.exit(f'tick {t}: the safety has ended and the two stills are not one')
        sheet.paste(crop(a, rise['riders'][f'rise-{t:05d}'], RW, RH), (i * RW, y))
        sheet.paste(crop(b, rise['riders'][f'gilt-cure-rise-{t:05d}'], RW, RH), (i * RW, y + RH))
    y += RH * 2
    flash = sys.argv[4] if len(sys.argv) > 4 else 'UNKNOWN whether Flashing changes it: not measured in this run.'
    bar(d, W, y, f"MEASURED by this script on the stills: every pair set side by side differs, the least by {least} pixels; on the last tick of the rise's row the two are one still.")
    y += BAR
    bar(d, W, y, f"MEASURED, wide, the pixels each look changes against the same moment with no aura: {'; '.join(boxes)}.")
    y += BAR
    bar(d, W, y, flash)
    y += BAR
    bar(d, W, y, f"The cure's shares, the sheet's own picks: dye {place['gilts']['cure']['dye']}, light on him {place['gilts']['cure']['sheen']}, the line {place['gilts']['cure']['rim']} of the built aura's reach (it draws in as the safety runs out, as the built aura does), the dark outside it {place['gilts']['cure']['dark']} of the line.")
    y += BAR
    bar(d, W, y, "His picture alone is laid on the pieces by the proof page; the pieces are found by measure (mean Rec. 709 luma of a piece 1.25 L square). Not yet judged on a paler land: none is built.")
    y += BAR
    bar(d, W, y, tree_words)
    print(save(sheet, f"Golden aura after a rise as built beside the cure offered, a sheet and no look of the game, on the palest and the darkest floor in the four windows and through a rise by the rules"))
elif mode == 'gilt2':
    # THE AURA'S SECOND SHEET (the lead's orders of Dec 4, 2026, 1:26 and 1:34 AM MT): the knight with NO aura beside every
    # offer, six stills a piece, and the light inside his outline through a rise by the rules. Stills: aura-cure-2.sh.
    # THE SHEET IS NOT WRITTEN unless every two of the six differ, measured here on the stills themselves.
    import numpy as np
    def differ(a, b):
        d = np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).sum(axis=2) > 0
        if not d.any(): return 0, None
        ys, xs = np.where(d)
        return int(d.sum()), (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    def light(a, b):
        # how much light a still holds over another: the greatest channel's rise, summed, in whole pixels of full light
        return float(np.clip(np.asarray(a).astype(int) - np.asarray(b).astype(int), 0, None).max(axis=2).sum()) / 255
    WINDOWS = (('wide', 'wide 1920x1080', ''), ('phoneUpright', 'upright phone 1179x2556', '-phoneUpright'))
    PIECES = ('palest', 'darkest')
    LOOKS = ('none', 'b', 'c', 'd', 'e', 'f')
    LETTER = dict(none='(a)', b='(b)', c='(c)', d='(d)', e='(e)', f='(f)')
    BW, BH, BIG, CH, SH, ZW, ZH, ZOOM, RH, LATE = 150, 130, 3, 180, 200, 180, 150, 4, 250, 2
    W = 6 * BW * BIG
    CW = W // 12
    words = sys.argv[4] if len(sys.argv) > 4 else ''
    rise = json.load(open(os.path.join(ROOT, 'out/work/rider/revive-two/revive.json')))
    life = rise['rise']['safetyUntil'] - rise['rise']['tick']
    ticks = [t for t in rise['riseTicks'] if t in (0, 6, 29, 59, 89, life - 9, life - 5, life - 1, life)]
    if len(ticks) != 9: sys.exit(f'the rise holds the ticks {rise["riseTicks"]}')
    RW = (W - ZW * ZOOM) // len(ticks)
    H = BAR * 3 + CH + BAR + 2 * BH * BIG + BAR + SH + BAR * 2 + ZH * ZOOM + BAR * 10
    sheet, d = new(W, H)
    small = ImageFont.truetype(FONT, 14)
    def tag(x, y, t):
        d.rectangle((x, y, x + d.textlength(t, font=small) + 8, y + 20), fill=GROUND)
        d.text((x + 4, y + 10), t, font=small, fill=(232, 230, 222), anchor='lm')
    def still(folder, name): return Image.open(os.path.join(ROOT, folder, name + '.png')).convert('RGB')
    def crop(im, mid, w, h): return im.crop((round(mid[0]) - w // 2, round(mid[1]) - h // 2, round(mid[0]) - w // 2 + w, round(mid[1]) - h // 2 + h))
    least, stills, measures, gilts, pale, PALE = None, {}, {}, None, {}, 235
    for key, _, tail in WINDOWS:
        folder = f'out/work/rider/floor{tail}'
        place = json.load(open(os.path.join(ROOT, folder, 'place.json')))
        if place['step'] != at or place['enemies'] != 0: sys.exit(f"{folder}: step {place['step']}, {place['enemies']} enemies")
        gilts = place['gilts'] if key == 'wide' else gilts
        for i, piece in enumerate(PIECES):
            ims = {look: still(folder, f'gilt-{look}-{i}') for look in LOOKS}
            for n, x in enumerate(LOOKS):
                for y_ in LOOKS[n + 1:]:
                    c, _ = differ(ims[x], ims[y_])
                    if c == 0: sys.exit(f'THE SAME, pixel for pixel, and the sheet is not written: {key} {piece}: {LETTER[x]} and {LETTER[y_]}')
                    least = c if least is None else min(least, c)
            # every crop stands on the middle of what (b), the widest of the offers, changes against (a): measured, none is cut
            bb = differ(ims['none'], ims['b'])[1]
            r = place['aura'][i]
            if not (bb[0] <= r['x'] <= bb[2] and bb[1] <= r['y'] - 40 <= bb[3]): sys.exit(f'{key} {piece}: his picture is not drawn at {r}')
            lim = (BW, BH) if key == 'wide' else (CW, SH)
            if bb[2] - bb[0] > lim[0] or bb[3] - bb[1] > lim[1]: sys.exit(f'{key} {piece}: (b), {bb[2] - bb[0]}x{bb[3] - bb[1]}, is cut by a crop {lim[0]}x{lim[1]}')
            stills[key, piece] = (ims, ((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2))
            if key == 'wide':
                # how much of the still stands near white: every channel at PALE or more, counted on the whole still
                pale[piece] = {look: int((np.asarray(still(folder, f'gilt-{look}-{i}')).min(axis=2) >= PALE).sum()) for look in ('none', 'low', 'd', 'over')}
                said = []
                for look in LOOKS[1:]:
                    n, b = differ(ims['none'], ims[look])
                    said.append(f"{LETTER[look]} {n} px in a box {b[2] - b[0]}x{b[3] - b[1]}")
                measures[piece] = ', '.join(said)
    g = gilts
    y = 0
    bar(d, W, y, "THE AURA AFTER A RISE, THE SECOND SHEET: THE KNIGHT WITH NO AURA BESIDE EVERY OFFER. A SHEET AND NO LOOK OF THE GAME: every look is laid by the proof page's hand; (d), (e), (f) from a PROOF PACK's derived frames. The gold: elite_rim_gold_rgb.")
    y += BAR
    bar(d, W, y, f"(a) NO AURA.  (b) the first sheet's cure: dye {g['b']['dye']}, light on him {g['b']['sheen']}, gold line with a dark edge.  (c) the same, the dye at {g['c']['dye']}.  (d) NO dye, NO line: gold added as light INSIDE his own outline, strongest at each layer's contour, falling inward over {words.split('|')[0]} L, strength {g['d']['inner']}.")
    y += BAR
    bar(d, W, y, f"(e) the light of (d) with the dye at {g['e']['dye']}.  (f) the light of (d) with the gold line at half its width ({g['f']['rim']} of the built aura's reach) and no dark edge outside it.  FIRST ROW: wide window, 100 percent, {place['after']} ticks after a rise by the page's hand; the PALEST piece (left six), the DARKEST (right six).")
    y += BAR
    for i, piece in enumerate(PIECES):
        ims, mid = stills['wide', piece]
        for k, look in enumerate(LOOKS):
            sheet.paste(crop(ims[look], mid, CW, CH), ((i * 6 + k) * CW, y))
            tag((i * 6 + k) * CW, y, LETTER[look])
    y += CH
    bar(d, W, y, f"{BIG}00 percent, the same twelve stills: the palest piece above, the darkest below.")
    y += BAR
    for i, piece in enumerate(PIECES):
        ims, mid = stills['wide', piece]
        for k, look in enumerate(LOOKS):
            sheet.paste(crop(ims[look], mid, BW, BH).resize((BW * BIG, BH * BIG), Image.NEAREST), (k * BW * BIG, y))
            tag(k * BW * BIG, y, f'{LETTER[look]} {piece}')
        y += BH * BIG
    bar(d, W, y, "UPRIGHT PHONE 1179x2556, 100 percent, on its own palest (left six) and darkest (right six) piece.")
    y += BAR
    for i, piece in enumerate(PIECES):
        ims, mid = stills['phoneUpright', piece]
        for k, look in enumerate(LOOKS):
            sheet.paste(crop(ims[look], mid, CW, SH), ((i * 6 + k) * CW, y))
            tag((i * 6 + k) * CW, y, LETTER[look])
    y += SH
    bar(d, W, y, f"LEFT, (d) AT {ZOOM}00 PERCENT (darkest piece): THE LIMIT. The rim is each layer's own, so an INNER contour is lit too where one layer lies over another: his leg on the horse's flank, the cape's edge on the rump. Not his outer outline alone.")
    y += BAR
    folder = 'out/work/rider/revive-two'
    bar(d, W, y, f"RIGHT, (d) THROUGH A RISE BY THE RULES (own ride of {os.path.basename(rise['replay'])[:-5]}, fallen at step {rise['prompt']['step']}), wide, 100 percent, ticks {', '.join(str(t) for t in ticks)} after the rise; under it ticks {', '.join(str(t) for t in ticks[-4:])} at {LATE}00 percent. The ring of dashes and the burst are the effects' painter's.")
    y += BAR
    ims, mid = stills['wide', 'darkest']
    sheet.paste(crop(ims['d'], mid, ZW, ZH).resize((ZW * ZOOM, ZH * ZOOM), Image.NEAREST), (0, y))
    x0 = ZW * ZOOM
    lights = []
    for i, t in enumerate(ticks):
        a, b = still(folder, f'gilt-d-rise-{t:05d}'), still(folder, f'gilt-none-rise-{t:05d}')
        n, _ = differ(a, b)
        if t < life and n == 0: sys.exit(f'tick {t}: (d) and no aura are one still')
        if t == life and n != 0: sys.exit(f'tick {t}: the safety has ended and (d) is not the still with no aura')
        lights.append(light(a, b))
        r = rise['riders'][f'gilt-d-rise-{t:05d}']
        sheet.paste(crop(a, (r['x'], r['y'] - 40), RW, RH), (x0 + i * RW, y))
        tag(x0 + i * RW, y, f'tick {t}')
    LW, LH = (W - x0) // 4 // LATE, (ZH * ZOOM - RH) // LATE
    for i, t in enumerate(ticks[-4:]):
        r = rise['riders'][f'gilt-d-rise-{t:05d}']
        sheet.paste(crop(still(folder, f'gilt-d-rise-{t:05d}'), (r['x'], r['y'] - 40), LW, LH).resize((LW * LATE, LH * LATE), Image.NEAREST), (x0 + i * LW * LATE, y + RH))
        tag(x0 + i * LW * LATE, y + RH, f'tick {t}')
    y += ZH * ZOOM
    top = max(lights)
    rg = rise['gilts']['d']
    bar(d, W, y, f"THE BREATH AND THE GOING OUT of (d) in that row, the page's picks: between {rg['inner']} and {rg['low']} once every {rg['breathS']} s, strongest on the tick of the rise; out over the last {rg['outS']} s ({round(rg['outS'] * hz)} ticks), a straight fall. The plan names no way it ends (SCREENS-run.md l.1130: its length alone).")
    y += BAR
    bar(d, W, y, "MEASURED on the row's stills, the light (d) adds over the same tick with no aura, of the strongest tick's 100: " + ', '.join(f'tick {t}: {round(100 * v / top)}' for t, v in zip(ticks, lights)) + f". Ticks 0 and 6 stand under the burst's own light, which leaves less to add. On tick {life} (d) and no aura are one still.")
    y += BAR
    bar(d, W, y, f"MEASURED by this script: every two of the six stills differ, on both pieces in both windows, the least by {least} pixels. His picture is drawn at each named piece (the changed box holds it).")
    y += BAR
    bar(d, W, y, f"MEASURED, wide, PALEST piece, the pixels each offer changes against (a): {measures['palest']}.")
    y += BAR
    bar(d, W, y, f"MEASURED, wide, DARKEST piece, the pixels each offer changes against (a): {measures['darkest']}.")
    y += BAR
    bar(d, W, y, f"THE STRENGTH, the page's pick by eye at 100 percent: {g['d']['inner']}. MEASURED, wide, pixels of the whole still with every channel at {PALE} or more, palest/darkest piece: (a) {pale['palest']['none']}/{pale['darkest']['none']}; at {g['low']['inner']} {pale['palest']['low']}/{pale['darkest']['low']}; at {g['d']['inner']} {pale['palest']['d']}/{pale['darkest']['d']}; at {g['over']['inner']}, tried and left, {pale['palest']['over']}/{pale['darkest']['over']}.")
    y += BAR
    bar(d, W, y, words.split('|')[1] if '|' in words else '')
    y += BAR
    bar(d, W, y, words.split('|')[2] if words.count('|') > 1 else '')
    y += BAR
    bar(d, W, y, "His picture alone is laid on the pieces by the proof page; the pieces are found by measure (mean Rec. 709 luma of a piece 1.25 L square). Not judged on a paler land: none is built. Reduce Motion is not pictured.")
    y += BAR
    bar(d, W, y, tree_words)
    print(save(sheet, "Golden aura after a rise, the second sheet, the knight with no aura beside six looks on the palest and the darkest floor and the light inside his outline through a rise by the rules, a sheet and no look of the game", beside=True))
else:
    sys.exit('moment-proof.py flashing|aura|fall|revive|end|lord|windows-rise|windows-fall|prompt|floor-pick|floor|gilt|gilt2 <step> "<words of the tree>"')
