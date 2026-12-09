#!/usr/bin/env python3
"""THE OGRE-KNIGHT'S WIND-UP OF THE SHIELD SHOVE, TODAY'S THREE KEYS BESIDE THE THREE PAINTED ANEW (the lead's finding
and order of Dec 6, 2026, 4:46 and 4:55 PM MT: "THE SHIELD SHOVE CANNOT BE READ ... ONE pose through the 0.85 s of the
wind-up"; "the three wind-up keys ... painted anew so that the outline changes at the phone's size ... A SHEET FIRST,
nothing rides before my look: today's three keys beside the new at the game's size on the upright phone and the
computer, at 100 and 300 percent, alone ..., with the 0.85 s played step by step").

  python3 assets-src/body-la1-ogre-knight/windup-proof.py --stage today    on a tree with the keys as they stand
  python3 assets-src/body-la1-ogre-knight/windup-proof.py --stage new      on a tree with the keys painted anew
  python3 assets-src/body-la1-ogre-knight/windup-proof.py --sheet          the sheets and the record
  python3 assets-src/body-la1-ogre-knight/windup-proof.py --stage ruled    on a tree with the keys as the lead ruled them
  python3 assets-src/body-la1-ogre-knight/windup-proof.py --sheet --ruled  today's keys beside the ruled, the body alone, and its record

THE KEYS AS RULED (the lead, Dec 6, 2026, 7:09 PM and 7:19 PM MT): keys 1 and 3 of take 5, key 2 of take 6 (offer B: both
feet planted, sat back on the rear heel), key 1 cut to the height of the idle; "send the windup-proof sheet by the game
painter BEFORE Q1 packs: computer and upright phone, darkest and palest floor, the three keys at the clips true timing
of 0.85 s beside the idle. Say on it whether key 2 is told apart from the idle at the game size on the upright phone
without the 300 percent." With --ruled the second stage is `ruled`, the sheets of the first look stay as they lie, and
the crowd is not made (the lead, 7:09 PM MT: the escort and the crowd "come with the judged keys, not before").

A stage: the palest and the darkest place of each shown window's still of land 1's painted floor are cut
(look-proof.py, places; out/work/bodies/FLOOR-PAINTED.json: node src/world/bodies/dev/still.mjs --seed 20261202
--floor painted), and the bodies' dev page draws the body alone by the game's own painter in his idle and through
his card, a still every EVERY ticks and at each change of key (still.mjs --play --clips idle,card), on the page's flat
ground with no shadow (for the measure) and on both places; the stills are kept under out/work/bodies/windup/<stage>/.

The crowd (the real level, the computer alone): node src/world/bodies/dev/shove-still.mjs --tape <the ride> --id <the
body> --steps <the tells' first steps> --out out/work/bodies/windup/<stage>-crowd, on each of the two trees.

The sheets: each window at 100 percent, today over new: one still of the idle, the tell tick by tick, the first still
of the strike; and at ZOOM times, nearest pixel, the first still of each key. The crowd the same way, from the ride. MEASURED on the flat stills, per stage: how much of the body's outline changes from the tell's
first still to each later one (the pixels that are body in one and not in the other, as a share of the pixels that
are body in either), and the body's height and width. The script stops where a stage's stills lay fewer keys than
the plan's three, and where today's still and the new one of a tick are one picture (differ.py).
No size is typed: the windows' px a L are the stills' own; EVERY, ZOOM and CLEAR are the sheet's own layout.
"""
import importlib.util, json, os, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402
import differ       # noqa: E402


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


look = load('look-proof')
PART = os.path.basename(HERE)
OUT = 'out/work/bodies'      # the dev page reads its packs there (dev.ts, PACK_BASE)
FLOORS = 'play-floors'
KEPT = 'windup'
SHOWN = ('phoneUpright', 'wide')
NAMES = {'phoneUpright': 'upright phone', 'wide': 'computer'}
EVERY = 3           # a still every this many ticks
ZOOM = look.ZOOM
CLEAR = 0.15        # clear floor beside the widest key's reach, in L: the sheet's own layout


