#!/usr/bin/env python3
"""A REGULAR'S CARD AT PLAY, STEP BY STEP: the sheet of the pictures of regular-steps.mjs.

  python3 src/world/bodies/big/dev/regular-steps-sheet.py <pictures' folder> <part folder> "<the body's name>"
        "<its card, in words>" "<what the ride is, in words>" "<a line of what is seen>"
        [walk=<n>] [tell=<n>] [strike=<n>] [recover=<n>] [gone=<n>] [close=<state>:<n>] [past=<n>] [cut=<left>,<right>,<up>,<down>] [row=<cells a row>] [name=<a word>]
        [strikeis=<words>] [heldby=<words>]

<pictures' folder> holds one run of
    node src/world/bodies/big/dev/regular-steps.mjs --replay <ride> --window <name> --look <id> --nth <k> --follow WxH:left:above ...
with its STEPS.json: a picture a step of ONE enemy through one play of its card, cut by the page round its feet.
`walk=`, `tell=`, `strike=`, `recover=`: a cell every so many steps of that state (walk: the steps before the tell
and after the recovery, where the rules say no state of a card); the sheet's own where none is given (6, 6, 2, 4).
`close=strike:3`: that state again with each pixel twice (nearest), a cell every so many steps.
`close=frozen:2`: the pictured steps at which the rules show the body frozen, WHEREVER they fall (in the play or in
the walk before or after it), with the one picture before the first of them and the one after the last, so that the
laying and the thaw are seen (Dec 11, 2026: a giant frozen in its walk in has no state of a card to name).
A BODY FELLED IN THE PLAY (a run with `--after` of regular-steps.mjs; a picture's `gone`): the steps after its last
living step make a row of their own, a cell every `gone=` steps (2 where none is given); the rules hold no such enemy
there, a cell says `gone`, and what it shows is the dead item the scene keeps of the body. `past=<n>` with
`close=frozen`: so many pictured steps after the last frozen one, where one is not enough (a body felled while
frozen: the first steps of its fall, large). The head says the body's last living step and what the rules showed of
it then, and the record holds both (`goneSteps`, `felledShown`). `close=gone:<n>`: the steps after the last living
one again, large (the fall);
`close=gone:<n>:<from>[:<to>]`: of those, the steps from one named to one named alone (a fall that the game's own
screen covers at its first steps, or that is over long before the last picture). A body felled AFTER the play (in
the walk out of it) is said so in the head, with how many steps after the play's last state.
A RUN THAT TOOK A PICTURE EVERY SECOND STEP (`--every 2` of regular-steps.mjs; STEPS.json's `every`): every count of
this sheet is still in STEPS OF THE RIDE, so each of the numbers above must be a multiple of the run's own and each
state's first picture must be its first step, or no sheet is written; the row's head says how many steps the state
ran and that a picture was taken every so many of them, and the record holds it (`pictureEvery`). (Until Dec 11,
2026 the counts were of pictures, and a sheet of such a run would have said `27 steps` of a tell of 54.)
`strikeis=`: what the strike of THIS card is, in words, for the row's head (`HIS RUN` where none is given: the Ram's).
`heldby=`: who lays the ice and the pose of THIS body while it is held, for the head's line of a frozen play (a
regular's where none is given: ice.ts and clip.ts). A body that is no regular (a named elite) is said by its form
alone, without the regular's words `a plain body`.
`name=`: a further sheet of one part: the record is regular-steps-sheet-<a word>.json (regular-steps-sheet.json where
none is given), so that a second sheet of a body does not write over the first's record.

WHAT A PICTURE IS: the dev page of this folder (dev/index.html), the game's own scene, rules, camera, floor, knight
and interface playing the ride again, every body by the painter the game gives it, out of a pack the page made of
assets-src. It is NOT the build. A cell is the game's pixels and nothing is laid over one; under it the step of the
ride and the word the RULES held of that enemy at that step (which key the painter laid is not recorded: the cell shows it).
Where the rules SHOW a status of the body at that step (Enemy.shown, E14: `frozen` and the others) the label says it
after the state, in capitals, and the record's cell holds it (`shown`).

PROVED before a sheet is written: every picture is STEPS.json's own (its sha256) and the ride's file is the one the
pictures were made of (its sha256). Writes `Dusk Knight - Work In Progress - <what>, <main> - <W>x<H>.jpg` (JPEG,
quality 92) and regular-steps-sheet.json (see `name=`) into <part folder>/proof/. Reads no clock and no random number; no number
of the game is typed.
"""
import hashlib, json, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'body-common'))
from sheet import main_of  # noqa: E402  which main the tree stands on

