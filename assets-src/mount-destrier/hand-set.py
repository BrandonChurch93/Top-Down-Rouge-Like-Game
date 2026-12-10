"""HAND-SET IN THE FIRST WORDS of what hangs on the ride of wing-sweep-ride.mjs, and the facts line beside it
(tests/sim/cards/outside-rides.list.ts, its head: `a figure or a still that hangs on a file of this list is HAND-SET,
and says so in its first words ... The facts line beside each still (playersRide: false) is each owner's own`; the
lead, Dec 7, 2026, 9:17 AM MT: `YOUR NEXT ROW YES`).

  node assets-src/mount-destrier/wing-sweep-ride.mjs     (the ride, scratch: its facts hold the line and what it was handed)
  python3 assets-src/mount-destrier/hand-set.py

NO STILL IS MADE ANEW. For each record of the picks (hand-set.json):
  the facts line (`playersRide: false`), what the ride was handed (the ride's own facts) and the first words at the
  head of the note are laid where the picks say;
  each committed sheet it names has its TITLE ALONE laid anew, the first words first, IN THE JPEG'S OWN BLOCKS (the
  package jpeglib: `pip install jpeglib`; PIL writing a JPEG again changes pixels all over it, MEASURED, so it is not
  used for the sheet): the blocks that hold the title are written anew (of the light, those that hold a row of its
  ink; of the colour, stored coarser, the whole units over the title's rows; the title's rows filled with the sheet's
  own ground, the words written by the sheet's own letters; the rows between the title and the end of those blocks as
  the sheet had them), and every other block is the sheet's own, untouched; under its own name;
  films it names are not committed and are not touched (they were mailed; their scratch is gone): the record says so.
It stops with NOT PROVEN unless: the ride made on this tree is the recorded one (its steps, its last tick, its stages,
its halt and every sweep's tick and step); the new title fits the sheet; under the blocks written anew NO pixel
differs but in the one row next under them, which a reader of a JPEG draws with a share of their colour; between the
title and that row no colour stands further from what it was than the picks allow; every block under those written
anew, read back from the file, is the block that was; in the title more pixels change than the picks ask; the file stays
under the cap of a proof. A record that says the words already is left as it is (run twice, nothing is written).
"""
import hashlib
import io
import json
import os
import shutil
import sys
import tempfile

import jpeglib
import numpy as np
from PIL import Image, ImageDraw, ImageFont, JpegImagePlugin

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
M = json.load(open(os.path.join(HERE, 'hand-set.json')))
WORDS = M['words']
SAID = f"{WORDS} ({M['said']})"
MOST = 3 * 1000 * 1000                       # the cap of a proof (the lead: `no proof over 3 MB`)
GOLD, PAPER = (232, 190, 96), (24, 22, 28)   # the sheets' own title colour and ground (wing-sweep-proof.py, wing-between.py)
BY = 'assets-src/mount-destrier/hand-set.py'

facts_path = os.path.join(ROOT, 'out/work/rider/sweep/ride-facts.json')
if not os.path.exists(facts_path):
    sys.exit('NOT PROVEN: no ride (node assets-src/mount-destrier/wing-sweep-ride.mjs first)')
ride = json.load(open(facts_path))
if ride.get('playersRide') is not False or 'handed' not in ride:
    sys.exit("NOT PROVEN: the ride's facts hold no facts line")
handed = ride['handed']


def at(record, keys):
    for key in keys:
        record = record[key]
    return record


def dump(path, record, like):
    """Written as it was written: one space of indent, the file's own last newline, its own non-ASCII letters."""
    text = json.dumps(record, indent=1, ensure_ascii=like.isascii())
    open(path, 'w').write(text + ('\n' if like.endswith('\n') else ''))


def same_ride(was):
    """The ride of this tree is the one the record's stills were cut from."""
    mine = dict(steps=ride['steps'], lastTick=ride['tick'], stages=ride['stages'], halt=ride['halt'], sweeps=[(s['n'], s['tick'], s['step']) for s in ride['sweeps']])
    theirs = dict(steps=was['steps'], lastTick=was['lastTick'], stages=was['stages'], halt=was['halt'], sweeps=[(s['n'], s['tick'], s['step']) for s in was['sweeps']])
    return mine == theirs