def stage(which):
    floor_stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    out = os.path.join(ROOT, OUT)
    shutil.rmtree(os.path.join(out, FLOORS), ignore_errors=True)
    os.makedirs(os.path.join(out, FLOORS))
    for f in os.listdir(out):
        if f.startswith('play-') and f.endswith('.png'):
            os.remove(os.path.join(out, f))
    spec, index, size = (json.load(open(os.path.join(HERE, f))) for f in ('keys.json', 'keys/index.json', 'part.json'))
    foot_x = spec['canvas']['footX']
    reach = max(max(foot_x - b['box'][0], b['box'][0] + b['box'][2] - foot_x) for b in index['keys'].values())
    cell_l = 2 * (reach * size['size']['L'] / size['size']['px'] + CLEAR)
    room = max(cell_l, 2 * size['size']['L'])
    floors, found_at = {}, {}
    for w in SHOWN:
        st = floor_stills[w]
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        side = int(np.ceil(room * st['pxPerL'])) + 1
        found, _ = look.places(still, side, st['pxPerL'])
        floors[w], found_at[w] = {}, {}
        for place, (lum, x, y) in found.items():
            file = f'{OUT}/{FLOORS}/{w}-{place}.png'
            still.crop((x, y, x + side, y + side)).save(os.path.join(ROOT, file))
            floors[w][place] = {'file': file}
            found_at[w][place] = {'atPx': [x, y], 'sidePx': side, 'luminance': lum}
    json.dump(floors, open(os.path.join(out, FLOORS, 'floors.json'), 'w'), indent=1)
    seed = json.load(open(os.path.join(ROOT, look.STILLS)))['seed']
    run = subprocess.run(['node', 'src/world/bodies/dev/still.mjs', '--seed', str(seed), '--windows', ','.join(SHOWN), '--play', f'{OUT}/{FLOORS}', '--part', PART,
                          '--every', str(EVERY), '--clips', 'idle,card', '--cell', f'{cell_l:.4f}'], cwd=ROOT, capture_output=True, text=True)
    sys.stdout.write('\n'.join(l for l in run.stdout.splitlines() if l.startswith('bodies still')) + '\n')
    if run.returncode != 0:
        sys.exit(f'STOPPED: still.mjs --play failed:\n{run.stderr[-1500:]}')
    kept = os.path.join(out, KEPT, which)
    shutil.rmtree(kept, ignore_errors=True)
    os.makedirs(kept)
    n = 0
    for f in os.listdir(out):
        if f.startswith('play-') and f.endswith('.png'):
            shutil.move(os.path.join(out, f), os.path.join(kept, f))
            n += 1
    shutil.copy(os.path.join(out, 'PLAY.json'), os.path.join(kept, 'PLAY.json'))
    json.dump({'floors': found_at, 'cellL': cell_l, 'tree': S.tree(), 'keys': {k: v for k, v in index['keys'].items() if k.startswith('windup')}}, open(os.path.join(kept, 'STAGE.json'), 'w'), indent=1)
    print(f'KEPT {n} stills of the stage `{which}` under {OUT}/{KEPT}/{which}/')


NEW_KEYS = "THE NEW KEYS are take 5 of the wind-up (gpt_image_2_6_flare; 4 takes made of the lead's 6, the piece stands at 13), cut, edged and baked by the part's own scripts; nothing of them is in the game before the lead's look. THEIR DEPARTURE FROM THE PLAN'S WORDS: in key 2 the slab is thrown up and out in front of him, but its upper rim still leans a little back toward him, where ENEMIES-behaviours.md l.170 says the upper edge forward (three takes asked it and none gave it)."
NEW_KEYS_RULED = ("THE KEYS AS RULED (the lead, Dec 6, 2026, 7:09 PM and 7:19 PM MT): keys 1 and 3 are take 5's, key 2 is take 6's (both feet planted, sat back on the rear heel, the slab lifted off the chest), "
                  "key 1 is cut to the height of the idle (keys.json, toHeightOf); gpt_image_2_6_flare, 15 takes made of this body and no more; cut, edged and baked by the part's own scripts. "
                  "A WORKING PICTURE, not called finished (the guard of Dec 9, 2026, 1:08 PM MT: the look sample first). The keys are in this tree's source; the pack of this sheet is this tree's own trial pack, and the game's pack is Q1's to make on this head. "
                  "A PICK, NAMED: in key 2 the slab's upper rim leans back toward him, where game-plan/ENEMIES-behaviours.md l.170 says W2 angles the upper edge forward; it keeps l.36 (the body planted) and l.170's back heel. Brandon may say no.")


