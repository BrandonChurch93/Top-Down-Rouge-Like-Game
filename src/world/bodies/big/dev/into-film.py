"""A film of a giant's added attack's recovery into its opening at play, BEFORE beside AFTER.

    python3 src/world/bodies/big/dev/into-film.py <before> <after> <part folder> "<body's name>" "<what the film shows>" "<main>" "<a word on the ride's tree>"

Each of the two is the --out of `still.mjs --replay <ride> --fight <n> --moment recovery:<attack> --clip <s>
--clip-box <box> --interface off --pack <pack> [--as-before on]`: the game's own frames of one stretch of one ride,
cut in the page to a box round the body at 100 percent, with FACTS-fight<n>.json (the step of each frame, what the
rules said, the key the body's code named). BEFORE is asked with `--as-before on` (dev.ts, before: the page hands
the game's painter the body WITH NO COUNT NAMED, as it was drawn before src/world/bodies/big/big.ts,
BigClips.openInto, was named); AFTER is the tree as it is. The two must be of one ride, one pack, one first step,
one box and one length, or this stops. ONE TREE: the rules, the ride and every other pixel are the same.

Laid: before on the left, after on the right, no pixel of a frame changed or scaled; under each frame the step,
the rules' word and the key named in it. Written under <part folder>/proof/: the film (H.264, the frames a second
of the clip) and into-film.json (its bytes and sha256, the two sources with their facts, the count of frames by
the key named, before and after, and the frames in which the two name another key). Reads no clock and no random
number; types no number of the game.
"""
import hashlib, json, os, subprocess, sys
from collections import Counter
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..')) if os.path.basename(HERE) == 'dev' else '/tmp/wt'
MOST = 3_000_000   # the lead's rule: a proof file of no more bytes than this
INK, PAPER, RULE, DIM = (236, 232, 222), (24, 22, 26), (90, 84, 96), (170, 164, 176)


def tree():
    git = lambda *a: subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    dirty = [l for l in git('status', '--porcelain', '--', 'src', 'assets-src').splitlines() if '/proof/' not in l]
    return f"{git('rev-parse', 'HEAD')}, {len(dirty)} uncommitted file(s) of src/ or assets-src/"


def facts_of(folder):
    names = [n for n in os.listdir(os.path.join(ROOT, folder)) if n.startswith('FACTS-') and n.endswith('.json')]
    if len(names) != 1:
        sys.exit(f'{folder}: one FACTS file is asked, {len(names)} stand')
    whole = json.load(open(os.path.join(ROOT, folder, names[0])))
    clip = [s for s in whole['stills'] if 'clip' in s]
    if len(clip) != 1:
        sys.exit(f'{folder}: one clip is asked, {len(clip)} stand')
    return whole, clip[0]


def said_at(clip, i):
    now = ''
    for p in clip['phases']:
        if p['frame'] <= i:
            now = p['now'].strip()
    return now


def fit(draw, text, font, width):
    if draw.textlength(text, font=font) > width:
        sys.exit(f'a line is wider than its place ({int(draw.textlength(text, font=font))} of {width} px): {text}')
    return text


