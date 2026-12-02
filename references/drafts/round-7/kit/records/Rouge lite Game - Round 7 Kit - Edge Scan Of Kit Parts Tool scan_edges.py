"""PCD32: hash-checked edge tint scan, calibration, and 8x inspection views."""
import argparse
from collections import Counter
import csv
from datetime import datetime
import hashlib
from io import BytesIO
import json
from pathlib import Path
import textwrap
from zoneinfo import ZoneInfo

import numpy as np
from PIL import Image, ImageDraw, ImageFont


PREFIX = 'references/kit/'
KEYS = ('magenta', 'green')
SIDES = ('top', 'bottom', 'left', 'right')
BASE = Path(__file__).resolve().parents[1] / 'root_scan1'


def decoded(raw):
    with Image.open(BytesIO(raw)) as im:
        assert getattr(im, 'n_frames', 1) == 1
        return np.array(im.convert('RGBA'))


def edge(a, side, depth):
    return {'top': lambda: a[depth], 'bottom': lambda: a[-depth - 1],
            'left': lambda: a[:, depth], 'right': lambda: a[:, -depth - 1]}[side]()


def matches(line, key):
    r, g, b, alpha = line.astype(np.int16).T
    if key == 'magenta':
        yes = (r - g >= 40) & (b - g >= 30)
    elif key == 'green':
        yes = (g - r >= 40) & (g - b >= 30)
    elif key == 'loose':
        yes = (r - g >= 40) & (b - g >= 20)
    else:
        raise ValueError(key)
    return yes & (alpha > 0)


def runs(mask):
    boundaries = np.flatnonzero(np.diff(np.r_[False, mask, False]))
    return [(int(x), int(y - 1)) for x, y in boundaries.reshape(-1, 2)]


def stat(line, key):
    hit = matches(line, key)
    seq = runs(hit)
    count = int(hit.sum())
    longest = max((hi - lo + 1 for lo, hi in seq), default=0)
    return dict(count=count, opaque=int((hit & (line[:, 3] == 255)).sum()),
                median=np.median(line[hit], axis=0).tolist() if count else None,
                span=(seq[0][0], seq[-1][1]) if count else None,
                longest=longest, run_count=len(seq),
                review=count >= 8 or longest >= 3)


def fmt(value):
    if value is None:
        return '-'
    if isinstance(value, (list, tuple)):
        return ','.join(str(int(n)) if int(n) == n else str(n) for n in value)
    return value


def load(manifest, source):
    with manifest.open(newline='') as f:
        next(f)
        rows = list(csv.DictReader(f, delimiter='\t'))
    expected = {r['path_on_main'].removeprefix(PREFIX) for r in rows}
    assert len(rows) == len(expected) == 257
    present = {p.relative_to(source).as_posix() for p in source.rglob('*') if p.is_file()}
    assert expected == present
    result = {}
    for r in rows:
        rel = r['path_on_main'].removeprefix(PREFIX)
        raw = (source / rel).read_bytes()
        assert len(raw) == int(r['bytes']) and hashlib.sha256(raw).hexdigest() == r['sha256']
        assert hashlib.md5(raw).hexdigest() == r['md5']
        result[rel] = raw
    assert sum(map(len, result.values())) == 44815556
    assert Counter((Path(p).parent.as_posix(), Path(p).suffix) for p in result) == {
        ('parts', '.png'): 7, ('parts', '.webp'): 80,
        ('parts/redraw', '.png'): 161, ('parts/redraw', '.webp'): 9}
    return result


def encode_in_memory(a, codec):
    b = BytesIO()
    Image.fromarray(a).save(b, format=codec, **({'lossless': True, 'exact': True} if codec == 'WEBP' else {}))
    return decoded(b.getvalue())