GROUND, WORDS, GAP, PAD, LABEL = (22, 22, 24), (232, 228, 216), 4, 16, 18
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - The Ogre-Knight's wind-up of the Shield Shove, today's three keys beside the three painted anew"
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line "
          "before Brandon's word in writing.")
RULED = '--ruled' in sys.argv
SECOND = 'ruled' if RULED else 'new'
STAGES = (('today', "TODAY'S KEYS"), (SECOND, 'THE KEYS AS RULED' if RULED else 'THE KEYS PAINTED ANEW'))
ANEW = 'as ruled' if RULED else 'anew'
if RULED:
    STEM = "Dusk Knight - The Ogre-Knight's wind-up of the Shield Shove, today's three keys beside the three as the lead ruled them (take 5's keys 1 and 3, take 6's key 2)"
# What a fresh eye sees of the ruled keys, written after the look at the sheets at their full size (the painter's word, no measure).
EYE_RULED = {
    'phoneUpright': "WHETHER KEY 2 IS TOLD APART FROM THE IDLE AT THE GAME'S SIZE, WITHOUT THE 3 TIMES (the painter's word after a look at this sheet at its full size, Dec 9, 2026, 3:06 PM MT, over main 988badfc; no measure, by the kinds of kit/FAULTS.md): YES, on the upright phone, on both floors, at 100 percent: in the idle the slab stands upright and closed before the chest and the head sits over its rim; in key 2 the slab is swung out and tilted, the red of the tunic and the belt lie open beside it, the head stands clear of it, and the boots are a stride apart. What tells it is the slab's line (upright, then slanted) and the opened chest; the body's height does not (131 to the idle's 138 px), and the share of the shape that changes from the idle is no greater than with today's key 2 (24 to 26 percent). THE TELL AS A WHOLE reads as three figures: drawn up narrow behind the slab (key 1, the idle's height, no step up), opened and sat back (key 2), sunk low behind the slab (key 3), and then the strike; today's three read as one stance. WHAT A FRESH EYE WOULD FAULT: (1) one thing reads as another: key 2 opens the guard and shows the chest, which reads as a body leaning back or winding the slab, not yet as a shove toward the knight; the rim does not come forward (the named pick). (2) flicker or pop: each key is swapped whole at tell 21 and 42, the slab jumps from upright to slanted in one tick (the clip's hard swap, ruled to stay). (3) the strike's first still is a larger, taller figure than key 3 before it: the body grows at the hit (the strike's keys are take 1's, not painted anew). (4) does not match the approved picture: key 2's tunic is a brighter red and its head paler than the idle's and key 1's, so the colour steps with the key. NOT LOOKED AT: the sideways phone and the iPad; the tell among a crowd; the tell in motion (no film is made).",
    'wide': "WHETHER KEY 2 IS TOLD APART FROM THE IDLE AT THE GAME'S SIZE, WITHOUT THE 3 TIMES (the painter's word after a look at this sheet at its full size, Dec 9, 2026, 3:06 PM MT, over main 988badfc; no measure, by the kinds of kit/FAULTS.md): YES on the computer too, on both floors, at 100 percent, by the same two things: the slab upright and closed in the idle, slanted and swung out in key 2 with the tunic open beside it and the head clear. The body is smaller here (109 px high to the idle's 114) and the mace's ball and the face are few pixels, but the slab's slant is the largest shape of the figure and holds. THE TELL AS A WHOLE reads as three figures (narrow and tall, opened and sat back, sunk low), where today's three read as one stance. WHAT A FRESH EYE WOULD FAULT is what the upright phone's sheet names: key 2 reads as an opened guard and not yet as a shove (the named pick: the rim does not come forward); the keys pop at tell 21 and 42 (the clip's hard swap, ruled to stay); the strike's first still is a larger figure than key 3; key 2's tunic is a brighter red than the idle's. NOT LOOKED AT: the sideways phone and the iPad; the tell among a crowd; the tell in motion (no film is made).",
}
# What a fresh eye sees, written after the look at the sheets at their full size (the painter's word, no measure).
EYE = {
    'phoneUpright': "WHETHER A FRESH EYE SEES THE SHOVE COMING (the painter's word after a look at this sheet at its full size, Dec 6, 2026, 6:53 PM MT; no measure, by the kinds of kit/FAULTS.md): TODAY, no: the three keys are one stance with the slab in front, and only the clip's lean and sink move it, so the body reads as standing until it strikes. ANEW, YES THAT SOMETHING COMES, NO THAT IT IS A SHOVE: at tell 21 the outline changes plainly (the slab goes up and out, the body rocks back) and at tell 42 he drops low behind it, so the eye is warned half a second before the strike. BUT key 2 FAULTS: `one thing reads as another`, he reads as staggering back or kicking, not as loading a shove; `motion that stutters or floats`, his front foot is off the ground, where the plan keeps the body planted (ENEMIES-behaviours.md l.36); its upper rim leans back, not forward (l.170). `Flicker or pop`: the three keys are swapped hard at tell 21 and 42 with nothing between, and the strike's first key pops back to a tall standing figure. Key 1 stands 8 percent taller than today's (143 px against 132 on the upright phone). MY PICK: key 1 and key 3 of this take are right; key 2 is not ridden as it is: the 2 takes left go to a key 2 with both feet on the ground, the weight on the rear heel and the slab's upper rim tipped forward.",
    'wide': "WHETHER A FRESH EYE SEES THE SHOVE COMING (the painter's word after a look at this sheet at its full size, Dec 6, 2026, 6:53 PM MT; no measure, by the kinds of kit/FAULTS.md): TODAY, no: the three keys are one stance with the slab in front, and only the clip's lean and sink move it, so the body reads as standing until it strikes. ANEW, YES THAT SOMETHING COMES, NO THAT IT IS A SHOVE: at tell 21 the outline changes plainly (the slab goes up and out, the body rocks back) and at tell 42 he drops low behind it, so the eye is warned half a second before the strike. BUT key 2 FAULTS: `one thing reads as another`, he reads as staggering back or kicking, not as loading a shove; `motion that stutters or floats`, his front foot is off the ground, where the plan keeps the body planted (ENEMIES-behaviours.md l.36); its upper rim leans back, not forward (l.170). `Flicker or pop`: the three keys are swapped hard at tell 21 and 42 with nothing between, and the strike's first key pops back to a tall standing figure. Key 1 stands 8 percent taller than today's (143 px against 132 on the upright phone). MY PICK: key 1 and key 3 of this take are right; key 2 is not ridden as it is: the 2 takes left go to a key 2 with both feet on the ground, the weight on the rear heel and the slab's upper rim tipped forward.",
    'crowd': "WHETHER A FRESH EYE SEES THE SHOVE COMING IN THE REAL LEVEL (the painter's word after a look at this sheet at its full size, Dec 6, 2026, 6:53 PM MT; no measure): in both shoves he stands against the knight's horse and under the knight's blows, white from a hit or behind its sparks in many stills of the tell. TODAY the three keys are one figure beside the horse: no. ANEW the three are three figures where he is seen at all (shove 1: tall with the slab on his chest, then reared back with a leg thrown out, then low behind the slab): the change is seen; in shove 2 the hits' white and the knight's sweep cover him in most stills and neither set is read. Key 2 reads here too as a stagger, not as a shove being loaded (`one thing reads as another`).",
}


