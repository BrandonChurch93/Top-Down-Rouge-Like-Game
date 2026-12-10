#!/usr/bin/env python3
"""The Battlement Gargoyle AT PLAY IN HIS OWN LEVEL, as his painter lays him (src/world/bodies/battlement.ts), for
the lead's ruling of Dec 5, 2026, 6:00 PM MT: "Your first play sheet shows those 1.2 s step by step on the upright
phone and in the wide window; I judge there whether he reads as climbing away and not as fading where he hangs,
and whether the spot is seen sliding."

Run: node src/world/bodies/dev/battlement-still.mjs --seed 20261202 --level LA1.4
     node src/world/bodies/dev/battlement-still.mjs --seed 20261202 --level LA1.4 --nopack --skip <s> --seconds <s> --whole all --out out/work/bodies/battlement-swoop
     MAIN=<short sha> python3 assets-src/body-la1-battlement-gargoyle/play-proof.py

The stills are the game's own window in the real level (the rules of the level, the seed, the painted floor, the
game's marks, the page's rider), a still every few ticks; each carries the rules' own words of its tick. The script
types no tick: it reads the runs of the rules' words (the fight's pose, the attack) from the stills' facts.
  THE SWOOP'S WIND-UP, of the Swoop whose ground point slides farthest in each window:
    HELD STILL  one place of the window in every cell (the box that holds every ground point of the wind-up and
                the room above it up to where he is out), every HELD-th still from the last of the hover to the
                landing: the spot is seen where it slides over the ground.
    FOLLOWED    a strip about the ground point, every still: the climb, step by step.
  THE LOOP      the other steps of the first loop (the entry, the Block Drop, the flight, the dive, the crash, the
                perch, the Rookery Call, the rest, the flight to the middle, the opening), PICKS stills a run,
                beside the approved figure at the plan's size on the palest place of that window's floor.
MEASURED and printed: the Swoop chosen and its slide; that no two neighbouring cells are one picture (the script
stops if they are). NOT MEASURED: how dark the spot is against its ground (the game's own cross lies on the ground
point, and the lane's red about it: a median of the ground point reads the cross, so no figure is given; the spot
is judged by eye at 100 percent). The white ticks at a cell's left and lower edge are the sheet's own: they point at the body's
ground point. No size of the game is typed: the lengths are read by name from src/data and from battlement.json;
SIDE, DOWN, HELD, PICKS and ACROSS are the sheet's own layout.
"""
import importlib.util, io, json, os, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402
import differ       # noqa: E402

_spec = importlib.util.spec_from_file_location('battlement_look', os.path.join(HERE, 'look-proof.py'))
look = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(look)
R = look.R
NAME, REF, MAIN, PAD = look.NAME, look.REF, look.MAIN, look.PAD
SHOWN = ('wide', 'phoneUpright')
LOOP, SWOOP = 'out/work/bodies/battlement/FLY.json', 'out/work/bodies/battlement-swoop/FLY.json'
SIDE = 2.0      # L of ground kept to each side of the ground point (a strip, a loop cell; the held box adds it to the slide)
DOWN = 1.0      # L kept under the ground point
HELD = 2        # the held-still cells: every this many stills
PICKS = 3       # the loop: at most this many stills of a run
ACROSS = {'held': 4, 'followed': 8, 'loop': 8}
EDGE = 12       # px of the band at a cell's left and lower edge that carries the white ticks
LINE = (255, 255, 255)
WORDS = {('entry', ''): 'THE ENTRY', ('tell', 'drop'): 'BLOCK DROP, the tell', ('strike', 'drop'): 'BLOCK DROP, the release', ('flight', ''): 'THE FLIGHT for a new block',
         ('strike', 'swoop'): 'THE SWOOP, the dive', ('perch', ''): 'THE PERCH, or THE CRASH', ('tell', 'call'): 'ROOKERY CALL, the tell',
         ('strike', 'call'): 'ROOKERY CALL, the call', ('recovery', 'call'): 'ROOKERY CALL, the recovery', ('rest', ''): 'THE REST aloft', ('toMiddle', ''): 'THE FLIGHT TO THE MIDDLE',
         ('opening', ''): 'THE OPENING', ('strike', 'cross'): 'CROSS SWOOP, the dive', ('beat', ''): 'THE BEAT'}


def setting(name):
    return json.load(open(os.path.join(ROOT, 'src/data/settings.json')))[name]['value']


def length(cls):
    R.CLASS = cls
    return R.plan_length()


def runs(stills):
    """The stills in runs of one word of the rules: [(pose, attack), [still, ...]]."""
    out = []
    for s in stills:
        k = (s['pose'], s['attack'])
        if not out or out[-1][0] != k:
            out.append((k, []))
        out[-1][1].append(s)
    return out


