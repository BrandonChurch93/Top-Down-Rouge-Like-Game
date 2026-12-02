#!/usr/bin/env python3
"""Builds cues.tsv, music.tsv, coverage.tsv and LINT.txt from the readers' events.tsv files and
the writer's merge files in src/. Nothing in the outputs is typed by hand except what stands in
src/. ASCII only.

src/merge_*.txt, one cue a line:
  ID | name | rows | key=value | key=value ...
  rows: reader rows merged into this cue, the lead row first: WPN:12,13; RID:4   (or - for none)
  keys: when, sl (sounds_like), len, loop (loop or one-shot), takes, tier, old, ref (plan place,
        needed when rows is -), why (the reason of a merge or a change, goes to MERGE-LOG.tsv),
        music=1 with where, mood, bpm, inst (a music track: also written to music.tsv)
  A field not given is taken from the lead row; takes is the largest variants of the merged rows
  (1 to 3); tier is the highest tier of the merged rows.
src/dropped.txt:      READER:row | reason
src/member_map.txt:   READER:row | member name | cue IDs   (only where a family row is split)
"""
import glob, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

SRC = os.path.join(HERE, 'src')
TIER_RANK = {'must': 0, 'should': 1, 'could': 2}
BANNED_WORDS = ['vampire survivors', 'survivor.io', 'survivor io', 'elevenlabs', 'dusk knight',
                'brotato', 'archero', 'zelda', 'diablo', 'warcraft', 'dark souls']


def parse_rows(spec, code_default=None):
    """'WPN:12,13; RID:4' -> ['WPN:12','WPN:13','RID:4']"""
    out = []
    spec = spec.strip()
    if spec in ('', '-'):
        return out
    for part in spec.split(';'):
        part = part.strip()
        if not part:
            continue
        if ':' not in part:
            raise ValueError('row spec without reader code: %r' % part)
        code, nums = part.split(':', 1)
        for n in nums.split(','):
            n = n.strip()
            if n:
                out.append('%s:%s' % (code.strip(), n))
    return out


def check_text(length, loop, music):
    L = fmt_s(length)
    if music:
        t = ('length %s s +/-0.5; peak at most -1 dBTP; no clipping; no silence over 0.3 s inside; '
             'tempo by beat map within 3 bpm of the target' % L)
        if loop == 'loop':
            t += '; join: three repeats rendered, no step at the join and no level jump over 3 dB'
        return t
    if loop == 'loop':
        return ('length %s s +/-0.10; peak at most -1 dBTP; no clipping; no silence over 60 ms at '
                'either end; join: three repeats rendered, no step at the join above the 99th '
                'percentile of the clip, no level jump over 3 dB across the join' % L)
    if length <= 1.5:
        return ('length %s s +/-0.05; peak at most -1 dBTP; no clipping; silence at most 35 ms at '
                'the head and 120 ms at the tail; no click at either end' % L)
    return ('length %s s +/-0.10; peak at most -1 dBTP; no clipping; silence at most 60 ms at the '
            'head and 220 ms at the tail; the decay is kept, not cut' % L)