PAD, GAP, LABEL, MOST, TIMES = 28, 6, 18, 3_000_000, 2
INK, PAPER, FAINT = (238, 232, 213), (24, 24, 28), (160, 156, 140)
def said(f):
    """What the rules SHOW of the body at a step (Enemy.shown, E14: `frozen` and the others), after the state's word; nothing where they show none."""
    return (', ' + ' '.join(f['shown']).upper()) if f.get('shown') else ''


def fitted(d, words, width, font):
    """The label's font: the sheet's own, or the largest smaller one in which the words stay inside their cell (a
    label with a status' word is longer than a cell of the narrow cut; it never runs under the next cell's)."""
    size = int(font.size)
    while size > 8 and d.textlength(words, font=font) > width:
        size -= 1
        font = ImageFont.load_default(size=size)
    return font


EVERY = {'walk': 6, 'tell': 6, 'strike': 2, 'recover': 4, 'gone': 2}   # the sheet's own: a cell every so many steps of a state
WORDS = {'walk in': 'HIS WALK before the tell (the rules say no state of a card)', 'tell': 'THE TELL (the rules: `tell`; he stands)', 'strike': 'THE STRIKE: HIS RUN (the rules: `strike`)',
         'recover': 'THE RECOVERY (the rules: `recover`; he stands)', 'walk out': 'HIS WALK after the recovery',
         'gone': 'AFTER HIS LAST LIVING STEP (the rules hold no such enemy any more; what is drawn is the dead item the scene keeps of him, by his own painter)'}


def word(f):
    """A cell's label: the step, the state the rules held of the enemy then (`gone` where they hold no such enemy any more), what they showed of it."""
    return f"{f['step']} {'gone' if f.get('gone') else f['state'] or 'no card'}{said(f)}"


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def wrap(d, text, font, width):
    """The text in lines no wider than `width` px, broken at spaces."""
    out, line = [], ''
    for word in text.split(' '):
        if line and d.textlength(line + ' ' + word, font=font) > width:
            out.append(line)
            line = word
        else:
            line = (line + ' ' + word) if line else word
    return out + [line]


