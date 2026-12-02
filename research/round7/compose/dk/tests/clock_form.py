"""The one form of the clock (RULINGS-G2 P2C-106 (a)): two digits of minutes, a colon, two digits of seconds.

    python3 -B -m dk.tests.clock_form            the layouts and the lists as they stand
    python3 -B -m dk.tests.clock_form --test     the reader's own checks

Reads every layout under layouts/<screen>/ (the pilot's fixtures at the top of layouts/ are skipped, P2C-94) and
every .md and .json file of list/. No browser, no picture, no file written.
  MISS  a fill of `{clock}` in a layout that is not in the form, with digits or with none (P2C-111 (e): a fixture
        gives the time; the lint, dk.measure --fit-layout, fails the same fill)
  LOOK  words typed into a layout or a list that write minutes with one digit (`3:30`). A time of day (`8:03 AM`)
        is not a clock.
Exit 1 on a MISS.
"""
import collections, glob, json, os, re, sys

from dk import strings

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ONE_DIGIT = re.compile(r'(?<![0-9A-Za-z:,.])[0-9]:[0-5][0-9](?![0-9:])(?! ?[AP]M)')          # not a time of day, not a file's line (`RUL3:57`)


def fills(layout):
    """[(text_key, the fill of clock)] of every element of a layout that fills `{clock}`; [(words)] typed with a one-digit clock."""
    got = []; typed = []
    def walk(o):
        if isinstance(o, dict):
            v = o.get('vars')
            if isinstance(v, dict) and 'clock' in v: got.append((o.get('text_key'), str(v['clock'])))
            if isinstance(o.get('text'), str) and 'text_key' not in o and ONE_DIGIT.search(o['text']): typed.append(o['text'])
            for x in o.values(): walk(x)
        elif isinstance(o, list):
            for x in o: walk(x)
    walk(layout); return got, typed


def scan():
    n = 0; files = 0; miss = collections.Counter(); look = collections.Counter(); typed = collections.Counter(); keys = collections.Counter()
    for f in sorted(glob.glob(os.path.join(ROOT, 'layouts', '*', '*.json'))):
        try: lay = json.load(open(f, encoding='utf-8'))
        except Exception: continue          # a file a writer is writing this second
        files += 1; screen = os.path.basename(os.path.dirname(f)); got, ty = fills(lay)
        for key, ck in got:
            n += 1; keys[key] += 1
            if strings.clock_ok(ck): continue
            (miss if any(c.isdigit() for c in ck) else look)[(screen, key, ck)] += 1
        for t in ty: typed[(screen, t)] += 1
    lists = collections.Counter()
    for f in sorted(glob.glob(os.path.join(ROOT, 'list', '*.md')) + glob.glob(os.path.join(ROOT, 'list', '*.json'))):
        c = len(ONE_DIGIT.findall(open(f, encoding='utf-8').read()))
        if c: lists[os.path.basename(f)] = c
    return dict(files=files, fills=n, keys=keys, miss=miss, look=look, typed=typed, lists=lists)


def test():
    bad = 0
    def check(what, ok):
        nonlocal bad; bad += not ok; print(('ok    ' if ok else 'MISS  ') + what)
    lay = {'children': [{'text_key': 'run.hud.clock', 'vars': {'clock': '07:42'}}, {'text_key': 'menu.land.boss_time', 'vars': {'clock': '3:30'}},
                        {'text_key': 'menu.resume.clock', 'vars': {'clock': '\u2013'}}, {'text': 'Best 8:21'}, {'text': 'Saved at 8:03 AM'}, {'text': 'LENGTH 10:00'}, {'text': 'STATED RUL3:57'}]}
    got, typed = fills(lay)
    check('three fills of {clock} are read, the typed `Best 8:21` is found, a time of day, `10:00` and a file\'s line `RUL3:57` are not', len(got) == 3 and typed == ['Best 8:21'])
    check('`07:42` is the form; `3:30` and the dash are not', [strings.clock_ok(c) for _, c in got] == [True, False, False])
    check('every key of the text file that holds `{clock}` fills with the table\'s value in the form',
          all(strings.clock_ok(strings.placeholders()['clock']) and strings.placeholders()['clock'] in strings.longest(k) for k in strings.keys() if '{clock}' in (strings.get(k)['text'] or '')))
    print('PASS' if not bad else 'MISS: %d' % bad); return 1 if bad else 0


def main(argv):
    if '--test' in argv: return test()
    r = scan()
    print('P2C-106 (a), the clock in two digits of minutes, a colon, two digits of seconds: %d layouts read, %d fills of `{clock}` in %d keys (%s)'
          % (r['files'], r['fills'], len(r['keys']), ', '.join('`%s` %d' % kv for kv in sorted(r['keys'].items()))))
    print('fills not in the form: %d with digits (MISS), %d with no digit (MISS, P2C-111 (e)); words typed into a layout with a one-digit clock: %d (LOOK); one-digit clocks in list/: %d in %d files (LOOK)'
          % (sum(r['miss'].values()), sum(r['look'].values()), sum(r['typed'].values()), sum(r['lists'].values()), len(r['lists'])))
    for (screen, key, ck), c in sorted(r['miss'].items()): print('  MISS  %s: `%s` filled with clock="%s" in %d element%s' % (screen, key, ck, c, '' if c == 1 else 's'))
    for (screen, key, ck), c in sorted(r['look'].items()): print('  MISS  %s: `%s` filled with clock="%s" in %d element%s' % (screen, key, ck, c, '' if c == 1 else 's'))
    for (screen, t), c in sorted(r['typed'].items()): print('  LOOK  %s: typed words "%s" in %d element%s' % (screen, t[:80], c, '' if c == 1 else 's'))
    for f, c in sorted(r['lists'].items()): print('  LOOK  list/%s: %d' % (f, c))
    bad = bool(r['miss'] or r['look']); print('MISS' if bad else 'PASS'); return 1 if bad else 0


if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
