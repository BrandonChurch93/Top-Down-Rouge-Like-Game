"""THE STATUS LINE ON THE THREE PAGES THAT WROTE THE WITHDRAWN SENTENCE (work/OWED.md, row O2083).

Three scripts of the floors drew a sentence at a page's foot that the lead withdrew; since 5c3ea6fb each draws the
status line in its place, which is longer. Each draws it as ONE line that is not wrapped, so a line longer than
the page would be cut at the page's right edge. This script MEASURES, with each script's own type and size, how
long the line is against the room of the script's own page (the page's width less its two margins), draws the
line on a strip as wide as each page (so that it is seen as it will lie), and writes what it measured into
proof/status-line-fit.json with the sha256 of each script as it was read: tests/world/floors/status-line.test.ts
holds the fit and that no script changed since the measure.

    python3 assets-src/floor-la1/status_line.py            the record and the strip
    python3 assets-src/floor-la1/status_line.py --check    writes nothing; exit 1 where the record is not the measure

No sheet is made again here: the three pages committed keep the words of their day; the next run of each script
draws the line measured here. No clock, no random number. Needs Python 3 with Pillow.
"""
import hashlib, json, os, re, sys
sys.dont_write_bytecode = True
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
LINE = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, "
        "listed on a store or given a copyright line before Brandon's word in writing.")
RECORD = os.path.join(HERE, 'proof', 'status-line-fit.json')
STRIP = 'Dusk Knight - Working - The status line as the three pages of row O2083 draw it, each at its own width - {w}x{h}.jpg'
PAPER, INK, DIM, EDGE = (244, 240, 230), (24, 22, 20), (96, 90, 84), (176, 48, 40)
PLAIN = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def text_of(rel):
    with open(os.path.join(ROOT, rel), 'rb') as f: raw = f.read()
    return raw.decode('utf8'), hashlib.sha256(raw).hexdigest()


def one(pattern, text, rel):
    """The one place of a script that a pattern names: the script is read, not trusted."""
    found = re.findall(pattern, text, re.M)
    if len(found) != 1: raise SystemExit(f'status line: {rel} holds {len(found)} places of /{pattern}/, not one: read the script and mend this measure')
    return found[0]


def pages():
    """Each page: its script, its width, its margin, the type and size its line is drawn with: read from the script."""
    out = []
    # proof_lay.py: three columns of the cut's width and a gap, a margin each side; the line in f_small.
    rel = 'assets-src/floor-la1/proof_lay.py'; t, sha = text_of(rel)
    pad, gap = (int(v) for v in one(r'^PAD = (\d+); GAP = (\d+);', t, rel))
    cut_w = int(one(r'^CROP = \((\d+), \d+\)', t, rel))
    one(r'^    width = PAD \+ 3 \* col_w - GAP \+ PAD;', t, rel); one(r'^    cw, ch = CROP; col_w = cw \+ GAP$', t, rel)
    size = int(one(r'f_title, f_text, f_small = font\(\d+\), font\(\d+\), font\((\d+)\)', t, rel))
    one(r"^    d\.text\(\(PAD, foot \+ 60\), 'Generated pictures are in the game .*', font=f_small, fill=\w+\)$", t, rel)
    out.append(dict(script=rel, sha256=sha, width=pad + 3 * (cut_w + gap) - gap + pad, margin=pad, font=PLAIN, size=size, at='the foot, its fourth line'))
    # proof_crowd.py: the page is never narrower than a least width; the line is the head's last, in the size written beside it.
    rel = 'assets-src/floor-la1/proof_crowd.py'; t, sha = text_of(rel)
    least = int(one(r'^    width = max\(width, (\d+)\)$', t, rel))
    pad = int(one(r'^    pad, gap = (\d+), \d+$', t, rel))
    size = int(one(r"^        \('Generated pictures are in the game .*', (\d+)\),$", t, rel))
    one(r'^        d\.text\(\(pad, y\), text, fill=INK, font=font\(size\)\); y \+= size \+ 7$', t, rel)
    out.append(dict(script=rel, sha256=sha, width=least, margin=pad, font=PLAIN, size=size, at='the head, its last line (the least width the page can have)'))
    # walls-la1/proof.py: a page of a set width; the line in bold at the foot.
    rel = 'assets-src/walls-la1/proof.py'; t, sha = text_of(rel)
    w, pad = (int(v) for v in one(r'^    W, pad, margin = (\d+), (\d+), \d+$', t, rel))
    size = int(one(r'^    d\.text\(\(pad, y\), CLOSING, font=font\((\d+), True\), fill=INK\); y \+= \d+$', t, rel))
    one(r"^CLOSING = 'Generated pictures are in the game .*'$", t, rel)
    out.append(dict(script=rel, sha256=sha, width=w, margin=pad, font=BOLD, size=size, at='the foot, the closing line'))
    for p in out:
        if LINE not in text_of(p['script'])[0].replace("\\'", "'"): raise SystemExit(f"status line: {p['script']} does not hold the line word for word")
        p['room_px'] = p['width'] - 2 * p['margin']
        p['line_px'] = round(ImageFont.truetype(p['font'], p['size']).getlength(LINE), 2)
        p['fits'] = p['line_px'] <= p['room_px']
        p['font'] = os.path.basename(p['font'])
    return out


