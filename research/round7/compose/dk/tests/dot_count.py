"""P2C-61 (g): how many strings the plain rule touches (a line never begins or ends with the separator dot; where
the wrap falls at it the dot is not drawn).

    python3 -B -m dk.tests.dot_count      (no browser; prints the counts, writes nothing)

Counts: the keys of the text file whose words hold a separator dot (a dot with a space each side); the text
elements of layouts/ that are laid through measure._lay with such a dot in their words (drawn, or with the
longest values), and in how many of them the dot gives way (the laid words hold a line end the words did not).
Each layout file is read by the lint itself (measure.fit_layout), at the Text sizes the lint checks it at.
"""
import collections, glob, os, sys
from dk import measure, strings

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def main():
    keys = [k for k in strings.keys() if strings.get(k).get('kind', 'text') == 'text' and measure._DOT.search(strings.get(k)['text'])]
    print('%d keys of the text file hold a separator dot: %s' % (len(keys), ', '.join(keys)))
    real = measure._lay; seen = collections.defaultdict(set); cur = [None]; other = {}
    def spy(t, st, size, width_pt, pair_last=False):
        out = real(t, st, size, width_pt, pair_last)
        if measure._DOT.search(t):
            seen[(cur[0], t)].add((round(size, 2), round(width_pt, 1), '\n' in out[0] and '\n' not in t))
            if out[0] != (measure._glue(t, st, size, width_pt) if pair_last else t): other[(cur[0], t)] = 1          # the words given to the browser are not those of before the rule (a line end, or a one-line text that is glued no more)
        return out
    measure._lay = spy
    files = sorted(glob.glob(os.path.join(ROOT, 'layouts', '*', '*.json'))); bad = 0
    try:
        for f in files:
            cur[0] = os.path.relpath(f, ROOT)
            try: measure.fit_layout(f, quiet=True)
            except Exception: bad += 1
    finally:
        measure._lay = real
    gave = {k: v for k, v in seen.items() if any(x[2] for x in v)}
    print('%d layout files read (%d could not be read)' % (len(files), bad))
    print('laid with a separator dot in the words: %d texts (a file and its words) in %d files, %d different strings' % (len(seen), len({k[0] for k in seen}), len({k[1] for k in seen})))
    print('the dot gives way (it is not drawn, a line ends there): %d texts in %d files, %d different strings' % (len(gave), len({k[0] for k in gave}), len({k[1] for k in gave})))
    print('the words given to the browser differ from those before the rule (a line end, or no glue on a text of one line): %d texts in %d files' % (len(other), len({k[0] for k in other})))
    by = collections.Counter(k[0].split(os.sep)[1] for k in gave)
    print('by screen: ' + (', '.join('%s %d' % kv for kv in sorted(by.items())) or 'none'))
    for t in sorted({k[1] for k in gave})[:40]: print('   ' + t.replace('\u00a0', '\u237d'))
    return 0


if __name__ == '__main__': sys.exit(main())
