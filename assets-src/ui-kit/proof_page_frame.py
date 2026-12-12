#!/usr/bin/env python3
"""The sheets of the page frame, whole and written as strips (KIT 180; the lead's kt89 of Dec 12, 2026, 6:11 AM MT:
"a sheet first: each of the two pictures before and after where the game draws it, in the four windows at true
size, with the peak beside it; I rule on the sheet").

    python3 assets-src/ui-kit/proof_page_frame.py <stills before> <stills after> <rows file> <log of the run after> <peak before> <peak after> [<what the tree was>]

<stills before>: the stills of `node tests/world/kit/stills.mjs --source <moments> --out <folder>`: the register as it
stands, the two pictures whole. <stills after>: the stills of the same moments by `--source --rows <rows file>`:
the game's own painter with the two rows answered to the page as `strips` (kit/REQUESTS.md R210 line 1; the word
of src/ui/kit-register.ts as it stands) and their files answered with the packs the rows file names.
<log of the run after>: what that run printed. THE SCRIPT REFUSES unless its line says the files were answered
from the trial's bytes at least once: without it the two stills would be one drawing twice and prove nothing.
<peak before>, <peak after>: the peak of the pictures' memory in MB by src/app/doorways/picture-memory.mjs on the
tree's public/ and on a copy of it that holds the two packs (the figures are that tool's, handed in; none is typed here).

Every px of the two stills is compared BEFORE a sheet is written, and the count, the largest difference of 255
and the box of what differs stand in the caption; where px differ, a third panel marks them at true size.
A window whose layout names no page frame says so. Nothing is drawn by hand: each still is pasted at 100 in 100,
the captions are the only letters. Writes assets-src/ui-kit/proof/Dusk Knight - the page frame whole and as
strips, <screen> <moment> at <window>, not approved - WxH.webp (a WebP is not to the pixel: read a colour off
the still, not off the sheet). Not a test; a sheet rides in no round.
"""
import json, os, re, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
BEFORE, AFTER, ROWS, LOG, PEAK_BEFORE, PEAK_AFTER = sys.argv[1:7]
TREE = sys.argv[7] if len(sys.argv) > 7 else ''
WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
CHANNELS = 4  # the bytes a decoded px holds, as the ledger counts a picture (width x height x 4)
MB = 1e6
GAP, GROUND, EDGE, LEAD = 16, (24, 24, 28), 12, 34
MARK, CLEAR = (255, 255, 255), (0, 0, 0)
HEAVIEST, QUALITIES = 2_900_000, (92, 88, 84, 80, 74, 68)
FONT = ImageFont.truetype(os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf'), 26)


def lines_of(caption, width):
    """The caption broken at its spaces so that no line is wider than the picture under it."""
    lines, line = [], ''
    for word in caption.split(' '):
        longer = (line + ' ' + word).strip()
        if line and FONT.getlength(longer) > width - 2 * EDGE:
            lines.append(line)
            line = word
        else:
            line = longer
    return lines + [line]


def band(captions, width):
    """A band of captions, one under another, as wide as the sheet."""
    lines = [l for c in captions for l in lines_of(c, width) + ['']][:-1]
    out = Image.new('RGB', (width, 2 * EDGE + LEAD * len(lines)), GROUND)
    draw = ImageDraw.Draw(out)
    for k, line in enumerate(lines):
        draw.text((EDGE, EDGE + LEAD * k), line, font=FONT, fill=(236, 230, 214))
    return out


def stack(pieces, across):
    """Pieces side by side or one under another on the ground, a gap between."""
    w = sum(p.width for p in pieces) + GAP * (len(pieces) - 1) if across else max(p.width for p in pieces)
    h = max(p.height for p in pieces) if across else sum(p.height for p in pieces) + GAP * (len(pieces) - 1)
    out = Image.new('RGB', (w, h), GROUND)
    at = 0
    for p in pieces:
        out.paste(p, (at, 0) if across else (0, at))
        at += (p.width if across else p.height) + GAP
    return out


def main():
    log = open(LOG, encoding='utf8').read()
    said = re.search(r'their files answered (\d+) times from the trial', log)
    if said is None or int(said.group(1)) == 0:
        raise SystemExit('REFUSED: the log of the run after does not say that the files were answered from the trial\'s bytes')
    answered = int(said.group(1))
    register = json.load(open(os.path.join(ROOT, 'public/assets/ui/kit/register.json'), encoding='utf8'))['parts']
    rows = json.load(open(ROWS, encoding='utf8'))['parts']
    whole, packs, told = 0, 0, []
    for name in sorted(rows):
        own = Image.open(os.path.join(ROOT, 'public/assets/ui', register[name]['file']))
        pack = Image.open(rows[name]['from'])
        if list(own.size) != register[name]['size'] or 'strips' not in rows[name] or 'strips' in register[name]:
            raise SystemExit(f'REFUSED: {name} is not a whole picture in the register and a row with strips in the rows file')
        whole += own.width * own.height * CHANNELS
        packs += pack.width * pack.height * CHANNELS
        told.append(f'{register[name]["file"]} {own.width} x {own.height} px whole, its pack {pack.width} x {pack.height} px')
    made = []
    for folder, _dirs, files in sorted(os.walk(BEFORE)):
        for f in sorted(files):
            if not f.endswith('.png'):
                continue
            screen = os.path.relpath(folder, BEFORE)
            other = os.path.join(AFTER, screen, f)
            if not os.path.exists(other):
                raise SystemExit(f'REFUSED: {screen}/{f} has no still after')
            moment, window = f[:-len('.png')].rsplit('_', 1)
            family = json.load(open(os.path.join(folder, f[:-len('.png')] + '.controls.json'), encoding='utf8'))['family']
            layout = open(os.path.join(ROOT, 'src/ui/layouts', screen, f'{moment}_{family}.json'), encoding='utf8').read()
            laid = sum(layout.count(f'"{name}"') for name in rows)
            a, b = Image.open(os.path.join(folder, f)).convert('RGB'), Image.open(other).convert('RGB')
            if a.size != b.size:
                raise SystemExit(f'REFUSED: {screen}/{f} is {a.size} before and {b.size} after')
            # EVERY PX COMPARED, before anything is written.
            diff = ImageChops.difference(a, b)
            most = max(hi for _lo, hi in diff.getextrema())
            mask = None
            if most:
                # (a px differs where any of its three channels does: the grey of a difference can round to nothing)
                r, g, bl = diff.split()
                mask = ImageChops.lighter(ImageChops.lighter(r, g), bl).point(lambda v: 255 if v else 0)
            count = 0 if mask is None else sum(1 for v in mask.getdata() if v)
            box = None if mask is None else mask.getbbox()
            if laid == 0 and count != 0:
                raise SystemExit(f'REFUSED: {screen}/{f} names no page frame and {count} px differ: the two runs are not the same but for the rows')
            what = (f'{count:,} of {a.width * a.height:,} px differ between the two, by at most {most} of 255, inside the box x {box[0]} to {box[2]}, y {box[1]} to {box[3]} (the third panel marks each in white, at true size)'
                    if count else f'0 of {a.width * a.height:,} px differ between the two')
            head = [
                f'THE PAGE FRAME WHOLE AND AS STRIPS, {screen}/{moment} at {WINDOWS[window]}, {a.width} x {a.height} px, each still at 100 in 100. '
                + (f'The layout {moment}_{family}.json names the two pictures {laid} times.' if laid else f'THE LAYOUT OF THIS WINDOW ({moment}_{family}.json) NAMES NO PAGE FRAME: nothing of the two pictures is drawn here.'),
                f'BEFORE: the two pictures whole, as the register holds them ({"; ".join(told)}): {whole / MB:.2f} MB held once decoded. AFTER: the same two written as the strips of their band '
                f'(kit/REQUESTS.md R210 line 1, the word `strips` of src/ui/kit-register.ts as it stands; no new rule): {packs / MB:.2f} MB held. '
                f'THE PEAK of the pictures\' memory by src/app/doorways/picture-memory.mjs: {PEAK_BEFORE} MB before, {PEAK_AFTER} MB after.',
                f'MEASURED by this script before it wrote: {what}. The run after was answered the packs {answered} times.',
                f'The game\'s own painter drew both; the tool answered the two rows to the page, nothing of the game is changed. Working pictures, NOT APPROVED (both rows carry the record\'s status fault). {TREE}'.strip(),
            ]
            upright = a.height > a.width
            panels = [stack([band(['BEFORE: the pictures whole'], a.width), a], False), stack([band(['AFTER: the pictures as strips'], a.width), b], False)]
            if count:
                marked = Image.new('RGB', a.size, CLEAR)
                marked.paste(MARK, mask=mask)
                panels.append(stack([band([f'WHERE THE TWO DIFFER: {count:,} px in white'], a.width), marked], False))
            body = stack(panels, upright)
            sheet = stack([band(head, body.width), body], False)
            name = f'Dusk Knight - the page frame whole and as strips, {screen} {moment} at {window}, not approved - {sheet.width}x{sheet.height}.webp'
            out = os.path.join(HERE, 'proof', name)
            for quality in QUALITIES:
                sheet.save(out, quality=quality, method=6)
                if os.path.getsize(out) <= HEAVIEST:
                    break
            else:
                raise SystemExit(f'REFUSED: {name} weighs {os.path.getsize(out):,} B at the lowest quality')
            made.append(name)
            print(f'{name}: {os.path.getsize(out):,} B, quality {quality}; {what}; the layout names the pictures {laid} times')
    print(f'{len(made)} sheets written; the two pictures {whole / MB:.2f} MB whole, {packs / MB:.2f} MB as packs; the peak {PEAK_BEFORE} MB before, {PEAK_AFTER} MB after')


main()