def strip(found):
    """The line as each page draws it, on a strip as wide as the page, a red rule at the page's right margin."""
    small = ImageFont.truetype(PLAIN, 13)
    bands = []
    for p in found:
        f = ImageFont.truetype(os.path.join(os.path.dirname(PLAIN), p['font']), p['size'])
        h = 20 + 18 + p['size'] + 16
        band = Image.new('RGB', (p['width'], h), PAPER); d = ImageDraw.Draw(band)
        d.text((p['margin'], 8), f"{p['script']}: a page {p['width']} px wide, {p['at']}; {p['font']} at {p['size']} px. The line is {p['line_px']} px long; the room is {p['room_px']} px.", font=small, fill=DIM)
        d.text((p['margin'], 30), LINE, font=f, fill=INK)
        d.line([(p['width'] - p['margin'], 0), (p['width'] - p['margin'], h)], fill=EDGE, width=1)
        d.line([(0, h - 1), (p['width'], h - 1)], fill=DIM, width=1)
        bands.append(band)
    sheet = Image.new('RGB', (max(b.width for b in bands), sum(b.height for b in bands)), (255, 255, 255))
    y = 0
    for b in bands: sheet.paste(b, (0, y)); y += b.height
    return sheet


def main():
    found = pages()
    record = json.dumps({'made': 'python3 assets-src/floor-la1/status_line.py', 'line': LINE, 'pages': found}, indent=1) + '\n'
    for p in found: print(f"status line: {p['script']}: {p['line_px']} px of {p['room_px']} px: {'FITS' if p['fits'] else 'RUNS PAST THE PAGE'}")
    if '--check' in sys.argv:
        same = os.path.exists(RECORD) and open(RECORD).read() == record
        print('status line: the record is the measure' if same else 'status line: the record is NOT the measure: run without --check')
        sys.exit(0 if same and all(p['fits'] for p in found) else 1)
    if not all(p['fits'] for p in found): sys.exit(1)
    sheet = strip(found)
    proof = os.path.join(HERE, 'proof')
    for old in os.listdir(proof):
        if old.startswith(STRIP.split('{')[0]): os.remove(os.path.join(proof, old))
    name = STRIP.format(w=sheet.width, h=sheet.height)
    sheet.save(os.path.join(proof, name), 'JPEG', quality=92)
    with open(RECORD, 'w') as f: f.write(record)
    print(f'status line: wrote proof/{name} and proof/{os.path.basename(RECORD)}')


if __name__ == '__main__':
    main()
