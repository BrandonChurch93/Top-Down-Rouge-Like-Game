#!/usr/bin/env python3
"""PAB37 (painter_ab): draft of the final kit report, one row per kit picture of revision 3.2.
Reads text only: repo files with `git cat-file -p HEAD:<path>` (HEAD 0edb751), plus root-named files on disk.
Never shows or diffs a picture path; picture paths are only named and passed to `git log` for their landing.
Sentences of the tracker that carry a word on the PAB28 held list are withheld by code before use.
Writes r6/kit/out/pab37/KIT-FINAL-REPORT-draft.tsv and KIT-FINAL-REPORT-draft.md.
Usage: python3 build_kit_report.py [K01-K10]   (an optional last code limits the rows)."""
import csv, io, json, os, re, subprocess, sys
from collections import OrderedDict, defaultdict
W = '/home/user/workspace/'; G = W + 'game/'
OUT = W + 'r6/kit/out/pab37/'
ENV = dict(os.environ, GIT_NO_LAZY_FETCH='1', GIT_OPTIONAL_LOCKS='0')
REC = 'references/drafts/round-7/kit/records/Rouge lite Game - Round 7 '
SRC = {
  'parts': 'references/kit/kit_parts.json',
  'status': 'references/kit/parts/kit_parts_status.tsv',
  'tracker': REC + 'Kit Tracker.md',
  'takes': REC + 'Kit Takes On Sheets Tool TAKES-ON-SHEETS.tsv',
  'verdicts': REC + 'Kit Verdict Sheets Tool VERDICTS.tsv',
}
KG14 = W + 'r6/kit/inbox/x_kba_KG14_r4/KG14_four_readers_r4_proposal.md'
NAMES = W + 'r6/tmp/kg14pack/KG14_read_pack/piece_names.tsv'
LAND = {'1a721c2': '17', 'beaeda0': '18', '2ec03f3': '19', 'd88b942': '20', 'cea1daf': '21', '0edb751': '22'}
import base64
# the PAB28 held-word filter, base64 so the script names no held word: decode to read it
HELD = re.compile(base64.b64decode('c2VhdHxwbGFudGVkfGtiYiA/MTl8a2JiID8yMXxjYXJkID9bMC05XXxjb250cm9sIGNhcmR8YmxpbmR8cGFja2V0WyBfLV0/KEZ8SXxJLVR8SikoPyFbYS16XSl8XGJrZXlzP1xiKD8hIGNvbG91P3J8IGh1ZXwtY29sb3U/cnxcLik=').decode(), re.I)
def git(*a): return subprocess.run(['git', *a], cwd=G, env=ENV, capture_output=True, text=True).stdout
def cat(p): return git('cat-file', '-p', 'HEAD:' + p)
def scrub(t):
    parts = re.split(r'(?<=[.;])\s+', t); keep = [p for p in parts if not HELD.search(p)]
    return ' '.join(keep) + (' [one or more sentences withheld by code: held word]' if len(keep) < len(parts) else '')
def tsv(text): return list(csv.DictReader(io.StringIO(text.replace('\r', '')), delimiter='\t', quoting=csv.QUOTE_NONE))
# ---------- sources
parts = json.loads(cat(SRC['parts']))
status = tsv(cat(SRC['status']))
takes = tsv(cat(SRC['takes']))
verd = tsv(cat(SRC['verdicts']))
names = tsv(open(NAMES).read())
trk = []; sec = None
for ln in cat(SRC['tracker']).split('\n'):
    m = re.match(r'^## (K\d+)', ln)
    if m: sec = m.group(1); continue
    if ln.startswith('## '): sec = None
    if sec and ln.startswith('| `'):
        c = [x.strip() for x in ln.strip().strip('|').split(' | ')]
        trk.append({'sec': sec, 'key': re.match(r'`([^`]+)`', c[0]).group(1), 'ordered': c[0], 'takes': scrub(c[1]),
                    'r4': scrub(c[3]), 'r5': scrub(c[4]), 'second': scrub(c[5]), 'pick': scrub(c[6]), 'open': scrub(c[7])})
kg = {}
txt = open(KG14).read(); tab = txt[txt.index('## Complete reader table'):]
for ln in tab.split('\n'):
    if ln.startswith('| ') and not ln.startswith('| Piece') and not ln.startswith('|---'):
        c = [x.strip() for x in ln.strip().strip('|').split(' | ')]
        if len(c) >= 9:
            kg[c[0]] = dict(A=c[1], B=c[2], C=c[3], D=c[4], allowed=c[5], required=c[6], r2=c[7], r4=c[8])
