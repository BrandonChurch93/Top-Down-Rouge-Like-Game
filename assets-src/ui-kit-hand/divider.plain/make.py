#!/usr/bin/env python3
"""The plain rule with no star as a kit piece: `divider.plain`, a plate, by script and from nothing but the kit's
own arm of the pointed divider. A WORKING PICTURE, not called finished before Brandon approves the look sample
(the kit builder's words of Dec 9, 2026, 3:56 PM MT; the look sample's lines defeat.98, victory.103,
evolve_fuse_choice.146; the lead's order: "a plain rule with no star, by script from the kits own divider.arm").

    python3 assets-src/ui-kit-hand/divider.plain/make.py            writes divider.plain.png and divider.plain.json
    python3 assets-src/ui-kit-hand/divider.plain/make.py --check    writes nothing; makes both again and compares;
                                                                    exit 1 when either is not what the script gives now

It reads no clock and no random number. It holds no number of its own: each is in make.json beside it, or is
read from the kit by name (kit.json, the row `divider.arm`: its picture, its sha256, its caps).

WHAT IT MAKES (the kit builder's words, and where he says "my pick" his pick kept):
(1) THE ARM is the kit's piece `divider.arm` (its point at the left, its thick notched end at the right, where
    the star stood), held to the sha256 kit.json says of it.
(2) THE CUT. The arm is cut at a column before its notched end, where its cross-section is whole. The script
    finds it: see PICK (a). The columns left of the cut are kept, px for px.
(3) THE RULE is the kept columns, then the same columns mirrored left to right: pointed at both ends and
    thickest in the middle, no star, no notch. The join shows no seam: each column equals its mirror, and the
    light stays on top. Nothing is scaled.
(4) THE ROWS. The picture is cropped to the rows the rule is drawn in (PICK (b)), so the picture's height is
    the rule's own and a box's height gives its thickness. The record says where the gold's middle lies, for
    the composer to centre it on the hairline.
(5) A PLATE: its height fills the box, the two caps keep their shape, the taper between is laid along. Both
    caps are the arm's own left cap (kit.json, `caps` of the row, its first).

PICKS of this script, each inside the piece (rule 24), to undo by the line named:
 (a) WHERE THE NOTCHED END BEGINS. A column's STEP is how far it differs from the column left of it: the mean
     over the rows of the summed difference of the four channels, colour times alpha. The largest step of the
     arm is in its notched end. Read leftward from there, the end begins after the first column whose step is
     no more than `still_share` of that largest; the cut lies `clear_px` columns before the end begins, clear
     of the facet's soft start. The script fails if the cut column is not as thick as the thickest kept column
     (the rule must be thickest at its middle).
 (b) THE ROWS KEPT are those in which some kept px has an alpha of at least `row_alpha_share` of the whole;
     they must be one run of rows. What lies outside them (stray px of an alpha under that share) is cut away.
 (c) THE BODY of the rule is the px whose alpha is at least `solid_alpha_share` of the whole (the gold and the
     dark line round it). THE GOLD is the px of the body whose colour (largest channel less smallest) is at
     least `gold_chroma_share` of the strongest colour of their column. The first and the last such row at the
     middle column and at the cap give the middle there, counted in px from the picture's top edge.
 (d) --check compares the PICTURE BY ITS PX (size, mode and every px), not the file's bytes: the bytes of a PNG
     turn with the library that packs them and the px do not. The record is compared as written.
"""
import hashlib, json, sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
HAND = json.loads((HERE / 'make.json').read_text(encoding='utf-8'))
WHOLE = np.iinfo(np.uint8).max
NAME = HAND['part']


def fail(words):
    raise SystemExit(f'{NAME}: {words}')


def rel(path):
    return Path(path).resolve().relative_to(ROOT).as_posix()


