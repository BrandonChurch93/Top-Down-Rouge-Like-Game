#!/usr/bin/env python3
"""The proof of the effects in the real level: each window's still beside the approved FX7-1 at the same size,
and a death of the level at 100 and at 400 percent beside the approved FX4-3 (blood on) and FX4-2 (blood off).

Run from the repository's root, after the stills of the tick:
    node src/world/effects/dev/still.mjs --tick <n> [--replay <file>] --clip 5
    node src/world/effects/dev/still.mjs --tick <n> [--replay <file>] --windows wide --blood off
    python3 assets-src/fx-steel/level_proof.py <n> [ipad=<n2> phoneUpright=<n3> phoneSideways=<n4>]
It reads out/work/effects/ (the stills and FACTS-t<n>.json) and the approved pictures out of git (origin/main,
never checked out) and writes JPEGs of quality 92 into assets-src/fx-steel/proof/. "The same size": FX7-1 is
scaled so that one L of it is as many pixels as one L of the window (FX7-1 is the wide window's picture, so
its own width stands for the wide window's width), then cut or set about its middle to the window's size.
Nothing is repainted.
"""
import io, json, os, subprocess, sys
from PIL import Image, ImageDraw
from proof import APPROVED, BG, BODY_PX, GAME_BODY_L, INK, PAD, ROOT, OUT, approved, font

FX7 = 'references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png'
WORDS = {'wide': 'wide window', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}
CROP = 240   # the side of the square cut about a death, in pixels of the window (three L at the wide window)


def git_picture(path):
    raw = subprocess.run(['git', 'show', f'origin/main:{path}'], cwd=ROOT, capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(raw)).convert('RGB')


