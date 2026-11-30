#!/usr/bin/env python3
"""Print the Round 6 entries of one code.

Usage, from the repo's root:
    python3 research/round6/tools/entry.py AT93-2        a Round 6 tile
    python3 research/round6/tools/entry.py AT93          a Round 6 sheet
    python3 research/round6/tools/entry.py AT1-2         the Round 5 tile the entries follow
    python3 research/round6/tools/entry.py AT1           every entry that follows a tile of that Round 5 sheet
    python3 research/round6/tools/entry.py AT93-2 --json the same, as JSON
    python3 research/round6/tools/entry.py --after EN101-1   the entries that are drawn after that Round 6 tile

It reads references/ROUND6-ENTRIES.json. The same words are set out for reading in the file each
entry names under `file`.
"""
import json
import re
import sys

ENTRIES = 'references/ROUND6-ENTRIES.json'


def main(argv):
    as_json = '--json' in argv
    after = '--after' in argv
    args = [a for a in argv if not a.startswith('--')]
    if not args:
        print(__doc__)
        return 1
    code = args[0].strip('`')
    E = json.load(open(ENTRIES, encoding='utf-8'))
    if after:
        hit = [e for e in E if code in e.get('after', [])]
    else:
        def old(e):
            m = re.match(r'\s*`?([A-Z]{2}\d+)(-\d+)?', e['follows'])
            return (m.group(1), m.group(1) + (m.group(2) or '')) if m else ('', '')
        hit = [e for e in E if code in (e['new'], e['sheet']) or code in old(e)]
    if not hit:
        print('no entry for', code)
        return 1
    if as_json:
        print(json.dumps(hit, indent=1, ensure_ascii=False))
        return 0
    for e in hit:
        head = e['new'] or 'plate (no code of its own)'
        print(f"== {head}, follows {e['follows']}: {e['name']}")
        print(f"   {e['action']}, pictures to draw: {e['pictures']}" + (f", device: {e['device']}" if e.get('device') else '')
              + f"   [{e['group']}; {e['file']}]")
        if e.get('after'):
            print('   Drawn after:', ', '.join(e['after']))
        print('   Pass in:')
        for p in e['pass_in'] or ['nothing']:
            print('     -', p)
        for k, label in (('change', 'Change'), ('keep', 'Keep'), ('test', 'Test'), ('source', 'Source')):
            print(f'   {label}: {e[k]}')
        print(f"   Cause and evidence: {e['cause']}. {e['evidence']}")
        print()
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