def main():
    rates = load_rates()
    lim = rates['limits']
    readers, rfaults, missing = load_all_readers()
    lint = []
    for f in rfaults:
        lint.append('READER  ' + f)
    for m in missing:
        lint.append('READER  %s: events.tsv not there yet' % m)

    cues = []
    music = []
    mergelog = []
    used = {}  # reader key -> [cue ids]
    ids = set()
    for path in sorted(glob.glob(os.path.join(SRC, 'merge_*.txt'))):
        with open(path, encoding='utf-8') as f:
            for ln, line in enumerate(f, 1):
                line = line.rstrip('\n')
                if not line.strip() or line.lstrip().startswith('#'):
                    continue
                where = '%s:%d' % (os.path.basename(path), ln)
                parts = [p.strip() for p in line.split('|')]
                if len(parts) < 3:
                    lint.append('SRC     %s: fewer than 3 fields' % where)
                    continue
                cid, name, rowspec = parts[0], parts[1], parts[2]
                kv = {}
                for p in parts[3:]:
                    if not p:
                        continue
                    if '=' not in p:
                        lint.append('SRC     %s: field without =: %s' % (where, p[:40]))
                        continue
                    k, v = p.split('=', 1)
                    kv[k.strip()] = v.strip()
                if not re.fullmatch(r'[MWXELBDPURAS]\d{3}', cid):
                    lint.append('SRC     %s: bad id %s' % (where, cid))
                    continue
                if cid in ids:
                    lint.append('SRC     %s: id twice %s' % (where, cid))
                    continue
                ids.add(cid)
                try:
                    rows = parse_rows(rowspec)
                except ValueError as e:
                    lint.append('SRC     %s: %s' % (where, e))
                    rows = []
                got = []
                for k in rows:
                    if k not in readers:
                        lint.append('SRC     %s: %s names a reader row that is not there: %s' % (where, cid, k))
                    else:
                        got.append(readers[k])
                        used.setdefault(k, []).append(cid)
                lead = got[0] if got else {}
                is_music = kv.get('music') == '1'
                tiers = [r['tier'] for r in got if r.get('tier') in TIER_RANK]
                tier = kv.get('tier') or (min(tiers, key=lambda t: TIER_RANK[t]) if tiers else '')
                vs = [int(fnum(r.get('variants'), 1) or 1) for r in got]
                takes = kv.get('takes') or (str(max(1, min(3, max(vs)))) if vs else '')
                olds = []
                for r in got:
                    for o in re.split(r'[;, ]+', r.get('old_cue', '')):
                        if o and o not in olds:
                            olds.append(o)
                cue = {
                    'id': cid,
                    'group': cid[0],
                    'name': name or lead.get('event', ''),
                    'plays_when': kv.get('when') or lead.get('when', ''),
                    'sounds_like': kv.get('sl') or lead.get('sounds_like', ''),
                    'length_s': kv.get('len') or lead.get('length_s', ''),
                    'loop': kv.get('loop') or lead.get('loop', ''),
                    'takes': takes,
                    'tier': tier,
                    'from_rows': '; '.join(rows) if rows else 'writer (%s)' % kv.get('ref', 'no place given'),
                    'old_cue': kv.get('old') if 'old' in kv else '; '.join(olds),
                }
                # lint the cue
                L = fnum(cue['length_s'])
                if L is None or L <= 0:
                    lint.append('CUE     %s: length is not a number: %r' % (cid, cue['length_s']))
                    L = 0.0
                else:
                    cue['length_s'] = fmt_s(L)
                    mx = lim['music_max_s'] if is_music else lim['sfx_max_s']
                    if mx is not None and L > mx:
                        lint.append('CUE     %s: length %s s is over the generator maximum %s s' % (cid, fmt_s(L), mx))
                if cue['loop'] not in ('loop', 'one-shot'):
                    lint.append('CUE     %s: loop is %r' % (cid, cue['loop']))
                if cue['tier'] not in TIER_RANK:
                    lint.append('CUE     %s: tier is %r' % (cid, cue['tier']))
                if not re.fullmatch(r'[1-3]', str(cue['takes'])):
                    lint.append('CUE     %s: takes is %r' % (cid, cue['takes']))
                sl = cue['sounds_like']
                if not sl:
                    lint.append('CUE     %s: no sounds_like' % cid)
                pl = lim.get('sfx_prompt_max_chars')
                if pl and not is_music and len(sl) > pl:
                    lint.append('CUE     %s: sounds_like is %d characters, the generator takes %d' % (cid, len(sl), pl))
                for fld in ('name', 'plays_when', 'sounds_like'):
                    v = cue[fld]
                    if not is_ascii(v):
                        lint.append('CUE     %s: %s is not ASCII' % (cid, fld))
                    if '"' in v:
                        lint.append('CUE     %s: %s holds a double quote' % (cid, fld))
                    if not v:
                        lint.append('CUE     %s: %s is empty' % (cid, fld))
                low = sl.lower()
                for w in BANNED_WORDS:
                    if w in low:
                        lint.append('CUE     %s: sounds_like names %s' % (cid, w))
                if re.search(r'\b\d+(\.\d+)?\s*(s|sec|secs|seconds?|ms)\b', low):
                    lint.append('CUE     %s: sounds_like gives a length; the length has its own column' % cid)
                if not is_music and not re.search(r'\bNo [a-z]', sl):
                    lint.append('CUE     %s: sounds_like has no leave-out sentence (No ...)' % cid)
                if not rows and 'ref' not in kv:
                    lint.append('CUE     %s: no reader row and no plan place (ref=)' % cid)
                cue['check'] = check_text(L, cue['loop'], is_music)
                cues.append(cue)
                if is_music:
                    music.append({'id': cid, 'where': kv.get('where', cue['plays_when']),
                                  'mood': kv.get('mood', ''), 'tempo_bpm': kv.get('bpm', ''),
                                  'instruments': kv.get('inst', '')})
                    for k in ('mood', 'bpm', 'inst'):
                        if not kv.get(k):
                            lint.append('MUSIC   %s: no %s' % (cid, k))
                if len(rows) > 1 or kv.get('why'):
                    mergelog.append({'id': cid, 'rows': '; '.join(rows), 'why': kv.get('why', ''),
                                     'changed': ', '.join(sorted(k for k in kv if k in ('when', 'sl', 'len', 'loop', 'takes', 'tier', 'old')))})

    order = {g: i for i, g in enumerate(GROUP_ORDER)}
    cues.sort(key=lambda c: (order[c['group']], c['id']))
    write_tsv(os.path.join(HERE, 'cues.tsv'), CUE_COLS, cues)
    write_tsv(os.path.join(HERE, 'music.tsv'), MUSIC_COLS, music)
    write_tsv(os.path.join(HERE, 'MERGE-LOG.tsv'), ['id', 'rows', 'changed', 'why'], mergelog)

    # dropped rows and member map
    dropped = {}
    p = os.path.join(SRC, 'dropped.txt')
    if os.path.exists(p):
        for line in open(p, encoding='utf-8'):
            line = line.strip()
            if not line or line.startswith('#'):
                continue
            k, _, why = line.partition('|')
            for key in parse_rows(k):
                dropped[key] = why.strip()
    membermap = {}
    p = os.path.join(SRC, 'member_map.txt')
    if os.path.exists(p):
        for line in open(p, encoding='utf-8'):
            line = line.strip()
            if not line or line.startswith('#'):
                continue
            a = [x.strip() for x in line.split('|')]
            if len(a) == 3:
                membermap[(a[0], a[1])] = a[2]
                for c in re.split(r'[;, ]+', a[2]):
                    if c and c not in ids:
                        lint.append('MEMBER  %s / %s: no such cue %s' % (a[0], a[1], c))
            else:
                lint.append('MEMBER  bad line: %s' % line[:60])

    cov = []
    nofault = 0
    for key, r in readers.items():
        cids = '; '.join(used.get(key, []))
        note = ''
        if key in dropped:
            note = 'left out: ' + dropped[key]
            if cids:
                lint.append('COVER   %s is in a cue (%s) and in dropped.txt' % (key, cids))
        elif not cids:
            lint.append('COVER   %s has no cue: %s' % (key, r['event'][:60]))
            nofault += 1
        cov.append({'thing': r['event'], 'kind': 'event', 'group': r['group'], 'plan_ref': r['plan_ref'],
                    'reader_row': key, 'cue_ids': cids, 'note': note})
        mem = split_members(r['members'])
        for m in mem:
            mc = membermap.get((key, m), cids)
            if not mc and key not in dropped:
                lint.append('COVER   member of %s has no cue: %s' % (key, m[:60]))
            cov.append({'thing': m, 'kind': 'member', 'group': r['group'], 'plan_ref': r['plan_ref'],
                        'reader_row': key, 'cue_ids': mc, 'note': note})
        for (k2, m2) in membermap:
            if k2 == key and m2 not in mem:
                lint.append('MEMBER  %s has no member named %s' % (key, m2))
    for k in dropped:
        if k not in readers:
            lint.append('COVER   dropped.txt names a row that is not there: %s' % k)
    write_tsv(os.path.join(HERE, 'coverage.tsv'),
              ['thing', 'kind', 'group', 'plan_ref', 'reader_row', 'cue_ids', 'note'], cov)

    with open(os.path.join(HERE, 'LINT.txt'), 'w', encoding='utf-8') as f:
        f.write('LINT of the sound plan writer build. Made by build.py. %d lines.\n' % len(lint))
        for l in lint:
            f.write(l + '\n')
    print('cues %d  music rows %d  reader rows %d  coverage rows %d  lint %d  readers missing: %s' % (
        len(cues), len(music), len(readers), len(cov), len(lint), ','.join(missing) or 'none'))


if __name__ == '__main__':
    main()
