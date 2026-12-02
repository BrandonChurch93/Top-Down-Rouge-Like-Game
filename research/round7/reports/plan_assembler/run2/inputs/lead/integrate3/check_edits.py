#!/usr/bin/env python3
"""Checks (and, on a copy, applies) a list of edits to the plan files.

  python3 check_edits.py <edits.json> [--root /tmp/plan_stage1/v0]
  python3 check_edits.py <edits.json> --root <your own copy> --apply

edits.json is a list of objects: id, ruling, file, old, new, note.
An edit holds only if `old` stands exactly once in the file and no two edits of one file overlap.
If any edit fails, nothing is changed and the exit code is 1.
Run a second time with --apply on the same copy, it sees every `new` in place and changes nothing.
Python 3 standard library only.
"""
import json, sys, pathlib, argparse

BANNED = ['\u2014', 'scrape', 'scraping', 'crawl', 'crawling']
READ_ONLY = ['/tmp/plan_stage1/v0', '/tmp/plan_stage1/base', '/home/user/workspace/tdr_r6']

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('edits')
    ap.add_argument('--root', default='/tmp/plan_stage1/v0')
    ap.add_argument('--apply', action='store_true')
    a = ap.parse_args()
    root = pathlib.Path(a.root).resolve()
    if a.apply and any(str(root) == r or str(root).startswith(r + '/') for r in READ_ONLY):
        print('REFUSED: %s is read only; apply on your own copy' % root); return 1
    edits = json.load(open(a.edits))
    fresh = any(str(root) == r for r in READ_ONLY)
    bad = 0
    ids = set()
    by_file = {}
    for e in edits:
        miss = [k for k in ('id', 'ruling', 'file', 'old', 'new', 'note') if not isinstance(e.get(k), str) or not e.get(k)]
        if miss:
            print('MISS fields %s in %r' % (miss, e.get('id'))); bad += 1; continue
        if e['id'] in ids:
            print('MISS id twice: %s' % e['id']); bad += 1
        ids.add(e['id'])
        if e['old'] == e['new']:
            print('MISS %s: old equals new' % e['id']); bad += 1
        for w in BANNED:
            if w in e['new'] and w not in e['old']:
                print('MISS %s: new brings in %r' % (e['id'], w)); bad += 1
        by_file.setdefault(e['file'], []).append(e)
    done = 0
    plan = {}
    for f, es in sorted(by_file.items()):
        p = root / f
        if not p.is_file():
            print('MISS file not there: %s (%d edits)' % (f, len(es))); bad += len(es); continue
        t = p.read_text(encoding='utf-8')
        spans = []
        already = 0
        for e in es:
            c = t.count(e['old'])
            if c == 0 and t.count(e['new']) >= 1:
                if fresh:
                    print('MISS %s: old is not in %s (its new stands there already; on a clean base that is a miss): %r' % (e['id'], f, e['old'][:90])); bad += 1
                else:
                    print('NOTE %s: counted as already in place in %s' % (e['id'], f))
                    already += 1
                continue
            if c != 1:
                print('MISS %s: old stands %d times in %s: %r' % (e['id'], c, f, e['old'][:90])); bad += 1; continue
            i = t.index(e['old'])
            spans.append((i, i + len(e['old']), e))
        spans.sort(key=lambda s: s[0])
        for (s0, e0, x), (s1, e1, y) in zip(spans, spans[1:]):
            if s1 < e0:
                print('MISS overlap in %s: %s and %s' % (f, x['id'], y['id'])); bad += 1
        plan[f] = (p, t, spans, already)
    if bad:
        print('FAILED: %d misses; nothing changed' % bad); return 1
    for f, (p, t, spans, already) in sorted(plan.items()):
        before = t.count('\n')
        out = t
        for s0, e0, e in sorted(spans, key=lambda s: -s[0]):
            out = out[:s0] + e['new'] + out[e0:]
        after = out.count('\n')
        if a.apply and spans:
            p.write_text(out, encoding='utf-8')
        done += len(spans)
        print('%s: %d edits %s, %d already in place; lines %d before, %d after' % (
            f, len(spans), 'applied' if a.apply else 'would apply', already, before, after))
    print('OK: %d edits over %d files%s' % (done, len(plan), '' if a.apply else ' (check only)'))
    return 0

if __name__ == '__main__':
    sys.exit(main())