def title_anew(sheet, title):
    """The title alone laid anew on the committed sheet, in the JPEG's own blocks. Returns what was measured."""
    path = os.path.join(HERE, sheet['file'])
    raw = open(path, 'rb').read()
    was = Image.open(io.BytesIO(raw))
    was.load()
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', title['size'])
    new = f"{WORDS}: {title['was']}"
    rows = title['top'] + title['step']                     # the first row of the line under the title
    if ImageDraw.Draw(was).textlength(new, font=font) > was.width - 2 * title['left']:
        sys.exit(f"NOT PROVEN: the new title is wider than {sheet['file']}")
    whole = jpeglib.read_dct(path)
    tall = max(int(v) for v in whole.samp_factor[:, 0]) * 8  # the rows of one whole unit of the JPEG (its colour is stored coarser)
    band = -(-rows // tall) * tall                            # whole units that hold the title
    strip = was.crop((0, 0, was.width, band))                 # the rows between the title and the band's end stay the sheet's own
    d = ImageDraw.Draw(strip)
    d.rectangle((0, 0, strip.width - 1, rows - 1), fill=PAPER)
    d.text((title['left'], title['top']), new, font=font, fill=GOLD)
    # THE BLOCKS WRITTEN ANEW: of the light, those alone that hold a row of the new title's ink (the old title's ink lay in
    # the same rows: the same letters at the same place); of the colour, stored coarser, the whole band.
    ink = np.where((np.asarray(strip)[:rows].astype(int) != np.array(PAPER)).any(axis=2).any(axis=1))[0]
    light = -(-(int(ink.max()) + 1) // 8)
    if light * 8 > rows:
        sys.exit(f"NOT PROVEN: the title's ink of {sheet['file']} reaches under its rows")
    tmp = tempfile.mkdtemp()
    try:
        strip.save(os.path.join(tmp, 'strip.jpg'), 'JPEG', qtables=was.quantization, subsampling=JpegImagePlugin.get_sampling(was))
        part = jpeglib.read_dct(os.path.join(tmp, 'strip.jpg'))
        if not np.array_equal(part.qt, whole.qt) or not np.array_equal(part.samp_factor, whole.samp_factor) or part.Y.shape[1] != whole.Y.shape[1]:
            sys.exit('NOT PROVEN: the strip is not written as the sheet is')
        anew = {'Y': light, 'Cb': part.Cb.shape[0], 'Cr': part.Cr.shape[0]}
        for name, n in anew.items():
            getattr(whole, name)[:n] = getattr(part, name)[:n]
        kept = {name: getattr(whole, name)[n:].copy() for name, n in anew.items()}
        whole.write_dct(os.path.join(tmp, 'sheet.jpg'))
        out = open(os.path.join(tmp, 'sheet.jpg'), 'rb').read()
        # EVERY BLOCK UNDER THE BAND IS THE SHEET'S OWN: read back from the file written and held to the file that was
        back, first = jpeglib.read_dct(os.path.join(tmp, 'sheet.jpg')), jpeglib.read_dct(path)
        blocks = 0
        for name, n in anew.items():
            if not np.array_equal(getattr(back, name)[n:], getattr(first, name)[n:]) or not np.array_equal(kept[name], getattr(first, name)[n:]):
                sys.exit(f"NOT PROVEN: a block under the band of {sheet['file']} is not the sheet's own")
            if not np.array_equal(getattr(back, name)[:n], getattr(part, name)[:n]):
                sys.exit(f"NOT PROVEN: the band of {sheet['file']} is not as it was written")
            blocks += int(getattr(first, name)[n:].shape[0] * getattr(first, name).shape[1])
    finally:
        shutil.rmtree(tmp)
    got = Image.open(io.BytesIO(out))
    a, b = np.asarray(was.convert('RGB')).astype(int), np.asarray(got.convert('RGB')).astype(int)
    if a.shape != b.shape:
        sys.exit('NOT PROVEN: another size')
    off = np.abs(a - b).max(axis=2)
    # AS A PICTURE: the title's rows; the rows between it and the band's end together with the ONE row under the band
    # (a reader of a JPEG blends the colour of a row with the row beside it, so the first row under the band is drawn
    # with a share of the band's colour though its own blocks are untouched); every row under that.
    inside, between, under = off[:rows], off[rows:band + 1], off[band + 1:]
    changed = int((inside > 8).sum())
    if int((under > 0).sum()) > 0:
        sys.exit(f"NOT PROVEN: under the band of {sheet['file']} {int((under > 0).sum())} pixels differ")
    most = int(between.max()) if between.size else 0
    if most > M['mostLevelsOff']:
        sys.exit(f"NOT PROVEN: between the title and the first row under the band of {sheet['file']} a colour stands {most} levels off (allowed: {M['mostLevelsOff']})")
    if changed <= M['leastPixels']:
        sys.exit(f"NOT PROVEN: only {changed} pixels of the title of {sheet['file']} change")
    if len(out) >= MOST:
        sys.exit(f"NOT PROVEN: {sheet['file']} would be {len(out)} bytes")
    open(path, 'wb').write(out)
    return dict(by=BY, note=f"{SAID}: the TITLE ALONE of this sheet was laid anew by {BY}, the first words first, in the JPEG's own blocks: the blocks of the light of its first {light * 8} rows and of the colour (stored coarser) of its first {band} rows were written anew (the title's {rows} rows filled with the sheet's ground and the words written by the sheet's own letters; the rows between as the sheet had them) and every other block is the sheet's own, untouched (read back and held to the file that was). As a picture, the one row under the band is drawn with a share of the band's colour by the reader of the JPEG; every row under that is pixel for pixel as it was. No still of it was made anew.",
                title=new, titleRows=rows, lightRowsAnew=light * 8, bandRows=band, blocksUnderTheBandHeldTheSame=blocks, underTheBandPixelsThatDiffer=int((under > 0).sum()), underTheBandPixels=int(under.size),
                underTheTitleMostLevelsOff=most, underTheTitlePixelsThatDiffer=int((between > 0).sum()), inTheTitlePixelsThatDiffer=changed,
                was=dict(bytes=len(raw), sha256=hashlib.sha256(raw).hexdigest()))


done = []
for rec in M['records']:
    path = os.path.join(HERE, rec['file'])
    like = open(path).read()
    record = json.loads(like)
    if all(at(record, keys).get('playersRide') is False for keys in rec['says']):
        done.append(f"{rec['file']}: says it already, left as it is")
        continue
    if 'ride' in record and not same_ride(record['ride']):
        sys.exit(f"NOT PROVEN: the ride of this tree is not the ride of {rec['file']}")
    for keys in rec['sheets']:
        sheet = at(record, keys)
        sheet['handSet'] = title_anew(sheet, rec['title'])
        sheet['bytes'] = os.path.getsize(os.path.join(HERE, sheet['file']))
    for keys in rec['films']:
        at(record, keys)['handSet'] = dict(by=BY, note=f"{SAID}: the films named here are NOT COMMITTED and none was made anew or changed: they went with their mail and their scratch is gone. Their pictures carry no line of words; this record is where they say it.")
    for keys in rec['says']:
        thing = at(record, keys)
        thing['playersRide'] = False
        thing['handed'] = dict(handed)
        if isinstance(thing.get('note'), str) and not thing['note'].startswith(WORDS):
            thing['note'] = f"{SAID}. {thing['note']}"
    dump(path, record, like)
    done.append(f"{rec['file']}: " + '; '.join([f"{'.'.join(k) or 'the record'} says it" for k in rec['says']] + [f"sheet {at(record, k)['bytes']} B, {at(record, k)['handSet']['blocksUnderTheBandHeldTheSame']} blocks under the band the sheet's own, under the band's first row {at(record, k)['handSet']['underTheBandPixelsThatDiffer']} of {at(record, k)['handSet']['underTheBandPixels']} pixels differ, between the title and that row most {at(record, k)['handSet']['underTheTitleMostLevelsOff']} levels off on {at(record, k)['handSet']['underTheTitlePixelsThatDiffer']} pixels, in the title {at(record, k)['handSet']['inTheTitlePixelsThatDiffer']} pixels changed" for k in rec['sheets']]))
print('\n'.join(done))
print(f'PROVEN: {len(M["records"])} records')
