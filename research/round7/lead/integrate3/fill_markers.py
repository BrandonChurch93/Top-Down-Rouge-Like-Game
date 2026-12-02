#!/usr/bin/env python3
"""fill_markers.py [--edits-count N] [--dry] : fills the markers of the plan record's list of edits.

Reads the list as the integrator left it (kept at lead/integrate3/record/edits.unfilled.json, md5 below),
fills each marker in the field `new` with its value from lead/integrate3/MARKERS.json, and writes the
filled list to plan_record_integrator/close/edits.json, where the assembler reads it.
The notes keep the markers' names. {T} in a value is the clock read here, Mountain Time.
Without --edits-count the marker {EDITS-COUNT} stays, and the script says so.
Prints a few lines only. Python 3 standard library only."""
import json, re, sys, os, hashlib, subprocess, shutil

R7 = '/home/user/workspace/dk_decisions/round7'
LIVE = R7 + '/plan_record_integrator/close/edits.json'
KEEP = R7 + '/lead/integrate3/record/edits.unfilled.json'
VALS = R7 + '/lead/integrate3/MARKERS.json'
LOG = R7 + '/lead/integrate3/record/FILLED.md'
UNFILLED_MD5 = '04d083099a428e7874ddfcd7dbb18a21'  # with his words of 10:48 and 10:49 AM MT, Dec 2 (record/add_dec2_words.py); before them 90d5dec173f9f03bdb2270f1fbf9548c
# how often each marker stands in a field `new`, by edit id (plan_record_integrator/close/READING.md)
EXPECT = {
    'P15': {'KIT-ANSWER': 1, 'P2C-LAST-TIME': 1, 'R4-PICTURES': 1, 'R4-MODULES': 1, 'R4-TIME': 1, 'R4-READ': 1,
            'KNOWN-COUNT': 1, 'EDITS-COUNT': 1, 'LAYOUTS-COUNT': 1},
    'P16': {'OPEN-TIME': 1},
    'P19': {'KIT-COUNT': 1},
    'P20': {'KNOWN-COUNT': 1},
    'P22': {'KIT-ANSWER': 1},
}
BANNED = ['\u2014', '\u2013', '"', 'scrape', 'scraping', 'crawl', 'crawling']


def md5(p):
    return hashlib.md5(open(p, 'rb').read()).hexdigest()


def main():
    args = sys.argv[1:]
    dry = '--dry' in args
    n_edits = None
    if '--edits-count' in args:
        n_edits = args[args.index('--edits-count') + 1]
        assert re.fullmatch(r'\d{1,3}(,\d{3})*', n_edits), 'the count as 1,234'
    os.makedirs(os.path.dirname(KEEP), exist_ok=True)
    if not os.path.exists(KEEP):
        assert md5(LIVE) == UNFILLED_MD5, 'the live list is not the unfilled one and no kept copy stands: %s' % md5(LIVE)
        shutil.copy2(LIVE, KEEP)
    assert md5(KEEP) == UNFILLED_MD5, 'the kept copy is not the unfilled list: %s' % md5(KEEP)
    T = subprocess.check_output("TZ=America/Boise date '+%-I:%M %p'", shell=True, text=True).strip()
    V = {k: v for k, v in json.load(open(VALS)).items() if not k.startswith('_')}
    if n_edits is not None:
        V['EDITS-COUNT'] = n_edits
    for k, v in V.items():
        V[k] = v.replace('{T}', T)
        for b in BANNED:
            assert b not in V[k], 'a barred mark or word in the value of %s: %r' % (k, b)
        assert all(ord(c) < 128 for c in V[k]), 'not ASCII: %s' % k
        assert not re.search(r'\{[A-Z0-9-]+\}', V[k]), 'a marker inside the value of %s' % k
    E = json.load(open(KEEP))
    assert len(E) == 39, len(E)
    filled, left = {}, {}
    for e in E:
        assert not re.search(r'\{[A-Z][A-Z0-9-]+\}', e.get('old') or ''), 'a marker in old: %s' % e['id']
        found = {}
        for m in re.finditer(r'\{([A-Z][A-Z0-9-]+)\}', e['new']):
            found[m.group(1)] = found.get(m.group(1), 0) + 1
        assert found == EXPECT.get(e['id'], {}), 'markers of %s are not as expected: %s' % (e['id'], found)
        for k in found:
            if k in V:
                e['new'] = e['new'].replace('{%s}' % k, V[k])
                filled[k] = filled.get(k, 0) + found[k]
            else:
                left[k] = left.get(k, 0) + found[k]
    # form checks on the filled text
    p15 = [e for e in E if e['id'] == 'P15'][0]['new']
    assert 'MT, Dec 2: `research/round7/lead/farm/r4/SNAPSHOT.txt`' in p15, 'the seam before R4-READ'
    assert '(p) (15)). What the fourth drawing still showed' in p15, 'the seam after R4-READ'
    assert 'at 9:55 AM MT, Dec 2, 2026.' in p15, 'the seam after P2C-LAST-TIME'
    out = json.dumps(E, ensure_ascii=False, indent=1) + '\n'
    assert json.dumps(json.load(open(KEEP)), ensure_ascii=False, indent=1) + '\n' == open(KEEP).read(), 'the kept copy is not in the form this script writes'
    tot = sum(len(e['new']) for e in E)
    line = 'filled %s ; left %s ; clock %s ; edits %d ; characters of new %d' % (
        ', '.join('%s x%d' % kv for kv in sorted(filled.items())), ', '.join('%s x%d' % kv for kv in sorted(left.items())) or 'none', T, len(E), tot)
    if dry:
        print('DRY', line)
        return 0
    open(LIVE, 'w').write(out)
    h = md5(LIVE)
    with open(LOG, 'a') as o:
        o.write('- %s MT, Dec 2, 2026: %s ; md5 of the filled list %s ; from the unfilled list %s.\n' % (T, line, h, UNFILLED_MD5))
    print(line)
    print('md5', h)
    return 0


if __name__ == '__main__':
    sys.exit(main())