def stop(why):
    sys.exit(f'STOPPED, no sheet written: {why}')


def read_stage(which):
    d = os.path.join(ROOT, OUT, KEPT, which)
    if not os.path.isfile(os.path.join(d, 'PLAY.json')):
        stop(f'the stage `{which}` is not made (windup-proof.py --stage {which})')
    play, said = json.load(open(os.path.join(d, 'PLAY.json'))), json.load(open(os.path.join(d, 'STAGE.json')))
    by = {}
    for st in play['stills']:
        by[(st['window'], st['clip'], st['floor'] or 'flat', st['tick'])] = dict(st, path=os.path.join(d, os.path.basename(st['file'])))
    return by, said


def body_of(st):
    """The pixels of a flat still that are not the page's ground (by more than differ.SEEN of 255 on a channel)."""
    g = st['ground']
    px = np.asarray(Image.open(st['path']).convert('RGB'), dtype=np.int16)
    return (np.abs(px - np.array([(g >> 16) & 255, (g >> 8) & 255, g & 255], dtype=np.int16)).max(axis=2) > differ.SEEN)


def columns(by, w):
    """The stills of a row, in order: one of the idle, the tell every EVERY ticks and its last, the strike's first."""
    card = sorted(t for (ww, clip, floor, t) in by if ww == w and clip == 'card' and floor == 'flat')
    key = {t: by[(w, 'card', 'flat', t)]['key'].split('/')[-1] for t in card}
    tell = [t for t in card if key[t].startswith('windup')]
    after = [t for t in card if t > tell[-1]]
    if len({key[t] for t in tell}) < 3 or not after:
        stop(f'{w}: the stills lay {sorted({key[t] for t in tell})} in the tell and {len(after)} stills after it')
    idle = min(t for (ww, clip, floor, t) in by if ww == w and clip == 'idle' and floor == 'flat')
    shown = [t for t in tell if t % EVERY == 0 or t == tell[-1]]
    firsts = [min(t for t in tell if key[t] == k) for k in sorted({key[t] for t in tell})]
    return [('idle', idle, 'idle')] + [('card', t, f'tell {t}') for t in shown] + [('card', after[0], f'strike {after[0]}')], firsts, key, tell