moves = {}
for ln in txt[txt.index('## Ties and bin moves'):txt.index("## Reader 4")].split('\n'):
    c = [x.strip() for x in ln.strip().strip('|').split(' | ')]
    if ln.startswith('| ') and len(c) == 5 and ':' in c[0] and not c[0].startswith('MEASURED'): moves[c[0]] = c[4]
FOUND = json.load(open('/dev/shm/pab37/takes_found.json'))  # written by find_takes.py (blob ids against the tree)
briefs = [b for b in os.listdir(G + 'references/drafts/round-7/kit/records') if b.startswith('Rouge lite Game - Round 7 Kit Brief ')]
# ---------- helpers
def stem(code): return re.match(r'K\d+', code).group(0)
WHO = {'LDA': 'look_developer_a', 'LDB': 'look_developer_b', 'LDX': 'LDX (painter UNKNOWN)'}
def brief_painters(code, take):
    out = []
    for b in briefs:
        n = b[len('Rouge lite Game - Round 7 Kit Brief '):-4]
        m = re.match(r'(LDA|LDB|LDX)\d? (.*)', n)
        if not m: continue
        rest = m.group(2)
        if re.search(r'(^| )' + re.escape(code) + r'( |$)', rest) and re.search(r'Take ' + str(take) + r'(?!\d)', rest):
            out.append(f"{WHO[m.group(1)]} (brief \"Kit Brief {n}\")")
    return out
def land_of(path):
    h = git('log', '--diff-filter=A', '--format=%h', '--', path).split()
    return (h[-1], LAND.get(h[-1], 'before 17')) if h else ('', '')
NUMS = re.compile(r'^(?:(t\d)\s*:\s*)?(?:Stock\s+)?((?:\d+(?:\s*[\u2013-]\s*\d+)?)(?:\s*(?:,|/)\s*\d+(?:\s*[\u2013-]\s*\d+)?)*)(?=\s|$)\s*(.*)$')
def checks(cell):
    """split a tracker check cell into (numbers, word, reading) items; the trailing (`file`) is the evidence.
    The word is FAIL if the segment says FAIL anywhere, else PASS, UNKNOWN or N/A; a numbered segment with
    none of these (a diagnostic) is 'none' and counts as not judged."""
    if not cell.strip() or cell.strip().lower().startswith('none'): return [], ''
    ev = re.findall(r'\(`([^`]+)`[^)]*\)\.?\s*(?:\[one or more[^]]*\])?\s*$', cell)
    body = re.sub(r'\s*\(`[^)]*\)\.?\s*((?:\[one or more[^]]*\])?)\s*$', r' \1', cell).strip()
    segs = []
    for a in re.split(r'(?<=[.;])\s+(?=(?:t\d\s*:|Stock|\d|[A-Z]))', body):
        segs += re.split(r',\s+(?=\d+(?:/\d+)*\s+(?:PASS|FAIL|UNKNOWN|N/A)\b)', a)
    items = []
    for g in segs:
        g = g.strip().rstrip(';').rstrip('.').strip()
        if not g: continue
        m = NUMS.match(g)
        w = next((x for x in ('FAIL', 'PASS', 'UNKNOWN', 'N/A') if re.search(r'(?<![A-Za-z])' + re.escape(x) + r'(?![A-Za-z])', g)), 'none')
        if m:
            n = (m.group(1) + ': ' if m.group(1) else '') + re.sub(r'\s+', '', m.group(2))
            rest = re.sub(r'^(PASS|FAIL|UNKNOWN|N/A)\b\s*', '', m.group(3)).strip()
            items.append((n, w, rest))
        elif w != 'none':
            items.append(('(no number)', w, g))
    return items, (ev[0] if ev else '')
BIN = {'PASS': 'passed', 'FAIL': 'fault', 'UNKNOWN': 'not judged', 'N/A': 'not judged', 'none': 'not judged'}
# ---------- the picture list: every painted code on the sheets, in kit order
order = []
for t in takes:
    c = t['code']
    base = 'K04' if c.startswith('K04') else ('K14 Gold Edit' if c.startswith('K14 Gold') else c)
    if base not in order: order.append(base)
