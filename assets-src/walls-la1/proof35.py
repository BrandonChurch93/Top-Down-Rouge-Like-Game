"""The thirty-fifth sheet: THE BATTLEMENT GARGOYLE'S FALLEN BLOCK LAID BY THE GAME (the lead's yes of Dec 5, 2026,
11:19 AM MT: "the sheet of the block laid by the game (LA1.4, the gargoyle's Block Drop), next").
  python3 assets-src/walls-la1/proof35.py "<what the tree holds>" "<a fresh eye would fault>" "<what is seen>"
Reads the stills of tests/world/floors/dev/block-game-still.mjs (out/work/floors/block-game/, FACTS.json): the page's
own ride of the real rules at the gargoyle's level of land 1; what lies in a still is what the rules raised, the scene
listed and the game's painter laid (src/world/floors/raised.ts). This script changes no pixel of a still but the 200
percent panels' doubling (nearest pixel) and the JPEG's own loss (quality 92).
FACTS.json says only WHERE the rules hold a block and at WHICH TICKS it landed, a lane ended at it and it went. WHAT
LIES THERE IS READ BACK FROM THE DRAWN PICTURE, for each of the two windows:
  - THE BARE FLOOR at a block's place is the middle (the median, px for px) of the window's stills in which that
    block neither lies nor went within CLEAR ticks; how far the window's shake moved a still is read from the floor
    round the place, laid on that bare floor, and taken off;
  - WHICH PICTURE: each of the walls' part's five frames of the block (their files, scaled to the window's px a L, laid
    with their anchor on the place the rules hold) is set against the still: how much of the still's difference from
    the bare floor the frame explains (1 wholly, 0 nothing), with the share of it that is there (its fade). A still is
    READ as the frame that explains most where that is SHARE or more; as BARE where it differs from the floor by less
    than BARE of 255; else it is said COVERED (a body, a mark or a shot lies over the place): nothing is claimed of it,
    but where the half of a frame's px that lie nearest the frame explain HALF_SHARE of that half's difference from the
    floor: then the still is said PARTLY COVERED and read on that half;
  - no two stills that the sheet sets side by side are equal pixel for pixel (the panels as they are pasted);
  - THE PLACE AND THE SIZE of the block that lies, on a still read as a block with nothing else by it: the px that
    differ from the bare floor by more than DIFFER of 255, inside the frame's box and EDGE px round it, reach the
    frame's own box to within EDGE px on every side; its drawn width in L stands beside the rules' solid;
  - THE ORDER after a block's end: a block whose time ran out is read stones, then grit, then bare, never backwards;
    one that a dive burst is read chunks, then stones, then grit, then bare; the share that is there falls at the end;
  - THE BLOCK AFTER A LANE ENDED AT IT: which of the two standing pictures the still is nearer to, whole or cracked,
    on the px where the two differ.
It writes proof/thirty-fifth-sheet.json beside the pages."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
from proof import OUT  # noqa: E402

STILLS = os.path.join(ROOT, 'out/work/floors/block-game')
ZOOM = 2
WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
FRAMES = ('block_whole', 'block_cracked', 'block_heap_chunks', 'block_heap_stones', 'block_heap_grit')
WORD = {'block_whole': 'THE WHOLE BLOCK', 'block_cracked': 'THE CRACKED BLOCK', 'block_heap_chunks': 'THE HEAP OF CHUNKS', 'block_heap_stones': 'THE HEAP OF STONES', 'block_heap_grit': 'THE GRIT',
        'bare': 'BARE FLOOR', 'covered': 'COVERED'}
STANDS = ('block_whole', 'block_cracked')
# The script's own, none a number of the game: a panel's reach about the place in L (left and right, up, down); how
# far a shake is looked for, px; a still is read as a frame that explains SHARE of its difference from the bare floor,
# as bare under BARE of 255; a px differs from the floor over DIFFER of 255; the box's tolerance EDGE px; a block that
# went more than CLEAR ticks ago has left nothing (for the bare floor's stills); where two frames differ: CRACK of 255.
PANEL = (2.3, 1.9, 1.1)
REACH, SHARE, BARE, DIFFER, EDGE, CLEAR, CRACK = 12, 0.6, 2.0, 40, 4, 40, 24
# Where a body covers a part of the place: the still is read on the half of a frame's px that lie nearest the frame, as
# the frame that explains HALF_SHARE of that half's difference from the floor, where the half differs by HALF_FAR of 255.
HALF_SHARE, HALF_FAR = 0.7, 12.0
# The moments of a block that the sheet shows, as the stills' script names them.
LIES = ('land+0', 'land+6', 'land+12', 'land+18', 'land+36', 'land+120', 'end-1')
SPENT = ('gone+0', 'gone+4', 'gone+12', 'gone+16', 'gone+24', 'gone+28', 'gone+32')
LANED = ('laned+0', 'laned+1', 'laned+6', 'laned+24')
BURST = ('gone+0', 'gone+4', 'gone+8', 'gone+12', 'gone+16', 'gone+20', 'gone+24', 'gone+28', 'gone+32', 'gone+36')
AFTER = ('gone+0', 'gone+1', 'gone+4', 'gone+8', 'gone+12', 'gone+16', 'gone+20', 'gone+24', 'gone+28', 'gone+32', 'gone+36', 'gone+48', 'gone+60', 'gone+90')


class Part:
    """The walls' part's five frames of the block, as their files stand, at a window's px a L."""
    def __init__(self):
        part = json.load(open(os.path.join(HERE, 'part.json')))
        made = json.load(open(os.path.join(HERE, 'make.json')))['block']
        self.rows = {f['name']: f for f in part['frames'] if f['name'] in FRAMES}
        one = made['pieces']['block_whole']
        self.per = one['px'][0] / one['L'][0]
        self.across = made['acrossL']
        self.size_L = {n: made['pieces'][n]['L'] for n in FRAMES}
        self.cache = {}

    def at(self, name, k):
        """The frame scaled to k px a L: its colour, its alpha (0 to 1) and its anchor, px."""
        if (name, k) not in self.cache:
            f = self.rows[name]
            im = Image.open(os.path.join(HERE, f['file'])).convert('RGBA')
            s = k / self.per
            w, h = max(1, round(im.width * s)), max(1, round(im.height * s))
            a = np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32)
            self.cache[(name, k)] = (a[..., :3], a[..., 3:] / 255, f['anchor'][0] * w / im.width, f['anchor'][1] * h / im.height)
        return self.cache[(name, k)]