def proof(raw):
    def named(name, side):
        a = decoded(raw['parts/redraw/' + name])
        return stat(edge(a, side, 0), 'magenta'), stat(edge(a, side, 0), 'loose')

    iron, gold = named('button.iron.normal.png', 'top'), named('button.small.gold.normal.png', 'left')
    assert iron[0]['count'] == 1173 and gold[0]['count'] == 26 and iron[0]['review'] and gold[0]['review']
    assert iron[1]['count'] == 1213 and gold[1]['count'] == 31
    extras = (named('button.iron.normal.png', 'left'), named('button.small.gold.normal.png', 'bottom'))
    assert [z[1]['count'] for z in extras] == [38, 49]
    name = 'parts/redraw/link.chain.link.png'
    clean = decoded(raw[name])
    # Use a clean real piece, verify all 16 lines, not just the planted location.
    baseline = [(s, d, k) for s in SIDES for d in range(4) for k in KEYS
                if stat(edge(clean, s, d), k)['count']]
    if baseline or min(clean.shape[:2]) < 36:
        for candidate in sorted(raw):
            test = decoded(raw[candidate])
            if min(test.shape[:2]) < 36:
                continue
            if not any(stat(edge(test, s, d), k)['count']
                       for s in SIDES for d in range(4) for k in KEYS):
                name, clean, baseline = candidate, test, []
                break
    assert not baseline and min(clean.shape[:2]) >= 36
    # Alpha-varying 1 px strip, away from corners for independent side tests.
    plants = []
    for side in SIDES:
        for key, rgb in (('magenta', (132, 54, 98)), ('green', (49, 109, 43))):
            a = clean.copy()
            ln = edge(a, side, 0)
            i = len(ln) // 2 - 12
            ln[i:i + 24, :3] = rgb
            ln[i:i + 12, 3] = 255
            ln[i + 12:i + 24, 3] = 127
            ln[i + 24] = (*rgb, 0)
            for codec in ('PNG', 'WEBP'):
                rt = encode_in_memory(a, codec)
                assert np.array_equal(rt[..., 3], a[..., 3])
                assert np.array_equal(rt[a[..., 3] > 0], a[a[..., 3] > 0])
                readings = [(s, d, k, t) for s in SIDES for d in range(4) for k in KEYS
                            if (t := stat(edge(rt, s, d), k))['count']]
                assert len(readings) == 1 and readings[0][:3] == (side, 0, key), readings
                st = readings[0][3]
                assert (st['count'], st['opaque'], st['span'], st['longest']) == (24, 12, (i, i + 23), 24)
                plants.append((side, key, codec, st))
    return dict(iron=iron, gold=gold, extras=extras, clean=name, clean_size=clean.shape[:2][::-1], planted=plants)


def font(sz, bold=False):
    suffix = '-Bold' if bold else ''
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + suffix + '.ttf', sz)


def flat(im, shade):
    bg = Image.new('RGBA', im.size, shade)
    bg.alpha_composite(im)
    return bg.convert('RGB')


def small(im, size):
    t = im.copy()
    t.thumbnail(size, Image.Resampling.LANCZOS)
    return flat(t, '#353842')