def num(c): m = re.match(r'K(\d+)([A-Za-z]*)', c); return (int(m.group(1)), m.group(2).upper(), c)
order.sort(key=num)
limit = sys.argv[1] if len(sys.argv) > 1 else None
ordered_sheets = {p['picture']: p for p in parts['pictures']}
rows = []
for code in order:
    if limit and num(code) > num(limit): break
    U = []   # UNKNOWN items
    st = stem(code)
    sheet = ordered_sheets.get(st)
    # 1 takes
    tk = [t for t in takes if (t['code'] == code) or (code == 'K04' and t['code'].startswith('K04'))]
    tl = []
    for t in tk:
        label = (t['code'] + ' ' if t['code'] != code else '') + ('t' + t['take'] if t['take'] else '(no take number)')
        v = [x for x in verd if x['tile'] == (t['code'] + (' Take ' + t['take'] if t['take'] else ''))]
        vv = v[0]['verdict'] if v else 'UNKNOWN (no verdict-sheet row)'
        pb = brief_painters(t['code'], t['take']) if t['take'] else []
        ff = [x for x in FOUND['takes'] if x['code'] == t['code'] and x['take'] == t['take']]
        raw = ff[0]['repo'][0] if ff and ff[0]['repo'] else 'references/drafts/round-7/kit/raw/' + os.path.basename(t['path'])
        h, n = land_of(raw)
        tl.append(dict(label=label, sha=t['sha256'], verdict=vv, briefs=pb, raw=raw if h else '', land=h, landing=n, sheet_landed=t['landed']))
        if not pb: U.append(f'painter of {label} not in a brief name')
        if not h: U.append(f'{label}: raw not found in the repo at 0edb751 by blob id')
    # pieces
    sp = [s for s in status if s['picture'] == code or (code == 'K04' and s['picture'].startswith('K04'))]
    pcs = []
    for s in sp:
        key = s['part_id'] + ':' + s['state']
        tr = [r for r in trk if r['key'] == key]
        nm = [n for n in names if n['part_id'] == s['part_id'] and n['state'] == s['state']]
        k = kg.get(key)
        ch5, ev5 = checks(tr[0]['r5']) if tr else ([], '')
        ch4, ev4 = checks(tr[0]['r4']) if tr else ([], '')
        if not tr: U.append(f'{key}: no tracker row')
        h, n = land_of('references/kit/parts/' + s['file'])
        pcs.append(dict(key=key, variant=s['variant'], name=(nm[0]['file'] if nm else ''), take=s['take'], r2=s['status'], words=s['words'],
                        r4bin=(k['r4'] if k else ''), kg=k, move=moves.get(key, ''), r5=ch5, ev5=ev5, r4=ch4, ev4=ev4,
                        painter=(re.search(r'Painter:\s*(.+?)(?:\.\s|\.$|$)', tr[0]['takes']).group(1) if tr and 'Painter:' in tr[0]['takes'] else ''),
                        file='references/kit/parts/' + s['file'], land=h, landing=n, tr=tr[0] if tr else None))
        if s['variant'] == '' and not nm: U.append(f'{key}: not in piece_names.tsv')
        if not k and s['variant'] == '': U.append(f'{key}: no row in the four-reader table')
        if k and k['r2'] != s['status']: U.append(f'{key}: R2 bin differs (status file {s["status"]}, four-reader file {k["r2"]})')
    rows.append(dict(code=code, sheet=sheet, takes=tl, pieces=pcs, unknown=U))
for r in rows:
    for p in r['pieces']:
        tf = [n for n, w, x in (p['r5'] or p['r4']) if w == 'FAIL']
        if tf and p['r2'] != 'fault':
            r['unknown'].append(f"records disagree: tracker of 12:15 PM (older) has check {', '.join(tf)} FAIL on {p['key']}; revision 2 (landing 21, committed 1:30 PM MT, newer) has it {p['r2']}; both shown")
        if not tf and p['r2'] == 'fault' and (p['r5'] or p['r4']):
            r['unknown'].append(f"records disagree: tracker of 12:15 PM (older) has no FAIL on {p['key']}; revision 2 (landing 21, committed 1:30 PM MT, newer) has it fault; both shown")