def opened(s):
    return Image.open(os.path.join(ROOT, s['file'])).convert('RGB')


def cut(s, x0, y0, x1, y1):
    """The box of the WINDOW (x0, y0, x1, y1) of a still, whatever box of the window the still's file holds; what lies beyond the window is the band's colour."""
    im, b = opened(s), s['box']
    out = Image.new('RGB', (x1 - x0, y1 - y0), S.BAND)
    ax0, ay0, ax1, ay1 = max(x0, b[0]), max(y0, b[1]), min(x1, b[2]), min(y1, b[3])
    if ax1 > ax0 and ay1 > ay0:
        out.paste(im.crop((ax0 - b[0], ay0 - b[1], ax1 - b[0], ay1 - b[1])), (ax0 - x0, ay0 - y0))
    return out


def ticked(cell, x, y):
    """The cell with a band at its left and lower edge and a white tick in each at the ground point (x, y of the cell)."""
    out = Image.new('RGB', (cell.width + EDGE, cell.height + EDGE), S.BAND)
    out.paste(cell, (EDGE, 0))
    d = ImageDraw.Draw(out)
    if 0 <= y < cell.height:
        d.line([(0, y), (EDGE - 2, y)], fill=LINE, width=3)
    if 0 <= x < cell.width:
        d.line([(EDGE + x, cell.height + 1), (EDGE + x, cell.height + EDGE - 1)], fill=LINE, width=3)
    return out


def captioned(cell, words, font):
    out = Image.new('RGB', (cell.width, cell.height + round(font.size * 1.4) * len(words)), S.BAND)
    out.paste(cell, (0, 0))
    d = ImageDraw.Draw(out)
    for i, w in enumerate(words):
        d.text((2, cell.height + round(font.size * 1.4) * i), w, font=font, fill=S.WORDS)
    return out


def titled(row, words, font):
    wide = PAD * 2 + round(ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(words, font=font))
    out = Image.new('RGB', (max(row.width, wide), row.height + round(font.size * 1.6)), S.BAND)
    ImageDraw.Draw(out).text((PAD, round(font.size * 0.3)), words, font=font, fill=S.TITLE)
    out.paste(row, (0, round(font.size * 1.6)))
    return out


def stack(rows):
    out = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), S.BAND)
    y = 0
    for r in rows:
        out.paste(r, (0, y))
        y += r.height
    return out


def rows_of(cells, across):
    return [R.row_of(cells[i:i + across]) for i in range(0, len(cells), across)]


def said(s, hz, since=None):
    where = {'air': 'aloft', 'out': 'out of the view', '': 'on the ground'}[s['air']]
    first = f'tick {s["tick"]}' + (f', {(s["tick"] - since) / hz:+.2f} s' if since is not None else '')
    return [first, f'{s["pose"]}{" " + s["attack"] if s["attack"] else ""}; {where}', 'can be hit' if s['targetable'] else 'CANNOT be hit']


