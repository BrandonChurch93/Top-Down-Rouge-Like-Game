"""A film of a big body walking under hits, BEFORE a change beside AFTER it, with Reduce Motion's row as a still.

    python3 src/world/bodies/big/dev/flinch-film.py <before> <after> <before under Reduce Motion> <after under Reduce Motion> <still frame> <part folder> "<body's name>" "<what the film shows>" "<main>" "<before tree>" "<after tree>" "<a word on the ride's tree>"

Each of the four is the --out of `still.mjs --replay <ride> --fight <n> --moment <m> --clip <s> --clip-box <box>
--interface off --pack committed [--reduce-motion on]`: the game's own frames of one stretch of one ride, cut in the
page to a box round the body at 100 percent, with FACTS-fight<n>.json (the step of each frame, what the rules said,
the key the body's code named, whether the game held Reduce Motion). The four must be of one ride, one first step,
one box and one length, or this stops.

Laid: the upper row plays (before on the left, after on the right, no pixel of a frame changed or scaled), under
each frame the step, the rules' word and the key named in it; the lower row is ONE frame of the same stretch under
Reduce Motion, before and after, held still for the whole film. Written under <part folder>/proof/: the film
(H.264, the frames a second of the clip) and flinch-film.json (its bytes and sha256, the four sources with their
facts, the count of frames by the clip of the key named, before and after). Reads no clock and no random number;
types no number of the game.
"""
import hashlib, json, os, subprocess, sys
from collections import Counter
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..')) if os.path.basename(HERE) == 'dev' else '/tmp/wt'
MOST = 3_000_000   # the lead's rule: a proof file of no more bytes than this
INK, PAPER, RULE, DIM = (236, 232, 222), (24, 22, 26), (90, 84, 96), (170, 164, 176)


def clip_of(key):
    if not key:
        return 'not painted'
    cut = key.rfind('-')
    return key[:cut] if cut > 0 and key[cut + 1:].isdigit() else key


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
    if len(v) != 13:
        sys.exit(__doc__)
    before, after, calm_before, calm_after = v[1:5]
    still, part, body, what, main_text, tree_before, tree_after, ride_word = int(v[5]), v[6], v[7], v[8], v[9], v[10], v[11], v[12]
    four = [facts_of(f) for f in (before, after, calm_before, calm_after)]
    first = four[0][1]
    for (whole, clip), folder in zip(four, (before, after, calm_before, calm_after)):
        for name in ('fromStep', 'frames', 'perSecond', 'box', 'window', 'width', 'height', 'interface'):
            if clip[name] != first[name]:
                sys.exit(f'{folder}: {name} is {clip[name]}, the first clip\'s {first[name]}')
        if whole['replay'] != four[0][0]['replay'] or whole['pack'] != four[0][0]['pack']:
            sys.exit(f'{folder}: another ride or another pack than the first clip\'s')
        if clip['boxes'] != first['boxes']:
            sys.exit(f'{folder}: the boxes are not the first clip\'s (another place of the body: another ride)')
    if four[0][1]['calm']['reduceMotion'] or four[1][1]['calm']['reduceMotion'] or not four[2][1]['calm']['reduceMotion'] or not four[3][1]['calm']['reduceMotion']:
        sys.exit('the first two clips must be drawn with motion and the last two under Reduce Motion (the clip\'s facts, calm)')
    n, per, w, h = first['frames'], first['perSecond'], first['box']['w'], first['box']['h']
    if not 0 <= still < n:
        sys.exit(f'the still frame {still} is not one of the {n}')
    ride = json.load(open(os.path.join(ROOT, four[0][0]['replay'])))
    pack = 'the committed pack (public/assets)' if four[0][0]['pack'] == 'public/assets' else f"the pack {four[0][0]['pack']}"

    big, small = ImageFont.load_default(size=22), ImageFont.load_default(size=17)
    head, label, foot, gap = 64, 34, 84, 2
    width, height = 2 * w + gap, head + label + h + label + label + h + label + foot
    width, height = width + width % 2, height + height % 2
    y_play, y_still = head + label, head + label + h + label + label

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
    calm = four[2][1]['calm']
    told = f"UNDER REDUCE MOTION, ONE FRAME HELD STILL (the game held Reduce Motion on, flashing {calm['flashing']}): before on the left, after on the right"
    d.text((12, y_still - label + 6), fit(d, told, small, width - 24), font=small, fill=INK)
    base.paste(frame_of(calm_before, still), (0, y_still))
    base.paste(frame_of(calm_after, still), (w + gap, y_still))
    d.text((12, y_still + h + 6), fit(d, line(four[2][1], still), small, w - 24), font=small, fill=INK)
    d.text((w + gap + 12, y_still + h + 6), fit(d, line(four[3][1], still), small, w - 24), font=small, fill=INK)
    d.text((12, height - foot + 6), fit(d, f"the ride: {ride['start']['level']}, {ride['steps']} steps, {ride_word}", small, width - 24), font=small, fill=DIM)
    d.text((12, height - foot + 30), fit(d, f'{pack}; main {main_text}', small, width - 24), font=small, fill=DIM)
    d.text((12, height - foot + 54), fit(d, 'under each frame: the step, what the rules said, the key the body\'s own code named for the item its painter was handed', small, width - 24), font=small, fill=DIM)
    for top in (head, y_still):
        d.line([(w, top), (w, top + (label if top == head else 0) + h + label)], fill=RULE, width=gap)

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
    count = lambda clip: dict(sorted(Counter(clip_of(k['key']) for k in clip['keys']).items()))
    json.dump({'film': name, 'bytes': size, 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'width': width, 'height': height, 'frames': n, 'perSecond': per, 'coding': f'H.264, yuv420p, crf {fineness}',
               'main': main_text, 'ride': {'file': four[0][0]['replay'], 'level': ride['start']['level'], 'seed': ride['seed'], 'buildCommit': ride['buildCommit'], 'steps': ride['steps'], 'said': ride_word}, 'pack': four[0][0]['pack'],
               'fromStep': first['fromStep'], 'box': first['box'], 'stillFrame': still,
               'before': {'tree': tree_before, 'clip': before, 'calm': four[0][1]['calm'], 'framesByTheClipOfTheKeyNamed': count(four[0][1])},
               'after': {'tree': tree_after, 'clip': after, 'calm': four[1][1]['calm'], 'framesByTheClipOfTheKeyNamed': count(four[1][1])},
               'beforeUnderReduceMotion': {'tree': tree_before, 'clip': calm_before, 'calm': four[2][1]['calm'], 'key': four[2][1]['keys'][still]['key']},
               'afterUnderReduceMotion': {'tree': tree_after, 'clip': calm_after, 'calm': four[3][1]['calm'], 'key': four[3][1]['keys'][still]['key']}},
              open(os.path.join(out_dir, 'flinch-film.json'), 'w'), indent=1)
    print(f'{name}: {size} bytes; {width}x{height}; {n} frames at {per} a second; crf {fineness}')


if __name__ == '__main__':
    main()