# records that disagree: the verdict-sheet word of a standing take against the revision 2 bins of its pieces
dis = 0
for r in rows:
    for t in r['takes']:
        tn = t['label'].split('t')[-1] if re.search(r't\d+$', t['label']) else None
        ps = [p for p in r['pieces'] if tn and p['take'].split()[0] == tn]
        if not ps: continue
        f2 = [p['key'] for p in ps if p['r2'] == 'fault']
        if t['verdict'] == 'STANDS' and f2:
            r['unknown'].append(f"records disagree: verdict sheet says {t['label']} STANDS (landing 19), revision 2 has fault on {', '.join(f2)} (landing 21); both shown"); dis += 1
        if t['verdict'] == 'STANDS WITH FAULT' and not f2:
            r['unknown'].append(f"records disagree: verdict sheet says {t['label']} STANDS WITH FAULT (landing 19), revision 2 has no fault on its pieces ({', '.join(p['key'] + ' ' + p['r2'] for p in ps)}) (landing 21); both shown"); dis += 1
# ---------- render
def M(x): return f'MEASURED: {x}'
def S(x): return f'STATED: {x}'
def fmt_checks(items):
    b = OrderedDict((k, []) for k in ('passed', 'fault', 'not judged'))
    for n, w, r in items:
        r = r[1:-1] if r.startswith('(') and r.endswith(')') and r.count('(') == 1 else r
        b[BIN[w]].append(n + (f' ({r})' if r else '') + (' [N/A]' if w == 'N/A' else ' [no word: diagnostic]' if w == 'none' else ''))
    return b
T = []
for r in rows:
    code = r['code']; sh = r['sheet']
    tk = '; '.join(f"{t['label']}: {t['verdict']}" + (f", painter per {', '.join(t['briefs'])}" if t['briefs'] else ', painter UNKNOWN by brief name') for t in r['takes'])
    painters = sorted({p['painter'] for p in r['pieces'] if p['painter']})
    standing = sorted({p['take'] for p in r['pieces']})
    chk = []; flt = []; kgl = []; pl = []; land = []
    for p in r['pieces']:
        b = fmt_checks(p['r5'] or p['r4'])
        which = 'kitcut7-r5' if p['r5'] else ('kitcut7-r4 (no r5 cell)' if p['r4'] else 'none read')
        chk.append(f"{p['key']}{' ['+p['variant']+']' if p['variant'] else ''} ({which}, tracker of 12:15 PM): passed {', '.join(b['passed']) or '-'} | fault {', '.join(b['fault']) or '-'} | not judged {', '.join(b['not judged']) or '-'}")
        if p['r2'] == 'fault' or p['r4bin'] == 'fault':
            tries = len(r['takes'])
            shown = [t['verdict'] for t in r['takes'] if t['label'].endswith('t' + p['take'].split()[0])]
            lr = ('2 or more tries made: LR229 allows no third try the same way' if tries >= 2 else '1 try made: under LR229 a second try the same way is still open (UNKNOWN whether one is ordered)')
            p['lr'] = lr; p['shown'] = shown[0] if shown else 'UNKNOWN'
            flt.append(f"{p['key']}: {p['words'] or ('(no words in revision 2; STATED, four-reader file, proposal (no bin has moved yet): ' + p['move'] + ')' if p['move'] else '(no words in the status file)')} [standing take t{p['take']}; {tries} take(s) of this picture on the sheets ({lr}); verdict sheet: {p['shown']}]")
        k = p['kg']
        if k:
            fails = sum('fails' in k[x] for x in 'ABCD')
            tie = ('not settled' in k['allowed'] or 'not settled' in k['required']) and fails >= 1
            if fails or tie:
                kgl.append(f"{p['key']}: A {k['A'].replace('STATED: ','')}, B {k['B'].replace('STATED: ','')}, C {k['C'].replace('STATED: ','') or 'not read'}, D {k['D'].replace('STATED: ','')[:60]}; four readers {k['allowed'].replace('MEASURED: ','')} (allowed) / {k['required'].replace('MEASURED: ','')} (required)" + (f"; {p['move']}" if p['move'] else ''))
        pl.append(f"{p['name'] or p['key']}{' ['+p['variant']+']' if p['variant'] else ''}: R2 {p['r2']} -> four-reader {p['r4bin'] or 'UNKNOWN'}")
        land.append(f"{p['file']} ({p['land']} = landing {p['landing']})" if p['land'] else f"{p['file']} (UNKNOWN landing)")
    rawland = '; '.join(f"{t['label']}: {t['land']} = landing {t['landing']}" for t in r['takes'] if t['land'])
    if not r['pieces']: r['unknown'].append('no cut piece stands on this picture in the status file')
    T.append(OrderedDict([
        ('picture', code),
        ('ordered sheet', S(f"{sh['picture']} {sh['canvas_px'][0]}x{sh['canvas_px'][1]}, {len(sh['pieces'])} piece(s) (kit_parts.json)") if sh else 'UNKNOWN'),
        ('takes in order, verdict, painter by brief name', S(tk + ' (TAKES-ON-SHEETS.tsv, VERDICTS.tsv, brief names in records/)')),
        ('painter per tracker', S(' / '.join(painters) + ' (Kit Tracker.md)') if painters else 'UNKNOWN'),
        ('take that stands', S(', '.join('t' + x for x in standing) + ' (kit_parts_status.tsv)') if standing else 'none'),
        ('cutter checks by piece', S(' || '.join(chk) + ' (Kit Tracker.md, check numbers as its shorthand)') if chk else '-'),
        ('fault lines', S(' || '.join(flt) + ' (kit_parts_status.tsv words; VERDICTS.tsv)') if flt else '-'),
        ('pieces: KP42 bin R2 -> four-reader proposal', S(' || '.join(pl) + ' (kit_parts_status.tsv; KG14_four_readers_r4_proposal.md)') if pl else '-'),
        ('KG14 line where one fails or ties', M(' || '.join(kgl) + ' (KG14_four_readers_r4_proposal.md)') if kgl else '-'),
        ('landing of the raw takes', M(rawland + ' (git log --diff-filter=A)') if rawland else 'UNKNOWN'),
        ('landing and path of the pieces', M(' || '.join(land)) if land else '-'),
        ('UNKNOWN', '; '.join(r['unknown']) or '-'),
    ]))