def measures(by, w, tell, firsts):
    """Per stage, on the flat stills: the body's height and width at each key's first still, and how much of the body
    changes from the tell's first still (and from the idle's) to it: in one and not the other, of in either."""
    def box(m):
        ys, xs = np.where(m)
        return int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)
    first = body_of(by[(w, 'card', 'flat', tell[0])])
    idle = body_of(by[(w, 'idle', 'flat', min(t for (ww, clip, floor, t) in by if ww == w and clip == 'idle' and floor == 'flat'))])
    out = []
    for t in firsts:
        m = body_of(by[(w, 'card', 'flat', t)])
        out.append({'tick': t, 'key': by[(w, 'card', 'flat', t)]['key'].split('/')[-1], 'widthPx': box(m)[0], 'heightPx': box(m)[1],
                    'changedFromTellsFirst': round(float((m ^ first).sum() / (m | first).sum()), 4), 'changedFromIdle': round(float((m ^ idle).sum() / (m | idle).sum()), 4)})
    last = body_of(by[(w, 'card', 'flat', tell[-1])])
    return {'keys': out, 'idleBox': list(box(idle)), 'changedFirstToLastOfTell': round(float((last ^ first).sum() / (last | first).sum()), 4)}


def strip(cells, font):
    """Stills side by side, each under its word."""
    row = Image.new('RGB', (sum(im.width for im, _ in cells) + GAP * (len(cells) - 1), max(im.height for im, _ in cells) + LABEL), GROUND)
    draw, x = ImageDraw.Draw(row), 0
    for im, word in cells:
        draw.text((x + 2, 1), word, font=font, fill=WORDS)
        row.paste(im, (x, LABEL))
        x += im.width + GAP
    return row


def stack(rows, font):
    """Rows under one another, each under its line of words."""
    body = Image.new('RGB', (max(r.width for _, r in rows) + 2 * PAD, sum(r.height + LABEL + GAP + 4 for _, r in rows) + 2 * PAD), GROUND)
    draw, y = ImageDraw.Draw(body), PAD
    for word, r in rows:
        draw.text((PAD, y), word, font=font, fill=WORDS)
        body.paste(r, (PAD, y + LABEL + 4))
        y += r.height + LABEL + GAP + 4
    return body