def fitted(ref, scale, w, h):
    r = ref.resize((round(ref.width * scale), round(ref.height * scale)), Image.LANCZOS)
    out = Image.new('RGB', (w, h), BG)
    out.paste(r, ((w - r.width) // 2, (h - r.height) // 2))
    return out


def save(sheet, what):
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'proof')
    os.makedirs(here, exist_ok=True)
    path = os.path.join(here, f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.jpg')
    sheet.save(path, quality=92)
    print(path, os.path.getsize(path))
    return path


def labelled(label, images, gap=PAD):
    f = font(26)
    w = sum(i.width for i in images) + gap * (len(images) + 1)
    # the words are broken into lines no wider than the sheet
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines, line = [], ''
    for word in label.split(' '):
        if line and probe.textlength(f'{line} {word}', font=f) > w - 2 * PAD:
            lines.append(line)
            line = word
        else:
            line = f'{line} {word}' if line else word
    lines.append(line)
    top = PAD + 34 * len(lines) + 6
    sheet = Image.new('RGB', (w, max(i.height for i in images) + top + PAD), BG)
    d = ImageDraw.Draw(sheet)
    for n, text in enumerate(lines):
        d.text((PAD, PAD + 34 * n), text, fill=INK, font=f)
    x = gap
    for i in images:
        sheet.paste(i, (x, top))
        x += i.width + gap
    return sheet


def stacked(rows, what):
    if not rows:
        return
    sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    save(sheet, what)


def main():
    # the first word: the wide window's tick; then `<window>=<tick>` for a window whose run differs (the field of
    # view is a rule, so each window plays its own run of the seed and has its own tick with deaths in a crowd)
    tick = int(sys.argv[1])
    ticks = {name: tick for name in WORDS}
    for word in sys.argv[2:]:
        name, n = word.split('=')
        if name != 'split':
            ticks[name] = int(n)
    stills, source = {}, ''
    for name in WORDS:
        facts = json.load(open(os.path.join(OUT, f'FACTS-t{ticks[name]}.json')))
        source = (f"the replay {facts['replay']}" if facts.get('replay')
                  else f"the page's own rider on the real rules, seed {facts['seed']} (no replay until RIDE T22)")
        for s in facts['stills']:
            if s.get('window') == name and 'mode' in s:
                stills[(s['window'], s['mode'], s['blood'])] = s
    fx7 = git_picture(FX7)
    wide = stills[('wide', 'painted', True)]
    for name, words in WORDS.items():
        s = stills.get((name, 'painted', True))
        if not s:
            continue
        im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
        scale = (wide['width'] / fx7.width) * (s['pxPerL'] / wide['pxPerL'])
        ref = fitted(fx7, scale, im.width, im.height)
        deaths = len([d for d in s['recent'] if d['type'] == 'kill' and d['inView']])
        label = (f"Left: the level LA1.1 at the {words}, {im.width}x{im.height}, {source}, this window's own run, tick {s['tick']}, "
                 f"{s['bodies']} bodies, {deaths} deaths in the half second before. Right: approved FX7-1 at the same pixels a L.")
        save(labelled(label, [im, ref]), f'Effects in the level at the {words} beside FX7-1')

    # a death of the level at 100 and at 400 percent, blood on beside FX4-3 and blood off beside FX4-2
    rows = []
    for blood, key, word in ((True, 'FX4-3', 'on'), (False, 'FX4-2', 'off')):
        s = stills.get(('wide', 'painted', blood))
        if not s:
            continue
        im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
        kills = [d for d in s['recent'] if d['type'] == 'kill' and CROP // 2 <= d['px'] < im.width - CROP // 2 and CROP // 2 <= d['py'] < im.height - CROP // 2]
        if not kills:
            print(f'no death far enough from the edge at blood {word}')
            continue
        # the place with the most deaths about it: the crowd's deaths, not a lone one
        best = max(kills, key=lambda k: (sum(1 for o in kills if abs(o['px'] - k['px']) < CROP // 2 and abs(o['py'] - k['py']) < CROP // 2), k['tick']))
        box = (best['px'] - CROP // 2, best['py'] - CROP // 2, best['px'] + CROP // 2, best['py'] + CROP // 2)
        cut = im.crop(box)
        refs = [approved(key, word, m) for m in (1, 2)]
        f1 = GAME_BODY_L * s['pxPerL'] / BODY_PX
        small = [r.resize((round(r.width * f1), round(r.height * f1)), Image.LANCZOS) for r in refs]
        big = [r.resize((round(r.width * f1 * 4), round(r.height * f1 * 4)), Image.LANCZOS) for r in refs]
        label = (f"Blood {word}: a death of the level (wide window, {source}, tick {s['tick']}) at 100 and at 400 percent; "
                 f"beside it approved {key}, moments 1 and 2, with its Boar Raider as tall as the game's, at 100 and at 400 percent.")
        rows.append(labelled(label, [cut, cut.resize((CROP * 4, CROP * 4), Image.NEAREST)] + small + big))
    stacked(rows, 'A death in the level at 100 and 400 percent beside FX4-3 and FX4-2')

    # who draws what at one death (the lead's order of 3:06 AM MT, Dec 3 2026): the bodies' falling clip is not in
    # main's pack yet, so `split=<the out/work/effects of a tree with the bodies' branch merged>,<its rev>,<tick>,<tick>`
    # reads that tree's stills: the same place, with the effects painted and with the scene's stand-in in their place
    split = []
    for word in sys.argv[2:]:
        if not word.startswith('split='):
            continue
        folder, rev, *at = word[6:].split(',')
        hz = None
        for t in at:
            facts = json.load(open(os.path.join(folder, f'FACTS-t{t}.json')))
            got = {s['mode']: s for s in facts['stills'] if s.get('window') == 'wide' and s.get('blood') and 'mode' in s}
            s = got['painted']
            kills = [d for d in stills[('wide', 'painted', True)]['recent'] if d['type'] == 'kill']
            best = max(kills, key=lambda k: (sum(1 for o in kills if abs(o['px'] - k['px']) < CROP // 2 and abs(o['py'] - k['py']) < CROP // 2), k['tick']))
            box = (best['px'] - CROP // 2, best['py'] - CROP // 2, best['px'] + CROP // 2, best['py'] + CROP // 2)
            cuts = [Image.open(os.path.join(folder, '..', '..', '..', got[m]['file'])).convert('RGB').crop(box).resize((CROP * 4, CROP * 4), Image.NEAREST) for m in ('painted', 'standin')]
            refs = [approved('FX4-3', 'on', m) for m in (1, 2)]
            f4 = GAME_BODY_L * s['pxPerL'] / BODY_PX * 4
            big = [r.resize((round(r.width * f4), round(r.height * f4)), Image.LANCZOS) for r in refs]
            label = (f"Who draws what at one death, in the level at 400 percent (wide window, {source}; a merge of this branch and the bodies' {rev}, "
                     f"made for this still and pushed nowhere), tick {s['tick']}, {s['tick'] - best['tick']} ticks after the death at the middle. "
                     f"1: the bodies' falling clip (Q3) under the painted effects (Q7). 2: the same with the scene's stand-in in the effects' place, "
                     f"so the falling bodies show. 3 and 4: approved FX4-3, moments 1 and 2, its Boar Raider as tall as the game's, at 400 percent.")
            split.append(labelled(label, cuts + big))
    stacked(split, 'Who draws what at a death in the level at 400 percent beside FX4-3')

if __name__ == '__main__':
    main()