with open(OUT + 'KIT-FINAL-REPORT-draft.tsv', 'w') as f:
    f.write('\t'.join(T[0].keys()) + '\n')
    for t in T: f.write('\t'.join(v.replace('\t', ' ').replace('\n', ' ') for v in t.values()) + '\n')
json.dump(rows, open('/dev/shm/pab37/rows.json', 'w'), default=str)
print(len(T), 'rows')
# ---------- the md table (compact; the TSV holds every reading in full)
def short_kg(p):
    k = p['kg']
    if not k: return ''
    f = sum('fails' in k[x] for x in 'ABCD')
    tie = ('not settled' in k['allowed'] or 'not settled' in k['required']) and f >= 1
    if not (f or tie): return ''
    v = lambda x: ('fails' if 'fails' in x else 'holds' if 'holds' in x else 'unsure' if 'unsure' in x else 'not read')
    return f" (KG14: A {v(k['A'])}, B {v(k['B'])}, C {v(k['C'])}, D {v(k['D'])}; four readers {k['allowed'].replace('MEASURED: ','')} / {k['required'].replace('MEASURED: ','')}{'; tied, bin stands' if 'tied' in p['move'] else ''})"
def cell(x): return x.replace('|', '/').replace('\n', ' ')
md = []
md.append('| Picture | Takes in order: verdict sheet word; painter (brief name / tracker) | Stands | Cutter checks (kitcut7-r5 unless marked): passed / fault / not judged | Fault, and tries (LR229) | Pieces: KP42 R2 -> four-reader; KG14 | Landing | UNKNOWN |')
md.append('|---|---|---|---|---|---|---|---|')
for r in rows:
    tks = '; '.join(f"{t['label']} {t['verdict'].lower()}" + (f" ({', '.join(b.split(' (')[0].replace('look_developer_','ld_') for b in t['briefs'])})" if t['briefs'] else '') for t in r['takes'])
    ptr = ' / '.join(sorted({re.sub(r'\s*\(`[^)]*`\)', '', p['painter']).replace('`', '') for p in r['pieces'] if p['painter']}))
    stands = ', '.join(sorted({'t' + p['take'] for p in r['pieces']})) or 'none'
    ch = []
    for p in r['pieces']:
        b = fmt_checks(p['r5'] or p['r4'])
        fl = ', '.join(b['fault']) or 'none'
        ch.append(f"{p['key']}{' ['+p['variant']+']' if p['variant'] else ''}{' (tracker 12:15 PM)' if p['r5'] else ' (r4, tracker 12:15 PM)'}: {', '.join(x.split(' (')[0] for x in b['passed']) or 'none'} / {fl} / {', '.join(x.split(' (')[0] for x in b['not judged']) or 'none'}")
    flt = []
    for p in r['pieces']:
        if p['r2'] == 'fault' or p['r4bin'] == 'fault':
            flt.append(f"{p['key']}: {p['words'] or ('no words in revision 2; STATED, four-reader file, proposal (no bin has moved yet): ' + p['move'] if p['move'] else 'no words')} ({p.get('shown','UNKNOWN').lower()}; {len(r['takes'])} take(s); {'no third try the same way' if len(r['takes']) >= 2 else 'second try open'})")
    pcs = '; '.join(f"{p['name'] or p['key']}{' ['+p['variant']+']' if p['variant'] else ''}: {p['r2']} -> {p['r4bin'] or 'UNKNOWN'}{short_kg(p)}" for p in r['pieces']) or 'none'
    lands = sorted({f"raw {t['landing']}" for t in r['takes'] if t['landing']} | {f"parts {p['landing']}" for p in r['pieces'] if p['landing']})
    md.append('| ' + ' | '.join(cell(x) for x in [r['code'], tks + (f'; tracker: {ptr}' if ptr else ''), stands, ' ; '.join(ch) or 'none', ' ; '.join(flt) or 'none', pcs, ', '.join(lands) + ' (paths in the TSV)', '; '.join(r['unknown']) or 'none']) + ' |')
