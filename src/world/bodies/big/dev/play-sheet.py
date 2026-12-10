"""A sheet of stills AT PLAY of one stretch of one ride: the game's own frames of a clip, a few of each word the rules said.

    python3 src/world/bodies/big/dev/play-sheet.py <clip's folder> <part folder> "<body's name>" "<what the sheet shows>" "<main>" "<a word on the ride's tree>"
        [each=<frames of each word of the rules, 3>] [columns=<cells in a row, 6>] [words=<word>,<word>,...]

The folder is the --out of `still.mjs --replay <ride> --fight <n> --moment <phase>:<attack> --clip <s> --clip-box
<box> --interface off --pack <pack>`: the game's own frames of one stretch of one ride, cut in the page to a box
round the body at 100 percent, with FACTS-fight<n>.json (the step of each frame, what the rules said, the key the
body's code named for the item its painter was handed, the side it was drawn to).

Laid: for each stretch of frames in which the rules said one word, in the clip's order, `each` frames spread evenly
over it (its first, its last and those between; a stretch shorter than that, every frame of it); `words=` keeps the
stretches whose word begins with one of those alone. No pixel of a frame is changed or scaled. Under each cell the
frame, the step, the rules' word and the key named. Written under <part folder>/proof/ as a JPEG of quality 92, with
PLAY-<part>-<the sheet's first word>.json beside it (its bytes and sha256, the clip's facts, the frames laid). Reads no
clock and no random number; types no number of the game.
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
MOST = 3_000_000   # the lead's rule: a proof file of no more bytes than this
INK, PAPER, DIM = (236, 232, 222), (24, 22, 26), (170, 164, 176)


def tree():
    git = lambda *a: subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    dirty = [l for l in git('status', '--porcelain', '--', 'src', 'assets-src').splitlines() if '/proof/' not in l]
    return f"{git('rev-parse', 'HEAD')}, {len(dirty)} uncommitted file(s) of src/ or assets-src/"


def cut(draw, text, font, width):
    while draw.textlength(text, font=font) > width:
        text = text[:-1]
    return text


def main():
    more = dict(a.split('=', 1) for a in sys.argv[7:] if '=' in a)
    v = sys.argv[:7]
    if len(v) != 7 or len(more) != len(sys.argv) - 7 or any(k not in ('each', 'columns', 'words') for k in more):
        sys.exit(__doc__)
    folder, part, body, what, main_text, ride_word = v[1:7]
    each, columns = int(more.get('each', 3)), int(more.get('columns', 6))
    names = [n for n in os.listdir(os.path.join(ROOT, folder)) if n.startswith('FACTS-') and n.endswith('.json')]
    if len(names) != 1:
        sys.exit(f'{folder}: one FACTS file is asked, {len(names)} stand')
    whole = json.load(open(os.path.join(ROOT, folder, names[0])))
    clips = [s for s in whole['stills'] if 'clip' in s]
    if len(clips) != 1:
        sys.exit(f'{folder}: one clip is asked, {len(clips)} stand')
    clip = clips[0]
    if whole.get('asBefore'):
        sys.exit(f'{folder}: a clip of --as-before on is no still of the game as it is')
    n, w, h = clip['frames'], clip['box']['w'], clip['box']['h']
    # the stretches: one word of the rules each, in the clip's order
    marks = clip['phases']
    stretches = []
    for k, p in enumerate(marks):
        end = marks[k + 1]['frame'] if k + 1 < len(marks) else n
        stretches.append((p['now'].strip() or 'no word', p['frame'], end))
    if more.get('words'):
        keep = [x.strip() for x in more['words'].split(',')]
        stretches = [s for s in stretches if any(s[0].startswith(x) for x in keep)]
    picks = []
    for word, a, b in stretches:
        span = b - a
        got = list(range(a, b)) if span <= each else sorted({a + round(i * (span - 1) / (each - 1)) for i in range(each)}) if each > 1 else [a + span // 2]
        picks += [(word, i) for i in got]
    if not picks:
        sys.exit('no frame is laid: no stretch of the clip is kept')
    ride = json.load(open(os.path.join(ROOT, whole['replay'])))
    pack = 'the committed pack (public/assets)' if whole['pack'] == 'public/assets' else f"the pack {whole['pack']}"
    big, small = ImageFont.load_default(size=22), ImageFont.load_default(size=17)
    head, label, foot, gap = 64, 34, 132, 2
    columns = min(columns, len(picks))
    rows = -(-len(picks) // columns)
    width, height = columns * w + (columns - 1) * gap, head + rows * (h + label) + foot
    im = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(im)
    d.text((12, 6), cut(d, f'Dusk Knight - Work In Progress - {body}: {what}', big, width - 24), font=big, fill=INK)
    d.text((12, 36), cut(d, f"{clip['window']} window, the game's own frames at 100 percent, cut to a box round him, the interface {'drawn' if clip['interface'] else 'not drawn'}; {len(picks)} frames of a clip of {n} at {clip['perSecond']} a second, from step {clip['fromStep'] + 1}; {each} of each word the rules said", small, width - 24), font=small, fill=DIM)
    laid = []
    for k, (word, i) in enumerate(picks):
        x, y = (k % columns) * (w + gap), head + (k // columns) * (h + label)
        frame = Image.open(os.path.join(ROOT, folder, 'clip', f'{i:04d}.png')).convert('RGB')
        if frame.size != (w, h):
            sys.exit(f'{folder}: frame {i} is {frame.size}, the box {w}x{h}')
        im.paste(frame, (x, y))
        key = clip['keys'][i]
        named = key['key'] if key and key.get('key') else 'not painted'
        d.text((x + 12, y + h + 6), cut(d, f"frame {i}, step {clip['fromStep'] + i + 1}: {word}: {named}", small, w - 24), font=small, fill=INK)
        laid.append({'frame': i, 'step': clip['fromStep'] + i + 1, 'rules': word, 'key': named, 'side': (key or {}).get('side')})
    for k, text in enumerate((f"the ride: {os.path.basename(whole['replay'])}: {ride['start']['level']}, {ride['steps']} steps", ride_word, pack, f'main {main_text}',
                              'under each frame: its place in the clip, the step, what the rules said, the key the body\'s own code named for the item handed')):
        d.text((12, height - foot + 6 + 24 * k), cut(d, text, small, width - 24), font=small, fill=DIM)
    out_dir = os.path.join(ROOT, 'assets-src', part, 'proof')
    os.makedirs(out_dir, exist_ok=True)
    name = f'Dusk Knight - Work In Progress - {body}, {what} - {width}x{height}.jpg'
    path = os.path.join(out_dir, name)
    im.save(path, quality=92)
    size = os.path.getsize(path)
    if size > MOST:
        os.remove(path)
        sys.exit(f'{name}: {size} bytes, more than {MOST}')
    first = what.split()[0].strip(',').lower() if what.split() else 'play'
    json.dump({'sheet': name, 'bytes': size, 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'width': width, 'height': height, 'coding': 'JPEG, quality 92',
               'main': main_text, 'ride': {'file': whole['replay'], 'level': ride['start']['level'], 'seed': ride['seed'], 'buildCommit': ride['buildCommit'], 'steps': ride['steps'], 'said': ride_word},
               'pack': whole['pack'], 'clip': {'folder': folder, 'frames': n, 'perSecond': clip['perSecond'], 'fromStep': clip['fromStep'], 'box': clip['box'], 'interface': clip['interface'], 'calm': clip['calm'], 'phases': clip['phases'], 'stepsTheRulesStood': clip.get('stepsTheRulesStood')},
               'each': each, 'laid': laid, 'treeOfTheSheet': tree()},
              open(os.path.join(out_dir, f"PLAY-{part.replace('body-', '')}-{first}.json"), 'w'), indent=1)
    print(f'{name}: {size} bytes; {len(picks)} frames of {len(stretches)} stretches: {"; ".join(f"{s[0]} {s[1]} to {s[2] - 1}" for s in stretches)}')


if __name__ == '__main__':
    main()
