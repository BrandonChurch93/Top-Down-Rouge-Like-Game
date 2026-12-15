#!/usr/bin/env python3
"""assets-src/floor-la1/proof_merged_slabs.py: TWO SLABS OF THE GROUP paving_a RUN INTO ONE ANOTHER, AS PAINTED: WHERE
THEY LIE IN THE CUT, AND HOW THE RUNNING GAME DREW THEM (row O3346 of the keeper's list; his pick 1634 of Dec 12, 2026,
7:59 PM MT: "does any level's floor of land 1 lay those two slabs where a rider sees them? ... if it shows, the still
comes when the prober's seat is free and the look goes to the lead").

  python3 -B assets-src/floor-la1/proof_merged_slabs.py            the sheet and proof/merged-slabs-sheet.json
  MERGED_SLABS_OUT=<folder>                                        another folder to write to (a trial outside the tree)

WHAT IT MEASURES, by the cut's own measure (pieces.py, part_group, on paving_a.png as it lies): the pale tops of the
group; the LARGEST of them; that this top lies whole in ONE piece; and it ASSERTS that the piece is the one the test
tests/world/floors/merged-slabs-laid.test.ts names (PAIR_PIECE). That the largest top is TWO slabs to the eye is a
LOOK (the floors' builder's, at six times the size), not a measure: the sheet shows it so that it can be looked at.
WHAT IT SHOWS OF THE RUNNING GAME: NO NEW STILL IS MADE. It cuts the whole still of this morning's ride that lies in
proof/ (the paving in the running game, the iPad, LA1.3; proof/paving-game-sheet.json holds its call, its head and
which lots lie wholly in it) at the lots that record names as holding the piece: at the still's own px and enlarged,
each px laid whole. The record's boxes are read, not trusted blindly: a box outside the still stops the script.
It draws nothing of the floor, reads no clock and no random number. Needs Python 3 with Pillow, numpy, scipy."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import pieces as P  # noqa: E402

OUT = os.environ.get('MERGED_SLABS_OUT') or os.path.join(HERE, 'proof')
LINE = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
GROUP = 'paving_a'
PAIR_PIECE = 5                    # the piece's number as the frames name it (paving_a_p5): ASSERTED below, not trusted
STILL_RECORD = 'paving-game-sheet.json'
STILL = 'Dusk Knight - Working - the paving in the running game, the whole still of the window ipad, the field alone - 2048x1536.jpg'
WINDOW = 'ipad'
RECORD = 'merged-slabs-sheet.json'
NAME = 'Dusk Knight - Working - two slabs of paving_a that run into one another, the cut and the running game - {w}x{h}.png'
# THE SHEET'S OWN PICKS, none a number of the game:
TIMES_FILE = 6                    # the group's and the piece's files enlarged, each px laid so many times each way
TIMES_STILL = 3                   # the still's lots enlarged
EDGE = 16                         # px of the field round a lot of the still
MOST_LOTS = 4                     # the most lots of the still shown
W, PAD, GAP = 1480, 24, 16        # the page's width, its margin, the gap between two panels
PAPER, INK, DIM, MARK = (244, 240, 230), (24, 22, 20), (96, 90, 84), (255, 40, 200)
PLAIN = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
MOST_B = 3_000_000                # a proof picture's bound


def sha256(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else PLAIN, size)


def wrapped(d, text, f, room):
    """A text broken into lines no longer than the room, word by word."""
    lines, line = [], ''
    for word in text.split(' '):
        tried = (line + ' ' + word).strip()
        if d.textlength(tried, font=f) <= room or not line: line = tried
        else: lines.append(line); line = word
    return lines + [line]


def measure():
    """The group's pale tops by the cut's own measure; the largest; the piece that holds it."""
    a = np.asarray(Image.open(os.path.join(HERE, GROUP + '.png')).convert('RGBA'))
    piece, paint, slabs, seeds = P.part_group(a, P.PICK['pieces'][GROUP])
    rgb = a[..., :3].astype(np.float64)
    top = paint & (rgb @ P.LUM > P.PICK['lum']) & (rgb[..., 0] > rgb[..., 1] + P.PICK['warm'])
    top = ndi.binary_opening(top, iterations=1)
    lab, n = ndi.label(top)
    sizes = sorted(((int((lab == i).sum()), i) for i in range(1, n + 1)), reverse=True)
    px, largest = sizes[0]
    mask = lab == largest
    held_by = sorted(set(int(v) for v in np.unique(piece[mask])))
    assert held_by == [PAIR_PIECE], f'the largest pale top lies in the pieces {held_by}, not in piece {PAIR_PIECE} alone: read the cut anew'
    ys, xs = np.nonzero(mask)
    box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
    full = [s for s, _ in sizes if s >= P.PICK['full']]
    return a, {'group_px': [a.shape[1], a.shape[0]], 'pale_tops_counted_as_slabs': len(full), 'the_largest_top_px': px, 'the_next_largest_px': sizes[1][0],
               'the_median_slab_px': int(np.median(full)), 'its_box_in_the_groups_file': box, 'the_piece_that_holds_it_whole': f'{GROUP}_p{PAIR_PIECE}', 'the_pieces_slabs_by_the_cut': slabs[PAIR_PIECE - 1]}


def on_ground(im, under):
    """A picture with clear px laid on the floor's own colour under the tile (frames.json, under)."""
    bg = Image.new('RGBA', im.size, under + (255,))
    bg.alpha_composite(im.convert('RGBA'))
    return bg.convert('RGB')


