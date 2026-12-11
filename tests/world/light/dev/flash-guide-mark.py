#!/usr/bin/env python3
"""WHERE IT FLASHES BY THE ONE METHOD, for an eye: the effects painter's tool's own stage `mark`
(assets-src/fx-flare/flash_guide.py from his head 487e3506 on) laid on the films of the light.
  python3 tests/world/light/dev/flash-guide-mark.py --tool <the tool> --folder <guide-<name>, in the tool's tree>
     --window <window> --index <i> --pictures <word>=<png>,<word>=<png>... --record <the tool's record> --of <words> [--see <file>] [--close x,y,w,h]
The tool marks on "a stored picture of that second (the control's)"; a folder made by its `reduce` from an owner's
own pictures holds none. So this lays a second folder beside the first (mark-<folder>: the same reduced numbers by a
link, the same facts with ONE line more, `control`, naming the picture of step <i> of the film of that word, made
again by light-film.mjs --from <first step + i> --steps 1 --png) and asks the tool's `mark` of each word. Which
blocks are marked and where the picture is cut is the tool's; this file counts nothing and lays the leaf."""
import json, os, subprocess, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, OUT, COL, fit  # noqa: E402

NAME0 = 'Dusk Knight - Working - where it flashes by the one method'


def arg(name, default=None):
    a = sys.argv[1:]
    return a[a.index(name) + 1] if name in a else default


def main():
    tool, folder, window, index = os.path.abspath(arg('--tool')), arg('--folder'), arg('--window'), int(arg('--index'))
    root = os.path.dirname(os.path.dirname(os.path.dirname(tool)))
    pictures = dict(p.split('=', 1) for p in arg('--pictures').split(','))
    record = json.load(open(arg('--record')))
    of, seen = arg('--of'), arg('--see')
    src, dst = os.path.join(root, folder), os.path.join(root, 'mark-' + folder)
    os.makedirs(dst, exist_ok=True)
    said = {'made': 'python3 tests/world/light/dev/flash-guide-mark.py ' + ' '.join(sys.argv[1:]), 'theToolsRecord': arg('--record'), 'window': window,
            'thePictureIsOfTheFilmsStepOfIndex': index, 'words': {}, 'pages': [],
            'label': "MEASURED by the effects painter's tool (stage mark) on my films' reduced numbers; one picture a word, made again for the marking."}
    cells, closer = [], []
    close = [int(v) for v in arg('--close').split(',')] if arg('--close') else None   # x, y, w, h of the window: a second row, that cut of each picture
    for word, png in pictures.items():
        stem = f'guide-{word}-{window}'
        facts = json.load(open(os.path.join(src, stem + '.json')))
        facts['control'] = [{'i': index, 'file': os.path.abspath(png)}]
        json.dump(facts, open(os.path.join(dst, stem + '.json'), 'w'))
        link = os.path.join(dst, stem + '.f32')
        if not os.path.lexists(link): os.symlink(os.path.join(src, stem + '.f32'), link)
        out = os.path.join(dst, f'mark-{word}.png')
        if os.path.exists(out): os.remove(out)
        got = subprocess.run([sys.executable, tool, 'mark', '--folder', 'mark-' + folder, '--window', window, '--word', word, '--out', out], capture_output=True, text=True)
        if got.returncode != 0:
            sys.exit(f'{word}: the tool said: {got.stdout.strip()} {got.stderr.strip()}')
        m = json.loads(got.stdout.strip().splitlines()[-1])
        r = record['words'][word]
        p = r['byThePlace']
        # the tool marks the second with the most IN ONE FIELD (the one its bar is laid on); the record's px over the whole
        # window is of the second with the most over the window, which may be another: both are said, neither is counted here
        said['words'][word] = {'marked': {k: v for k, v in m.items() if k != 'picture'}, 'byThePlace': p, 'overTheGuidesBar': r['overTheGuidesBar']}
        im = Image.open(out).convert('RGB')
        cells.append((f"{word}: {m['blocksMarked']} blocks marked, {m['pxMarked']:,} px, in the second from the film's step {m['theSecondBeginsAtStep']}", fit(im),
                      [f"the picture is {m['size'][0]}x{m['size'][1]} px of the window, cut at {m['cutFromTheWindowAt']}",
                       f"by the place: the most over the window in any one second {p['pxOfBlocksOverThreeFlashes_inOneAndTheSameSecond']:,} px; in the marked second {p['thatWithinOneField_px']:,} px in one field, {p['shareOfTheSafeArea']} of the safe area; OVER THE GUIDE'S BAR: {r['overTheGuidesBar']}"]))
        if close:
            bx, by = m['cutFromTheWindowAt'][:2]
            closer.append((word, fit(im.crop((close[0] - bx, close[1] - by, close[0] - bx + close[2], close[1] - by + close[3]))), ['']))
    page = Page(f'Dusk Knight, working: where it flashes by the one method, {of} (the light and the grade, P6)')
    page.text("The ONE METHOD of the lead's fb48 and fx99: the effects painter's tool assets-src/fx-flare/flash_guide.py and its terms, on my films of the light (180 steps, one PNG a step, software "
              "drawing, my dev page). Each picture is the tool's own stage `mark`: the blocks of 10 CSS px that each flash more than three times in the worst one second BY THE PLACE, outlined in "
              "pale blue on a picture of that second (the second with the most in ONE FIELD of the guide, the one its bar is laid on), cut to where they lie with a margin (so the three pictures are not cut alike). nolight is the game as it is; rule28 is the light as the look "
              "stands; weaker is an offer of this seat (gain and most 0.2 for 0.3), in no land's look. The guide's bar is no rule of this game (fx99). No setting of src/core/look/index.ts is moved "
              "by this leaf.")
    page.row(cells)
    if closer:
        page.text(f'THE SAME THREE PICTURES, CLOSER: {close[2]}x{close[3]} px of the window from ({close[0]}, {close[1]}), the same cut for all three.', 16, True)
        page.row(closer)
    page.text('WHAT I SEE, not a ruling: ' + (open(seen).read().strip() if seen else 'NOT LOOKED AT YET.'))
    page.save(f'{NAME0}, {of}', said)
    json.dump(said, open(os.path.join(OUT, f'flash-guide-mark, {of}.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