def main():
    if len(sys.argv) < 7:
        sys.exit(__doc__)
    folder, part, body_name, card_words, ride_words, seen = sys.argv[1:7]
    every, close, cut, per_row, slug, past, reach = dict(EVERY), None, None, 12, '', 1, []
    given = {}   # the words of the card and of the hold, where the line gave them: the record keeps them
    words_of, held_by = dict(WORDS), 'The ice and the pose of a held body are laid by src/world/bodies/ice.ts and clip.ts; the keys under them are this body\'s.'
    for a in sys.argv[7:]:
        k, _, v = a.partition('=')
        if k in every:
            every[k] = int(v)
        elif k == 'close':
            close = (v.split(':')[0], int(v.split(':')[1]))
            reach = [int(n) for n in v.split(':')[2:4]]   # `close=gone:<n>:<from>[:<to>]`: the steps of the fall named, not all of them
        elif k == 'cut':
            cut = [int(n) for n in v.split(',')]
        elif k == 'row':
            per_row = int(v)
        elif k == 'past':
            past = int(v)
        elif k == 'name':
            slug = v
        elif k == 'strikeis':
            words_of['strike'] = f'THE STRIKE: {v} (the rules: `strike`)'
            given['strikeIs'] = v
        elif k == 'heldby':
            held_by = v
            given['heldBy'] = v
        else:
            sys.exit(f'regular steps sheet: `{a}` is no word of this sheet')
    facts = json.load(open(os.path.join(ROOT, folder, 'STEPS.json')))
    if sha(os.path.join(ROOT, facts['replay']['file'])) != facts['replay']['sha256']:
        sys.exit('regular steps sheet: the ride\'s file is not the one the pictures were made of')
    frames = facts['frames']
    took = int(facts.get('every', 1))   # the run took a picture every so many steps of the ride
    for k, n in [(k, n) for k, n in every.items() if k != 'gone' or any(f.get('gone') for f in frames)] + ([('close', close[1])] if close else []):
        if n % took:
            sys.exit(f'regular steps sheet: `{k}={n}` is no multiple of the run\'s own --every {took}: a cell every so many STEPS cannot be laid')
    for f in frames:
        if sha(os.path.join(ROOT, folder, f['file'])) != f['sha256']:
            sys.exit(f"regular steps sheet: {f['file']} is not the facts' own")
    # THIS play's steps alone make its rows (the facts' `spans`): a body that plays card on card (a named elite) holds
    # a state of the play before in the lead and of the play after in the tail, and those are no step of this play.
    span = {m.group(1): (int(m.group(2)), int(m.group(3))) for m in re.finditer(r'(tell|strike|recover) (\d+) to (\d+)', facts['play']['spans'])}
    mine = lambda f: f['state'] in span and span[f['state']][0] <= f['step'] <= span[f['state']][1]  # noqa: E731
    first = next(i for i, f in enumerate(frames) if mine(f))
    last = max(i for i, f in enumerate(frames) if mine(f))
    groups = [('walk in', frames[:first], every['walk'])] + [(s, [f for f in frames if mine(f) and f['state'] == s], every[s]) for s in ('tell', 'strike', 'recover')] + [('walk out', [f for f in frames[last + 1:] if not f.get('gone')], every['walk']), ('gone', [f for f in frames if f.get('gone')], every['gone'])]
    if any(f.get('gone') for f in frames[:last + 1]):
        sys.exit('regular steps sheet: a picture before the play\'s last step says `gone`')
    if any(f['state'] is not None for f in frames[:first]):
        words_of['walk in'] = 'BEFORE THIS PLAY (a cell says the state the rules held of him then: of the play before, or none)'
    if any(f['state'] is not None for f in frames[last + 1:] if not f.get('gone')):
        words_of['walk out'] = 'AFTER THIS PLAY (a cell says the state the rules held of him then: of the play after, or none)'

    def cell(f):
        im = Image.open(os.path.join(ROOT, folder, f['file'])).convert('RGB')
        if cut is None:
            return im
        fx, fy = f['feet']
        x0, y0 = min(max(fx - cut[0], 0), im.width - cut[0] - cut[1]), min(max(fy - cut[2], 0), im.height - cut[2] - cut[3])
        return im.crop((x0, y0, x0 + cut[0] + cut[1], y0 + cut[2] + cut[3]))

    for name, of, _ in groups:
        if of and name in span and of[0]['step'] != span[name][0]:
            sys.exit(f"regular steps sheet: the first picture of `{name}` is step {of[0]['step']}, not its first step {span[name][0]} (the run's --every {took} and --lead do not meet it)")
    # a row's count is of STEPS OF THE RIDE: the state's own where the rules name one, else the pictures' reach
    rows = [(name, of[::n // took], n, span[name][1] - span[name][0] + 1 if name in span else len(of) * took) for name, of, n in groups if of]
    taken = f' (a picture every {took} of them)' if took > 1 else ''
    cw, ch = cell(frames[0]).size
    per_close = max(1, (per_row * (cw + GAP)) // (cw * TIMES + GAP))
    width = per_row * cw + (per_row - 1) * GAP + 2 * PAD
    small, font, big = ImageFont.load_default(size=14), ImageFont.load_default(size=17), ImageFont.load_default(size=24)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    main_words = main_of()
    tree = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
    win = facts['window']
    head = [
        'NOT THE BUILD. The dev page of src/world/bodies/big/dev: the game\'s own scene, rules, camera, floor, knight and interface play the ride again; every body is laid by the painter the game gives it, from the item the scene says each step, out of a pack the page made of assets-src. Nothing is laid over a cell. The marks of the ground and the status marks over him are the game\'s, not this sheet\'s.',
        f"The ride: {ride_words} ({facts['replay']['file']}), played again equal by the rules before a picture. The window `{win['name']}`, {win['width']} by {win['height']} px. Enemy {facts['play']['enemy']} ({facts['play']['form']}{', by the rules A BODY THAT CAME IN ITS TOUGHER FORM' if facts['play']['tougher'] else ', by the rules a plain body' if facts['play']['form'] == 'regular' else ''}), play {facts['play']['nth']} of the look's {facts['play']['of']} in the ride: {facts['play']['spans']} (steps of the ride; in brackets how many). Made from {main_words}, the tree {tree[:8]} with this commit's own dev files.",
        f'SEEN (STATED): {seen}',
    ]
    iced = facts['play'].get('shownFrozen') or []
    if iced:
        head.insert(2, f"BY THE RULES THE BODY IS SHOWN FROZEN (src/sim/contract/types.ts, Enemy.shown) at {len(iced)} steps of this play, {iced[0]} to {iced[-1]}: a cell of such a step says FROZEN after the state's word. {held_by}")
    # frozen outside the play (the walk in or out): the facts hold no list of those steps, only the pictures say them
    outside = [f['step'] for f in frames if not mine(f) and 'frozen' in (f.get('shown') or [])]
    if outside:
        head.insert(2, f"BY THE RULES THE BODY IS SHOWN FROZEN (src/sim/contract/types.ts, Enemy.shown) OUTSIDE THIS PLAY at {len(outside)} of the pictured steps, {outside[0]} to {outside[-1]}{taken}: a cell of such a step says FROZEN after the state's word. {held_by}")
    fell = [f['step'] for f in frames if f.get('gone')]
    if fell:
        was = facts['play'].get('felledShown') or []
        ended = max(e for _, e in span.values())   # the last step of this play's last state
        living = facts['play']['lastLivingStep']
        then = sorted({f['state'] or 'no card' for f in frames if f['step'] > ended and not f.get('gone')})   # what the rules held of him between the play and his death
        when = 'IN THIS PLAY' if living <= ended else f"{living - ended} STEPS AFTER THIS PLAY (its last state ends at step {ended}; of the steps after it the rules say {', '.join('`' + t + '`' for t in then)})"
        head.insert(2, f"HE IS FELLED {when}: his last living step is {living}, and the rules showed him {'FROZEN' if 'frozen' in was else 'not frozen'} at it ({', '.join(was) or 'nothing shown'}). From step {fell[0]} to {fell[-1]} the rules hold no such enemy: a cell of such a step says `gone`, and what stands there is the dead item the scene keeps of him, drawn by his own painter (his fall).")
    head_lines = [(l, i) for i, t in enumerate(head) for l in wrap(probe, t, small, width - 2 * PAD)]
    title = f'DUSK KNIGHT, WORK IN PROGRESS: {body_name}, {card_words} at play, step by step'
    if close and close[0] == 'frozen':
        at = [i for i, f in enumerate(frames) if 'frozen' in (f.get('shown') or [])]
        if not at:
            sys.exit('regular steps sheet: `close=frozen` and the rules show the body frozen at no pictured step')
        close_cells = frames[max(at[0] - 1, 0):at[-1] + 1 + past][::close[1] // took]
    elif close and close[0] == 'gone':
        if reach and close[0] != 'gone':
            sys.exit('regular steps sheet: a first and a last step are words of `close=gone` alone')
        close_cells = [f for f in frames if f.get('gone') and (not reach or reach[0] <= f['step'] <= (reach[1] if len(reach) > 1 else f['step']))][::close[1] // took]
        if not close_cells:
            sys.exit('regular steps sheet: `close=gone` and no picture after a last living step (the run took no `--after`)')
    else:
        close_cells = [f for f in frames if mine(f) and f['state'] == close[0]][::close[1] // took] if close else []
    n_rows = sum((len(c) + per_row - 1) // per_row for _, c, _, _ in rows)
    n_close = (len(close_cells) + per_close - 1) // per_close
    height = PAD + 34 + len(head_lines) * 19 + 12 + len(rows) * 24 + n_rows * (ch + LABEL + GAP) + (30 + n_close * (ch * TIMES + LABEL + GAP) if close else 0) + PAD
    sheet = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), title, font=big, fill=INK)
    y = PAD + 34
    for line, i in head_lines:
        d.text((PAD, y), line, font=small, fill=FAINT if i == 1 else INK)
        y += 19
    y += 12
    for name, cells, n, of in rows:
        d.text((PAD, y), f'{words_of[name]}: {of} steps{taken}, a cell every {n}; each pixel once', font=font, fill=INK)
        y += 24
        for i, f in enumerate(cells):
            x = PAD + (i % per_row) * (cw + GAP)
            sheet.paste(cell(f), (x, y))
            words = word(f)
            d.text((x + 2, y + ch + 1), words, font=fitted(d, words, cw - 4, small), fill=FAINT)
            if i % per_row == per_row - 1 or i == len(cells) - 1:
                y += ch + LABEL + GAP
    if close:
        named = f' FROM STEP {close_cells[0]["step"]} TO {close_cells[-1]["step"]}' if reach else ''
        again = ('THE FROZEN STEPS, with the picture before the first and the picture after the last,' if past == 1 else f'THE FROZEN STEPS, with the picture before the first and the {past} pictures after the last,') if close[0] == 'frozen' else 'THE STEPS AFTER HIS LAST LIVING STEP (his fall)' if close[0] == 'gone' else words_of[close[0]]
        d.text((PAD, y), f'{again}{named} AGAIN, a cell every {close[1]} steps; each pixel {TIMES} times (nearest)', font=font, fill=INK)
        y += 30
        for i, f in enumerate(close_cells):
            x = PAD + (i % per_close) * (cw * TIMES + GAP)
            sheet.paste(cell(f).resize((cw * TIMES, ch * TIMES), Image.NEAREST), (x, y))
            words = word(f)
            d.text((x + 2, y + ch * TIMES + 1), words, font=fitted(d, words, cw * TIMES - 4, small), fill=FAINT)
            if i % per_close == per_close - 1 or i == len(close_cells) - 1:
                y += ch * TIMES + LABEL + GAP
    # whose the ride is, as the name says it: a ride under replays/ is a stored one (committed), any other is this seat's own
    whose = 'a stored ride' if facts['replay']['file'].startswith('replays/') else 'an own ride'
    what = f"{body_name}, {card_words} at play step by step on {whose}, the dev page's own pixels, NOT THE BUILD, 100 and {TIMES}00 percent, {main_words}"
    name = f'Dusk Knight - Work In Progress - {what} - {sheet.width}x{sheet.height}.jpg'
    if len(name.encode()) > 255:
        sys.exit(f'regular steps sheet: the name is {len(name.encode())} bytes long')
    proof = os.path.join('assets-src', part, 'proof')
    os.makedirs(os.path.join(ROOT, proof), exist_ok=True)
    out = os.path.join(ROOT, proof, name)
    sheet.save(out, 'JPEG', quality=92)
    size = os.path.getsize(out)
    if size > MOST:
        os.remove(out)
        sys.exit(f'regular steps sheet: {size} B is over {MOST}')
    record = {'sheet': name, 'bytes': size, 'sha256': sha(out), 'main': main_words, 'tree': tree, 'notTheBuild': True, 'ride': ride_words, 'replay': facts['replay'], 'window': win,
              'look': facts['look'], 'play': facts['play'], 'pack': facts['packs'], 'browser': facts['browser'], 'again': facts['again'], 'every': every, 'close': list(close) if close else None, 'cutPx': cut,
              'rows': [{'state': name, 'steps': of, 'every': n, 'cells': [dict({'step': f['step'], 'sha256': f['sha256']}, **({'shown': f['shown']} if f.get('shown') else {})) for f in cells]} for name, cells, n, of in rows], 'seen': seen}
    if outside:
        record['frozenOutsidePlay'] = outside
    if close and close[0] in ('frozen', 'gone'):
        record['closeSteps'] = [f['step'] for f in close_cells]
    if fell:
        record['goneSteps'] = [fell[0], fell[-1]]
        record['felledShown'] = facts['play'].get('felledShown') or []
    record.update(given)
    if took > 1:
        record['pictureEvery'] = took
    with open(os.path.join(ROOT, proof, f"regular-steps-sheet{'-' + slug if slug else ''}.json"), 'w') as f:
        json.dump(record, f, indent=1)
        f.write('\n')
    print(f'regular steps sheet: {proof}/{name}  {size} B')


if __name__ == '__main__':
    main()