def main():
    meta = json.load(open(os.path.join(HERE, '..', '..', 'src', 'world', 'floors', 'frames.json')))
    under = tuple(int(meta['under'][i:i + 2], 16) for i in (1, 3, 5))
    a, read = measure()
    group = on_ground(Image.fromarray(a, 'RGBA'), under).resize((a.shape[1] * TIMES_FILE, a.shape[0] * TIMES_FILE), Image.NEAREST)
    b = read['its_box_in_the_groups_file']
    ImageDraw.Draw(group).rectangle([b[0] * TIMES_FILE - 3, b[1] * TIMES_FILE - 3, b[2] * TIMES_FILE + 2, b[3] * TIMES_FILE + 2], outline=MARK, width=2)
    piece_file = os.path.join(HERE, f'{GROUP}_p{PAIR_PIECE}.png')
    piece = Image.open(piece_file)
    piece_big = on_ground(piece, under).resize((piece.width * TIMES_FILE, piece.height * TIMES_FILE), Image.NEAREST)

    still_record = json.load(open(os.path.join(HERE, 'proof', STILL_RECORD)))
    win = still_record['windows'][WINDOW]
    still_path = os.path.join(HERE, 'proof', STILL)
    still = Image.open(still_path).convert('RGB')
    assert list(still.size) == win['size'], (still.size, win['size'])
    lots = [l for l in win['lots_wholly_in_the_picture'] if l['group'] == GROUP and f'{GROUP}_p{PAIR_PIECE}' in l['pieces']]
    assert lots, 'the still holds no lot with the piece'
    shown = lots[:MOST_LOTS]
    crops = []
    for l in shown:
        x0, y0, x1, y1 = l['px']
        assert 0 <= x0 < x1 <= still.width and 0 <= y0 < y1 <= still.height, l
        c = still.crop((max(0, x0 - EDGE), max(0, y0 - EDGE), min(still.width, x1 + EDGE), min(still.height, y1 + EDGE)))
        crops.append((l, c, c.resize((c.width * TIMES_STILL, c.height * TIMES_STILL), Image.NEAREST)))

    f_title, f_text, f_small = font(22, True), font(15), font(13)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    room = W - 2 * PAD
    head = [
        ('WORKING, NOT APPROVED, NOT FINISHED. Row O3346: two slabs in the middle of the group paving_a run into one another with no gap, as painted.', f_title),
        (f"THE CUT (MEASURED by pieces.py, part_group, on assets-src/floor-la1/{GROUP}.png): the group holds {read['pale_tops_counted_as_slabs']} pale tops counted as slabs; the largest is {read['the_largest_top_px']} px "
         f"(the next {read['the_next_largest_px']} px, the median {read['the_median_slab_px']} px), ONE joined top to the cut, and it lies whole in ONE piece, {read['the_piece_that_holds_it_whole']}. "
         'That it is two slabs to the eye is a LOOK, not a measure: the marked box below, left.', f_text),
        (f"SO THE PAIR IS DRAWN wherever the lay draws that piece, the whole group, or the group's quiet twin on a Bridge's deck. COUNTED by tests/world/floors/merged-slabs-laid.test.ts: in the picture every level of land 1 starts in, in each of the four windows.", f_text),
        (f"THE RUNNING GAME, NO NEW STILL: cut from this morning's whole still (proof/{STILL_RECORD}: level {still_record['level']}, the window {WINDOW}, tick {win['tick']}, the view's start {win['view']['zoom']}, head {still_record['the_head_of_the_stills'][:8]}). "
         f"Of its lots wholly in the picture {len(lots)} hold the piece; {len(shown)} are shown, each at the still's own px and {TIMES_STILL} times enlarged, each px laid whole.", f_text),
        ('FAULTS OF THIS SHEET, mine first: the still is a JPG (the whole still as proof/ keeps it), so its px are softened by the JPG; it was made on the pack BEFORE the joints of row O2869 and BEFORE the small stones and the flowers '
         'kept off the paving (row O3352), so tufts lie on slabs here that the game no longer lays; one level, one window, one tick; a body or a thing of the level may lie in a crop; a lot marked "mirrored" is the piece turned left to right; where in a lot the pair lies is not marked on the still, '
         'it is the long pale slab in the middle of each. NOT MEASURED: whether a rider takes it for a fault at the game\'s size. That look is the lead\'s and Brandon\'s.', f_small),
    ]
    head_lines = [(line, f) for text, f in head for line in wrapped(probe, text, f, room) + ['']]
    foot_lines = wrapped(probe, LINE, f_small, room)
    # every panel: its words over its picture; the panels packed into rows, none past the page's right margin
    panels = [(f'{GROUP}.png as painted, {TIMES_FILE} times enlarged, on the colour under the tile; the box is the largest pale top', group),
              (f'{GROUP}_p{PAIR_PIECE}.png, the piece that holds it, {TIMES_FILE} times enlarged', piece_big)]
    for l, c, big in crops:
        both = Image.new('RGB', (c.width + GAP + big.width, big.height), PAPER)
        both.paste(c, (0, 0)); both.paste(big, (c.width + GAP, 0))
        panels.append((f"lot {l['lot']}{', mirrored' if l['mirrored'] else ''}: the still's own px, and {TIMES_STILL} times enlarged", both))
    cap_h = 22
    rows, row, x = [], [], PAD
    for words, im in panels:
        assert im.width <= room, f'a panel of {im.width} px is wider than the page\'s room of {room} px: {words}'
        if row and x + im.width > W - PAD: rows.append(row); row, x = [], PAD
        row.append((words, im)); x += im.width + GAP
    if row: rows.append(row)
    H = PAD + sum((f.size + 6) if line else 6 for line, f in head_lines) + sum(cap_h + max(im.height for _, im in r) + GAP for r in rows) + len(foot_lines) * 19 + PAD
    page = Image.new('RGB', (W, H), PAPER); d = ImageDraw.Draw(page)
    y = PAD
    for line, f in head_lines:
        if line: d.text((PAD, y), line, font=f, fill=INK); y += f.size + 6
        else: y += 6
    for r in rows:
        x = PAD
        for words, im in r:
            assert d.textlength(words, font=f_small) <= max(im.width, room - (x - PAD)), words
            d.text((x, y), words, font=f_small, fill=DIM)
            page.paste(im, (x, y + cap_h))
            x += im.width + GAP
        y += cap_h + max(im.height for _, im in r) + GAP
    for line in foot_lines: d.text((PAD, y), line, font=f_small, fill=INK); y += 19

    os.makedirs(OUT, exist_ok=True)
    name = NAME.format(w=page.width, h=page.height)
    path = os.path.join(OUT, name)
    page.save(path, 'PNG', optimize=True)
    size = os.path.getsize(path)
    assert size < MOST_B, f'{size} B: over a proof picture\'s bound'
    record = {
        'made_by': 'assets-src/floor-la1/proof_merged_slabs.py', 'row': 'O3346', 'sheet': name, 'sheet_bytes': size, 'sheet_sha256': sha256(path),
        'the_cut': read,
        'read': {f'{GROUP}.png': sha256(os.path.join(HERE, GROUP + '.png')), os.path.basename(piece_file): sha256(piece_file), 'pieces.py': sha256(os.path.join(HERE, 'pieces.py')),
                 f'proof/{STILL_RECORD}': sha256(os.path.join(HERE, 'proof', STILL_RECORD)), f'proof/{STILL}': sha256(still_path)},
        'the_still': {'level': still_record['level'], 'window': WINDOW, 'tick': win['tick'], 'view_start': win['view']['zoom'], 'px_per_L': win['px_per_L'], 'head': still_record['the_head_of_the_stills'],
                      'made_by': still_record['the_stills_were_made_by'], 'a_jpg': True},
        'lots_of_the_still_with_the_piece': [{'lot': l['lot'], 'px': l['px'], 'mirrored': l['mirrored'], 'pieces': l['pieces']} for l in lots],
        'lots_shown': [l['lot'] for l in shown],
        'picks': {'times_file': TIMES_FILE, 'times_still': TIMES_STILL, 'edge_px': EDGE, 'most_lots': MOST_LOTS, 'page_width': W},
        'not_measured': 'whether a rider takes the pair for a fault at the game\'s size; the look is the lead\'s and Brandon\'s',
        'status': LINE,
    }
    with open(os.path.join(OUT, RECORD), 'w') as f: f.write(json.dumps(record, indent=1) + '\n')
    print(f'merged slabs: wrote {name} ({size} B) and {RECORD} into {OUT}')
    print(json.dumps(read))


if __name__ == '__main__':
    main()
