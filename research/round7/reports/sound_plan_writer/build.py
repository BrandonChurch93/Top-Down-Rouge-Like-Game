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
src/rules.txt:        READER:row | the rule of play that answers the row (a row that asks for
                      a behaviour of the mix and no sound file); it may also stand in a cue
src/member_map.txt:   READER:row | member name | cue IDs   (only where a family row is split)
"""
import json
import glob, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from lib_readers import *

SRC = os.path.join(HERE, 'src')
TIER_RANK = {'must': 0, 'should': 1, 'could': 2}
NOSOUND = re.compile(r'^(No sound|No new sound|No effect|No cue|No file|Code only|Silence)\b', re.I)
BANNED_WORDS = ['vampire survivors', 'survivor.io', 'survivor io', 'elevenlabs', 'dusk knight',
                'brotato', 'archero', 'zelda', 'diablo', 'warcraft', 'dark souls']


RATES = json.load(open(os.path.join(HERE, 'rates.json'), encoding='utf-8'))


WORDS, WORDS_USED = {}, set()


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


NUMW = r'(?:half a|a quarter of a|a|one|two|three|four|five|\d+(?:\.\d+)?)'
LEN_A = re.compile(r',?\s+(?:over in|in|over|within|inside|under|for)\s+(?:under |about )?' + NUMW + r'\s+seconds?\b')
LEN_B = re.compile(r'[;,]\s*about ' + NUMW + r' seconds\b')
LEN_FLAG = re.compile(r'\b(?:in|over|within|under|inside|about|for|of)\s+(?:under |about )?' + NUMW + r'\s*(?:s|sec|secs|seconds?|ms)\b')


def clean_len(t):
    """The length has its own column: words of length are taken out of the description."""
    t = t.replace('a tail of about one second', 'a short tail')
    t = LEN_A.sub('', t)
    t = LEN_B.sub('', t)
    return t


# rows that are one file for a tell and its strike and have a point to place (ruling SND-19 of Project Planner, point 1)
PEAK_AT_TELL_END = {'B142': 'the peak of the whine', 'B409': 'the flare', 'B589': 'the wing blow'}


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


def read_lines(name):
    p = os.path.join(SRC, name)
    out = []
    if os.path.exists(p):
        for ln, line in enumerate(open(p, encoding='utf-8'), 1):
            line = line.rstrip('\n')
            if not line.strip() or line.lstrip().startswith('#'):
                continue
            out.append(('%s:%d' % (name, ln), line))
    return out


def parse_kv(parts, where, lint):
    kv = {}
    for p in parts:
        if not p:
            continue
        if '=' not in p:
            lint.append('SRC     %s: field without =: %s' % (where, p[:40]))
            continue
        k, v = p.split('=', 1)
        kv[k.strip()] = v.strip()
    return kv


def main():
    rates = load_rates()
    lim = rates['limits']
    readers, rfaults, missing = load_all_readers()
    lint = []
    for f in rfaults:
        lint.append('READER  ' + f)
    for m in missing:
        lint.append('READER  %s: events.tsv not there yet' % m)
    rkeys = list(readers.keys())
    rank = {k: i for i, k in enumerate(rkeys)}

    # rows answered by a rule of play, rows left out
    rules, dropped = {}, {}
    for name, target in (('rules.txt', rules), ('dropped.txt', dropped)):
        for where, line in read_lines(name):
            k, _, why = line.partition('|')
            try:
                for key in parse_rows(k):
                    target[key] = why.strip()
                    if key not in readers:
                        lint.append('COVER   %s names a row that is not there: %s' % (where, key))
            except ValueError as e:
                lint.append('SRC     %s: %s' % (where, e))

    for where, line in read_lines('words.txt'):
        w = [x.strip() for x in line.split('|')]
        if len(w) < 5 or w[1] not in ('sl', 'when', 'name', 'tier'):
            lint.append('SRC     %s: words.txt wants ID | sl, when or name | old | new | why' % where)
            continue
        WORDS.setdefault(w[0], []).append((w[1], w[2], w[3], w[4], where))

    # rows that use a cue of the writer beside their own (src/also.txt: ROWS | ADD:key or rows | why)
    also = {}
    for where, line in read_lines('also.txt'):
        a = [x.strip() for x in line.split('|')]
        try:
            for key in parse_rows(a[0]):
                also.setdefault(key, []).append((parse_rows(a[1]), a[2] if len(a) > 2 else ''))
                if key not in readers:
                    lint.append('COVER   %s names a row that is not there: %s' % (where, key))
        except ValueError as e:
            lint.append('SRC     %s: %s' % (where, e))

    # rows that make no cue of their own and use the cues of other rows
    uses = {}
    for where, line in read_lines('uses.txt'):
        a = [x.strip() for x in line.split('|')]
        try:
            for key in parse_rows(a[0]):
                uses[key] = (parse_rows(a[1]), a[2] if len(a) > 2 else '')
                rules[key] = 'uses'
                if key not in readers:
                    lint.append('COVER   %s names a row that is not there: %s' % (where, key))
        except (ValueError, IndexError) as e:
            lint.append('SRC     %s: %s' % (where, e))

    # a row whose own words say that it asks for no sound file is a rule row
    for k in rkeys:
        if k not in rules and k not in dropped and NOSOUND.match(readers[k]['sounds_like']):
            rules[k] = readers[k]['sounds_like']

    # clusters: union-find over reader rows
    parent = {k: k for k in rkeys}
    leadpref = {}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    splits = set()
    for where, line in read_lines('splits.txt'):
        k = line.split('|')[0]
        for key in parse_rows(k):
            splits.add(key)
    # the readers' own shares_cue_with, inside one reader
    for k in rkeys:
        r = readers[k]
        if k in splits or k in rules or k in dropped:
            continue
        for n in re.findall(r'\d+', r['shares_cue_with']):
            o = '%s:%s' % (r['reader'], n)
            if o in readers and o not in splits and o not in rules and o not in dropped:
                union(o if rank[o] < rank[k] else k, k if rank[o] < rank[k] else o)
    # the writer's joins: lead row first
    joinwhy = {}
    for where, line in read_lines('joins.txt'):
        spec, _, why = line.partition('|')
        try:
            keys = parse_rows(spec.replace('+', ';'))
        except ValueError as e:
            lint.append('SRC     %s: %s' % (where, e))
            continue
        keys2 = []
        for key in keys:
            if key not in readers:
                lint.append('SRC     %s: joins a row that is not there: %s' % (where, key))
            else:
                keys2.append(key)
        if not keys2:
            continue
        for key in keys2[1:]:
            union(keys2[0], key)
        root = find(keys2[0])
        leadpref[root] = keys2[0]
        joinwhy.setdefault(keys2[0], [])
        if why.strip():
            joinwhy[keys2[0]].append(why.strip())
    clusters = {}
    for k in rkeys:
        if (k in rules or k in dropped) and find(k) == k and not any(find(o) == k and o != k for o in rkeys):
            continue  # a rule row or a left-out row that stands alone makes no cue
        clusters.setdefault(find(k), []).append(k)
    # leads
    cl = []
    for root, keys in clusters.items():
        lead = None
        for cand in leadpref:
            if find(cand) == root:
                lead = leadpref[cand]
        # a join made later may have a different root: look up by membership
        for cand, lk in leadpref.items():
            if lk in keys:
                lead = lk
        if lead is None:
            lead = keys[0]
        keys = [lead] + [k for k in keys if k != lead]
        cl.append(keys)

    # edits, keyed by any row of the cluster
    edits = {}
    for where, line in read_lines('edits.txt'):
        parts = [p.strip() for p in line.split('|')]
        try:
            ks = parse_rows(parts[0])
        except ValueError as e:
            lint.append('SRC     %s: %s' % (where, e))
            continue
        kv = parse_kv(parts[1:], where, lint)
        for key in ks:
            if key not in readers:
                lint.append('SRC     %s: edits a row that is not there: %s' % (where, key))
            edits.setdefault(key, {}).update(kv)

    protos = []   # (group, sortkey, lockkey, rows, kv)
    for keys in cl:
        kv = {}
        for k in reversed(keys):
            kv.update(edits.get(k, {}))
        if kv.get('drop') == '1':
            continue
        lead = readers[keys[0]]
        g = kv.get('group') or lead['group']
        protos.append((g, rank[keys[0]], keys[0], keys, kv))
    for where, line in read_lines('added.txt'):
        parts = [p.strip() for p in line.split('|')]
        kv = parse_kv(parts[2:], where, lint)
        kv['name'] = parts[1] if len(parts) > 1 else ''
        key = 'ADD:' + parts[0]
        protos.append((kv.get('group', '?'), 10**7 + len(protos), key, [], kv))

    # ids: kept in ids.lock once given
    lockp = os.path.join(SRC, 'ids.lock')
    lock = {}
    if os.path.exists(lockp):
        for line in open(lockp):
            a = line.split()
            if len(a) == 2:
                lock[a[0]] = a[1]
    usedids = set(lock.values())
    nextn = {}
    order = {g: i for i, g in enumerate(GROUP_ORDER)}
    protos.sort(key=lambda p: (order.get(p[0], 99), p[1]))
    cues, music, mergelog = [], [], []
    used = {}
    ids = set()
    for g, _, lockkey, rows, kv in protos:
        if g not in order:
            lint.append('SRC     %s: bad group %r' % (lockkey, g))
            continue
        cid = lock.get(lockkey)
        if cid is None or cid[0] != g or cid in ids:
            n = nextn.get(g, 1)
            while '%s%03d' % (g, n) in usedids or '%s%03d' % (g, n) in ids:
                n += 1
            cid = '%s%03d' % (g, n)
            nextn[g] = n + 1
            if os.environ.get('LOCK_IDS') == '1':
                lock[lockkey] = cid
                usedids.add(cid)
        ids.add(cid)
        got = [readers[k] for k in rows]
        for k in rows:
            used.setdefault(k, []).append(cid)
        if lockkey.startswith('ADD:'):
            used.setdefault(lockkey, []).append(cid)
        lead = got[0] if got else {}
        is_music = kv.get('music') == '1'
        tiers = [r['tier'] for r in got if r.get('tier') in TIER_RANK and r['key'] not in rules]
        tier = kv.get('tier') or (min(tiers, key=lambda t: TIER_RANK[t]) if tiers else '')
        vs = [int(fnum(r.get('variants'), 1) or 1) for r in got if r['key'] not in rules]
        base_takes = max(1, min(3, max(vs))) if vs else 1
        # lead, 11:21 AM: a sound heard many per second gets up to 5 takes
        if base_takes == 3 and any(r.get('how_often', '').strip() == 'many per second' for r in got if r['key'] not in rules):
            base_takes = 5
        takes = kv.get('takes') or str(base_takes)
        olds = []
        for r in got:
            for o in re.split(r'[;, ]+', r.get('old_cue', '')):
                if re.fullmatch(r'[A-Z]\d{2,3}', o) and o not in olds:
                    olds.append(o)
        cue = {
            'id': cid,
            'group': g,
            'name': kv.get('name') or lead.get('event', ''),
            'plays_when': kv.get('when') or lead.get('when', ''),
            'sounds_like': clean_len(kv.get('sl') or lead.get('sounds_like', '')),
            'length_s': kv.get('len') or lead.get('length_s', ''),
            'loop': kv.get('loop') or lead.get('loop', ''),
            'takes': takes,
            'tier': tier,
            'from_rows': '; '.join(rows) if rows else 'writer (%s)' % kv.get('ref', 'no place given'),
            'old_cue': kv.get('old') if 'old' in kv else '; '.join(olds),
        }
        # a moment that ends `; in short: tell of X` is put with its short form first, so that the kind of
        # moment (tell or strike) is the first word of the cell
        ms = re.search(r';\s*in short: ((?:tell|strike) of [^;]*)$', cue['plays_when'])
        if ms:
            cue['plays_when'] = ms.group(1).strip() + ': ' + cue['plays_when'][:ms.start()].strip()
        for wf, wold, wnew, wwhy, wwhere in WORDS.get(cid, []):
            fld = {'sl': 'sounds_like', 'when': 'plays_when', 'name': 'name', 'tier': 'tier'}[wf]
            if wold == '*':
                cue[fld] = wnew
            elif wold == '+':
                cue[fld] = cue[fld].rstrip() + ('' if wnew[:1] in ';.,' else ' ') + wnew
            elif wold in cue[fld]:
                cue[fld] = cue[fld].replace(wold, wnew, 1)
            else:
                lint.append('WORDS   %s: the words to change are not in %s: %r' % (wwhere, cid, wold[:50]))
            WORDS_USED.add(cid)
            mergelog.append({'id': cid, 'rows': cue['from_rows'], 'changed': fld, 'why': wwhy})
        cue['sounds_like'] = re.sub(r'((?i:no voice, no music)\.)\s+No voice, no music\.$', r'\1', cue['sounds_like'].strip())
        for fld in ('sounds_like', 'plays_when'):
            cue[fld] = re.sub(r'\s+,', ',', cue[fld])
        L = fnum(cue['length_s'])
        if L is None or L <= 0:
            lint.append('CUE     %s (%s): length is not a number: %r' % (cid, lockkey, cue['length_s']))
            L = 0.0
        else:
            lmin = RATES['proposals'].get('loop_min_s')
            if lmin and cue['loop'] == 'loop' and not is_music and L < lmin:
                L = float(lmin)
            cue['length_s'] = fmt_s(L)
            mx = lim['music_max_s'] if is_music else lim['sfx_max_s']
            if mx is not None and L > mx:
                lint.append('CUE     %s (%s): length %s s is over the generator maximum %s s' % (cid, lockkey, fmt_s(L), mx))
        if cue['loop'] not in ('loop', 'one-shot'):
            lint.append('CUE     %s (%s): loop is %r' % (cid, lockkey, cue['loop']))
        if cue['tier'] not in TIER_RANK:
            lint.append('CUE     %s (%s): tier is %r' % (cid, lockkey, cue['tier']))
        if not re.fullmatch(r'[1-8]', str(cue['takes'])):
            lint.append('CUE     %s (%s): takes is %r' % (cid, lockkey, cue['takes']))
        sl = cue['sounds_like']
        if (not is_music and not any(k.startswith('LND:') for k in rows) and 'war horn' in sl.lower()
                and re.search(r'\blong\b', sl.lower()) and re.search(r'\blow\b', sl.lower())):
            lint.append('CUE     %s (%s): the horn rule: war horn, long and low together outside the eight war horns' % (cid, lockkey))
        pl = lim.get('sfx_prompt_max_chars')
        if pl and not is_music and len(sl) > pl:
            lint.append('CUE     %s (%s): sounds_like is %d characters, the generator takes %d' % (cid, lockkey, len(sl), pl))
        for fld in ('name', 'plays_when', 'sounds_like'):
            v = cue[fld]
            if not is_ascii(v):
                lint.append('CUE     %s (%s): %s is not ASCII' % (cid, lockkey, fld))
            if '"' in v:
                lint.append('CUE     %s (%s): %s holds a double quote' % (cid, lockkey, fld))
            if not v:
                lint.append('CUE     %s (%s): %s is empty' % (cid, lockkey, fld))
        low = sl.lower()
        for w in BANNED_WORDS:
            if w in low:
                lint.append('CUE     %s (%s): sounds_like names %s' % (cid, lockkey, w))
        if LEN_FLAG.search(low) or re.search(r'\b\d+(\.\d+)?\s*(s|sec|secs|ms)\b', low):
            lint.append('CUE     %s (%s): sounds_like gives a length; the length has its own column' % (cid, lockkey))
        if low.startswith('no sound') or 'no sound of its own' in low:
            lint.append('CUE     %s (%s): sounds_like says no sound: make it a rule row or join it' % (cid, lockkey))
        if not is_music and not re.search(r'\bNo [a-z]', sl):
            lint.append('CUE     %s (%s): sounds_like has no leave-out sentence (No ...)' % (cid, lockkey))
        if re.search(r'`', sl):
            lint.append('CUE     %s (%s): sounds_like holds a code mark' % (cid, lockkey))
        if not rows and 'ref' not in kv:
            lint.append('CUE     %s (%s): no reader row and no plan place (ref=)' % (cid, lockkey))
        cue['check'] = check_text(L, cue['loop'], is_music)
        if cid in PEAK_AT_TELL_END:
            cue['check'] += ('; the hardest point of the sound (%s) falls at 0.9 s +/-0.05, the end of the tell; a take that misses '
                             'is moved by trimming or padding its head on the machine, at no credit' % PEAK_AT_TELL_END[cid])
        cues.append(cue)
        if is_music:
            txt = cue['sounds_like']
            if not kv.get('bpm'):
                m = re.search(r'about (\d+) beats a minute', txt)
                if m:
                    kv['bpm'] = m.group(1)
            sents = [x.strip() for x in re.split(r'(?<=[.])\s+', txt) if x.strip()]
            if not kv.get('mood') and sents:
                kv['mood'] = sents[0].split(':')[0].rstrip('.')
            if not kv.get('inst') and sents:
                kv['inst'] = ' '.join(x for x in sents if not x.startswith('No ') and 'loops without' not in x)
            music.append({'id': cid, 'where': kv.get('where', cue['plays_when']),
                          'mood': kv.get('mood', ''), 'tempo_bpm': kv.get('bpm', ''),
                          'instruments': kv.get('inst', ''), 'kind': 'track', 'beside': ''})
            for k in ('mood', 'bpm', 'inst'):
                if not kv.get(k):
                    lint.append('MUSIC   %s (%s): no %s' % (cid, lockkey, k))
        why = '; '.join(joinwhy.get(rows[0], [])) if rows else ''
        if kv.get('why'):
            why = (why + '; ' if why else '') + kv['why']
        if len(rows) > 1 or why or any(k in kv for k in ('when', 'sl', 'len', 'loop', 'takes', 'tier', 'old', 'group')):
            mergelog.append({'id': cid, 'rows': '; '.join(rows), 'why': why,
                             'changed': ', '.join(sorted(k for k in kv if k in ('when', 'sl', 'len', 'loop', 'takes', 'tier', 'old', 'group', 'name')))})
    if os.environ.get('LOCK_IDS') == '1':
        with open(lockp, 'w') as f:
            for k, v in sorted(lock.items(), key=lambda kv: kv[1]):
                f.write('%s %s\n' % (k, v))

    order = {g: i for i, g in enumerate(GROUP_ORDER)}
    cues.sort(key=lambda c: (order[c['group']], c['id']))
    for wid in WORDS:
        if wid not in WORDS_USED:
            lint.append('WORDS   words.txt names a cue that is not in the list: %s' % wid)
    # sets.txt: a row that is a set of surfaces has its own words for each take
    sets, byid = [], {c['id']: c for c in cues}
    for where, line in read_lines('sets.txt'):
        a = [x.strip() for x in line.split('|')]
        sets.append({'id': a[0], 'take': a[1], 'where': a[2], 'sounds_like': a[3]})
        if a[0] not in byid:
            lint.append('SETS    %s names a cue that is not in the list: %s' % (where, a[0]))
        if re.search(r'`', a[3]) or not re.search(r'\bNo [a-z]', a[3]):
            lint.append('SETS    %s: code mark or no leave-out sentence' % where)
    for c in cues:
        k = len([x for x in sets if x['id'] == c['id']])
        if (k and k != int(c['takes'])) or (not k and int(c['takes']) > 5):
            lint.append('SETS    %s has %s takes and %d lines in sets.txt' % (c['id'], c['takes'], k))
    write_tsv(os.path.join(HERE, 'SETS.tsv'), ['id', 'take', 'where', 'sounds_like'], sets)
    write_tsv(os.path.join(HERE, 'cues.tsv'), CUE_COLS, cues)
    # the stingers stand on the music line (Project Planner, 12:40 PM): src/stingers.txt, ID | the effect beside it
    byid_ = {c['id']: c for c in cues}
    mids_ = set(m['id'] for m in music)
    for where, line in read_lines('stingers.txt'):
        a = [x.strip() for x in line.split('|')]
        if len(a) != 2 or a[0] not in byid_ or a[0] in mids_:
            lint.append('STING   %s: bad line, or no such sound, or a track' % where)
            continue
        for x in re.findall(r'\b[A-Z]\d{3}\b', a[1]):
            if x not in byid_ or x in mids_ or byid_[x]['group'] == 'S':
                lint.append('STING   %s: the effect beside it is not a sound effect of the list: %s' % (where, x))
            elif TIER_RANK[byid_[x]['tier']] > TIER_RANK[byid_[a[0]]['tier']]:
                lint.append('STING   %s: the effect %s has a lower tier than the stinger' % (where, x))
        c = byid_[a[0]]
        music.append({'id': a[0], 'where': c['plays_when'], 'mood': '', 'tempo_bpm': '', 'instruments': '', 'kind': 'stinger', 'beside': a[1]})
    music.sort(key=lambda m: (0 if m['kind'] == 'track' else 1, m['id']))
    write_tsv(os.path.join(HERE, 'music.tsv'), MUSIC_COLS, music)
    write_tsv(os.path.join(HERE, 'MERGE-LOG.tsv'), ['id', 'rows', 'changed', 'why'], mergelog)

    # member map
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
        if key in uses:
            got_ids = []
            for t in uses[key][0]:
                for c in used.get(t, []):
                    if c not in got_ids:
                        got_ids.append(c)
            cids = '; '.join(got_ids)
            note = 'uses the cues of other rows: ' + uses[key][1]
            if not cids:
                lint.append('COVER   %s uses rows that have no cue' % key)
        elif key in dropped:
            note = 'left out: ' + dropped[key]
            if cids:
                lint.append('COVER   %s is in a cue (%s) and in dropped.txt' % (key, cids))
        elif key in rules:
            note = 'no sound file, a rule of play: ' + rules[key]
        elif not cids:
            lint.append('COVER   %s has no cue: %s' % (key, r['event'][:60]))
            nofault += 1
        for targets, awhy in also.get(key, []):
            extra = [c for t in targets for c in used.get(t, []) if c not in cids.split('; ')]
            if not extra and not any(c in cids.split('; ') for t in targets for c in used.get(t, [])):
                lint.append('COVER   also.txt: %s names rows that have no cue' % key)
            if extra:
                cids = '; '.join([x for x in cids.split('; ') if x] + extra)
                note = (note + '; ' if note else '') + 'also: ' + awhy
        cov.append({'thing': r['event'], 'kind': 'event', 'group': r['group'], 'plan_ref': r['plan_ref'],
                    'reader_row': key, 'cue_ids': cids, 'note': note})
        mem = split_members(r['members'])
        for m in mem:
            mc = membermap.get((key, m), cids)
            if not mc and key not in dropped and (key not in rules or key in uses):
                lint.append('COVER   member of %s has no cue: %s' % (key, m[:60]))
            cov.append({'thing': m, 'kind': 'member', 'group': r['group'], 'plan_ref': r['plan_ref'],
                        'reader_row': key, 'cue_ids': mc, 'note': note})
        for (k2, m2) in membermap:
            if k2 == key and m2 not in mem:
                lint.append('MEMBER  %s has no member named %s' % (key, m2))
    # things of the plan that no reader row names, put on the map by the writer with no new sound
    # (src/things.txt: thing | plan place | the reader row it stands with | rows whose cues it uses | why)
    if os.path.exists(os.path.join(SRC, 'things.txt')):
        for where, line in read_lines('things.txt'):
            a = [x.strip() for x in line.split('|')]
            if len(a) != 5 or a[2] not in readers:
                lint.append('THINGS  %s: bad line or no such row' % where)
                continue
            if a[3] == 'rule':
                # a thing that is silent by a rule of play: no cue, and the why is the rule
                ev = a[0].startswith('event: ')
                cov.append({'thing': a[0][7:] if ev else a[0], 'kind': 'event' if ev else 'member', 'group': readers[a[2]]['group'], 'plan_ref': a[1],
                            'reader_row': a[2], 'cue_ids': '', 'note': 'no sound file, a rule of play, added by the writer: ' + a[4]})
                continue
            got = []
            for t in parse_rows(a[3]):
                for c in used.get(t, []):
                    if c not in got:
                        got.append(c)
            if not got:
                lint.append('THINGS  %s: the rows named have no cue' % where)
            cov.append({'thing': a[0], 'kind': 'member', 'group': readers[a[2]]['group'], 'plan_ref': a[1],
                        'reader_row': a[2], 'cue_ids': '; '.join(got), 'note': 'added by the writer, no new sound: ' + a[4]})
    mend_plan_lines(cov, lint)
    write_tsv(os.path.join(HERE, 'coverage.tsv'),
              ['thing', 'kind', 'group', 'plan_ref', 'reader_row', 'cue_ids', 'note'], cov)

    write_group_b_items()

    with open(os.path.join(HERE, 'LINT.txt'), 'w', encoding='utf-8') as f:
        f.write('LINT of the sound plan writer build. Made by build.py. %d lines.\n' % len(lint))
        for l in lint:
            f.write(l + '\n')
    print('cues %d  music rows %d  reader rows %d  coverage rows %d  lint %d  readers missing: %s' % (
        len(cues), len(music), len(readers), len(cov), len(lint), ','.join(missing) or 'none'))


def mend_plan_lines(cov, lint):
    """The readers read the plan in a trial copy; the plan as pushed is commit 5cf695e2 (Project Planner, SND-17).
    src/plan_lines.tsv (made by planmap.py) says where each line of a file that differs stands now. Every line
    number in plan_ref that belongs to such a file is mended here; the readers' own sheets are not touched.
    A line number belongs to the file named last before it in the cell. The log is PLAN-LINES.tsv."""
    p = os.path.join(HERE, 'src', 'plan_lines.tsv')
    if not os.path.exists(p):
        return
    table = {}
    for r in read_tsv(p):
        table.setdefault(os.path.basename(r['file']) if not r['file'].endswith('README.md') else r['file'], {})[int(r['old_line'])] = (int(r['new_line']), r['what'])
    log = []
    tok = re.compile(r'([A-Za-z0-9_./-]*[A-Za-z0-9_-]+\.(?:md|txt|json|py|tsv))|(\blines? )(\d+(?:(?:, | to | and | or |-)\d+)*)')
    for c in cov:
        if '5cf695e2' in c['note']:
            continue    # put on the map from the plan as pushed: its lines are the new ones already
        cur = [None]
        def sub(m):
            if m.group(1):
                f = m.group(1)
                cur[0] = f if f.endswith('README.md') else os.path.basename(f)
                return m.group(0)
            t = table.get(cur[0])
            if not t:
                return m.group(0)
            def one(n):
                old = int(n.group(0))
                if old not in t:
                    return n.group(0)
                new, what = t[old]
                log.append({'thing': c['thing'][:80], 'reader_row': c['reader_row'], 'file': cur[0], 'old_line': old, 'new_line': new, 'what': what})
                return str(new)
            return m.group(2) + re.sub(r'\d+', one, m.group(3))
        c['plan_ref'] = tok.sub(sub, c['plan_ref'])
    write_tsv(os.path.join(HERE, 'PLAN-LINES.tsv'), ['thing', 'reader_row', 'file', 'old_line', 'new_line', 'what'], log)
    for x in log:
        if x['what'] == 'gone or rewritten':
            lint.append('PLAN  %s: %s line %d is gone or rewritten at 5cf695e2 (%s)' % (x['reader_row'], x['file'], x['old_line'], x['thing']))


def write_group_b_items():
    """Two short lists that budget.py reads in place of the readers' own sheets, so that the scripts of
    game-plan/sound/ read nothing outside their folder (Project Planner, SND-16). One line for every row of
    group B on the elite and boss reader's sheet that is an item of a card, in the order of the sheet."""
    rows = []
    for e in read_tsv(reader_path('elite_boss_sound_reader')):
        if e['group'] != 'B':
            continue
        note = e['note']
        if note.startswith('kind own'):
            kind = 'own'
            # a row the reader added has no item of a card behind it
            n_items = 0 if (e['plan_says_sound'].strip() == 'no' or note.startswith('kind own. Added row')) else 1
        elif note.startswith('kind shared'):
            kind = 'shared'
            # an item stands in members as: item (Card, LAx); a bare card is: Card (LAx)
            n_items = len([m for m in e['members'].split(';') if re.search(r'\(.+, LA\d\)$', m.strip())])
        else:
            continue
        rows.append({'reader_row': 'ELB:' + e['row'], 'kind': kind, 'items': n_items,
                     'card': e['event'].split(' (LA')[0].strip(),
                     'dread_only': 'yes' if 'Dread form only' in note else 'no',
                     'giant_only_move': 'yes' if 'giant-only move' in note else 'no'})
    write_tsv(os.path.join(HERE, 'group_b_items.tsv'),
              ['reader_row', 'kind', 'items', 'card', 'dread_only', 'giant_only_move'], rows)
    giants = set()
    for g in read_tsv(os.path.join(R7, 'lord_sound_reader', 'boss_cards_sounds_needed.tsv')):
        if g.get('boss_or_giant', '').strip() == 'giant':
            giants.add(g['card_name'].strip())
    write_tsv(os.path.join(HERE, 'giant_cards.tsv'), ['card'], [{'card': g} for g in sorted(giants)])


if __name__ == '__main__':
    main()