def arm():
    """(1): the kit's arm as its row says it, its px and its row."""
    kit = ROOT / HAND['kit']
    rows = json.loads((kit / HAND['kit_rows']).read_text(encoding='utf-8'))['rows']
    if HAND['arm'] not in rows:
        fail(f'{rel(kit / HAND["kit_rows"])} holds no row `{HAND["arm"]}`')
    row = rows[HAND['arm']]
    path = kit / row['original']
    if hashlib.sha256(path.read_bytes()).hexdigest() != row['sha256']:
        fail(f'{rel(path)} is not the file kit.json holds by sha256')
    with Image.open(path) as kept:
        if kept.mode != 'RGBA' or list(kept.size) != row['size']:
            fail(f'{rel(path)} is {kept.mode} {kept.size}, not RGBA of the size its row says')
        px = np.asarray(kept).copy()
    return px, row, rel(path)


def steps(px):
    """PICK (a): each column's step from the column left of it; none for the first."""
    f = px.astype(np.float64)
    pre = np.dstack([f[:, :, :3] * f[:, :, 3:4] / WHOLE, f[:, :, 3:4]])
    return np.concatenate([[0.0], np.abs(pre[:, 1:] - pre[:, :-1]).sum(axis=2).mean(axis=0)])


def solid(px, column):
    """PICK (c): the first and the last row of the body in a column, or none."""
    rows = np.flatnonzero(px[:, column, 3] >= HAND['solid_alpha_share'] * WHOLE)
    return (int(rows[0]), int(rows[-1])) if rows.size else None


def gold(px, column):
    """PICK (c): the first and the last row of the gold in a column, or none."""
    col = px[:, column].astype(np.int64)
    chroma = (col[:, :3].max(axis=1) - col[:, :3].min(axis=1)) * (col[:, 3] >= HAND['solid_alpha_share'] * WHOLE)
    if chroma.max() <= 0:
        return None
    rows = np.flatnonzero(chroma >= HAND['gold_chroma_share'] * chroma.max())
    return int(rows[0]), int(rows[-1])


def read():
    px, row, path = arm()
    step = steps(px)
    peak = int(step.argmax())
    still = np.flatnonzero(step[:peak] <= HAND['still_share'] * step[peak])
    if not still.size:
        fail('no still column was found left of the notched end')
    end = int(still[-1]) + 1
    cut = end - HAND['clear_px']
    cap = row['caps'][0]
    if cut <= 2 * cap:
        fail(f'the cut at column {cut} leaves no run between the caps')
    kept = px[:, :cut]
    thick = [(lambda r: 0 if r is None else r[1] - r[0] + 1)(solid(kept, c)) for c in range(cut)]
    if thick[cut - 1] != max(thick):
        fail(f'the cut column {cut - 1} is {thick[cut - 1]} px thick and a kept column is {max(thick)}: the rule would not be thickest at its middle')
    drawn = np.flatnonzero(kept[:, :, 3].max(axis=1) >= HAND['row_alpha_share'] * WHOLE)
    if drawn.size != drawn[-1] - drawn[0] + 1:
        fail('the rows the rule is drawn in are not one run of rows')
    top, foot = int(drawn[0]), int(drawn[-1])
    return {'arm': px, 'row': row, 'path': path, 'peak': peak, 'end': end, 'cut': cut, 'cap': cap, 'top': top, 'foot': foot,
            'steps': {'largest': round(float(step[peak]), 4), 'at_cut': round(float(step[cut - 1]), 4), 'largest_kept': round(float(step[cap:cut].max()), 4)}}


def prove(px, got):
    """(3) and (4) on the picture made: the same turned left to right; each half the arm's own px; the rows whole."""
    if not np.array_equal(px, px[:, ::-1]):
        fail('the rule is not the same turned left to right')
    half = px.shape[1] // 2
    if not np.array_equal(px[:, :half], got['arm'][got['top']:got['foot'] + 1, :got['cut']]):
        fail('the left half is not the arm\'s own px')
    if px[[0, -1]][:, :, 3].max(axis=1).min() < HAND['row_alpha_share'] * WHOLE:
        fail('the first or the last row of the picture is not drawn in')
    out = {}
    for where, column in (('middle', half - 1), ('cap', got['cap'])):
        for what, rows in (('body', solid(px, column)), ('gold', gold(px, column))):
            if rows is None:
                fail(f'no {what} was found at the {where}')
            out[f'{what}_at_{where}'] = {'rows': list(rows), 'px_thick': rows[1] - rows[0] + 1, 'middle_px': (rows[0] + rows[1] + 1) / 2}
    return out


