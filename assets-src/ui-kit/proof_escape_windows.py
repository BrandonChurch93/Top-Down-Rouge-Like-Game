"""THE LARGER ESCAPE TRACK (KIT 83, KIT 86) IN THE THREE WINDOWS THAT WERE NOT YET SEEN: the computer, the upright
phone and the sideways phone, on the second head of T53 (the lead, Dec 6, 2026, 3:35 PM MT: "The stills of the
other three windows that you owe are made on this head; one line with them"). The iPad's was the proof of KIT 83.

THE STILLS: the game's own page served from the source of the head named, the moment boss_bar/bar_runner_escaping
laid by the composer with the kit's pictures of that head:
  git checkout <the head>
  node tests/world/kit/stills.mjs --source --windows wide,phoneUpright,phoneSideways --out out/work/t53/head2 boss_bar/bar_runner_escaping
  git checkout <the branch>
The sheet shows the boss's name, his bar and the escape strip of each still px for px (the boxes below are the
sheet's own cuts, MINE; no number of the game), and nothing else is drawn on them.

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_escape_windows.py "<the head, in words>"

One state, so nothing is compared. Reads no clock and no random number. Needs Pillow.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_defeat_free import PROOF, ROOT, STATUS, font, wrapped  # noqa: E402

WORK = ROOT / 'out/work/t53/head2/boss_bar'
CUTS = [('wide', 'THE COMPUTER', (500, 90, 1420, 290)),
        ('phoneUpright', 'THE UPRIGHT PHONE', (500, 380, 1179, 640)),
        ('phoneSideways', 'THE SIDEWAYS PHONE', (780, 130, 1780, 410))]


def main(argv):
    if len(argv) != 1: raise SystemExit(__doc__)
    head = argv[0]
    rows = []
    for window, called, box in CUTS:
        path = WORK / f'bar_runner_escaping_{window}.png'
        if not path.exists(): raise SystemExit(f'the still {path.relative_to(ROOT)} is not made')
        im = Image.open(path).convert('RGB')
        rows.append((f'{called}, {im.width} x {im.height}: x {box[0]} to {box[2]}, y {box[1]} to {box[3]} of the still, px for px.', im.crop(box)))
    pad, gap, f_title, f_text = 28, 16, font(30), font(19)
    width = max(im.width for _, im in rows) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    title = 'Dusk Knight: the boss who flees, his name, his bar and the larger escape strip on the computer and the two phones. NOT APPROVED: a working picture.'
    foot = [f'The game\'s own page served from the source of {head}, the moment boss_bar/bar_runner_escaping (node tests/world/kit/stills.mjs --source). The iPad\'s still was the proof of KIT 83. One state: nothing is compared here.', STATUS]
    lines_t = wrapped(probe, title, f_title, width - 2 * pad)
    height = pad + len(lines_t) * 40 + 8
    for words, im in rows: height += len(wrapped(probe, words, f_text, width - 2 * pad)) * 26 + 6 + im.height + gap
    height += sum(len(wrapped(probe, l, f_text, width - 2 * pad)) * 26 + 6 for l in foot) + pad
    out = Image.new('RGB', (width, height), (20, 18, 22))
    d = ImageDraw.Draw(out)
    y = pad
    for line in lines_t: d.text((pad, y), line, font=f_title, fill=(244, 236, 220)); y += 40
    y += 8
    for words, im in rows:
        for line in wrapped(probe, words, f_text, width - 2 * pad): d.text((pad, y), line, font=f_text, fill=(226, 180, 90)); y += 26
        y += 6
        out.paste(im, (pad, y)); y += im.height + gap
    for l in foot:
        for line in wrapped(probe, l, f_text, width - 2 * pad): d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 6
    PROOF.mkdir(exist_ok=True)
    name = f'Dusk Knight - the larger escape strip on the computer, the upright phone and the sideways phone, px for px, not approved, the second head of T53 bb603347 - {width}x{height}.png'
    out.save(PROOF / name, optimize=True)
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B')


if __name__ == '__main__':
    main(sys.argv[1:])
