#!/usr/bin/env python3
"""The Battlement Gargoyle's WIND-UP, DIVE, PERCH AND OPENING STEP BY STEP in his own level, as his painter lays him
(src/world/bodies/battlement.ts) after the lead's rulings of Dec 5, 2026, 6:57 PM MT ((6), (c), (d)), for his order
there: "ONE more sheet (the wind-up and the dive step by step, upright phone and wide, the opening and the perch
their first and last five steps)".

Run: node src/world/bodies/dev/battlement-still.mjs --seed 20261202 --level LA1.4 --steps --swoop 2 --seconds 30 --side 1.6 --up 10.5 --down 1.2 --out out/work/bodies/battlement-steps
     MAIN=<short sha> python3 assets-src/body-la1-battlement-gargoyle/steps-proof.py

Every cell is a strip of the game's own window about his ground point on one tick of the rules; which ticks are
stilled the still's script chooses by the rules' own words (battlement-still.mjs, WANTED), and this script types no
tick: it reads the runs of those words from the stills' facts. Under a cell: the step of its phase (from 1) of how
many, and the rules' words of that tick (where the rules say he is; whether he can be hit).
MEASURED and printed: the phases shown and their lengths; that no two neighbouring cells are one picture (the script
stops if they are). NOT MEASURED from a still: how strong he is drawn on a step (the painter's own arithmetic, held
step by step by tests/world/bodies/battlement.test.ts). The white ticks at a cell's left and lower edge are the
sheet's own: they point at his ground point. UP, LOW, ACROSS are the sheet's own layout; no size of the game is typed.
"""
import importlib.util, io, json, os, sys
from PIL import Image, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
_spec = importlib.util.spec_from_file_location('battlement_play', os.path.join(HERE, 'play-proof.py'))
P = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(P)
S, differ, look = P.S, P.differ, P.look
NAME, REF, MAIN = P.NAME, P.REF, P.MAIN
STEPS = 'out/work/bodies/battlement-steps/FLY.json'
LOW = 0.4       # L kept over his top where he is on the ground or at the hover: his drawn length twice (the hover and the body) and this
TOP = 0.8       # the share of the climb past which he is too faint to need room: the climb's cells keep the hover, that share of the climb, and the body
ACROSS = {'wide': 14, 'phoneUpright': 11}
TITLES = {('tell', 'swoop'): 'THE SWOOP\'S WIND-UP', ('strike', 'swoop'): 'THE DIVE', ('perch', ''): 'THE PERCH', ('opening', ''): 'THE OPENING', ('tell', 'drop'): 'THE STEP AFTER THE OPENING (the Block Drop\'s tell)'}