def main():
    hz = setting('sim_step_hz')
    boss_l, fodder_l, ring_l = length('Boss'), length('Fodder'), setting('boss_arena_radius_L')
    aloft_l = boss_l + ring_l       # the painter's own: the hover (his drawn length) and the climb (the ring's radius), battlement.ts hoverL, outL
    loop, swoop = json.load(open(os.path.join(ROOT, LOOP))), json.load(open(os.path.join(ROOT, SWOOP)))
    floors = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    font = ImageFont.load_default(size=13)
    head = ImageFont.load_default(size=17)
    parts, measures, told = [], {}, []
    for w in SHOWN:
        words = S.WINDOWS[w]
        st = [s for s in swoop['stills'] if s['window'] == w and s['whole']]
        if not st:
            sys.exit(f'STOPPED, no sheet written: {w}: the Swoop\'s stills are not the whole window ({SWOOP})')
        k = st[0]['pxPerL']
        rs = runs(st)
        # the Swoop whose ground point slides farthest: a tell stilled whole with the hover before it and the dive after
        best = None
        for i, (key, ss) in enumerate(rs):
            if key != ('tell', 'swoop') or i == 0 or i + 1 >= len(rs) or rs[i + 1][0] != ('strike', 'swoop'):
                continue
            slide = float(np.hypot(ss[-1]['x'] - ss[0]['x'], ss[-1]['y'] - ss[0]['y']))
            if best is None or slide > best[0]:
                best = (slide, i)
        if best is None:
            sys.exit(f'STOPPED, no sheet written: {w}: no Swoop stilled whole from its hover to its dive')
        slide, i = best
        tell, dive = rs[i][1], rs[i + 1][1]
        land = rs[i + 2][1][:1] if i + 2 < len(rs) else []
        since, until = tell[0]['act']['since'], tell[0]['act']['until']
        seq = [rs[i - 1][1][-1]] + tell + dive + land
        for a, b in zip(seq, seq[1:]):
            differ.must_differ(opened(a), opened(b), f'{w}, the Swoop, ticks {a["tick"]} and {b["tick"]}')
        # HELD STILL: one box of the window
        held = tell[::HELD] + ([tell[-1]] if (len(tell) - 1) % HELD else [])
        x0 = max(0, round(min(s['px'] for s in seq) - SIDE * k)); x1 = min(st[0]['width'], round(max(s['px'] for s in seq) + SIDE * k))
        y0 = max(0, round(min(s['py'] for s in tell) - (aloft_l + boss_l) * k)); y1 = min(st[0]['height'], round(max(s['py'] for s in seq) + DOWN * k))
        cells = [captioned(ticked(cut(s, x0, y0, x1, y1), round(s['px']) - x0, round(s['py']) - y0), said(s, hz, since), font) for s in held]
        title = (f'{words}, 100 percent: THE SWOOP\'S WIND-UP, THE WINDOW HELD STILL (the box {x0},{y0} to {x1},{y1} of the window\'s {st[0]["width"]}x{st[0]["height"]}; its top is '
                 + ('the window\'s top' if y0 == 0 else 'where he is out, his own length above') + f'), a cell every {HELD * swoop["every"]} ticks and the tell\'s last still')
        parts.append(([titled(r, title if n == 0 else '', head) for n, r in enumerate(rows_of(cells, ACROSS['held']))], f'the Swoop\'s wind-up, the window held still, {words}'))
        # FOLLOWED: a strip about the ground point, every still
        top = round((aloft_l + boss_l) * k)
        cells = []
        for s in seq[:len(tell) + 3]:
            px, py = round(s['px']), round(s['py'])
            sx = round(SIDE * k * 0.75)
            cells.append(captioned(ticked(cut(s, px - sx, py - top, px + sx, py + round(DOWN * k)), sx, top), said(s, hz, since)[:2], font))
        title = f'{words}, 100 percent: THE SWOOP\'S WIND-UP, FOLLOWED: a strip about his ground point, a cell every {swoop["every"]} ticks; the dark band over a cell is beyond the window\'s top'
        parts.append(([titled(r, title if n == 0 else '', head) for n, r in enumerate(rows_of(cells, ACROSS['followed']))], f'the Swoop\'s wind-up followed, {words}'))
        print(f'MEASURED {w}: the Swoop of ticks {since} to {until} ({(until - since) / hz:.2f} s): the ground point slides {slide:.2f} L ({slide * k:.0f} px of the ground) through the tell')
        told.append(f'{words} ({k:.2f} px a L): the Swoop of ticks {since} to {until} ({(until - since) / hz:.2f} s); its ground point slides {slide:.2f} L ({slide * k:.0f} px of the ground) through the tell')
        # THE LOOP
        lt = [s for s in loop['stills'] if s['window'] == w]
        want = boss_l * k
        fl = floors[w]
        still = Image.open(os.path.join(ROOT, fl['file'])).convert('RGB')
        cw, ch = round(2 * SIDE * k), round((2 * boss_l + DOWN + 0.6) * k)
        found, _ = R.places(still, max(cw, ch), fl['pxPerL'])
        fx, fy = found['palest'][1:]
        floor = still.crop((fx, fy, fx + cw, fy + ch))
        ground = tuple(int(v) for v in np.asarray(floor).reshape(-1, 3).mean(axis=0))
        ref, got = S.at_length(approved, want, False, ground, f'{NAME}, {w}')
        first = floor.copy()
        first.paste(ref, ((cw - ref.width) // 2, ch - round(DOWN * k) - ref.height), ref)
        cells = [captioned(ticked(first, cw // 2, ch - round(DOWN * k)), [f'the approved {REF}', f'{got} px wide: the plan\'s {want:.1f}', 'on the palest place'], font)]
        shown, seen_opening = [], False
        for key, ss in runs(lt):
            if key == ('tell', 'swoop') or key == ('tell', 'cross') or seen_opening:
                continue
            n = min(PICKS, len(ss))
            picks = [ss[round(j * (len(ss) - 1) / max(1, n - 1))] for j in range(n)] if n > 1 else ss[:1]
            for j, s in enumerate(picks):
                px, py = round(s['px']), round(s['py'])
                c = cut(s, px - cw // 2, py - (ch - round(DOWN * k)), px - cw // 2 + cw, py + round(DOWN * k))
                cells.append(captioned(ticked(c, cw // 2, ch - round(DOWN * k)), ([WORDS.get(key, ' '.join(key))] if j == 0 else ['']) + said(s, hz), font))
            shown.append(f'{key[0]}{" " + key[1] if key[1] else ""} {len(picks)} of {len(ss)}')
            seen_opening = key == ('opening', '')
        title = f'{words}, 100 percent: THE LOOP\'S OTHER STEPS in the order of the fight, at most {PICKS} stills a step (its first, its middle, its last); the first cell is the approved {REF} at the plan\'s size'
        parts.append(([titled(r, title if n == 0 else '', head) for n, r in enumerate(rows_of(cells, ACROSS['loop']))], f'the loop\'s other steps, {words}'))
        print(f'MEASURED {w}: the loop\'s steps shown: ' + '; '.join(shown))
        measures[w] = {'pxPerL': k, 'swoop': {'since': since, 'until': until, 'slideL': round(slide, 3), 'box': [x0, y0, x1, y1]}, 'loop': shown, 'approvedPx': got, 'planPx': round(want, 1)}
    common = [
        f'EVERY CELL IS A CUT OF THE GAME\'S OWN WINDOW IN HIS OWN LEVEL ({loop["level"]}, seed {loop["seed"]}, the rules of the level, the painted floor, the game\'s marks, the dev page\'s rider kept alive and standing by him: '
        'a player would not stand there), the boss laid by his painter (src/world/bodies/battlement.ts) from the keys packed from assets-src/. Under a cell: the tick (and the seconds from the tell\'s first tick), the rules\' own words '
        'of that tick (the fight\'s step and attack; where the rules say he is; whether he can be hit). THE WHITE TICKS at a cell\'s left and lower edge are the sheet\'s own: they point at his ground point, where the spot is drawn. '
        'The white figures over him are the game\'s hit flash; the gold numbers, the rings, the red lane and the cross are the game\'s marks, not the painter\'s.',
        f'HOW HIGH, A PICK (the plan names no height; the lead\'s yes of Dec 5, 6:00 PM MT): he hangs his own drawn length ({boss_l} L, game-plan/BALANCE-feel.md l.241) over his shadow; in the Swoop\'s wind-up he climbs '
        f'that plus boss_arena_radius_L ({ring_l} L) and fades through the climb\'s second half, his shadow shrinking to the Fodder\'s drawn length ({fodder_l} L) at shot_shadow_alpha and sliding with the rules\' ground point '
        '(game-plan/ENEMIES-bosses.md l.433, l.421). All read by name from src/data.',
        'MEASURED: ' + '. '.join(told) + '. MEASURED before a sheet was written: no two neighbouring stills of the wind-up are one picture; the approved figure is the plan\'s length within 1 px. NOT MEASURED: how dark the spot is against its ground (the game\'s cross lies on it): by eye.',
        'NOT SHOWN: the death (the rider did not kill him in the seconds stilled; the painter\'s death is held by tests/world/bodies/battlement.test.ts alone), the Cross Swoop (land 1\'s boss has none in this stretch).',
        f'THE KEYS are generated working pictures, NOT APPROVED (RECIPE.md of this folder says each take\'s model). Made on main {MAIN}.',
        look.STATUS,
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {NAME} at play in his own level {loop["level"]} on land 1\'s painted floor beside {REF} (main {MAIN})'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))

    def fits(rows):
        buf = io.BytesIO()
        S.legend(stack(rows), 'x' * 240, common).save(buf, 'JPEG', quality=92)
        return buf.tell() <= S.LIMIT * 0.97

    sheets = []
    for rows, what in parts:
        held = []
        for r in rows:
            if held and not fits(held + [r]):
                sheets.append((held, what))
                held = []
            held.append(r)
        sheets.append((held, what))
    names = []
    for n, (rows, what) in enumerate(sheets):
        sheet = S.legend(stack(rows), f'{NAME} AT PLAY IN HIS OWN LEVEL, at the game\'s size: {what} (part {n + 1} of {len(sheets)}); main {MAIN}', common)
        name = f'{stem}, part {n + 1} of {len(sheets)}, {what} at 100 percent - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(folder, name))
        names.append({'sheet': name, 'bytes': size})
        print(f'{name}  {size} bytes')
    text = json.dumps({'tree': S.tree(), 'level': loop['level'], 'seed': loop['seed'], 'every': loop['every'], 'stepHz': hz, 'browser': loop['browser'], 'windows': measures, 'sheets': names}, indent=1)
    open(os.path.join(folder, 'play-measures.json'), 'w').write(text + '\n')


if __name__ == '__main__':
    main()
