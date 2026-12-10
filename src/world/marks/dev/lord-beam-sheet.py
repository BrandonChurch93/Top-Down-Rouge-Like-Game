"""The sheet of A LORD'S BEAM (or his swept cone) IN THE GAME ITSELF, FROM A RIDE OF THE RULES (the lead's order of Dec 6, 2026,
2:14 PM MT: "one still by the rules once a tree carries the beam of a lord"; his rule of 6:29 AM MT that day:
"one sheet from a ride of the rules (not hand-set), the computer and the upright phone, the tell at three
moments and the strike at three, at true size"). Two rows a sheet, at the game's own size, nothing made larger:

    the tell:    its first tick | its middle tick | its last tick
    the strike:  the first | the middle | the last of the ticks at which the mark stood

    python3 lord-beam-sheet.py --window <wide|phoneUpright> --steer <way> --stills <dir> --out <file.png> --tree <words> [--widen <breadths>]

`--stills` holds <window>-<steer>-{tell,strike}-{first,half,last}.png and <window>-<steer>.json
(dev/lord-beam-still.mjs). `--tree`: the words that name the tree the game was built from, said in the head.
PROVED before the sheet is written: every two pictures it holds differ (rows.py, refuse_equal).
REFUSED: a sheet whose stills do not each hold a mark of the lord carrying a word of the sweep (numbers.ts,
SWEEP.asBeam with its breadth, or the swept cone's word with none; read from the JSON as the rules wrote
it), for then the picture would not be of the mark the head names.
No number of the game is typed: the cut is the fan's own bounds as the page said them, widened by the beam's
own breadth, or, where the word carries no breadth (a swept cone), by a share of the fan's own reach; the
sheet's own numbers are named below.
"""
import argparse, json, sys
from PIL import Image
from rows import rows

# The sheet's own numbers (no number of the game): how many of the beam's breadths the cut is widened by on
# every side, and how many more above the lord's place, so that his body is in the picture.
WIDEN = 1.5
ABOVE = 2.5
# The same where the word carries no breadth: the share of the fan's own reach that stands for a breadth.
REACH_SHARE = 0.25
WINDOWS = {'wide': 'the computer', 'phoneUpright': 'the upright phone'}
MOMENTS = [('first', 'FIRST'), ('half', 'MIDDLE'), ('last', 'LAST')]