def main():
    v = sys.argv
    if len(v) != 8:
        sys.exit(__doc__)
    before, after = v[1:3]
    part, body, what, main_text, ride_word = v[3:8]
    four = [facts_of(f) for f in (before, after)]
    first = four[0][1]
    if not four[0][0].get('asBefore') or four[1][0].get('asBefore'):
        sys.exit('the first clip must be of --as-before on and the second not (the facts, asBefore)')
    tree_before, tree_after = 'the same tree, the body with no count named: dev.ts, before', 'the tree as it is'
    for (whole, clip), folder in zip(four, (before, after)):
        for name in ('fromStep', 'frames', 'perSecond', 'box', 'window', 'width', 'height', 'interface'):
            if clip[name] != first[name]:
                sys.exit(f'{folder}: {name} is {clip[name]}, the first clip\'s {first[name]}')
        if whole['replay'] != four[0][0]['replay'] or whole['pack'] != four[0][0]['pack']:
            sys.exit(f'{folder}: another ride or another pack than the first clip\'s')
        if clip['boxes'] != first['boxes']:
            sys.exit(f'{folder}: the boxes are not the first clip\'s (another place of the body: another ride)')
    if four[0][1]['calm'] != four[1][1]['calm']:
        sys.exit('the two clips are not under the same words of Reduce Motion and Flashing (the clip\'s facts, calm)')
    if [p for p in four[0][1]['phases']] != [p for p in four[1][1]['phases']]:
        sys.exit('the rules do not say the same in the two clips: another ride')
    n, per, w, h = first['frames'], first['perSecond'], first['box']['w'], first['box']['h']
    ride = json.load(open(os.path.join(ROOT, four[0][0]['replay'])))
    pack = 'the committed pack (public/assets)' if four[0][0]['pack'] == 'public/assets' else f"the pack {four[0][0]['pack']}"

    big, small = ImageFont.load_default(size=22), ImageFont.load_default(size=17)
    head, label, foot, gap = 64, 34, 84, 2
    width, height = 2 * w + gap, head + label + h + label + foot
    width, height = width + width % 2, height + height % 2
    y_play = head + label

    def frame_of(folder, i):
        im = Image.open(os.path.join(ROOT, folder, 'clip', f'{i:04d}.png')).convert('RGB')
        if im.size != (w, h):
            sys.exit(f'{folder}: frame {i} is {im.size}, the box {w}x{h}')
        return im

    def line(clip, i):
        key = clip['keys'][i]['key']
        return f"step {clip['fromStep'] + i + 1}: {said_at(clip, i) or 'no word'}: {key or 'not painted'}"

    # what never changes through the film
    base = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(base)
    d.text((12, 6), fit(d, f'Dusk Knight - Work In Progress - {body}: {what}', big, width - 24), font=big, fill=INK)
    d.text((12, 36), fit(d, f"{first['window']} window, the game's own frames at 100 percent, cut to a box round him; {n} frames at {per} a second; {os.path.basename(four[0][0]['replay'])}", small, width - 24), font=small, fill=DIM)
    d.text((12, head + 6), fit(d, f'BEFORE ({tree_before})', small, w - 24), font=small, fill=INK)
    d.text((w + gap + 12, head + 6), fit(d, f'AFTER ({tree_after})', small, w - 24), font=small, fill=INK)
    d.text((12, height - foot + 6), fit(d, f"the ride: {ride['start']['level']}, {ride['steps']} steps, {ride_word}", small, width - 24), font=small, fill=DIM)
    d.text((12, height - foot + 30), fit(d, f'{pack}; main {main_text}', small, width - 24), font=small, fill=DIM)
    d.text((12, height - foot + 54), fit(d, 'under each frame: the step, what the rules said, the key the body\'s own code named for the item its painter was handed', small, width - 24), font=small, fill=DIM)
    d.line([(w, head), (w, head + label + h + label)], fill=RULE, width=gap)

    out_dir = os.path.join(ROOT, 'assets-src', part, 'proof')
    os.makedirs(out_dir, exist_ok=True)
    name = f'Dusk Knight - Work In Progress - {body}, {what} - {width}x{height}.mp4'
    path = os.path.join(out_dir, name)
    # the frames once, without loss, to a file beside the clips (not committed); then the film at the finest setting whose bytes fit
    whole_file = os.path.join(ROOT, before, 'film-without-loss.mkv')
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{width}x{height}', '-r', str(per), '-i', '-',
                           '-c:v', 'libx264rgb', '-preset', 'ultrafast', '-qp', '0', whole_file], stdin=subprocess.PIPE)
    for i in range(n):
        im = base.copy()
        dd = ImageDraw.Draw(im)
        im.paste(frame_of(before, i), (0, y_play))
        im.paste(frame_of(after, i), (w + gap, y_play))
        dd.text((12, y_play + h + 6), fit(dd, line(four[0][1], i), small, w - 24), font=small, fill=INK)
        dd.text((w + gap + 12, y_play + h + 6), fit(dd, line(four[1][1], i), small, w - 24), font=small, fill=INK)
        ff.stdin.write(im.tobytes())
    ff.stdin.close()
    if ff.wait() != 0:
        sys.exit('ffmpeg did not write the frames')
    size, fineness = MOST + 1, None
    for crf in range(14, 34, 2):
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', whole_file, '-c:v', 'libx264', '-preset', 'slow', '-crf', str(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path], check=True)
        size, fineness = os.path.getsize(path), crf
        if size <= MOST:
            break
    os.remove(whole_file)
    if size > MOST:
        sys.exit(f'{name}: {size} bytes at the coarsest setting tried, more than {MOST}')
    count = lambda clip: dict(sorted(Counter(k['key'] or 'not painted' for k in clip['keys']).items()))
    other = [i for i in range(n) if four[0][1]['keys'][i]['key'] != four[1][1]['keys'][i]['key']]
    json.dump({'film': name, 'bytes': size, 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'width': width, 'height': height, 'frames': n, 'perSecond': per, 'coding': f'H.264, yuv420p, crf {fineness}',
               'main': main_text, 'ride': {'file': four[0][0]['replay'], 'level': ride['start']['level'], 'seed': ride['seed'], 'buildCommit': ride['buildCommit'], 'steps': ride['steps'], 'said': ride_word}, 'pack': four[0][0]['pack'],
               'fromStep': first['fromStep'], 'box': first['box'], 'phases': first['phases'],
               'before': {'tree': tree_before, 'clip': before, 'calm': four[0][1]['calm'], 'framesByTheKeyNamed': count(four[0][1])},
               'after': {'tree': tree_after, 'clip': after, 'calm': four[1][1]['calm'], 'framesByTheKeyNamed': count(four[1][1])},
               'framesInWhichTheTwoNameAnotherKey': {'count': len(other), 'first': other[0] if other else None, 'last': other[-1] if other else None},
               'treeOfTheFilm': tree()},
              open(os.path.join(out_dir, f"into-film-{part.replace('body-', '')}.json"), 'w'), indent=1)
    print(f'{name}: {size} bytes; {width}x{height}; {n} frames at {per} a second; crf {fineness}; the two name another key in {len(other)} frames ({other[0] if other else None} to {other[-1] if other else None})')


if __name__ == '__main__':
    main()