class Ride:
    """The stills of one window; the blocks the rules held in them."""
    def __init__(self, facts, win, part):
        self.win, self.part = win, part
        self.stills = sorted((f for f in facts if f['window'] == win), key=lambda f: f['fight']['tick'])
        assert self.stills, win
        f = self.f = self.stills[0]
        self.W, self.H, self.k = f['width'], f['height'], f['view']['pxPerL']
        assert all(abs(g['view']['pxPerL'] - self.k) < 1e-9 for g in self.stills), win
        self.by = {}
        self.blocks = {}
        for g in self.stills:
            for s in g['states']: self.by[s] = g
            for b in g['sky']['blocks']:
                m = self.blocks.setdefault(b['id'], {'id': b['id'], 'x': b['x'], 'y': b['y'], 'r': b['r'], 'lanedAt': -1})
                assert (m['x'], m['y'], m['r']) == (b['x'], b['y'], b['r']), (win, 'a block moved', b['id'])
                m['until'] = b['until']
                if b['lanedAt'] >= 0: m['lanedAt'] = b['lanedAt']
            for e in g['sky']['gone']:
                if e['id'] in self.blocks: self.blocks[e['id']].update({'goneAt': e['at'], 'ended': e['ended']})
        for n, m in self.blocks.items():
            if f'b{n}-land+0' in self.by: m['landed'] = self.by[f'b{n}-land+0']['fight']['tick']
        self.pics, self.floors, self.reads = {}, {}, {}

    def pic(self, f):
        if f['file'] not in self.pics:
            im = Image.open(os.path.join(ROOT, f['file'])).convert('RGB')
            assert im.size == (self.W, self.H)
            self.pics[f['file']] = np.asarray(im)
        return self.pics[f['file']]

    @staticmethod
    def drawn(f):
        """The moment a still is drawn at: the page draws at the tick's end (alpha 1), a tick past the state's tick."""
        return f['fight']['tick'] + 1

    def status(self, f, n):
        """What the RULES say of block n at a still: lies, went (how long ago), or neither yet."""
        d = self.drawn(f)
        for b in f['sky']['blocks']:
            if b['id'] == n: return 'lies', b['until'] - d
        m = self.blocks[n]
        if 'goneAt' in m and f['fight']['tick'] >= m['goneAt']: return 'went', d - m['goneAt']
        return 'not yet', 0

    def box(self, f, n):
        """The panel's box about block n's place in a still, px (whole px; the window may cut it), and the place inside it; None where the place lies outside the window."""
        m, v, k = self.blocks[n], f['view'], self.k
        px, py = (m['x'] - (v['x'] - v['w'] / 2)) * k, (m['y'] - (v['y'] - v['h'] / 2)) * k
        if not (0 <= px < self.W and 0 <= py < self.H): return None
        cx, cy = int(round(px)), int(round(py))
        x0, x1, y0, y1 = cx - int(round(PANEL[0] * k)), cx + int(round(PANEL[0] * k)), cy - int(round(PANEL[1] * k)), cy + int(round(PANEL[2] * k))
        return (x0, y0, x1, y1), (px - x0, py - y0)

    def clip(self, f, n):
        """The panel as the still holds it (the window may cut it), and where its corner lies in the whole box."""
        (x0, y0, x1, y1), _ = self.box(f, n)
        a0, b0, a1, b1 = max(0, x0), max(0, y0), min(self.W, x1), min(self.H, y1)
        return self.pic(f)[b0:b1, a0:a1], (a0 - x0, b0 - y0)

    def crop(self, f, n):
        """The whole box as numbers, not a number (NaN) where the window cuts it."""
        if self.box(f, n) is None: return None
        (x0, y0, x1, y1), _ = self.box(f, n)
        got, (ox, oy) = self.clip(f, n)
        out = np.full((y1 - y0, x1 - x0, 3), np.nan, np.float32)
        out[oy:oy + got.shape[0], ox:ox + got.shape[1]] = got
        return out

    def floor(self, n):
        """The bare floor at block n's place: the median of the stills in which it neither lies nor went within CLEAR ticks."""
        if n not in self.floors:
            bare = []
            for f in self.stills:
                st, t = self.status(f, n)
                if st == 'lies' or (st == 'went' and t <= CLEAR): continue
                c = self.crop(f, n)
                if c is not None: bare.append(c)
            assert len(bare) >= 9, (self.win, n, 'too few stills of the bare floor', len(bare))
            import warnings
            with warnings.catch_warnings():
                warnings.simplefilter('ignore', RuntimeWarning)
                self.floors[n] = (np.nanmedian(np.stack(bare), axis=0).astype(np.float32), len(bare))
        return self.floors[n]

    def read(self, f, n):
        """What the DRAWN picture shows at block n's place in a still."""
        key = (f['file'], n)
        if key in self.reads: return self.reads[key]
        st, t = self.status(f, n)
        m = self.blocks[n]
        out = {'tick_drawn': self.drawn(f), 'the_rules': st, 'ticks': t}
        if st == 'lies' and m['lanedAt'] >= 0 and self.drawn(f) > m['lanedAt']: out['ticks_since_a_lane_ended_at_it'] = self.drawn(f) - m['lanedAt']
        b = self.box(f, n)
        if b is None:
            out['read'] = 'outside the window'
            self.reads[key] = out
            return out
        (_, (ox, oy)) = b
        c = self.crop(f, n)
        floor, _ = self.floor(n)
        seen_ = ~(np.isnan(c).any(axis=2) | np.isnan(floor).any(axis=2))
        k = self.k
        # The shake: the floor round the place (the frames' reach about it left out), laid on the bare floor.
        ring = np.ones(c.shape[:2], bool)
        ring[int(oy - 1.2 * k):int(oy + 0.5 * k), int(ox - 0.75 * k):int(ox + 0.75 * k)] = False
        ring[:REACH] = ring[-REACH:] = False; ring[:, :REACH] = ring[:, -REACH:] = False
        ring &= seen_
        ys, xs = np.nonzero(ring)
        ys, xs = ys[::7], xs[::7]
        ref = floor[ys, xs]
        best = None
        for dy in range(-REACH, REACH + 1):
            for dx in range(-REACH, REACH + 1):
                cost = float(np.nanmean(np.minimum(np.abs(c[ys + dy, xs + dx] - ref).max(axis=1), 48)))
                if best is None or cost < best[0]: best = (cost, dx, dy)
        _, dx, dy = best
        out['the_windows_shake_px'] = [dx, dy]
        sh = np.roll(np.roll(c, -dy, axis=0), -dx, axis=1)
        fits = {}
        for name in FRAMES:
            rgb, al, ax, ay = self.part.at(name, k)
            x0, y0 = int(round(ox - ax)), int(round(oy - ay))
            fl, got = floor[y0:y0 + rgb.shape[0], x0:x0 + rgb.shape[1]], sh[y0:y0 + rgb.shape[0], x0:x0 + rgb.shape[1]]
            on = (al[..., 0] > 0.5) & ~(np.isnan(fl).any(axis=2) | np.isnan(got).any(axis=2))
            if on.sum() < 0.5 * (al[..., 0] > 0.5).sum():
                fits[name] = {'explains': 0.0, 'share_there': 0.0, 'differs_from_the_floor': 0.0, 'box': [x0, y0, x0 + rgb.shape[1], y0 + rgb.shape[0]], 'cut': True}
                continue
            d, e = (rgb - fl) * al, got - fl
            fit = lambda px: min(1.0, max(0.0, float((d * e)[px].sum() / max(1e-6, (d * d)[px].sum()))))
            share = fit(on)
            left, far = float(np.abs(e - share * d)[on].mean()), float(np.abs(e)[on].mean())
            fits[name] = {'explains': round(1 - left / far, 3) if far > 0 else 0.0, 'share_there': round(share, 3), 'differs_from_the_floor': round(far, 2), 'box': [x0, y0, x0 + rgb.shape[1], y0 + rgb.shape[0]]}
            # THE HALF: where a body covers a part of the place, the half of the frame's px that lie nearest the frame.
            off = np.abs(e - share * d).mean(axis=2)
            for _ in range(2):
                half = on & (off <= np.median(off[on]))
                part_share = fit(half)
                off = np.abs(e - part_share * d).mean(axis=2)
            half = on & (off <= np.median(off[on]))
            h_left, h_far = float(np.abs(e - part_share * d)[half].mean()), float(np.abs(e)[half].mean())
            fits[name].update({'half_explains': round(1 - h_left / h_far, 3) if h_far > 0 else 0.0, 'half_share_there': round(part_share, 3), 'half_differs_from_the_floor': round(h_far, 2)})
        top = max(FRAMES, key=lambda nm: fits[nm]['explains'])
        # The floor round the place is never the bare floor to the px (a moving window lays it between px): what the
        # place may differ by and still be bare is what the floor round it differs by, and BARE of 255 more.
        out['floor_round_it_differs_by'] = round(best[0], 2)
        out['the_place_differs_by'] = round(max(v['differs_from_the_floor'] for v in fits.values()), 2)
        half = max(FRAMES, key=lambda nm: fits[nm].get('half_explains', 0.0))
        if fits[top]['explains'] >= SHARE: out['read'] = top
        elif out['the_place_differs_by'] < best[0] + BARE: out['read'] = 'bare'
        else:
            out['read'] = 'covered'
            out['half'] = {nm: [fits[nm].get('half_explains', 0.0), fits[nm].get('half_share_there', 0.0), fits[nm].get('half_differs_from_the_floor', 0.0)] for nm in FRAMES}
            if fits[half].get('half_explains', 0.0) >= HALF_SHARE and fits[half]['half_differs_from_the_floor'] >= HALF_FAR:
                out['read_on_its_half'] = half
                out['half_share_there'] = fits[half]['half_share_there']
        out['explains'] = {nm: fits[nm]['explains'] for nm in FRAMES}
        if out['read'] in FRAMES:
            out['share_there'] = fits[out['read']]['share_there']
            # Its drawn box: the px that differ from the bare floor, inside the frame's box and EDGE px round it.
            x0, y0, x1, y1 = fits[out['read']]['box']
            g = lambda v, hi: max(0, min(hi, v))
            bx0, by0, bx1, by1 = g(x0 - EDGE, c.shape[1]), g(y0 - EDGE, c.shape[0]), g(x1 + EDGE, c.shape[1]), g(y1 + EDGE, c.shape[0])
            diff = np.abs(sh[by0:by1, bx0:bx1] - floor[by0:by1, bx0:bx1]).max(axis=2) > DIFFER
            cols, rows = np.nonzero(diff.sum(axis=0) >= 2)[0], np.nonzero(diff.sum(axis=1) >= 2)[0]
            if len(cols) and len(rows):
                out['drawn_box_px'] = [int(cols.min()) + bx0, int(rows.min()) + by0, int(cols.max()) + 1 + bx0, int(rows.max()) + 1 + by0]
                out['the_frames_box_px'] = [x0, y0, x1, y1]
                out['drawn_width_L'] = round((int(cols.max()) + 1 - int(cols.min())) / k, 3)
            # How much else differs from the floor round the frame's box (a body, a mark, a shadow).
            far = np.abs(sh - floor).max(axis=2) > DIFFER
            far[by0:by1, bx0:bx1] = False
            wide = far[g(y0 - 3 * EDGE, c.shape[0]):g(y1 + 3 * EDGE, c.shape[0]), g(x0 - 3 * EDGE, c.shape[1]):g(x1 + 3 * EDGE, c.shape[1])]
            out['px_that_differ_round_its_box'] = int(wide.sum())
        if out['read'] in STANDS:
            # Whole or cracked: on the px where the two frames differ.
            (wr, wa, _, _), (cr, ca, _, _) = self.part.at('block_whole', k), self.part.at('block_cracked', k)
            x0, y0, x1, y1 = fits['block_whole']['box']
            fl, got = floor[y0:y1, x0:x1], sh[y0:y1, x0:x1]
            whole, cracked = fl * (1 - wa) + wr * wa, fl * (1 - ca) + cr * ca
            where = np.abs(whole - cracked).max(axis=2) > CRACK
            out['px_where_whole_and_cracked_differ'] = int(where.sum())
            out['off_the_whole_there'] = round(float(np.nanmean(np.abs(got - whole)[where])), 2)
            out['off_the_cracked_there'] = round(float(np.nanmean(np.abs(got - cracked)[where])), 2)
            out['nearer'] = 'block_whole' if out['off_the_whole_there'] < out['off_the_cracked_there'] else 'block_cracked'
            # The contact shadow: how much darker than the bare floor the px beside the block's foot are, where the frame paints nothing.
            lum = lambda a: a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
            foot = np.zeros(c.shape[:2], bool)
            foot[int(oy - 0.15 * k):int(oy + 0.45 * k), int(ox - 0.75 * k):int(ox + 0.75 * k)] = True
            foot[y0:y1, x0:x1] &= wa[..., 0] < 0.02
            out['floor_by_its_foot_darker_by'] = round(float(np.nanmean((lum(floor) - lum(sh))[foot])), 2)
        self.reads[key] = out
        return out

    def panel(self, f, n, zoom=1):
        c, _ = self.clip(f, n)
        im = Image.fromarray(c)
        return im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)


