"""The sheet of A LORD'S BEAM IN THE GAME ITSELF, FROM A RIDE OF THE RULES (the lead's order of Dec 6, 2026,
2:14 PM MT: "one still by the rules once a tree carries the beam of a lord"; his rule of 6:29 AM MT that day:
"one sheet from a ride of the rules (not hand-set), the computer and the upright phone, the tell at three
moments and the strike at three, at true size"). Two rows a sheet, at the game's own size, nothing made larger:

    the tell:    its first tick | its middle tick | its last tick
    the strike:  the first | the middle | the last of the ticks at which the mark stood

    python3 lord-beam-sheet.py --window <wide|phoneUpright> --steer <way> --stills <dir> --out <file.png> --tree <words>

`--stills` holds <window>-<steer>-{tell,strike}-{first,half,last}.png and <window>-<steer>.json
(dev/lord-beam-still.mjs). `--tree`: the words that name the tree the game was built from, said in the head.
PROVED before the sheet is written: every two pictures it holds differ (rows.py, refuse_equal).
REFUSED: a sheet whose stills do not each hold a mark of the lord carrying the beam's word (numbers.ts,
SWEEP.asBeam, read from the JSON as the rules wrote it), for then the picture would not be of a beam.
No number of the game is typed: the cut is the fan's own bounds as the page said them, widened by the beam's
own breadth; the sheet's own numbers are named below.
"""
import argparse, json, sys
from PIL import Image
from rows import rows

# The sheet's own numbers (no number of the game): how many of the beam's breadths the cut is widened by on
# every side, and how many more above the lord's place, so that his body is in the picture.
WIDEN = 1.5
ABOVE = 2.5
WINDOWS = {'wide': 'the computer', 'phoneUpright': 'the upright phone'}
MOMENTS = [('first', 'FIRST'), ('half', 'MIDDLE'), ('last', 'LAST')]


def main():
    ap = argparse.ArgumentParser()
    for name in ('window', 'steer', 'stills', 'out', 'tree'):
        ap.add_argument('--' + name, required=True)
    a = ap.parse_args()
    if a.window not in WINDOWS:
        sys.exit(f'lord beam sheet: there is no window "{a.window}" of the sheet')
    facts = json.load(open(f'{a.stills}/{a.window}-{a.steer}.json'))
    by = {s['label']: s for s in facts['stills']}
    labels = [f'{step}-{m}' for step in ('tell', 'strike') for m, _ in MOMENTS]
    words = set()
    for k in labels:
        beams = [m for m in by[k]['marks'] if m['card'] == facts['card'] and isinstance(m['word'], str) and m['wide']]
        if not beams:
            sys.exit(f'lord beam sheet: {a.window} {a.steer} {k}: no mark of {facts["card"]} with a word and a breadth stands at tick {by[k]["tick"]}: this is no picture of a beam (steer the hero out of the fan)')
        words |= {m['word'] for m in beams}
    if len(words) != 1:
        sys.exit(f'lord beam sheet: the stills carry more words than one: {sorted(words)}')
    word = words.pop()
    # The cut: the fan's bounds over the six stills, widened by the beam's breadth, the lord above it.
    f0 = by[labels[0]]
    wide = next(m['wide'] for m in f0['marks'] if m['wide']) * f0['pxPerL']
    boxes = [by[k]['box'] for k in labels]
    left = min(b['left'] for b in boxes) - WIDEN * wide
    right = max(b['right'] for b in boxes) + WIDEN * wide
    top = min(min(b['top'] for b in boxes), f0['lord']['px']['y'] - ABOVE * wide)
    bottom = max(b['bottom'] for b in boxes) + WIDEN * wide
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
    head = (f'THE BEAM OF A LORD IN THE GAME ITSELF ({facts["card"]} of {facts["level"]}, the word "{word}"), FROM A RIDE OF THE RULES, {WINDOWS[a.window]}, at the game\'s own size (nothing made larger; the stage {f0["width"]}x{f0["height"]}, cut to the fan). '
            f'Built from {a.tree}. Nothing of the mark is set by hand: the rules lay it, the scene hands it, the painter draws it. '
            f'HOW THE RIDE CAME TO THE LORD: a jump no player rides (the level entered at its start, the fights before written as done, the warning set due; after the lords\' builder\'s probe); from the warning on every tick is the rules\' own. The hero is steered {a.steer} the whole ride. '
            f'A mark of the lord stood at {stood} of the strike\'s {facts["strikeTicks"]} ticks{"" if stood == facts["strikeTicks"] else " (the hero stood in the fan and the beam reached him; after it the rules hold no mark of the card): the three moments of the strike are of the ticks it stood"}. Drawn in {facts["drawing"]}; a real GPU is UNKNOWN. Every two pictures proved different before this sheet was written. The figures are this tool\'s: STATED.')
    for r in grid:
        print(f'lord beam sheet: {a.window} {a.steer}: ' + ' | '.join(c for _, c in r))
    rows(grid, a.out, head)
    im = Image.open(a.out)
    print(f'lord beam sheet: {a.out} {im.width}x{im.height}')


main()