def alone(stages, w, facts):
    font, bold = ImageFont.load_default(size=13), ImageFont.load_default(size=16)
    cols = {which: columns(by, w) for which, (by, _) in stages.items()}
    if [c[1:] for c in cols['today'][0]] != [c[1:] for c in cols[SECOND][0]]:
        stop(f'{w}: the two stages do not hold the same ticks')
    shown, firsts, key, tell = cols['today']
    # one cut for both stages: the columns the bodies of either stage reach on the flat stills, and a margin of the gap
    reach = None
    for which, (by, _) in stages.items():
        for clip, t, _ in shown:
            m = body_of(by[(w, clip, 'flat', t)])
            reach = m if reach is None else (reach | m)
    xs = np.where(reach.any(axis=0))[0]
    x0, x1 = max(0, int(xs.min()) - 2 * GAP), min(reach.shape[1], int(xs.max()) + 1 + 2 * GAP)
    ys = np.where(reach.any(axis=1))[0]
    y0, y1 = max(0, int(ys.min()) - 2 * GAP), min(reach.shape[0], int(ys.max()) + 1 + 4 * GAP)   # the shadow lies under the feet
    rows, differs = [], []
    for floor in ('palest', 'darkest'):
        for which, name in STAGES:
            by = stages[which][0]
            cells = []
            for clip, t, word in shown:
                st = by[(w, clip, floor, t)]
                im = Image.open(st['path']).convert('RGB')
                cells.append((im.crop((x0, y0, x1, y1)), word if clip == 'idle' else f"{word} {key[t][-1] if clip == 'card' and t in tell else ''}".strip()))
            rows.append((f"{name}, the {floor} place of the floor, 100 percent ({NAMES[w]}): one still of the idle; the tell, a still every {EVERY} ticks and its last, each with its key's number; the strike's first still", strip(cells, font)))
        for clip, t, word in shown:
            if clip == 'card' and t in tell:
                a, b = (Image.open(stages[s][0][(w, clip, floor, t)]['path']) for s in ('today', SECOND))
                differ.must_differ(a, b, f'{w}, {floor}, tell {t}: today and anew')
                differs.append({'floor': floor, 'tick': t, 'differPx': differ.measure(a, b)[0]})
    for floor in ('darkest',):   # the harder floor for a dark body; both floors at ZOOM pass the limit of a sheet's bytes
        cells = []
        for which, name in STAGES:
            by = stages[which][0]
            for t in firsts:
                im = Image.open(by[(w, 'card', floor, t)]['path']).convert('RGB').crop((x0, y0, x1, y1))
                cells.append((im.resize((im.width * ZOOM, im.height * ZOOM), Image.NEAREST), f"{'today' if which == 'today' else ANEW}: key {key[t][-1]}, its first still (tell {t})"))
        rows.append((f"Each pixel {ZOOM} times, the {floor} place: the first still of each of the three keys, today's three and then the three {'as ruled' if RULED else 'painted anew'}", strip(cells, font)))
    st = stages['today'][0][(w, 'card', 'flat', tell[0])]
    m = {which: measures(by, w, tell, firsts) for which, (by, _) in stages.items()}
    facts['windows'][w] = {'pxPerL': st['pxPerL'], 'zoom': st['zoom'], 'ticksShown': [t for c, t, _ in shown if c == 'card'], 'firstStillOfEachKey': firsts, 'measured': m, 'todayAndAnewDiffer': differs}
    def line(which):
        k = m[which]['keys']
        return (f"{dict(STAGES)[which]}: the body's box at the first still of key 1, 2, 3: " + ', '.join(f"{x['widthPx']}x{x['heightPx']}" for x in k) + f" px (the idle's {m[which]['idleBox'][0]}x{m[which]['idleBox'][1]}); "
                f"of the body's shape, changed from the idle to key 1: {100 * k[0]['changedFromIdle']:.0f} percent" + (f", to key 2: {100 * k[1]['changedFromIdle']:.0f}, to key 3: {100 * k[2]['changedFromIdle']:.0f}" if RULED else '') + f"; from key 1 to key 2: {100 * k[1]['changedFromTellsFirst']:.0f}; from key 1 to key 3: {100 * k[2]['changedFromTellsFirst']:.0f}; "
                f"from the tell's first still to its last: {100 * m[which]['changedFirstToLastOfTell']:.0f}")
    words = [
        f"THE BODY ALONE, as the game's own painter draws it (the bodies' page, the pack of this tree, his card's own clip with its lean and its sink), at the game's size on the {NAMES[w]}: {st['pxPerL']:.2f} px a L at the view {st['zoom']} of a level of land 1; seed {facts['seed']}. No ground mark is drawn: the plan gives a regular and a helper none (ENEMIES-behaviours.md l.168).",
        f"MEASURED on the stills of the page's flat ground (the pixels of the body that are in one still and not in the other, as a share of those in either). {line('today')}. {line(SECOND)}.",
        NEW_KEYS_RULED if RULED else NEW_KEYS,
        (f"THE CLIP'S OWN TIMING: the stills are the card's own clip at the rules' ticks; key 1, 2 and 3 are first drawn at tick {firsts[0]}, {firsts[1]} and {firsts[2]} of the tell and the strike's first still is tick {shown[-1][1]}: a hard swap of keys, no blend (the lead's ruling of 7:09 PM MT)." if RULED else None),
        (EYE_RULED if RULED else EYE).get(w, 'WHETHER A FRESH EYE SEES THE SHOVE COMING: not yet looked at.'),
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it: the palest and the darkest place of this window's still of it.",
        STATUS,
    ]
    words = [x for x in words if x]
    out = S.legend(stack(rows, bold), f"THE OGRE-KNIGHT'S WIND-UP OF THE SHIELD SHOVE, {NAMES[w]}: today's three keys and the three {'as the lead ruled them' if RULED else 'painted anew'}, the body alone, the tell played step by step", words)
    file = f"{STEM}, the body alone, {NAMES[w]}, {S.main_of()} - {out.width}x{out.height}.jpg"
    return file, S.write(out, os.path.join(PROOF, file))