def focus_points(hit, width=36, maximum=4):
    # Keep the strongest uninterrupted/hit-rich region and then separate
    # clusters across the full span; also retain both endpoints.
    at = np.flatnonzero(hit)
    counts = np.convolve(hit.astype(int), np.ones(min(len(hit), width), dtype=int), mode='same')
    candidates = [int(np.argmax(counts)), int(at[0]), int(at[-1]), int(at[len(at) // 2])]
    out = []
    for x in candidates:
        lo = max(0, min(x - width // 2, len(hit) - width))
        if not any(abs(lo - old) < width // 2 for old in out):
            out.append(lo)
    return sorted(out[:maximum])


def crop_at(im, side, lo, width=36, inward=12):
    w, h = im.size
    if side in ('top', 'bottom'):
        y = 0 if side == 'top' else max(0, h - inward)
        return im.crop((lo, y, min(w, lo + width), min(h, y + inward)))
    x = 0 if side == 'left' else max(0, w - inward)
    c = im.crop((x, lo, min(w, x + inward), min(h, lo + width)))
    # Image is only turned for layout; caption retains the original coordinates.
    return c.transpose(Image.Transpose.TRANSPOSE)


def add_panel(board, y, r, raw, shade='#353842'):
    draw = ImageDraw.Draw(board)
    a = decoded(raw[r['rel']])
    im = Image.fromarray(a)
    tag = f"{r['id']}  {r['rel']}  |  {r['side']} +{r['depth']}  {r['key']}  |  {r['st']['count']} hits ({r['st']['opaque']} opaque); span {fmt(r['st']['span'])}; longest run {r['st']['longest']}"
    draw.text((14, y + 5), tag, font=font(17, True), fill='#ffffff')
    if r.get('note'):
        draw.text((14, y + 27), r['note'], font=font(15), fill='#d6e2ee')
    t = small(im, (192, 100))
    board.paste(t, (14 + (192 - t.width) // 2, y + 49 + (100 - t.height) // 2))
    line = edge(a, r['side'], r['depth'])
    coords = np.flatnonzero(matches(line, r['key']))
    # A whole-line hit map establishes distribution; marks are not on the art.
    bx, by = 14, y + 159
    draw.line((bx, by, bx + 191, by), fill='#565f71')
    for i in coords:
        x = bx + int(i) * 191 // max(1, len(line) - 1)
        draw.line((x, by - 3, x, by + 3), fill='#d3a757')
    for n, lo in enumerate(focus_points(matches(line, r['key']))):
        c = crop_at(im, r['side'], lo)
        c = c.resize((c.width * 8, c.height * 8), Image.Resampling.NEAREST)
        xx, yy = 216 + n * 298, y + 48
        board.paste(flat(c, shade), (xx, yy))
        draw.rectangle((xx - 1, yy - 1, xx + c.width, yy + c.height), outline='#657185')
        draw.text((xx, y + 149), f'8x; original along-edge coordinates {lo}–{min(len(line) - 1, lo + 35)}',
                  font=font(12), fill='#c5cedb')
    draw.line((12, y + 173, 1419, y + 173), fill='#596171')


def sheet(path, flags, raw, title, quality):
    board = Image.new('RGB', (1436, 50 + len(flags) * 176), '#191d25')
    d = ImageDraw.Draw(board)
    d.text((14, 9), title, font=font(21, True), fill='#ffffff')
    for i, r in enumerate(flags):
        add_panel(board, 38 + i * 176, r, raw)
    board.save(path, quality=quality, subsampling=0, optimize=True)


def finds_sheet(path, flags, raw, decisions):
    chosen, seen = [], set()
    for r in flags:
        verdict = decisions[r['id']]['sort']
        token = (r['rel'], r['side'], r['depth'])
        if verdict not in ('key line', 'cannot tell') or token in seen:
            continue
        chosen.append(r)
        seen.add(token)
    board = Image.new('RGB', (1328, 56 + ((len(chosen) + 1) // 2) * 156), '#171c24')
    draw = ImageDraw.Draw(board)
    draw.text((14, 10), 'DUSK KNIGHT | Kit edges | Confirmed tints and unresolved lines',
              font=font(22, True), fill='#ffffff')
    draw.text((14, 35), 'Each crop is 8x nearest neighbour; side crops are turned for layout. The whole piece is at left.',
              font=font(14), fill='#d2d8df')
    for i, r in enumerate(chosen):
        x, y = 10 + (i % 2) * 660, 56 + (i // 2) * 156
        v = decisions[r['id']]
        a = decoded(raw[r['rel']])
        im = Image.fromarray(a)
        color = '#edc687' if v['sort'] == 'key line' else '#9fcce5'
        loc = f"{r['id']} {r['rel']} | {r['side']} +{r['depth']} | {r['key']}"
        draw.text((x + 4, y + 2), loc, font=font(14, True), fill='#ffffff')
        hits = matches(edge(a, r['side'], r['depth']), r['key'])
        width = min(46, len(hits))
        scores = np.convolve(hits.astype(int), np.ones(width, dtype=int), mode='valid')
        lo = int(np.argmax(scores))
        c = crop_at(im, r['side'], lo, width=width)
        c = c.resize((c.width * 8, c.height * 8), Image.Resampling.NEAREST)
        t = small(im, (150, 84))
        board.paste(t, (x + 4 + (150 - t.width) // 2, y + 28 + (84 - t.height) // 2))
        board.paste(flat(c, '#353842'), (x + 161, y + 22))
        st = r['st']
        label = (f"{v['sort'].upper()} | {st['count']} hits, {st['opaque']} opaque | "
                 f"measured span {fmt(st['span'])}; crop {lo}–{lo + width - 1}")
        draw.text((x + 4, y + 122), label, font=font(12, True), fill=color)
        draw.text((x + 4, y + 137), textwrap.shorten(v['read'], width=92), font=font(12), fill='#c5cedb')
        draw.line((x + 4, y + 152, x + 645, y + 152), fill='#55616e')
    for quality in (90, 82, 74, 65):
        b = BytesIO()
        board.save(b, format='JPEG', quality=quality, subsampling=0, optimize=True)
        if b.tell() < 2_000_000:
            path.write_bytes(b.getvalue())
            return
    raise ValueError('Find sheet exceeds workspace file limit')


def write_report(path, raw, flags, proof, decisions, tsv):
    unique = {}
    keys_at = Counter()
    for r in flags:
        sort = decisions[r['id']]['sort']
        token = (r['rel'], r['side'], r['depth'])
        assert sort in ('key line', 'piece colour', 'cannot tell')
        assert token not in unique or unique[token] == sort, (token, unique.get(token), sort)
        unique[token] = sort
        keys_at[token] += 1
    with tsv.open(newline='') as f:
        lines = list(csv.DictReader(f, delimiter='\t'))
    assert len(lines) == 4112
    timestamp = datetime.now(ZoneInfo('America/Boise')).strftime('%Y-%m-%d %H:%M:%S %Z')
    report = [
        '# PCD-REDRAW-32: DUSK KNIGHT kit-edge tint scan',
        '',
        f'{timestamp} (TZ=America/Boise, clock read). MEASURED on root’s staged Landing 13 kit images. '
        'No pictures were edited. A visible tint line is not proof of its export history, and no look is approved here.',
        '',
        '## Rule and proof before judgment',
        '',
        'Decoded PNG and WebP through Pillow to straight 8-bit RGBA, with the same alpha rule for both. '
        'RGB inputs without an alpha channel become A=255. In decoded channel units, the magenta candidate rule '
        'is A>0, R−G≥40 and B−G≥30; the green rule is A>0, G−R≥40 and G−B≥30. '
        'Opaque means A=255; medians are channel-wise, unweighted, over hits only (including alpha). '
        'Span is [first, last] inclusive, zero-based x for rows and y for columns. Longest is the maximum consecutive hit run, not the span. '
        'For eye review, a line/key pair flags on at least 8 hits total or at least 3 consecutive hits. '
        'Smaller counts and single pixels are still in the TSV, not called clean or reviewed by eye. The two requested root examples were '
        'also rerun under A>0, R−G≥40, B−G≥20, even where already flagged.',
        '',
        '| Control | STATED by Planner or root | MEASURED strict hits / opaque | MEASURED strict median RGBA; span; longest | MEASURED loose hits / opaque |',
        '|---|---|---:|---|---:|',
    ]
    for label, stated, test in (
        ('Iron top, 1500×156', 'Planner 1,172 described as opaque; root 1,213', proof['iron']),
        ('Small gold left, 1278×192', 'Planner about 30; root 31', proof['gold']),
        ('Iron left, supplemental', 'root 38', proof['extras'][0]),
        ('Small gold bottom, supplemental', 'root 49', proof['extras'][1])):
        s, loose = test
        report.append(f"| {label} | {stated} | {s['count']} / {s['opaque']} | "
                      f"{fmt(s['median'])}; {fmt(s['span'])}; {s['longest']} | {loose['count']} / {loose['opaque']} |")
    report += [
        '',
        f"Clean control: `{PREFIX + proof['clean']}` ({proof['clean_size'][0]}×{proof['clean_size'][1]}). "
        'Zero hits for both keys across all 16 lines. The first proposed control was too short for the fixture; '
        'the fixture now requires at least 36 px in both dimensions and zero baseline hits. No original file was modified.',
        '',
        'Eight in-memory plants: for each of four sides and each key, one 1 px-wide strip planted away from the corners '
        'with 24 visible pixels (12 at A=255 and 12 at A=127) plus one matching RGB pixel at A=0. '
        'Dull plant RGB: magenta (132,54,98), green (49,109,43). PNG and lossless WebP were both read back '
        'for every plant: 16/16 matched alpha and all visible RGBA exactly; each returned 24/12 with an unbroken run of 24, '
        'median A=191, x=332–355 for top/bottom and y=82–105 for left/right, '
        'no hit on the A=0 pixel, and no other line/key hit. This verifies equivalent treatment, not that old lossy WebPs '
        'necessarily encode the same RGB as a pre-WebP source.',
        '',
        '## Full scan and eye review',
        '',
        'All staged paths, byte counts, SHA-256 and MD5 matched the manifest. 257 decoded pictures total 44,815,556 B. '
        'Every picture contributed four lines at each of depths 0, 1, 2 and 3 (4,112 TSV rows). The same physical line can '
        'yield two key tests or a separate loose check; totals below count physical lines once.',
        '',
        '| Folder under references/kit | Pictures | Line positions scanned | Outer flagged | Inner flagged | Flagged total | Key line | Piece colour | Cannot tell |',
        '|---|---:|---:|---:|---:|---:|---:|---:|---:|',
    ]
    for folder in ('parts', 'parts/redraw', None):
        imgs = [p for p in raw if folder is None or str(Path(p).parent) == folder]
        measured = {k: v for k, v in unique.items() if folder is None or str(Path(k[0]).parent) == folder}
        totals = Counter(measured.values())
        n_out = sum(k[2] == 0 for k in measured)
        report.append(f'| {folder or "Total"} | {len(imgs)} | {16 * len(imgs)} | {n_out} | '
                      f'{len(measured) - n_out} | {len(measured)} | {totals["key line"]} | '
                      f'{totals["piece colour"]} | {totals["cannot tell"]} |')
    pos = Counter(k[0] for k, v in unique.items() if v == 'key line')
    unknown = Counter(k[0] for k, v in unique.items() if v == 'cannot tell')
    report += [
        '',
        f'{len(flags)} review records for {len(unique)} flagged physical line positions, on '
        f'{len(set(k[0] for k in unique))} pictures. Key-colour lines on {len(pos)} pictures; '
        f'uncertain lines on {len(unknown)} pictures (a picture can be in both). '
        'I read each review record beside a full-piece thumbnail and whole-line hit map at up to four selected '
        'nearest-neighbour 8× windows (both ends, a dense window, and the median hit location where distinct). '
        '“Key line” means a visually distinct magenta or green strip/fringe at the outline, not necessarily unbroken. '
        '“Piece colour” means the tint is part of the depicted piece. “Cannot tell” means the few/faint candidates '
        'cannot be distinguished from the edge paint or antialiasing in the available render.',
        '',
        'The two supplementary loose records (F050/F052) are not new lines beyond F049/F051: '
        'both show broken dark magenta outside their bevels. The original named lines are F047/F053.',
        '',
        '## Exact results, including own-colour and unresolved lines',
        '',
        '| ID | Path on main | Side + depth | Tint | Hits | Opaque | Median RGBA | Inclusive span | Longest | Eye sort and read |',
        '|---|---|---|---|---:|---:|---|---|---:|---|',
    ]
    for r in flags:
        s, d = r['st'], decisions[r['id']]
        report.append(f"| {r['id']} | `{PREFIX + r['rel']}` | {r['side']} +{r['depth']} | {r['key']} | "
                      f"{s['count']} | {s['opaque']} | {fmt(s['median'])} | {fmt(s['span'])} | {s['longest']} | "
                      f"{d['sort']}: {d['read']} |")
    report += [
        '',
        '## Limits',
        '',
        'UNKNOWN outside these four positions per edge: lines 4 px or farther in, key colour stored only with zero alpha, '
        'tint below the channel-difference gates, other hues, or very sparse matches below the eye-review threshold. '
        'A composited view only judges what is distinguishable at these samples and backgrounds; no check of on-screen '
        'size, loader behaviour, original cut process, or later repairs. A strongly tinted intentional detail can match '
        'the detector; the leaf result is an example.',
        '',
        'The TSV includes every tested line, even zero-hit or below-flag lines. The accompanying JPEG shows one 8× crop '
        'beside the piece for each confirmed or unresolved physical line; the other eye sorts and duplicate loose counts '
        'remain in the table. Proof and scan can be rerun with scan_edges.py and the staged manifest; PCD32-READS.tsv is '
        'the separately recorded visual classification.',
    ]
    path.write_text('\n'.join(report) + '\n')


def scan(raw, out):
    metadata = ('path_on_main', 'width', 'height', 'side', 'depth_px', 'fixed_axis', 'fixed_coordinate', 'length_px',
                'review_ids', 'manual_loose_count', 'manual_loose_opaque', 'manual_loose_median_rgba',
                'manual_loose_span', 'manual_loose_longest')
    props = ('count', 'opaque', 'median', 'span', 'longest', 'run_count', 'review')
    flags = []
    audit = {('parts/redraw/button.iron.normal.png', 'left'),
             ('parts/redraw/button.small.gold.normal.png', 'bottom')}
    with (out / 'PCD32-SCAN.tsv').open('w', newline='') as f:
        wr = csv.writer(f, delimiter='\t', lineterminator='\n')
        wr.writerow((*metadata, *(f'{k}_{p}' for k in KEYS for p in props)))
        for rel, blob in raw.items():
            a = decoded(blob)
            h, w, _ = a.shape
            assert min(w, h) >= 4
            for choice in SIDES:
                for d in range(4):
                    ln = edge(a, choice, d)
                    ts = {key: stat(ln, key) for key in KEYS}
                    ids, loose_meta = [], ('-',) * 5
                    for key, st in ts.items():
                        if st['review']:
                            id_ = f'F{len(flags) + 1:03}'
                            flags.append(dict(id=id_, rel=rel, side=choice, depth=d, key=key, st=st))
                            ids.append(id_)
                    if d == 0 and (rel, choice) in audit:
                        st = stat(ln, 'loose')
                        id_ = f'F{len(flags) + 1:03}'
                        flags.append(dict(id=id_, rel=rel, side=choice, depth=d, key='loose', st=st))
                        ids.append(id_)
                        loose_meta = tuple(fmt(st[k]) for k in props[:5])
                    dim = h if choice in ('top', 'bottom') else w
                    wr.writerow((PREFIX + rel, w, h, choice, d, 'y' if choice in ('top', 'bottom') else 'x',
                                 dim - 1 - d if choice in ('bottom', 'right') else d, len(ln),
                                 ','.join(ids) or '-', *loose_meta, *(fmt(ts[k][p]) for k in KEYS for p in props)))
    return flags


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base', type=Path, default=BASE)
    parser.add_argument('--scan-out', type=Path, required=True)
    parser.add_argument('--review-out', type=Path)
    parser.add_argument('--finds-image', type=Path)
    parser.add_argument('--classification', type=Path)
    parser.add_argument('--report', type=Path)
    arg = parser.parse_args()
    raw = load(arg.base / 'KIT-ON-MAIN-PICTURES.tsv', arg.base / 'kit_on_main')
    calibrated = proof(raw)
    flags = scan(raw, arg.scan_out)
    print(json.dumps(dict(proof=calibrated, flags=flags), separators=(',', ':')))
    if arg.review_out:
        for i in range(0, len(flags), 8):
            sheet(arg.review_out / f'edge-review-{1 + i // 8:02}.jpg', flags[i:i + 8], raw,
                  'DUSK KNIGHT | Kit edge review | straight RGBA composited for viewing', 88)
    if arg.finds_image or arg.report:
        with arg.classification.open(newline='') as f:
            decisions = {r['id']: r for r in csv.DictReader(f, delimiter='\t')}
        assert set(decisions) == {r['id'] for r in flags}
        if arg.report:
            write_report(arg.report, raw, flags, calibrated, decisions, arg.scan_out / 'PCD32-SCAN.tsv')
        if arg.finds_image:
            finds_sheet(arg.finds_image, flags, raw, decisions)


if __name__ == '__main__':
    main()
