#!/usr/bin/env python3
# Makes events.tsv from rows_src.txt. ASCII only. Run: python3 make_events.py
# Fills @flag, @slider, @stepper in members cells from the master settings table of the plan copy.
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
PLAN = '/tmp/lead_cite/tree/game-plan/'
COLS = ['row', 'group', 'event', 'plan_ref', 'when', 'how_often', 'plan_says_sound', 'sounds_like',
        'length_s', 'loop', 'variants', 'tier', 'shares_cue_with', 'members', 'old_cue', 'note']
KEYS = {'group': 'group', 'event': 'event', 'ref': 'plan_ref', 'when': 'when', 'often': 'how_often',
        'says': 'plan_says_sound', 'sound': 'sounds_like', 'len': 'length_s', 'loop': 'loop',
        'var': 'variants', 'tier': 'tier', 'shares': 'shares_cue_with', 'members': 'members',
        'old': 'old_cue', 'note': 'note'}
OFTEN = ['constant', 'many per second', 'per second', 'per minute', 'per run', 'rare']

def settings_kinds():
    """Reads the master settings table: flag -> toggle, a range with a step -> slider, else stepper."""
    out = {'flag': [], 'slider': [], 'stepper': []}
    lines = open(PLAN + 'GAME-PLAN-settings.md', encoding='utf-8').read().split('\n')
    on = False
    for ln in lines:
        if ln.startswith('### Master settings table'):
            on = True
            continue
        if on and ln.startswith('### '):
            break
        if not on or not ln.startswith('| ') or ln.startswith('| Group') or ln.startswith('|---'):
            continue
        c = [x.strip() for x in ln.strip().strip('|').split('|')]
        if len(c) < 6:
            continue
        name, key, rng, unit = c[1], c[2].strip('`'), c[4], c[5]
        item = '%s `%s`' % (key, name)
        if key == 'key_bindings':
            continue  # a tapped row, listed by hand
        if unit == 'flag':
            out['flag'].append(item)
        elif 'step' in rng:
            out['slider'].append(item)
        else:
            out['stepper'].append(item)
    return out

def main():
    kinds = settings_kinds()
    blocks, cur = [], {}
    for ln in open(os.path.join(HERE, 'rows_src.txt'), encoding='utf-8').read().split('\n'):
        if ln.startswith('#'):
            continue
        if not ln.strip():
            if cur:
                blocks.append(cur)
                cur = {}
            continue
        k, _, v = ln.partition(':')
        cur[k.strip()] = v.strip()
    if cur:
        blocks.append(cur)
    num = {b['id']: i + 1 for i, b in enumerate(blocks)}
    byid = {b['id']: b for b in blocks}
    rows, bad = [], []
    for b in blocks:
        r = {'row': str(num[b['id']])}
        for k, col in KEYS.items():
            r[col] = b.get(k, '')
        if r['sounds_like'].startswith('='):
            src = r['sounds_like'][1:]
            r['sounds_like'] = byid[src]['sound']
            r['note'] = ('Uses the sound of row %d. ' % num[src]) + r['note']
        if r['shares_cue_with']:
            r['shares_cue_with'] = '; '.join(str(num[x.strip()]) for x in r['shares_cue_with'].split(';'))
        for tok in ('flag', 'slider', 'stepper'):
            r['members'] = r['members'].replace('@' + tok, '; '.join(kinds[tok]))
        for col in COLS:
            v = r[col]
            if '\t' in v or '\n' in v:
                bad.append((r['row'], col, 'tab or line break'))
            if '"' in v and col != 'note':
                bad.append((r['row'], col, 'double quote'))
            try:
                v.encode('ascii')
            except UnicodeEncodeError:
                bad.append((r['row'], col, 'not ASCII'))
        if r['how_often'] not in OFTEN:
            bad.append((r['row'], 'how_often', r['how_often']))
        if r['loop'] not in ('loop', 'one-shot'):
            bad.append((r['row'], 'loop', r['loop']))
        if r['tier'] not in ('must', 'should', 'could'):
            bad.append((r['row'], 'tier', r['tier']))
        if r['variants'] not in ('1', '2', '3'):
            bad.append((r['row'], 'variants', r['variants']))
        try:
            float(r['length_s'])
        except ValueError:
            bad.append((r['row'], 'length_s', r['length_s']))
        if not (r['plan_says_sound'] == 'no' or r['plan_says_sound'].startswith('yes `')):
            bad.append((r['row'], 'plan_says_sound', r['plan_says_sound'][:30]))
        for col in ('group', 'event', 'plan_ref', 'when', 'sounds_like'):
            if not r[col]:
                bad.append((r['row'], col, 'empty'))
        rows.append(r)
    with open(os.path.join(HERE, 'events.tsv'), 'w', encoding='ascii', newline='\n') as f:
        f.write('\t'.join(COLS) + '\n')
        for r in rows:
            f.write('\t'.join(r[c] for c in COLS) + '\n')
    print('rows written: %d' % len(rows))
    print('settings by kind: flag %d, slider %d, stepper %d' % (len(kinds['flag']), len(kinds['slider']), len(kinds['stepper'])))
    print('faults: %d' % len(bad))
    for x in bad:
        print('  fault', x)
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(main())