def main():
    ap = argparse.ArgumentParser()
    for name in ('window', 'steer', 'stills', 'out', 'tree'):
        ap.add_argument('--' + name, required=True)
    # The sheet's own: a narrower cut, where a sheet would else weigh more than a proof may (3 MB).
    ap.add_argument('--widen', type=float, default=WIDEN)
    # The sheet's own: one row alone (the tell or the strike), where the six pictures at the game's own size
    # weigh more than a proof may; the cut stays the one cut of all six, so the two sheets lie one on the other.
    ap.add_argument('--only', choices=('tell', 'strike'))
    a = ap.parse_args()
    if a.window not in WINDOWS:
        sys.exit(f'lord beam sheet: there is no window "{a.window}" of the sheet')
    facts = json.load(open(f'{a.stills}/{a.window}-{a.steer}.json'))
    by = {s['label']: s for s in facts['stills']}
    labels = [f'{step}-{m}' for step in ('tell', 'strike') for m, _ in MOMENTS]
    words = set()
    for k in labels:
        beams = [m for m in by[k]['marks'] if m['card'] == facts['card'] and isinstance(m['word'], str)]
        if not beams:
            sys.exit(f'lord beam sheet: {a.window} {a.steer} {k}: no mark of {facts["card"]} with a word stands at tick {by[k]["tick"]}: this is no picture of the mark')
        words |= {m['word'] for m in beams}
    if len(words) != 1:
        sys.exit(f'lord beam sheet: the stills carry more words than one: {sorted(words)}')
    word = words.pop()
    # The cut: the fan's bounds over the six stills, widened by the beam's breadth, the lord above it.
    f0 = by[labels[0]]
    m0 = next(m for m in f0['marks'] if m['card'] == facts['card'] and isinstance(m['word'], str))
    wide = (m0['wide'] if m0['wide'] else REACH_SHARE * m0['fan']['rOuter']) * f0['pxPerL']
    what = 'THE BEAM OF A LORD' if m0['wide'] else 'THE SWEPT CONE OF A LORD'
    boxes = [by[k]['box'] for k in labels]
    left = min(b['left'] for b in boxes) - a.widen * wide
    right = max(b['right'] for b in boxes) + a.widen * wide
    top = min(min(b['top'] for b in boxes), f0['lord']['px']['y'] - ABOVE * wide)
    bottom = max(b['bottom'] for b in boxes) + a.widen * wide
    cut = (max(0, int(left)), max(0, int(top)), min(f0['width'], int(right) + 1), min(f0['height'], int(bottom) + 1))

    def pic(k):
        return Image.open(f'{a.stills}/{a.window}-{a.steer}-{k}.png').convert('RGB').crop(cut)

    def cap(k, step, moment, ticks):
        s = by[k]
        return f'THE {step.upper()}, {moment}: tick {s["of"] + 1} of {ticks} (the ride\'s tick {s["tick"]}). The mark as the rules wrote it: {"; ".join(str(m["phase"]) + " " + str(m["word"]) for m in s["marks"])}.'

    grid = [
        [(pic(f'tell-{m}'), cap(f'tell-{m}', 'tell', said, facts['tellTicks'])) for m, said in MOMENTS],
        [(pic(f'strike-{m}'), cap(f'strike-{m}', 'strike', said, facts['strikeTicks'])) for m, said in MOMENTS],
    ]
    stood = sum(1 for x in facts['stands'] if x)
    # How the hero rode: steered one way the whole ride, or, by play, at the lord until the card is told.
    if facts.get('play') == 'lord':
        TOLD = {'flee': 'he is steered straight away from the lord', 'hold': 'he is still steered at the lord', 'stand': 'the stick is let go'}
        took = f0['tick'] - facts['lockTick']
        how = (f'A RIDE OF PLAY NO PLAYER RIDES: from the lord\'s lock (tick {facts["lockTick"]}) the hero is steered at the lord tick by tick and his own weapons bring the lord through his gates by the rules; '
               f'the hero is kept alive by the rules\' own test switch (his health reads {f0["riderHp"]:g} at the tell\'s first tick), so the card was told {took} ticks after the lock, the lord in phase {f0["phase"]} at {f0["lordHp"]:.0f} of {f0["lordMaxHp"]:.0f} health. '
               f'From the first tick of the card\'s tell {TOLD[facts["told"]]}. ')
    else:
        how = f'The hero is steered {a.steer} the whole ride. '
    head = (f'{what} IN THE GAME ITSELF ({facts["card"]} of {facts["level"]}, the word "{word}"), FROM A RIDE OF THE RULES, {WINDOWS[a.window]}, at the game\'s own size (nothing made larger; the stage {f0["width"]}x{f0["height"]}, cut to the fan). '
            f'Built from {a.tree}. Nothing of the mark is set by hand: the rules lay it, the scene hands it, the painter draws it. '
            f'HOW THE RIDE CAME TO THE LORD: a jump no player rides (the level entered at its start, the fights before written as done, the warning set due; after the lords\' builder\'s probe); from the warning on every tick is the rules\' own. {how}'
            f'A mark of the lord stood at {stood} of the strike\'s {facts["strikeTicks"]} ticks{"" if stood == facts["strikeTicks"] else " (after them the rules hold no mark of the card): the three moments of the strike are of the ticks it stood"}. Drawn in {facts["drawing"]}; a real GPU is UNKNOWN. Every two pictures proved different before this sheet was written. The figures are this tool\'s: STATED.')
    if a.only:
        grid = [grid[0] if a.only == 'tell' else grid[1]]
        head += f' THIS SHEET HOLDS THE {a.only.upper()} ALONE (the six pictures at this size weigh more than a proof may); the other row is on its sister sheet, cut by the same box.'
    for r in grid:
        print(f'lord beam sheet: {a.window} {a.steer}: ' + ' | '.join(c for _, c in r))
    rows(grid, a.out, head)
    im = Image.open(a.out)
    print(f'lord beam sheet: {a.out} {im.width}x{im.height}')


main()