def crowd(stages, facts):
    """The real level from the stored ride (shove-still.mjs), today over anew."""
    font, bold = ImageFont.load_default(size=13), ImageFont.load_default(size=16)
    said = {}
    for which, _ in STAGES:
        f = os.path.join(ROOT, OUT, KEPT, which + '-crowd', 'SHOVE.json')
        if not os.path.isfile(f):
            stop(f'the crowd of the stage `{which}` is not made (shove-still.mjs --out {OUT}/{KEPT}/{which}-crowd)')
        said[which] = json.load(open(f))
    a, b = said['today'], said['new']
    if a['tape'] != b['tape'] or a['window'] != b['window'] or len(a['shoves']) != len(b['shoves']):
        stop('the two crowds are not of one ride in one window')
    firsts = facts['windows'][a['window']]['firstStillOfEachKey']
    rows, differs, held = [], [], []
    for n in range(len(a['shoves'])):
        sa, sb = a['shoves'][n]['stills'], b['shoves'][n]['stills']
        if [(s['step'], s['x'], s['y'], s['bodyPx']) for s in sa] != [(s['step'], s['x'], s['y'], s['bodyPx']) for s in sb] or a['shoves'][n]['states'] != b['shoves'][n]['states']:
            stop(f'shove {n + 1}: the two stages do not play one ride (the steps, the cuts or the body differ)')
        states = a['shoves'][n]['states']
        tell = [k for k, c in enumerate(states) if c == 't']
        if not tell or tell[0] != 0 or tell[-1] + 1 >= len(states):
            stop(f"shove {n + 1}: the rules' words {states} hold no whole tell with a step after it")
        shown = [k for k in tell if k % EVERY == 0 or k == tell[-1]] + [tell[-1] + 1]
        k1 = sa[0]['pxPerL']
        half, up, down = round(CROWD_L['side'] * k1), round(CROWD_L['up'] * k1), round(CROWD_L['down'] * k1)
        def cut(s):
            im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
            cx, cy = round(s['bodyPx'][0]), round(s['bodyPx'][1])
            x, y = min(im.width - 2 * half, max(0, cx - half)), min(im.height - up - down, max(0, cy - up))
            return im.crop((x, y, x + 2 * half, y + up + down))
        for which, name in STAGES:
            ss = said[which]['shoves'][n]['stills']
            rows.append((f"{name}, shove {n + 1} of the ride (its steps {ss[0]['step']} to {ss[shown[-1]]['step']}, the rules' ticks {ss[0]['tick']} on), 100 percent, the computer: the tell, a still every {EVERY} steps and its last; the strike's first step",
                         strip([(cut(ss[k]), f"tell {k}" if k in tell else f"strike {k}") for k in shown], font)))
        for k in shown:
            if k in tell:
                x, y = cut(sa[k]), cut(sb[k])
                differ.must_differ(x, y, f'the crowd, shove {n + 1}, tell {k}: today and anew')
                differs.append({'shove': n + 1, 'k': k, 'differPx': differ.measure(x, y)[0]})
        cells = []
        for which, name in STAGES:
            ss = said[which]['shoves'][n]['stills']
            for i, t in enumerate(firsts):
                im = cut(ss[t])
                cells.append((im.resize((im.width * ZOOM, im.height * ZOOM), Image.NEAREST), f"{'today' if which == 'today' else 'anew'}: shove {n + 1}, key {i + 1}, its first step (tell {t})"))
        rows.append((f"Each pixel {ZOOM} times: shove {n + 1} at the first step of each of the three keys, today's three and then the three painted anew", strip(cells, font)))
        held.append({'shove': n + 1, 'firstStep': sa[0]['step'], 'firstTick': sa[0]['tick'], 'states': states, 'form': sa[0]['form'],
                     'ofHisLookInTheBox': [min(s['ofHisLookInBox'] for s in sa), max(s['ofHisLookInBox'] for s in sa)], 'bodiesInTheBox': [min(s['bodiesInBox'] for s in sa), max(s['bodiesInBox'] for s in sa)]})
    facts['crowd'] = {'window': a['window'], 'pxPerL': a['shoves'][0]['stills'][0]['pxPerL'], 'tape': a['tape'], 'id': a['id'], 'trees': {w: said[w]['tree'] for w in said}, 'shoves': held, 'todayAndAnewDiffer': differs, 'cutL': CROWD_L}
    t = a['tape']
    words = [
        f"THE REAL LEVEL: {t['level'] if isinstance(t['level'], str) else json.dumps(t['level'])}, a stored ride of {t['steps']} steps (seed {t['seed']}, cap row {t['capRow']}, sha256 {t['sha256'][:16]}..., {t['bytes']} bytes; the riders' own tape, in no commit of the repo) played step for step by the rules in the bodies' page, with the game's own floor, marks, lines and painters, in the ride's own window: the computer, 1920x1080, {a['shoves'][0]['stills'][0]['pxPerL']:.0f} px a L. The body is the Ogre-Knight who helps the Warchief (enemy {a['id']}, form {held[0]['form']}).",
        "MEASURED from the rules at every step: " + '; '.join(f"shove {h['shove']} begins at step {h['firstStep']} (tick {h['firstTick']}), the tell lasts {h['states'].count('t')} steps; in the cut of the page round him stand {h['ofHisLookInTheBox'][0]} to {h['ofHisLookInTheBox'][1]} Ogre-Knights and {h['bodiesInTheBox'][0]} to {h['bodiesInTheBox'][1]} bodies in all" for h in held) + ". The two stages play one ride: the same steps, the same place of the body, the same words of the rules.",
        "NOT DONE, and why: (1) THREE Ogre-Knights of one escort: the ride holds no such moment (scanned by the rules alone: nine Shield Shoves in it, one or two Ogre-Knights in the view at each); a staged three would not be the real level. (2) THE CROWD ON THE UPRIGHT PHONE: the ride was made in the computer's view, and the field of view is a rule; a ride of this level made on the phone is needed.",
        EYE.get('crowd', 'WHETHER A FRESH EYE SEES THE SHOVE COMING: not yet looked at.'),
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it.",
        STATUS,
    ]
    out = S.legend(stack(rows, bold), "THE OGRE-KNIGHT'S WIND-UP OF THE SHIELD SHOVE IN THE REAL LEVEL, the computer: today's three keys and the three painted anew, the helper of the Warchief, step by step", words)
    file = f"{STEM}, in the real level, computer, {S.main_of()} - {out.width}x{out.height}.jpg"
    return file, S.write(out, os.path.join(PROOF, file))