def make():
    got = read()
    kept = got['arm'][got['top']:got['foot'] + 1, :got['cut']]
    px = np.ascontiguousarray(np.concatenate([kept, kept[:, ::-1]], axis=1))
    proof = prove(px, got)
    high, wide = px.shape[:2]
    record = {
        'note': f'Written by {rel(HERE / "make.py")}; never by hand. A WORKING PICTURE, not approved. What the binder needs: `part`, `file`, `kind`, `size`, `caps`. For the composer: `body_middle_px` and `gold_middle_px` are where the middle of the whole rule (the gold and the dark line round it) and of its lit gold lie at the rule\'s middle, in px from the picture\'s top edge (the picture\'s own middle is `size[1]` / 2), and `gold_share_of_height` is the share of a box\'s height the gold is thick at the rule\'s middle; the dark line round the gold fills the rest. The rest is what the piece was made from and what the script measured on it.',
        'part': HAND['part'], 'file': HAND['file'], 'kind': 'plate', 'status': 'not approved',
        'size': [wide, high], 'caps': [got['cap'], got['cap']],
        'body_middle_px': proof['body_at_middle']['middle_px'], 'gold_middle_px': proof['gold_at_middle']['middle_px'],
        'gold_share_of_height': round(proof['gold_at_middle']['px_thick'] / high, 4),
        'made_from': {'row': HAND['arm'], 'original': got['path'], 'sha256': got['row']['sha256'], 'size': got['row']['size'], 'caps': got['row']['caps']},
        'cut': {'column': got['cut'], 'why': f'the arm\'s notched end begins at column {got["end"]} (read leftward from the arm\'s largest step, at column {got["peak"]}, the first column whose step is no more than {HAND["still_share"]} of it is column {got["end"] - 1}); the cut lies {HAND["clear_px"]} columns before it, where the cross-section is whole and as thick as any kept column. Columns 0 to {got["cut"] - 1} are kept and mirrored.',
                'end_begins_at': got['end'], 'largest_step_at': got['peak'], 'steps': got['steps']},
        'rows': {'kept': [got['top'], got['foot']], 'alpha_share': HAND['row_alpha_share'], 'why': f'the rows of the arm in which a kept px has an alpha of at least {HAND["row_alpha_share"]} of the whole; one run of rows'},
        'measured': proof,
        'px_sha256': hashlib.sha256(px.tobytes()).hexdigest(),
    }
    return px, json.dumps(record, indent=2) + '\n', got


def main():
    words = sys.argv[1:]
    if any(w != '--check' for w in words):
        fail(f'unknown word {[w for w in words if w != "--check"]}; the one word is --check')
    px, record, _ = make()
    picture, written = HERE / HAND['file'], HERE / HAND['record']
    if words:
        faults = []
        if not picture.exists():
            faults.append(f'{rel(picture)} is not there')
        else:
            with Image.open(picture) as kept:
                if kept.mode != 'RGBA' or kept.format != 'PNG':
                    faults.append(f'{rel(picture)} is {kept.format} {kept.mode}, not a PNG in RGBA')
                elif not np.array_equal(np.asarray(kept), px):
                    faults.append(f'{rel(picture)} is not the picture the script makes now')
        if not written.exists() or written.read_text(encoding='utf-8') != record:
            faults.append(f'{rel(written)} is not the record the script writes now')
        for line in faults:
            print(f'{NAME}: FAIL  {line}')
        print(f'{NAME}: {"FAIL" if faults else "PASS"}  --check, {px.shape[1]} x {px.shape[0]} px, px sha256 {hashlib.sha256(px.tobytes()).hexdigest()}')
        return 1 if faults else 0
    Image.fromarray(px, 'RGBA').save(picture, format='PNG', optimize=True)
    written.write_text(record, encoding='utf-8')
    print(f'{NAME}: wrote {rel(picture)} ({px.shape[1]} x {px.shape[0]} px, RGBA) and {rel(written)}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