def main():
    hz = P.setting('sim_step_hz')
    key = round(P.setting('boss_entry_key_s') * hz)
    crash = round(P.setting('gargoyle.block_crash_open_s') * hz)
    fly = json.load(open(os.path.join(ROOT, STEPS)))
    if not fly.get('steps'):
        sys.exit(f'STOPPED, no sheet written: {STEPS} was not made with --steps')
    side, up, down = fly['strip']['sideL'], fly['strip']['upL'], fly['strip']['downL']
    font, head = ImageFont.load_default(size=13), ImageFont.load_default(size=17)
    parts, measures, told = [], {}, []
    for w in P.SHOWN:
        words = S.WINDOWS[w]
        st = [s for s in fly['stills'] if s['window'] == w]
        if not st:
            sys.exit(f'STOPPED, no sheet written: {w}: no stills in {STEPS}')
        k = st[0]['pxPerL']
        sx, dn = round(side * k), round(down * k)

        def cell(s, over):
            px, py, top = round(s['px']), round(s['py']), round(over * k)
            i, n = s['tick'] - s['from'], s['until'] - s['from']
            where = {'air': 'aloft', 'out': 'out of the view', '': 'on the ground'}[s['air']]
            return P.captioned(P.ticked(P.cut(s, px - sx, py - top, px + sx, py + dn), sx, top), [f'step {i + 1} of {n}', where, 'can be hit' if s['targetable'] else 'CANNOT be hit'], font), P.cut(s, px - sx, py - top, px + sx, py + dn)

        fast, slow, shown = [], [], []
        boss_l, ring_l = P.length('Boss'), P.setting('boss_arena_radius_L')
        low, tall = 2 * boss_l + LOW, min(up, 2 * boss_l + TOP * ring_l)
        runs = []
        for kind, ss in P.runs(st):
            # the wind-up in two: the climb (to the half of the tell), which needs the room above, and what follows it
            if kind == ('tell', 'swoop'):
                half = (ss[0]['until'] - ss[0]['from'] + 1) // 2
                runs.append((kind, [s for s in ss if s['tick'] - s['from'] < half], tall, ', the climb'))
                runs.append((kind, [s for s in ss if s['tick'] - s['from'] >= half], low, ', the spot alone and the return'))
            else:
                runs.append((kind, ss, low, ''))
        for kind, ss, over, more in runs:
            n = ss[0]['until'] - ss[0]['from']
            if kind not in TITLES:
                sys.exit(f'STOPPED, no sheet written: {w}: a still of {kind}, which this sheet does not show')
            # no room over the window's top: every cell of a run is cut as high as the window reaches over the lowest ground point
            over = min(over, max(s['py'] for s in ss) / k)
            made = [cell(s, over) for s in ss]
            for (a, b), (_, ca), (_, cb) in zip(zip(ss, ss[1:]), made, made[1:]):
                differ.must_differ(ca, cb, f'{w}, {kind[0]} {kind[1]}, ticks {a["tick"]} and {b["tick"]}')
            name = TITLES[kind] + more
            if kind == ('perch', ''):
                name = 'THE CRASH against the fallen block (a perch of gargoyle.block_crash_open_s)' if n == crash else 'THE PERCH'
            got = [s['tick'] - s['from'] + 1 for s in ss]
            title = f'{words}, 100 percent: {name}, ticks {ss[0]["from"]} to {ss[0]["until"]} ({n} steps, {n / hz:.2f} s); the steps shown: {ranges(got)}'
            rows = [P.titled(r, title if j == 0 else '', head) for j, r in enumerate(P.rows_of([c for c, _ in made], ACROSS[w]))]
            (fast if kind[1] == 'swoop' else slow).extend(rows)
            if more != ', the spot alone and the return':
                shown.append({'phase': ' '.join(x for x in kind if x), 'from': ss[0]['from'], 'until': ss[0]['until'], 'steps': got})
            else:
                shown[-1]['steps'] += got
            print(f'MEASURED {w}: {name}: ticks {ss[0]["from"]} to {ss[0]["until"]} ({n} steps); shown {ranges(got)}')
        parts.append((fast, f'the Swoop\'s wind-up and the dive step by step, {words}'))
        parts.append((slow, f'the perch, the opening and the step after, their first and last steps, {words}'))
        tell = next(x for x in shown if x['phase'] == 'tell swoop')
        told.append(f'{words} ({k:.2f} px a L): the Swoop shown is the fight\'s Swoop number {fly["swoop"]}; its wind-up is {tell["until"] - tell["from"]} steps long as the level plays it, from tick {tell["from"]}')
        measures[w] = {'pxPerL': k, 'phases': shown}
    common = [
        f'EVERY CELL IS A STRIP OF THE GAME\'S OWN WINDOW IN HIS OWN LEVEL ({fly["level"]}, seed {fly["seed"]}, the rules of the level, the painted floor, the game\'s marks, the dev page\'s rider kept alive and standing by him: '
        f'a player would not stand there), {side} L to each side of his ground point, on ONE tick of the rules, the boss laid by his painter (src/world/bodies/battlement.ts) from the keys packed from assets-src/. Under a cell: the step '
        'of its phase and of how many, where the rules say he is, whether he can be hit. THE WHITE TICKS at a cell\'s left and lower edge are the sheet\'s own: they point at his ground point, where the spot is drawn. The dark band over '
        'a cell is beyond the window\'s top. The gold numbers, the rings, the red lane, the cross and the white of a hit are the game\'s marks.',
        'THE LEAD\'S RULINGS OF DEC 5, 6:57 PM MT, AS BUILT. (6) THE WIND-UP: the rules put him out of reach on its first step, so he climbs and fades FROM THAT STEP and is gone by the half of the tell (the gathering key, then the '
        'climbing key); the shadow shrinks to the spot over the same steps and the spot alone slides. (c) THE RETURN is drawn in the tell\'s last boss_entry_key_s '
        f'({key} steps): he fades in in the dive\'s first key, comes down from the hover\'s height, the spot grows back; it ends on the tell\'s last step, one step short of whole; ON EVERY STEP OF THE DIVE HE IS WHOLE, at the '
        f'ground. (d) THE OPENING: the landing is its first {key} steps and no step more; he lies open on the ground to its last step; THE PERCH and THE CRASH: never off the ground; the rise is drawn in the step after '
        '(the Block Drop\'s tell that follows an opening rises from the ground from its first step).',
        'MEASURED: ' + '. '.join(told) + '. MEASURED before a sheet was written: no two neighbouring cells are one picture. HELD BY tests/world/bodies/battlement.test.ts and not measured from a still: his strength on each step '
        '(never whole while he cannot be hit; nothing by the half; whole on every step of the dive), the hit flash no stronger than the body under it and none where he is gone, the steps off the ground.',
        f'THE KEYS are generated working pictures, NOT APPROVED (RECIPE.md of this folder says each take\'s model). Made on main {MAIN}.',
        look.STATUS,
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {NAME} step by step in his own level {fly["level"]} on land 1\'s painted floor (main {MAIN})'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))

    def fits(rows):
        buf = io.BytesIO()
        S.legend(P.stack(rows), 'x' * 240, common).save(buf, 'JPEG', quality=92)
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
        sheet = S.legend(P.stack(rows), f'{NAME} STEP BY STEP IN HIS OWN LEVEL, at the game\'s size: {what} (part {n + 1} of {len(sheets)}); main {MAIN}', common)
        name = f'{stem}, part {n + 1} of {len(sheets)}, {what} at 100 percent - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(folder, name))
        names.append({'sheet': name, 'bytes': size})
        print(f'{name}  {size} bytes')
    text = json.dumps({'tree': S.tree(), 'level': fly['level'], 'seed': fly['seed'], 'stepHz': hz, 'browser': fly['browser'], 'windows': measures, 'sheets': names}, indent=1)
    open(os.path.join(folder, 'steps-measures.json'), 'w').write(text + '\n')


def ranges(steps):
    """1, 2, 3, 7 as '1 to 3, 7'."""
    out, i = [], 0
    while i < len(steps):
        j = i
        while j + 1 < len(steps) and steps[j + 1] == steps[j] + 1:
            j += 1
        out.append(str(steps[i]) if i == j else f'{steps[i]} to {steps[j]}')
        i = j + 1
    return ', '.join(out)


if __name__ == '__main__':
    main()