CROWD_L = {'side': 1.25, 'up': 1.6, 'down': 0.6}   # the cut of the crowd's stills round the body, in L: the sheet's own layout


def sheet():
    stages = {which: read_stage(which) for which, _ in STAGES}
    if stages['today'][1]['keys'] == stages[SECOND][1]['keys']:
        stop('the two stages hold the same three keys')
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM + ','):
            os.remove(os.path.join(PROOF, f))
    facts = {'made': 'assets-src/body-la1-ogre-knight/windup-proof.py --sheet', 'seed': json.load(open(os.path.join(ROOT, look.STILLS)))['seed'], 'every': EVERY, 'zoom': ZOOM,
             'stages': {which: {'tree': said['tree'], 'keys': said['keys'], 'floors': said['floors']} for which, (_, said) in stages.items()}, 'windows': {}, 'sheets': []}
    for w in SHOWN:
        file, size = alone(stages, w, facts)
        facts['sheets'].append({'file': file, 'bytes': size})
        print(f'WRITTEN {file} ({size} bytes)')
    if not RULED:
        file, size = crowd(stages, facts)
        facts['sheets'].append({'file': file, 'bytes': size})
        print(f'WRITTEN {file} ({size} bytes)')
    facts['eye'] = EYE_RULED if RULED else EYE
    json.dump(facts, open(os.path.join(PROOF, 'windup-ruled.json' if RULED else 'windup.json'), 'w'), indent=1)
    for w, f in facts['windows'].items():
        for which, m in f['measured'].items():
            print(f'MEASURED {w}, {which}:', json.dumps(m))


if __name__ == '__main__':
    if '--stage' in sys.argv:
        stage(sys.argv[sys.argv.index('--stage') + 1])
    elif '--sheet' in sys.argv:
        sheet()