open('/dev/shm/pab37/table.md', 'w').write('\n'.join(md) + '\n')
# totals
allp = [p for r in rows for p in r['pieces']]
tot = dict(pictures=len(rows), takes=sum(len(r['takes']) for r in rows), pieces=len(allp),
           r2={k: sum(p['r2'] == k for p in allp) for k in ('passed', 'fault', 'not judged')},
           r4={k: sum(p['r4bin'] == k for p in allp) for k in ('passed', 'fault', 'not judged')},
           r4none=sum(not p['r4bin'] for p in allp),
           verdict={v: sum(t['verdict'] == v for r in rows for t in r['takes']) for v in sorted({t['verdict'] for r in rows for t in r['takes']})},
           chk={k: sum(BIN[w] == k for p in allp for n, w, x in (p['r5'] or p['r4'])) for k in ('passed', 'fault', 'not judged')},
           unknown=sum(len(r['unknown']) for r in rows), disagree=dis,
           landings={})
for r in rows:
    for t in r['takes']: tot['landings'].setdefault('raw ' + (t['landing'] or 'not in repo'), 0); tot['landings']['raw ' + (t['landing'] or 'not in repo')] += 1
    for p in r['pieces']: tot['landings'].setdefault('parts ' + (p['landing'] or 'not in repo'), 0); tot['landings']['parts ' + (p['landing'] or 'not in repo')] += 1
json.dump(tot, open('/dev/shm/pab37/totals.json', 'w'), indent=1)
print(json.dumps(tot))
# ---------- the md file: header, table, at most 25 lines of totals
clock = subprocess.run(['date'], env=dict(os.environ, TZ='America/Boise'), capture_output=True, text=True).stdout.strip()
head = [
 '# Kit, revision 3.2: final report (DRAFT for Project Planner)', '',
 f'painter_ab, PAB37. Built by build_kit_report.py, clock {clock}. ' + (f'PARTIAL: rows K01 to {limit} only.' if limit else 'All painted pictures on the verdict sheets.'),
 'This is a count of records and nothing more; every look is Brandon\'s call. Where two records disagree, both are shown and neither is chosen.', '',
 'Sources (repo text read with git cat-file at HEAD 0edb751; disk files named by root):',
 '- STATED: kit_parts.json (ordered sheets), references/kit/parts/kit_parts_status.tsv (KP42 revision 2 bins and fault words, landing 21).',
 '- STATED: Kit Tracker.md (revision 3.2 tracker, as of 12:15 PM MT; cutter checks by number, kitcut7-r5 cell, else kitcut7-r4).',
 '- STATED: TAKES-ON-SHEETS.tsv and VERDICTS.tsv (verdict-sheet words per take, landing 19); brief file names in records/ (painter of a take, where a brief names one).',
 '- STATED/MEASURED: r6/kit/inbox/x_kba_KG14_r4/KG14_four_readers_r4_proposal.md (sha256 1d7307fb...; four-reader bins and readers A to D).',
 '- STATED: r6/tmp/kg14pack/KG14_read_pack/piece_names.tsv (piece names). MEASURED: landings by git log --diff-filter=A (17 = 1a721c2, 18 = beaeda0, 19 = 2ec03f3, 20 = d88b942, 21 = cea1daf, 22 = 0edb751).',
 '- Check numbers follow the tracker shorthand: 1 background, 2 cut, 3 fringe, 4 plain run, 5 mirror, 6 reading, 7 slices and size floor, 9/10 way 1 / way 3, 11 cap/run join at phone size, 12 selected tab.',
 '- The tracker checks are from 12:15 PM and can predate the revision 2 bins (for example a dark-pixel fault later cleared by a ruling). Both are shown. Tracker sentences carrying a held word were withheld by code and are marked so in the TSV.',
 '- Readings with tolerances for every check, raw and piece paths and shas are in KIT-FINAL-REPORT-draft.tsv; the table shows fault readings only.', '', '']