def ticks(n):
    return f"{n} tick" if n == 1 else f"{n} ticks"


def page(title, under, legend, blocks, name, numbers):
    """A page as the twenty-fifth sheet's, but every label is laid whole: as many lines as its panel's width asks."""
    pad, gap, line = 28, 14, 18
    font, wrap, INK = p25.font, p25.wrap, p25.INK
    W = max(2 * pad + sum(p.width for _, p, _ in row) + gap * (len(row) - 1) for _, rows in blocks for row in rows)
    text_w = W - 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines = lambda row: [wrap(probe, label, font(15, True), pic.width) for label, pic, _ in row]
    height = pad + p25.p7.head_height(title, under, text_w) + p25.p23.lay_legend(None, legend, pad, 0, text_w) + 40
    for _, rows in blocks: height += 44 + sum(max(len(l) for l in lines(row)) * line + 14 + max(p.height for _, p, _ in row) + 26 for row in rows)
    height += 120 + 2 * pad
    sheet = Image.new('RGB', (W, height), p25.PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p25.p7.head(dr, pad, pad, title, under, text_w)
    y = p25.p23.lay_legend(dr, legend, pad, y, text_w) + 14
    for heading, rows in blocks:
        dr.text((pad, y), heading, font=font(23, True), fill=INK); y += 40
        for row in rows:
            x = pad
            tall = max(p.height for _, p, _ in row)
            laid = lines(row)
            top = max(len(l) for l in laid) * line + 14
            for (label, pic, tk), lns in zip(row, laid):
                assert ' '.join(lns).split() == label.split(), ('a label is cut', label, lns)
                for i, ln in enumerate(lns): dr.text((x, y + i * line), ln, font=font(15, True), fill=INK)
                sheet.paste(pic, (x, y + top))
                for cols, ink, down in tk: p25.ticks_over(dr, x, y + top + (pic.height if down else 0), cols, ink, down)
                x += pic.width + gap
            y += top + tall + 26
    for ln in wrap(dr, p25.p7.CLOSING, font(22, True), text_w): dr.text((pad, y), ln, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    full = f'{name} - {sheet.width}x{sheet.height}.jpg'
    path = os.path.join(OUT, full)
    sheet.save(path, 'JPEG', quality=p25.QUALITY)
    size = os.path.getsize(path)
    assert size < p25.LIMIT_B, (full, size, p25.LIMIT_B)
    numbers['pages'].append({'file': full, 'bytes': size, 'quality': p25.QUALITY, 'size': [sheet.width, sheet.height]})
    print(full, size)


def follow(r, n):
    """A block through its stills: what is read at each of its moments; the proofs of its place, its size and its order."""
    m = r.blocks[n]
    out = {'block': n, 'the_rules': {k: m.get(k) for k in ('x', 'y', 'r', 'landed', 'until', 'lanedAt', 'goneAt', 'ended')}, 'bare_floor_from_stills': r.floor(n)[1], 'stills': {}}
    for f in r.stills:
        mine = [s.split('-', 1)[1] for s in f['states'] if s.startswith(f'b{n}-')]
        for s in mine: out['stills'][s] = r.read(f, n)
    st = out['stills']
    # THE PLACE AND THE SIZE: on the stills read as the block with nothing else by its box.
    alone = [s for s, v in st.items() if v['read'] in STANDS and v['the_rules'] == 'lies' and v.get('px_that_differ_round_its_box', 1) == 0 and v['the_windows_shake_px'] == [0, 0] and 'drawn_box_px' in v]
    out['read_alone_as_the_block'] = alone
    for s in alone:
        a, b = st[s]['drawn_box_px'], st[s]['the_frames_box_px']
        assert all(abs(u - v) <= EDGE for u, v in zip(a, b)), (r.win, n, s, 'the block is not drawn in its frame\'s box at the rules\' place', a, b)
    if alone:
        out['drawn_width_L'] = sorted({st[s]['drawn_width_L'] for s in alone})
        out['off_its_frames_box_px_at_most'] = max(abs(u - v) for s in alone for u, v in zip(st[s]['drawn_box_px'], st[s]['the_frames_box_px']))
        out['floor_by_its_foot_darker_by'] = sorted({st[s]['floor_by_its_foot_darker_by'] for s in alone})
    # While the rules hold it, a still that is read shows a standing picture; after its end, never one.
    for s, v in st.items():
        if v['the_rules'] == 'lies': assert v['read'] in STANDS + ('covered', 'outside the window') and v.get('read_on_its_half', STANDS[0]) in STANDS, (r.win, n, s, v['read'], v.get('read_on_its_half'))
        if v['the_rules'] == 'went': assert v['read'] not in STANDS and v.get('read_on_its_half') not in STANDS, (r.win, n, s, v['read'], v.get('read_on_its_half'))
    # THE ORDER AFTER ITS END.
    if 'ended' in m:
        want = ['block_heap_chunks', 'block_heap_stones', 'block_heap_grit', 'bare'] if m['ended'] == 'shattered' else ['block_heap_stones', 'block_heap_grit', 'bare']
        seq = [(s, st[s]['read'], st[s]['ticks'], st[s].get('share_there')) if st[s]['read'] != 'covered' else (s, st[s]['read_on_its_half'], st[s]['ticks'], None)
               for s in AFTER if s in st and (st[s]['read'] not in ('covered', 'outside the window') or 'read_on_its_half' in st[s])]
        at = 0
        for s, what, _, _ in seq:
            assert what in want, (r.win, n, s, 'a block that ended', m['ended'], 'is read', what)
            assert want.index(what) >= at, (r.win, n, s, 'the heaps run backwards', what)
            at = want.index(what)
        out['after_its_end'] = {'ended': m['ended'], 'read_in_order': [[s, WORD[w], t, sh] for s, w, t, sh in seq], 'covered': [s for s in AFTER if s in st and st[s]['read'] == 'covered' and 'read_on_its_half' not in st[s]], 'read_on_the_uncovered_half': [s for s in AFTER if s in st and 'read_on_its_half' in st[s]],
                                'kinds_read': [w for w in want if any(x[1] == w for x in seq)]}
        heaps = [x for x in seq if x[1] != 'bare']
        bare = [x for x in seq if x[1] == 'bare']
        if heaps: out['after_its_end']['last_heap_read_ticks_after'] = heaps[-1][2]
        if bare: out['after_its_end']['first_bare_read_ticks_after'] = bare[0][2]
        if len(heaps) >= 2 and heaps[-1][1] == heaps[-2][1] and None not in (heaps[-1][3], heaps[-2][3]): assert heaps[-1][3] <= heaps[-2][3] + 0.05, (r.win, n, 'the last heap does not fade', heaps[-2:])
    lanes = [s for s in st if 'ticks_since_a_lane_ended_at_it' in st[s] and st[s]['read'] in STANDS]
    if lanes: out['after_a_lane_ended_at_it'] = {s: {'ticks_since': st[s]['ticks_since_a_lane_ended_at_it'], 'nearer': WORD[st[s]['nearer']], 'off_the_whole': st[s]['off_the_whole_there'], 'off_the_cracked': st[s]['off_the_cracked_there']} for s in lanes}
    return out


def differ(r, n, states):
    """No two panels set side by side are equal pixel for pixel."""
    pics = [(s, r.clip(r.by[f'b{n}-{s}'], n)[0]) for s in states]
    for i, (s, a) in enumerate(pics):
        for t, b in pics[i + 1:]: assert a.shape != b.shape or not np.array_equal(a, b), (r.win, n, s, 'equals', t)
    return len(pics)


def main():
    holds, fault, seen = sys.argv[1], sys.argv[2], sys.argv[3]
    facts = json.load(open(os.path.join(STILLS, 'FACTS.json')))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    part = Part()
    numbers = {'made': 'python3 assets-src/walls-la1/proof35.py', 'tree': here, 'stills_tree': facts['tree'], 'the_tree_holds': holds, 'browser': facts['browser'], 'drawing': facts['drawing'], 'stills_made': facts['made'],
               'alpha': facts['alpha'], 'ride': facts['ride'], 'way': facts['way'], 'panel_L': PANEL, 'shake_reach_px': REACH, 'read_share': SHARE, 'bare_under': BARE, 'differs_over': DIFFER, 'edge_px': EDGE, 'clear_ticks': CLEAR,
               'crack_over': CRACK, 'the_parts_px_a_L': round(part.per, 3), 'the_frames_L': part.size_L, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    moved = p25.git('diff', '--name-only', facts['tree'], here, '--', 'src', 'assets-src', 'pipeline').stdout.split()
    moved = [m for m in moved if not m.startswith('assets-src/walls-la1/proof') and m not in ('assets-src/walls-la1/RECIPE.md',)]
    assert not moved, moved
    rides, shown = {}, {}
    for win in WINDOWS:
        r = rides[win] = Ride(facts['stills'], win, part)
        f0 = r.f
        assert f0['door']['before'] is True and f0['door']['block'] is False, 'the game\'s own painter, no pack of the page\'s'
        n = numbers['windows'][win] = {'px_per_L': round(r.k, 3), 'level': f0['level'], 'seed': f0['seed'], 'kept_alive': f0['keptAlive'], 'stills': len(r.stills), 'stage': f0['fight']['stage'],
                                       'stand_ins_of_the_scene': sorted({x for f in r.stills for x in f['counts']['standIns']}), 'blocks': {}}
        for b in sorted(r.blocks):
            if 'goneAt' in r.blocks[b] and 'landed' in r.blocks[b]: n['blocks'][b] = follow(r, b)
        # The two blocks the sheet shows: one whose time ran out and one a dive burst, each the one with the most stills read.
        def best(kind, states):
            cands = [b for b, v in n['blocks'].items() if v['the_rules']['ended'] == kind and all(f'b{b}-{s}' in r.by and r.box(r.by[f'b{b}-{s}'], b) is not None for s in states)]
            assert cands, (win, 'no block ended', kind, 'with all its stills in the window')
            return max(cands, key=lambda b: (sum(1 for s in states if n['blocks'][b]['stills'][s]['read'] not in ('covered',)), -b))
        spent, burst = best('spent', LIES + SPENT), best('shattered', LANED + BURST)
        shown[win] = (spent, burst)
        n['shown'] = {'spent': spent, 'shattered': burst}
        n['no_two_panels_equal'] = [differ(r, spent, LIES), differ(r, spent, SPENT), differ(r, burst, LANED + BURST)]
        s_, b_ = n['blocks'][spent], n['blocks'][burst]
        assert s_['read_alone_as_the_block'], (win, 'no still shows the block alone')
        assert s_['after_its_end']['kinds_read'] == ['block_heap_stones', 'block_heap_grit', 'bare'], (win, s_['after_its_end'])
        n['every_kind_read_of_the_burst_block'] = b_['after_its_end']['kinds_read'] == ['block_heap_chunks', 'block_heap_stones', 'block_heap_grit', 'bare']
        n['the_three_heaps_of_the_burst_block_read_in_order'] = b_['after_its_end']['kinds_read'][:3] == ['block_heap_chunks', 'block_heap_stones', 'block_heap_grit']
    nw = numbers['windows']

    def said(win):
        n = nw[win]; r = rides[win]
        spent, burst = shown[win]
        s_, b_ = n['blocks'][spent], n['blocks'][burst]
        ru = s_['the_rules']
        st = s_['stills']
        order = lambda v: ', '.join(f"{ticks(t)} after: {w.lower()}" + (f" ({sh} of it there)" if sh is not None and sh < 0.9 else '') + (' (read on its uncovered half)' if s in v['after_its_end']['read_on_the_uncovered_half'] else '')
                                    for s, w, t, sh in v['after_its_end']['read_in_order']) or 'no still could be read'
        cov = lambda v, states: ', '.join(s for s in states if v['stills'][s]['read'] == 'covered') or 'none'
        lane = b_.get('after_a_lane_ended_at_it', {})
        lane_s = '; '.join(f"{ticks(v['ticks_since'])} after the lane, nearer {v['nearer'].lower()} (off the whole {v['off_the_whole']}, off the cracked {v['off_the_cracked']} of 255)" for v in lane.values()) or 'no still of it could be read (covered)'
        others = ', '.join(f"block {b} {v['the_rules']['ended']}" for b, v in n['blocks'].items())
        return (f"{WINDOWS[win]}, {n['px_per_L']} px a L, {n['stills']} stills: the rules ended {others}. "
                f"THE BLOCK WHOSE TIME RAN OUT (block {spent}: landed at tick {ru['landed']}, lay {ru['until'] - ru['landed']} ticks): read alone as the whole block in {len(s_['read_alone_as_the_block'])} stills ({', '.join(s_['read_alone_as_the_block'])}); "
                f"THE PLACE: its drawn box lies in its frame's box at the rules' place to within {s_['off_its_frames_box_px_at_most']} px on every side; THE SIZE: drawn {' or '.join(str(v) for v in s_['drawn_width_L'])} L wide "
                f"(the frame's own width {part.size_L['block_whole'][0]} L; the rules' solid {round(2 * ru['r'], 3)} L across); beside its foot the floor is darker than the bare floor by {' or '.join(str(v) for v in s_['floor_by_its_foot_darker_by'])} of 255 (the contact shadow). "
                f"Covered stills of its lying: {cov(s_, LIES)}. AFTER ITS END, in order: {order(s_)}; covered: {', '.join(s_['after_its_end']['covered']) or 'none'}. "
                f"THE BLOCK A DIVE BURST (block {burst}: a lane first ended at it at tick {b_['the_rules']['lanedAt']}, it went at {b_['the_rules']['goneAt']}, {b_['the_rules']['until'] - b_['the_rules']['goneAt']} ticks before its time): "
                f"AFTER THE LANE: {lane_s}. AFTER ITS END, in order: {order(b_)}; covered: {', '.join(b_['after_its_end']['covered']) or 'none'}.")

    f0 = rides['wide'].f
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE BATTLEMENT GARGOYLE'S FALLEN BLOCK, LAID BY THE GAME: the rules raised it (src/sim/boss/skylord.ts, the Block Drop: a round solid of the field), the scene listed it (a solid of the look `barrier`; once it is gone, "
         "its kept item with how it went) and the floors' painter laid it (src/world/floors/raised.ts). The page lays nothing and names no painter. The lead's ruling of Dec 5, 2026, 9:02 AM MT: \"the five pictures in land 1's pack, whole on landing, "
         "cracked from the step a lane ends at it, then chunks, stones and grit as its life runs out, the contact shadow as every solid of your painter\"; its yes of 11:19 AM MT: \"the sheet of the block laid by the game (LA1.4, the gargoyle's Block Drop), next\". "
         "The plan (game-plan/boss-cards/LA1-borderland-keep.md l.121 to l.125): a dive that ends against a block bursts it; a block whose time runs out crumbles."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "THE FIVE PICTURES ARE CUT BY SCRIPT (assets-src/walls-la1/block.py through make.py) FROM TWO TAKES, generated, model gpt_image_2_6_sunburst: take 11 (original/fallen_chunk_t1.png: the whole block and the cracked one) "
         "and take 12 (original/fallen_heaps_t1.png: the chunks, the stones, the grit); of the walls' takes 12 made, 12 kept as working pictures, 0 approved. The thirty-fourth sheet shows the five as the pack holds them. "
         "BY CODE (src/world/floors/raised.ts, look.ts FALLEN_BLOCK and SOLID_SHADOW): which picture lies when, the contact shadow under the block that stands, the fade of what is left. No picture is stretched, turned or tinted. "
         "THE GARGOYLE HAS NO PICTURE IN THIS PACK: the ring with the pale arrow is the scene's stand-in for a boss's body (not the floors'). The knight, the floor, the ring's wall, the marks and the shots are the game's."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON A SCRATCH TREE, pushed nowhere: {facts['tree']}, {holds}. This script ran on the tree {here}. "
         f"THE STILLS RIDE NO COMMITTED REPLAY: the dev page's own ride of the real rules by inputs alone (tests/world/floors/dev/block.ts, rideFight; block-game-still.mjs), seed {f0['seed']}, the cap row `computer`, level {f0['level']} "
         "(the first level of land 1 with a plain Skylord's fight, read from the data), the knight kept alive by the rules' own test switch (the start's keptAlive), no state set by hand: the knight rides at each boss of the level and then at the Battlement Gargoyle, "
         "and every block the gargoyle drops is followed tick by tick from its landing to after its end. "
         f"Each still is drawn at the tick's END by the page's own scene (scene.draw at alpha 1, not window.game.draw()): the moment is one tick past the state's tick. {facts['browser']}, {facts['drawing']}. "
         f"The scene's stand-ins in the stills (bodies and shots without a picture in this pack, none of the block's): {', '.join(nw['wide']['stand_ins_of_the_scene'])}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', f"FACTS.json says only where the rules hold a block and at which ticks it landed, a lane ended at it and it went. WHAT LIES THERE IS READ BACK FROM THE DRAWN PICTURE: the bare floor at a block's place is the median of the window's stills "
         f"without that block; the window's shake is read from the floor round the place and taken off; each of the five frames (its file, at the window's px a L, its anchor on the rules' place) is set against the still, and the still is READ as the frame that explains "
         f"{SHARE} or more of its difference from the bare floor, else as BARE where the place differs from the bare floor by no more than the floor round it does and {BARE} of 255 more (what is fainter than that is not told from the floor), else it is said COVERED (a body, a mark or a shot lies over the place) and nothing is claimed of it, but where the half of a frame's px that lie nearest the frame explain {HALF_SHARE} of that half's difference from the floor: then it is said PARTLY COVERED and read on that half. No two panels set side by side are equal pixel for pixel. "
         f"While the rules hold a block no still is read as a heap or bare; after its end none is read as a block; the heaps never run backwards. " + ' '.join(said(w) for w in WINDOWS)),
        ('NOT ON THIS SHEET, SAID', "THE CRACKED BLOCK IS NOT SHOWN BY THE GAME ON THIS TREE: the scene hands the painter no word of the tick a lane ended at a block (`lanedAt`), so the block stays whole until it goes (the painter's test holds the cracked picture with the word handed); "
         "the scene's builder has the word on its branch for the next round (agent/scene-t49, its mail of 11:39 AM MT), with THE FALLING BLOCK (an item of the form `falling` while the Block Drop strikes), which the floors' painter does not draw yet: both are first on the floors' list for T49. "
         "A BLOCK TAKEN BY A SIGNATURE (drawn as one whose time ran out): not ridden. THE iPAD and the sideways phone: not ordered for this sheet."),
        ('THE MARGINS', "Every panel is the still at 100 percent about the block's place as the rules hold it, not scaled, but the 200 percent rows, which are doubled (nearest px). THE RED TICK over a panel stands at the place the rules hold (the block's ground pivot); "
         "the label says the moment by the rules and, after READ, what this script read from the drawn picture."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda what: [('THIS PAGE', what + " The faults, the legend and the proof stand on page 1. The five pictures are cut by script from takes 11 and 12 (model gpt_image_2_6_sunburst; of the walls' takes 12 made, 12 kept working, 0 approved); which lies when is by code. "
                           f"The stills' tree {facts['tree']}, {holds}. Each still is drawn at the tick's end. The red tick stands at the place the rules hold; after READ, what the script read from the drawn picture.")]

    def label(r, n, s):
        v = nw[r.win]['blocks'][n]['stills'][s]
        if v['the_rules'] == 'lies':
            m = r.blocks[n]
            when = f"Lies: {ticks(v['tick_drawn'] - m['landed'])} after landing, {v['ticks']} before its time ends"
            if 'ticks_since_a_lane_ended_at_it' in v: when = f"Lies: {ticks(v['ticks_since_a_lane_ended_at_it'])} after a lane ended at it"
        else: when = f"GONE ({r.blocks[n]['ended']}): {ticks(v['ticks'])} after its end"
        what = WORD[v['read']] + (f", {v['share_there']} of it there" if v.get('share_there') is not None and v['share_there'] < 0.9 and v['read'] not in STANDS else '')
        if 'read_on_its_half' in v: what = "PARTLY COVERED; on its uncovered half " + WORD[v['read_on_its_half']]
        return f"{when}. READ: {what}"

    def row(r, n, states, zoom=1):
        out = []
        for s in states:
            f = r.by[f'b{n}-{s}']
            _, (ox, _) = r.box(f, n)
            ox -= r.clip(f, n)[1][0]
            out.append((label(r, n, s), r.panel(f, n, zoom), [([int(round(ox * zoom))], p25.RED, False)]))
        return [out]

    pages = []
    for win in WINDOWS:
        r = rides[win]
        spent, burst = shown[win]
        name = WINDOWS[win].replace('THE ', '')
        alone = nw[win]['blocks'][spent]['read_alone_as_the_block']
        near = [alone[-1], 'gone+4', 'gone+16']
        pages.append((f"{name}: THE BLOCK WHOSE TIME RAN OUT", [
            (f"{name}: block {spent} lands and lies, 100 percent", row(r, spent, LIES)),
            (f"{name}: block {spent}, its time ran out: what is left, 100 percent", row(r, spent, SPENT)),
            (f"{name}: block {spent}: whole, the stones, the grit, 200 percent", row(r, spent, near, ZOOM)),
        ]))
        pages.append((f"{name}: THE BLOCK A DIVE BURST", [
            (f"{name}: block {burst}, a lane ends at it, 100 percent", row(r, burst, LANED)),
            (f"{name}: block {burst}, the dive burst it: what is left, 100 percent", row(r, burst, BURST[:5]) + row(r, burst, BURST[5:])),
            (f"{name}: block {burst}: after the lane, and what is left, 200 percent", row(r, burst, ('laned+6', 'gone+4', 'gone+12', 'gone+20'), ZOOM)),
        ]))
    base = "Dusk Knight - Working - The fallen block laid by the game at LA1.4, main 1fe21cdc with scene T48 203d22b9 - thirty-fifth sheet"
    title = "Dusk Knight: land 1, THIRTY-FIFTH SHEET: THE BATTLEMENT GARGOYLE'S FALLEN BLOCK LAID BY THE GAME: landing, lying, a lane ending at it, and what is left of it after its end"
    for old in os.listdir(OUT):
        if 'thirty-fifth sheet' in old: os.remove(os.path.join(OUT, old))
    for i, (what, blocks) in enumerate(pages):
        leg = legend if i == 0 else short(f"{what}.")
        head = ('MY FAULTS FIRST, THE LEGEND, AND ' if i == 0 else '') + what
        page(f"{title}; page {i + 1} of {len(pages)}: {head}", under, leg, blocks, f"{base}, page {i + 1} of {len(pages)}", numbers)
    with open(os.path.join(OUT, 'thirty-fifth-sheet.json'), 'w') as out:
        json.dump(numbers, out, indent=2); out.write('\n')
    for win in WINDOWS: print(said(win))


if __name__ == '__main__':
    main()
