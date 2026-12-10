#!/usr/bin/env python3
"""face-ink.py: where the INK of the display face's letters stands, as a table the painter and the strip's test read.

    python3 tests/ui/fit/face-ink.py            writes src/ui/face-ink.json
    python3 tests/ui/fit/face-ink.py --check    writes nothing; exit 1 if the file on hand differs

The lead's rule of Dec 5, 2026, 10:01 PM MT (on Brandon's word of 9:31 PM): a word of the run's top strip stands
centred both ways in the clear room of its plate by its drawn INK, "the ink, not the line box". The painter's
canvas tells a word's advance and its line; it does not tell how far in from the advance the first and the last
letter's ink begins and ends, nor how high a capital or a figure stands. This script reads them from the font
file the built game draws in (the kit's register names it: public/assets/ui/kit/register.json `fonts.display`),
at every weight a style of src/data/ui/styles.json names, with the features the register's row of the face asks
(`features`: the lining, tabular figures; the page gives the same to the browser, src/ui/paint.ts), by the outlines alone (fontTools; no HarfBuzz is needed for a letter's own bounds):
  sides  for each character, how far its ink begins after its advance's start and ends before its advance's end, in em;
  caps   the height of the capitals over the baseline, in em (the figures of this face are as high: `figures`
         is written beside it so a reader sees it);
  ascent the height of the highest small letter with a stem (b, d, f, h, k, l) over the baseline, in em: higher
         than a capital in this face; the box of a word on a plate laid by its word's box is counted from it
  tails  for each letter with a tail (g, y, p, q, j), how far its ink reaches under the baseline, in em;
  hangs  for every other character whose ink hangs under the baseline (a comma, a bracket, this face's capital J
         and Q), how far, in em: deeper than HANG_TIMES the dip of the round capital, which stands on the line;
  rise, fall  the face's own line (hhea), in em: what the browser lays a line of it by.
A character with no ink (the space) has its whole advance as its right side. Nothing here is a number of the
game: ROUND is how fine the table is kept.
"""
import json, os, re, sys

from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
OUT = os.path.join(ROOT, 'src', 'ui', 'face-ink.json')
KIT = os.path.join('public', 'assets', 'ui')
ROUND = 4                                   # places of an em kept
AXIS = 'wght'
CAPITAL = 'H'                               # a capital with a flat head and foot
FIGURES = '0123456789'
TAILS = 'gypqj'                             # the letters with a tail (the lead's ruling of Dec 6, 2026, 4:09 AM MT)
ROUND_CAPITAL = 'O'                         # a capital that dips under the line by its curve alone
HANG_TIMES = 2                              # a character hangs where it dips more than so many times that curve's dip
STEMS = 'bdfhkl'                            # the small letters that stand higher than a capital (the kit's rows (v), (w), (x) of Dec 6, 2026: a reader counts a word's height from them)


def load(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f: return json.load(f)


def single_subs(font, tags):
    """The one-for-one glyph changes of the features asked, in the order the font lists its lookups."""
    out = {}
    gsub = font['GSUB'].table if 'GSUB' in font else None
    if gsub is None: return out
    lookups = sorted({i for rec in gsub.FeatureList.FeatureRecord if rec.FeatureTag in tags for i in rec.Feature.LookupListIndex})
    for i in lookups:
        for sub in gsub.LookupList.Lookup[i].SubTable:
            sub = getattr(sub, 'ExtSubTable', sub)
            mapping = getattr(sub, 'mapping', None)
            if isinstance(mapping, dict): out[i] = {**out.get(i, {}), **mapping}
    return [out[i] for i in lookups if i in out]


def main():
    styles = load(os.path.join('src', 'data', 'ui', 'styles.json'))
    register = load(os.path.join(KIT, 'kit', 'register.json'))
    face = register['fonts']['display']
    tags = set(re.findall(r"'(\w{4})'", face.get('features', '')))
    weights = sorted({int(row['weight']) for row in styles['styles'].values() if isinstance(row, dict) and row.get('font') == 'display' and 'weight' in row})
    font = TTFont(os.path.join(ROOT, KIT, face['file']))
    em = font['head'].unitsPerEm
    cmap = font.getBestCmap()
    subs = single_subs(font, tags)
    # Every character the game's table of widths holds (src/ui/face-widths.json, made by face-widths.py from the
    # game's own words): the dash of "no value" and the sign of a multiplier are words of the game as well.
    widths = load(os.path.join('src', 'ui', 'face-widths.json'))['faces']['display']
    chars = sorted({ch for row in widths.values() for ch in row['plain']['adv']} | {chr(c) for c in range(0x20, 0x7f)})
    table = {}
    for weight in weights:
        glyphs = font.getGlyphSet(location={AXIS: weight}) if 'fvar' in font else font.getGlyphSet()

        def ink(ch):
            name = cmap.get(ord(ch))
            if name is None: return None
            for mapping in subs: name = mapping.get(name, name)
            pen = BoundsPen(glyphs)
            glyphs[name].draw(pen)
            return pen.bounds, glyphs[name].width

        sides = {}
        for ch in chars:
            got = ink(ch)
            if got is None: continue
            bounds, adv = got
            sides[ch] = [0, round(adv / em, ROUND)] if bounds is None else [round(bounds[0] / em, ROUND), round((adv - bounds[2]) / em, ROUND)]
        def dip(ch):
            got = ink(ch)
            return 0 if got is None or got[0] is None else max(0, -got[0][1])

        table[str(weight)] = {
            'caps': round(ink(CAPITAL)[0][3] / em, ROUND),
            'figures': round(sorted(ink(ch)[0][3] for ch in FIGURES)[len(FIGURES) // 2] / em, ROUND),
            'ascent': round(max(ink(ch)[0][3] for ch in STEMS if ink(ch) is not None and ink(ch)[0] is not None) / em, ROUND),
            'sides': sides,
            'tails': {ch: round(-ink(ch)[0][1] / em, ROUND) for ch in TAILS if ink(ch) is not None and ink(ch)[0] is not None},
            'hangs': {ch: round(dip(ch) / em, ROUND) for ch in chars if ch not in TAILS and dip(ch) > HANG_TIMES * dip(ROUND_CAPITAL)},
        }
    made = {
        '_note': 'Made by tests/ui/fit/face-ink.py; never edited by hand. Lengths in em.',
        'file': face['file'],
        'features': sorted(tags),
        'rise': round(font['hhea'].ascent / em, ROUND),
        'fall': round(-font['hhea'].descent / em, ROUND),
        'weights': table,
    }
    text = json.dumps(made, ensure_ascii=False, indent=1, sort_keys=True) + '\n'
    if '--check' in sys.argv:
        on_hand = open(OUT, encoding='utf-8').read() if os.path.exists(OUT) else ''
        if on_hand != text:
            print('face-ink.py: src/ui/face-ink.json is not what the font file gives; run the script and commit the file')
            sys.exit(1)
        print('face-ink.py: the file on hand is what the font file gives')
        return
    with open(OUT, 'w', encoding='utf-8') as f: f.write(text)
    print(f'face-ink.py: {len(weights)} weights, {len(chars)} characters, capitals {[table[w]["caps"] for w in table]}, figures {[table[w]["figures"] for w in table]}')


if __name__ == '__main__':
    main()