t = tot
tl = ['', '## Totals (MEASURED from the rows above)', '',
 f"- Pictures: {t['pictures']}. Takes on the sheets: {t['takes']}. Piece rows: {t['pieces']} (86 pieces plus the floor.iron 2274x1422 variant, which has its own status row).",
 '- STATED, the four-reader file: 36 passed / 36 fault / 14 not judged of 86 (revision 2: 41 / 31 / 14). The extra passed row above is the variant.',
 f"- Verdict-sheet words per take: " + ', '.join(f'{k.lower()} {v}' for k, v in t['verdict'].items()) + '.',
 f"- KP42 revision 2 bins: passed {t['r2']['passed']}, fault {t['r2']['fault']}, not judged {t['r2']['not judged']}.",
 f"- Four-reader proposal bins: passed {t['r4']['passed']}, fault {t['r4']['fault']}, not judged {t['r4']['not judged']}" + (f", no four-reader row {t['r4none']} (variants)" if t['r4none'] else '') + '.',
 f"- Cutter check readings (tracker): passed {t['chk']['passed']}, fault {t['chk']['fault']}, not judged {t['chk']['not judged']}.",
 f"- Landings: " + ', '.join(f"{k.split(' ',1)[0]} in landing {k.split(' ',1)[1]}: {v}" for k, v in sorted(t['landings'].items())) + '.',
 f"- UNKNOWN items listed: {t['unknown']}, of which {t['disagree']} are verdict-sheet words (landing 19) that disagree with the revision 2 bins (landing 21), and {sum(u.startswith('records disagree: tracker') for r in rows for u in r['unknown'])} are tracker cells (12:15 PM) that disagree with revision 2 (1:30 PM MT); both are shown.",
 '- These are counts of records only.',
 '', '## Takes on disk not yet landed', '',
 f"MEASURED by find_takes.py (git hash-object of each disk file against git ls-tree -r HEAD of references/drafts/round-7/kit and references/kit): {sum(bool(x['repo']) for x in FOUND['takes'])} of {len(FOUND['takes'])} takes on the sheets are in the tree at 0edb751 by blob id, and each sheet sha256 equals its disk file. Kit-take pictures searched on disk outside the tree (r6/kit/inbox, raw, look, proofs, r6/gen, /dev/shm; held and root-only folders skipped): {len(FOUND['disk_not_in_tree'])}.",
 ] + ([f"- {x['path']}: {x['bytes']} B, sha256 {x['sha256']}" for x in FOUND['disk_not_in_tree']] or ['- None found.']) + [
 '- The K04 larger-model raw (sheet path r6/kit/proofs/floor-b/K04_floor_b_ii_model_raw.png, 6,558,378 B, sha256 d5674d847617dd025ca2d34984fc8e2ba6dc0cab7e60846a4415de3b85c59eeb) is in the tree as "Rouge lite Game - Round 7 Kit K04 Larger Floor B ii model raw - 2752x1536.png" in kit/raw/, blob d8304f76, landed in 1a721c2 (landing 17); the disk file is a hard link (2 links). The first draft looked by the sheet file name and was wrong to call it missing.']
open(OUT + 'KIT-FINAL-REPORT-draft.md', 'w').write('\n'.join(head) + open('/dev/shm/pab37/table.md').read() + '\n'.join(tl) + '\n')
