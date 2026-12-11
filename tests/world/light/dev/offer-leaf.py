#!/usr/bin/env python3
"""AN OFFER OF THE LIGHT BESIDE THE GAME AS IT IS AND THE LOOK AS IT STANDS, with the one method's figures under each
(the lead's fb48: the effects painter's assets-src/fx-flare/flash_guide.py) and, by the lead's fb45, a film of it.
  python3 tests/world/light/dev/offer-leaf.py <film: light-film.mjs --ways ... --offers ...> --ways <way>=<the tool's word>,...
     --record <the tool's record of those words> --index <i> --close x,y,w,h --name <the leaf's name> [--see <file>] [--films]
Three ways of the film: for each the whole window at the film's step of index <i>, the same cut closer, the look's own
lines as the page said them, and the tool's figures of that word from its record. This file counts nothing.
--films: the three side by side, the game's own px about the view's middle, at the rules' speed and at a quarter."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, OUT, PAPER, INK, font, fit  # noqa: E402

PANEL, CRF = 640, {1: '27', 4: '31'}   # a film's panel in px of the game; x264's own measure of pressing
SAID = {'today': 'THE GAME AS IT IS (no light)', 'eased': 'THE LIGHT AS THE LOOK STANDS (rule 28)'}


def arg(name, default=None):
    a = sys.argv[1:]
    return a[a.index(name) + 1] if name in a else default


def main():
    d = sys.argv[1]
    facts = json.load(open(os.path.join(d, 'FACTS.json')))
    ways = [p.split('=') for p in arg('--ways').split(',')]
    record = json.load(open(arg('--record')))
    index, close, name, seen = int(arg('--index')), [int(v) for v in arg('--close').split(',')], arg('--name'), arg('--see')
    hz = record['terms']['stepsInASecond_byName_sim_step_hz']
    steps = [f['step'] for f in facts['ways'][ways[0][0]]['frames']]
    said = {'made': 'python3 tests/world/light/dev/offer-leaf.py ' + ' '.join(sys.argv[1:]), 'film': facts['made'], 'ride': facts['ride'], 'steps': [steps[0], steps[-1]],
            'window': [facts['width'], facts['height']], 'drawing': facts['drawing'], 'theToolsRecord': arg('--record'), 'ways': {}, 'pages': [],
            'label': "The figures are the effects painter's tool's, from its record, MEASURED on a film of PNGs of the same ride and steps; the pictures here are JPEGs of a second film of them."}

    def label(way):
        return SAID.get(way) or 'AN OFFER: ' + way.replace('film-way-', '').replace('-', ' ')

    whole, closer = [], []
    for way, word in ways:
        lk, m = facts['ways'][way].get('look') or {}, record['words'][word]
        p, c = m['byThePlace'], m['atCoarserBlocks']['20 css px']
        safe = record['terms']['safeAreaCssPx2'] * (p['thatWithinOneField_px'] / max(1, p['thatWithinOneField_cssPx2']))
        said['ways'][way] = {'word': word, 'look': {k: lk.get(k) for k in ('ambient', 'weapon', 'most', 'ease', 'glow')}, 'byThePlace': p, 'at20CssPx': c,
                             'largeTransitions': m['byTheMoment']['largeTransitions'], 'overTheGuidesBar': m['overTheGuidesBar']}
        im = Image.open(os.path.join(d, facts['ways'][way]['frames'][index]['file'])).convert('RGB')
        look = 'no light is laid' if way == 'today' else f"ambient {lk.get('ambient')}, weapon gain {lk.get('weapon', {}).get('gain')}, most {lk.get('most')}, ease {json.dumps(lk.get('ease'))}"
        whole.append((label(way), fit(im), [look,
                      f"THE ONE METHOD, by the place: {p['pxOfBlocksOverThreeFlashes_inOneAndTheSameSecond']:,} px over the window in one second; {p['shareOfTheSafeArea']} of the safe area in one field at "
                      f"blocks of 10 CSS px, {round(c['withinOneField_px'] / safe, 3)} at 20 CSS px; large transitions {m['byTheMoment']['largeTransitions']}"]))
        closer.append((label(way), fit(im.crop((close[0], close[1], close[0] + close[2], close[1] + close[3]))), ['']))
    page = Page(f'Dusk Knight, working: {name} (the light and the grade, P6)')
    page.text(f"One stored ride ({facts['ride']}), steps {steps[0]} to {steps[-1]}, the window {facts['width']}x{facts['height']}, drawn by {facts['drawing']}, my dev page; the pictures are of step "
              f"{steps[index]}. The figures under each are the ONE METHOD's (the lead's fb48 and fx99: the effects painter's tool and terms): the area of the blocks that flash more than three times in one "
              "second, in one field of the guide, as a share of the guide's safe area (over 1 is over its bar). The guide's bar is no rule of this game (fx99). AN OFFER is of this seat, in no land's "
              "look: no setting of src/core/look/index.ts is moved by this leaf, and nothing here is offered for a round.")
    page.row(whole)
    page.text(f'THE SAME PICTURES, CLOSER: {close[2]}x{close[3]} px of the window from ({close[0]}, {close[1]}).', 16, True)
    page.row(closer)
    page.text('WHAT I SEE, not a ruling: ' + (open(seen).read().strip() if seen else 'NOT LOOKED AT YET.'))
    for old in os.listdir(OUT):
        if old.startswith(f'Dusk Knight - Working - {name} - ') or (('--films' in sys.argv) and old.startswith(f'Dusk Knight - Working - {name}, a film ')): os.remove(os.path.join(OUT, old))
    page.save(f'Dusk Knight - Working - {name}', said)
    if '--films' in sys.argv:
        pw = ph = PANEL
        px, py = (facts['width'] - pw) // 2, (facts['height'] - ph) // 2
        head, tmp = 36, os.path.join(d, 'side')
        os.makedirs(tmp, exist_ok=True)
        for i in range(len(steps)):
            im = Image.new('RGB', (pw * len(ways), ph + head), PAPER)
            dr = ImageDraw.Draw(im)
            for j, (way, _) in enumerate(ways):
                im.paste(Image.open(os.path.join(d, facts['ways'][way]['frames'][i]['file'])).convert('RGB').crop((px, py, px + pw, py + ph)), (j * pw, head))
                room, size = pw - 16 - (160 if j == len(ways) - 1 else 0), 18   # the last panel's head holds the step's stamp too
                while size > 10 and dr.textlength(label(way), font=font(size, True)) > room: size -= 1
                dr.text((j * pw + 8, 8 + (18 - size) // 2), label(way), font=font(size, True), fill=INK)
            dr.text((pw * len(ways) - 150, 8), f'step {steps[i]}', font=font(18), fill=INK)
            im.save(os.path.join(tmp, f's-{i:05d}.jpg'), 'JPEG', quality=95, subsampling=0)
        said['films'] = []
        for words, slow in (('at the rules own speed', 1), ('at a quarter of the speed', 4)):
            rate = hz // slow
            out = os.path.join(OUT, f'Dusk Knight - Working - {name}, a film {words} - {pw * len(ways)}x{ph + head}.mp4')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(rate), '-i', os.path.join(tmp, 's-%05d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF[slow], '-pix_fmt', 'yuv420p', '-r', str(rate), out], check=True)
            said['films'].append({'file': os.path.basename(out), 'bytes': os.path.getsize(out), 'picturesASecond': rate, 'pictures': len(steps)})
            print(os.path.basename(out), os.path.getsize(out))
        for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
        os.rmdir(tmp)
    json.dump(said, open(os.path.join(OUT, f'offer-leaf, {name}.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
