#!/usr/bin/env python3
"""PAB45 A: KIT-FINAL-REPORT-r2 (.md, .tsv) from the PAB37 draft plus the records filed since.
painter_ab for root. Reads only files on disk (no Git, nothing under game/):
  r6/kit/out/pab37/KIT-FINAL-REPORT-draft.tsv   (PAB37; its cells carry their own sources, HEAD 0edb751)
  r6/kit/inbox/x_kba_FINAL_check/KBA-FINAL-CHECK.tsv (knight_builder_a, 46 rows)
  r6/kit/inbox/x_kbb_KBB32r1_KBB33/*.tar.xz      (knight_builder_b; unpacked to /dev/shm/pab45/kbb)
  r6/pp/in/repo_d72b5aec/RULINGS-G2.md            (Project Planner, last section G2R-4)
It judges nothing: every cell names its file and row."""
import csv, re, os, hashlib, time, collections, json
W = '/home/user/workspace'
DRAFT = W + '/r6/kit/out/pab37/KIT-FINAL-REPORT-draft.tsv'
KBA = W + '/r6/kit/inbox/x_kba_FINAL_check/KBA-FINAL-CHECK.tsv'
KBBD = '/dev/shm/pab45/kbb'
G2 = W + '/r6/pp/in/repo_d72b5aec/RULINGS-G2.md'
OUT = W + '/r6/kit/out/pab45/'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
os.environ['TZ'] = 'America/Boise'; time.tzset()
CLOCK = time.strftime('%a %b %d %H:%M:%S MST %Y')

draft = list(csv.DictReader(open(DRAFT, encoding='utf-8'), delimiter='\t'))
kba = list(csv.reader(open(KBA, encoding='utf-8'), delimiter='\t'))[1:]
assert len(kba) == 46
g2 = open(G2, encoding='utf-8').read()
assert '## G2R-4.' in g2 and g2.rstrip().endswith('not of what a player meets.')

# ---- KBA-FINAL-CHECK: which record wins, in knight_builder_a's own words (row = data row 1..46) ----
# (winner, why). Every "why" quotes or names the KBA row; "open, both shown" where the row leaves it UNKNOWN or names no winner.
WIN = {
 1: ('both agree on the bins; take count open, both shown', 'row 1: "all 87 filed piece rows match the draft\'s R2 bins"; "71 is the draft\'s take count ... UNKNOWN at this desk"'),
 2: ('filed R2 (kit_parts_status.tsv) as the bins; the draft\'s tracker totals stay, relabelled as older tracker entries', 'row 2: "Label these as parsed older tracker entries, not current cutter totals or KP42 bins"; filed R2 42 / 31 / 14'),
 3: ('held record (t3 handover) on the tries; the bin is unchanged', 'row 3: "the t3 handover explicitly calls its edit of t2 a change of way. It is not a third same-way paint"'),
 4: ('no conflict on the bin: R2 fault as filed', 'row 4: the trial "did not repair the cut, count as paint or move the fault"'),
 5: ('held record (K02B t2 Desk Note) on the tries; R2 not judged for the plate as filed', 'row 5: "Both tooltip parts have one delivered paint try, t1"; "The plate\'s reader fault is a proposal only"'),
 6: ('R2 not judged (newer) over the old sheet word', 'row 6: "File the R2 not-judged bin as written" (KP43, KG24)'),
 7: ('R2 passed', 'row 7: "R2 passed stands"'),
 8: ('held record: t1 stays the entry, B ii its own passed row; grouping of the four wide trials open, both shown', 'row 8: "t1 stays the entry"; "UNKNOWN: independent same-way grouping of the four wide trials"'),
 9: ('R2 passed (newer) over the old open word', 'row 9: "Newer R2 says passed. The old open word is not the standing piece\'s verdict"'),
 10: ('R2 fault as filed; the reason open, both shown (KG13/KP25 ruling and the KG11 span reading)', 'row 10: "Keep fault; distinguish the held mark ruling from the measured span/repeat failure"'),
 11: ('R2 not judged for the heavy frame over the sheet word', 'row 11: "Use R2 not judged for heavy"'),
 12: ('R2 not judged (newer) for iron', 'row 12: "Keep newer R2 not judged for iron, not a whole-sheet fault"'),
 13: ('R2 fault (newer)', 'row 13: "The newer R2 fault stands"; "Do not call the records conflicting on the same test"'),
 14: ('held record: filed passes bind slot to t1 and well to t2', 'row 14: "superseding the older note that both stood on t1"'),
 15: ('R2 faults as filed; the draft\'s "Check 5" label yields to the held labels', 'row 15: "those figures are long-axis diagnostic values, not stock Check 5"; "Keep the filed faults, with each test labelled"'),
 16: ('R2 passed for both chips over the old sheet', 'row 16: "The old sheet does not trump the newer two R2 passes" (KG22)'),
 17: ('held record on the tries (bubble one delivered try; stat four appearances)', 'row 17: "four paint appearances, not four same-way tries. The bubble has only one delivered try"'),
 18: ('R2 passed', 'row 18: "R2 passed governs, t4 is a kept nonstanding take"'),
 19: ('R2 fault bin as filed; its reason open, both shown (stale per KG2/KG22)', 'row 19: "Flag the stale R2 reason without supplying a new bin"'),
 20: ('R2 fault as filed; method grouping of the attempts open, both shown', 'row 20: "Keep height fault; exact method grouping of every split attempt is UNKNOWN"'),
 21: ('R2 fault as filed; its wording open, both shown (KG13 clears the one-pixel row)', 'row 21: "Keep filed fault, without substituting a bounded reading for a stock bin"'),
 22: ('R2 fault over the tracker\'s no fail', 'row 22: "R2 fault wording is supported"'),
 23: ('held record on the tries of the companions; full counts open, both shown', 'row 23: "No third delivered attempt for these companions"; "UNKNOWN: complete same-method counts"'),
 24: ('R2 fault as filed; three sheet takes, not three same-way tries', 'row 24: "Keep three sheet takes, not three same-way tries"'),
 25: ('R2 tone fault (newer) over the tracker\'s no fail', 'row 25: "This explains the newer R2 tone fault"'),
 26: ('held record on the tries (Escape: K17A t1, K17C t1, K17C t2)', 'row 26: "Escape\'s three piece attempts are K17A t1, K17C t1 and K17C t2"; KP36'),
 27: ('R2 passed as filed', 'row 27: "Keep R2 passed as filed without implying the KG9 assay passed"'),
 28: ('R2 not judged as filed; the shape mismatch shown beside it, both shown', 'row 28: "show the shape mismatch separately from R2 not judged"'),
 29: ('R2', 'row 29: "R2 governs; there is one delivered t1 take for these companions"'),
 30: ('R2 passed (t2)', 'row 30: "Keep t2 passed as filed, not a 4:3 shape failure" (KG9, KP13, KP23)'),
 31: ('open, both shown: R2 passed and the four-reader proposal\'s fault', 'row 31: the edge count is "not a painted try, proof of key fringe, or a filed fault"'),
 32: ('R2 (frame not judged, seal passed)', 'row 32: "R2 not judged for frame and passed for seal govern"'),
 33: ('R2 not judged over the proof word FAULT', 'row 33: "the separate as-it-stands proof word FAULT is not KP42 status"'),
 34: ('R2 fault as filed (row names no change)', 'row 34: "still fails bottom and right on repeats"'),
 35: ('R2 faults as filed; the file names open, both shown (filed frame_3 gold is auto-file frame_4; filed frame_4 stone is auto-file frame_3)', 'row 35'),
 36: ('R2 fault', 'row 36: "R2 fault stays"; standing leather t2 is auto-file frame_6, both names shown'),
 37: ('R2 fault', 'row 37: "R2 fault stays"'),
 38: ('R2 as filed (current keeps its OCR flag); held record on the tries (t1 only)', 'row 38: "The four nodes have only t1, not four tries"; "the blind not-seen finding is not a ruling to clear it"'),
 39: ('R2 fault as filed; allocation of the four crest tries open, both shown', 'row 39: "this does not clear the OCR fault"; "UNKNOWN: full same-way allocation of all four"'),
 40: ('R2 not judged', 'row 40: "R2 not judged stands, not the old sheet fault or a pass based on the bounded read"'),
 41: ('R2 as filed; held record on the tries (health t2 a comparison)', 'row 41: "Neither named read scores all KG24 uses"; "health t2 is a comparison"'),
 42: ('R2 not judged', 'row 42: "R2 not judged is consistent, not a mirror fault"'),
 43: ('R2 fault, with the held reason (outlines and 179/180) over the old colour number', 'row 43: "do not retain the old colour number as the current mirror reason"; method grouping UNKNOWN'),
 44: ('R2 as filed (no bin moves); full-use Check 11 open, both shown', 'row 44: "The full-use stock Check 11 stays UNKNOWN; no bin moves"'),
 45: ('R2 faults as filed', 'row 45: "Reporting the counts is not a ruling to ignore faint pixels"; "no held clearance"'),
 46: ('R2 passed', 'row 46: "R2 passed stands"'),
}
assert sorted(WIN) == list(range(1, 47))

# ---- G2R-4: the six frames whose slices changed (ruled (4)), named in the kit's file names ----
G2R4 = {'panel.frame.frame.webp': 'panel.frame', 'card.frame.default.frame.webp': 'card.frame.default',
        'card.frame.gold.frame.webp': 'card.frame.gold', 'card.frame.cosmetic.frame_1.webp': 'card.frame.cosmetic.1',
        'card.frame.cosmetic.frame_4.webp': 'card.frame.cosmetic.4', 'card.frame.cosmetic.frame_6.webp': 'card.frame.cosmetic.6'}
for v in G2R4.values():
    assert ('`%s`' % v in g2) or ('`.%s`' % v[-1] in g2 and v.startswith('card.frame.cosmetic.')), v

# ---- knight_builder_b compose lays: KBB32-r1 (74 lays) and KBB33 (c) (36 lays) ----
def lay_bins(fn):
    c = collections.defaultdict(collections.Counter)
    for x in csv.DictReader(open(os.path.join(KBBD, fn), encoding='utf-8'), delimiter='\t'):
        c[x['part']][x['lay bin']] += 1
    return c
L32 = lay_bins('kbb32r1-3-lays.tsv'); L33 = lay_bins('kbb33-c-lays.tsv')

def comp_part(piece):
    """kit piece file -> compose part names that start with its stem (card.frame.cosmetic.frame_N -> card.frame.cosmetic.N)"""
    stem = piece.rsplit('.', 1)[0]
    m = re.match(r'card\.frame\.cosmetic\.frame_(\d)$', stem)
    if m:
        return ['card.frame.cosmetic.' + m.group(1)]
    return [p for p in list(L32) + list(L33) if stem == p or stem.startswith(p + '.')]

def bins_txt(c):
    return ', '.join('%d %s' % (n, b) for b, n in sorted(c.items()))

# ---- rows ----
PIECE = re.compile(r'([\w.]+\.(?:webp|png))(?: \[[^\]]*\])?: R2 ([a-z ]+?) -> four-reader ([a-z ]+?)(?= \|\||\s*\()')
def base(pic):
    return re.match(r'K\d+', pic).group(0)
def kba_rows(pic):
    return [i for i, x in enumerate(kba, 1) if x[0] == pic]
R2COL = 'pieces: KP42 bin R2 -> four-reader proposal'
rows, unsourced = [], []
seen_base = set()
order = []
for n in range(1, 32):
    k = 'K%02d' % n
    ds = [d for d in draft if base(d['picture']) == k]
    if ds:
        order += ds
    else:
        order.append({'picture': k, '_missing': True})
tot = collections.Counter()
for d in order:
    pic = d['picture']; i_draft = (draft.index(d) + 1) if not d.get('_missing') else None
    src = lambda col: '(KIT-FINAL-REPORT-draft.tsv row %d "%s", column "%s"; its sources inside)' % (i_draft, pic, col)
    o = collections.OrderedDict(picture=pic)
    if d.get('_missing'):
        o['ordered sheet'] = 'STATED: not in either held order (KBA-FINAL-CHECK.tsv row 1: "Neither order lists K10, K11, K12, K16, K25 or K27")'
        for c in ('takes in order (verdict sheet word; painter)', 'tries', 'take shown', 'pieces: R2 bin -> four-reader proposal',
                  'passed', 'fault', 'not judged', 'fault as on its tile', 'KBA-FINAL-CHECK (which record wins, and why)',
                  'G2R-4', 'compose lays (knight_builder_b)', 'landing', 'UNKNOWN (draft)'):
            o[c] = '-'
        o['what the done condition still needs'] = ('UNKNOWN: whether a number no order lists needs a line to Project Planner (root to say); '
                                                     'source: KBA-FINAL-CHECK.tsv row 1')
        unsourced.append((pic, 'what the done condition still needs', 'no record says whether an unordered number is reported'))
        rows.append(o); continue
    o['ordered sheet'] = d['ordered sheet']
    o['takes in order (verdict sheet word; painter)'] = d['takes in order, verdict, painter by brief name']
    m = re.findall(r'\[standing take ([^;]+); (\d+) take\(s\) of this picture on the sheets \(([^)]*)\)', d['fault lines'])
    tries = '; '.join('%s take(s) on the sheets, standing %s (%s)' % (b, a, c) for a, b, c in sorted(set(m))) if m else ''
    nt = len(re.findall(r'\bt\d+:', d['takes in order, verdict, painter by brief name']))
    t_txt = 'STATED: %d take(s) in order on the sheets %s' % (nt, src('takes in order, verdict, painter by brief name'))
    if tries:
        t_txt += '; fault lines: ' + tries + ' ' + src('fault lines')
    kr = kba_rows(pic)
    tries_kba = [r for r in kr if re.search(r'tr(y|ies)|appearance|attempt|delivered', kba[r - 1][3])]
    if tries_kba:
        t_txt += '; knight_builder_a on the tries: see KBA-FINAL-CHECK.tsv row(s) %s (column "What the held record says")' % ', '.join(map(str, tries_kba))
    o['tries'] = t_txt
    o['take shown'] = (d['take that stands'] + ' ' + src('take that stands')) if d['take that stands'] not in ('', '-', 'none') else 'none ' + src('take that stands')
    ps = PIECE.findall(d[R2COL])
    o['pieces: R2 bin -> four-reader proposal'] = d[R2COL] if d[R2COL] not in ('', '-') else '-'
    c = collections.Counter(b for _, b, _ in ps)
    for b in ('passed', 'fault', 'not judged'):
        o[b] = '%d %s' % (c.get(b, 0), '(R2 bins counted from the pieces cell; ' + src(R2COL)[1:]) if ps else '0 (no piece row) ' + src(R2COL)
        tot[b] += c.get(b, 0)
    fl = d['fault lines']
    words = re.findall(r'([\w.]+:[\w_]+(?: \([^)]*\))?): ([^\[]+?) \[', fl)
    o['fault as on its tile'] = ('; '.join('%s: %s' % (a, b.strip()) for a, b in words) + ' (kit_parts_status.tsv words via ' + src('fault lines')[1:]) if words else 'none ' + src('fault lines')
    kb = []
    for r in kr:
        w, why = WIN[r]
        kb.append('row %d (%s): draft says: %s | held record says: %s | wins: %s; why: %s | file: %s' % (
            r, kba[r - 1][1], kba[r - 1][2].replace('STATED: ', ''), kba[r - 1][3], w, why, kba[r - 1][4]))
    o['KBA-FINAL-CHECK (which record wins, and why)'] = ' || '.join(kb) + ' (KBA-FINAL-CHECK.tsv)' if kb else 'no row for this picture (KBA-FINAL-CHECK.tsv rows 3 to 46)'
    g = [(p, b) for p, b, _ in ps if p in G2R4]
    o['G2R-4'] = ('; '.join('%s (R2 %s): being read again (G2R-4)' % (p, b) for p, b in g) +
                  ' (RULINGS-G2.md, G2R-4 ruled (4): the six frames whose slices changed; knight_builder_a and knight_builder_b reading, STATED root 7:16 PM MT)') if g else '-'
    cl = []
    for p, b, _ in ps:
        for cp in comp_part(p):
            if cp in L32:
                cl.append('%s as %s: KBB32-r1 lays %s (kbb32r1-3-lays.tsv)' % (p, cp, bins_txt(L32[cp])))
            if cp in L33:
                cl.append('%s as %s: KBB33 (c) lays %s (kbb33-c-lays.tsv)' % (p, cp, bins_txt(L33[cp])))
            if cp in ('card.frame.cosmetic.1', 'card.frame.cosmetic.4', 'card.frame.cosmetic.6'):
                cl.append('%s: KBB33 (a) PROPOSAL slices 86 / 121 / 110 px for cosmetic.1 / .4 / .6; the slice_pt is a look choice for Brandon (KBB33.md (a))' % cp)
    o['compose lays (knight_builder_b)'] = ('MEASURED by knight_builder_b (STATED here); lay bins of composed screens, not kit bins, never added to them: ' + '; '.join(dict.fromkeys(cl))) if cl else '-'
    o['landing'] = 'raw: %s %s; pieces: %s %s' % (d['landing of the raw takes'], src('landing of the raw takes'), d['landing and path of the pieces'], src('landing and path of the pieces'))
    o['UNKNOWN (draft)'] = d['UNKNOWN'] or '-'
    need = []
    nj = [p for p, b, _ in ps if b == 'not judged']
    if nj:
        need.append('%d piece(s) in R2 not judged (%s): neither passed nor shown with its fault yet %s' % (len(nj), ', '.join(nj), src(R2COL)))
    if g:
        need.append('the G2R-4 reading of %s (RULINGS-G2.md G2R-4; root 7:16 PM MT)' % ', '.join(p for p, _ in g))
    op = [r for r in kr if 'open, both shown' in WIN[r][0] and not WIN[r][0].startswith('both agree')]
    if op:
        need.append('KBA-FINAL-CHECK row(s) %s left open, both shown (KBA-FINAL-CHECK.tsv)' % ', '.join(map(str, op)))
    if not ps:
        need.append('no piece row for this picture %s' % src(R2COL))
    need.append('kit returns of landing 23 not yet placed (STAGE-PLAN-7.md revision 4 block 12; root 7:16 PM MT: runs when the disk allows)')
    need.append('report to Project Planner: UNKNOWN at this desk (no record of a report found)')
    need.append('final report not yet mailed (this file is its draft r2)')
    o['what the done condition still needs'] = '; '.join(need)
    unsourced.append((pic, 'what the done condition still needs (report to Project Planner)', 'no record of a report to Project Planner on disk'))
    if d['UNKNOWN'] not in ('', '-', 'none'):
        for part in re.split(r'; (?=painter of|records disagree|no cut piece)', d['UNKNOWN']):
            if not part.startswith('records disagree'):
                unsourced.append((pic, 'UNKNOWN (draft)', part))
    rows.append(o)

cols = list(rows[0].keys())
with open(OUT + 'KIT-FINAL-REPORT-r2.tsv', 'w', encoding='utf-8', newline='') as fh:
    w = csv.writer(fh, delimiter='\t', lineterminator='\n', quoting=csv.QUOTE_MINIMAL)
    w.writerow(cols); [w.writerow([r[c] for c in cols]) for r in rows]

# ---- md ----
g2names = [(r['picture'], r['G2R-4']) for r in rows if r['G2R-4'] != '-']
L = ['# Kit, revision 3.2: final report, draft r2 (for Project Planner)', '',
     'painter_ab, PAB45 A, clock %s (America/Boise). Built by r6/kit/out/pab45/build_kit_report_r2.py from the PAB37 draft, which is kept unchanged. '
     'This counts records and nothing more; every look is Brandon\'s call. Where two records disagree, both are shown and neither is chosen; '
     '"wins" below is always knight_builder_a\'s statement in the named row, not painter_ab\'s judgement.' % CLOCK, '',
     '## Sources', '',
     '- STATED: r6/kit/out/pab37/KIT-FINAL-REPORT-draft.tsv (sha256 %s...), PAB37, clock 4:04 PM MT. Its cells carry their own sources (repo text at HEAD 0edb751, read with git by painter_ab then; root STATED HEAD is still 0edb751 at 6:47 PM MT). Not read again: no Git now.' % sha(DRAFT)[:8],
     '- STATED: r6/kit/inbox/x_kba_FINAL_check/KBA-FINAL-CHECK.tsv (sha256 %s..., knight_builder_a, 46 rows).' % sha(KBA)[:8],
     '- STATED (MEASURED by knight_builder_b): r6/kit/inbox/x_kbb_KBB32r1_KBB33/ (kbb-to-root-KBB32r1.tar.xz %s..., kbb-to-root-KBB33.tar.xz %s...), unpacked to /dev/shm/pab45/kbb.' % (
         sha(W + '/r6/kit/inbox/x_kbb_KBB32r1_KBB33/kbb-to-root-KBB32r1.tar.xz')[:8], sha(W + '/r6/kit/inbox/x_kbb_KBB32r1_KBB33/kbb-to-root-KBB33.tar.xz')[:8]),
     '- STATED: r6/pp/in/repo_d72b5aec/RULINGS-G2.md (sha256 %s...), last section G2R-4 (6:00 PM MT; a PROPOSAL of the lead, Brandon\'s to overturn).' % sha(G2)[:8],
     '- "Fault as on its tile": the kit\'s filed fault words (kit_parts_status.tsv, through the draft). The round 6 page data (data6.b18c, bb162691) has no K tile (MEASURED: 0 tiles with an id starting K), so no other tile wording was found.', '',
     '## Three bins, never added together (MEASURED from the rows)', '',
     '- R2 passed: %d piece rows.' % tot['passed'], '- R2 fault: %d piece rows.' % tot['fault'], '- R2 not judged: %d piece rows.' % tot['not judged'],
     '- STATED, KBA-FINAL-CHECK.tsv row 2: the filed R2 count is 42 passed, 31 fault, 14 not judged, including B ii. Both shown.',
     '- Compose-lay bins of knight_builder_b (composed screens, not kit pieces) are shown per picture and are not added to these.', '',
     '## G2R-4: cells being read again', '',
     'Project Planner\'s G2R-4 changes the slices of six frames (ruled (4)): panel.frame, card.frame.default, card.frame.gold, card.frame.cosmetic.1, .4 and .6. '
     'Every bin of those six is marked "being read again (G2R-4)" below; knight_builder_a and knight_builder_b are reading them (STATED, root 7:16 PM MT).', '',
     'Two points need root:', '',
     '- Which of these bins rest on a join test cut at the corner number is STATED only for panel.frame ("The joins failed the phone-size test"), and G2R-4 (b) itself calls even that UNKNOWN. For the other five it is UNKNOWN. painter_ab marked all six by G2R-4\'s list, not by a reading.',
     '- The compose numbers .1, .4 and .6 are read as the filed frame_1, frame_4 and frame_6, as G2R-4 (a) quotes their filed words. KBA-FINAL-CHECK row 35 says filed frame_3 and frame_4 are auto-file frame_4 and frame_3, so the numbering is open, both shown.', '']
L += ['| picture | cell being read again |', '|---|---|'] + ['| %s | %s |' % (p, v.split(' (RULINGS-G2.md')[0]) for p, v in g2names] + ['']
L += ['## One row per picture', '',
      'Short form; every cell, with its file and row, is in KIT-FINAL-REPORT-r2.tsv.', '',
      '| picture | tries | take shown | passed / fault / not judged (R2) | fault as on its tile | KBA-FINAL-CHECK rows | G2R-4 | what the done condition still needs |',
      '|---|---|---|---|---|---|---|---|']
cut = lambda s: re.sub(r' \((KIT-FINAL-REPORT-draft|kit_parts_status|RULINGS-G2|KBA-FINAL-CHECK)[^)]*\)', '', s)
for r in rows:
    kbr = re.findall(r'row (\d+) \(', r['KBA-FINAL-CHECK (which record wins, and why)'])
    L.append('| %s | %s | %s | %s | %s | %s | %s | %s |' % (
        r['picture'], cut(r['tries']).replace('|', '/'), cut(r['take shown']), ' / '.join(r[b].split(' ')[0] for b in ('passed', 'fault', 'not judged')) if r['passed'] != '-' else '-',
        cut(r['fault as on its tile']).replace('|', '/'), ', '.join(kbr) or '-', 'yes' if r['G2R-4'] != '-' else '-', cut(r['what the done condition still needs']).replace('|', '/')))
L += ['', '## KBA-FINAL-CHECK: the 46 rows', '', '| row | picture | piece | wins (knight_builder_a\'s words) | why |', '|---|---|---|---|---|']
for i, x in enumerate(kba, 1):
    L.append('| %d | %s | %s | %s | %s |' % (i, x[0], x[1], WIN[i][0], WIN[i][1].replace('|', '/')))
L += ['', '## The done condition (STATED by root, 7:16 PM MT)', '',
      'Every picture reported to Project Planner as passed or as shown with its fault after its tries; the kit files landed; the final report mailed. '
      'The last column of each row names what its records still lack against that. None of the three is met for the kit as a whole at this desk: landing 23 is not in, and the report is a draft.', '',
      '## Cells painter_ab could not source', '']
L += ['- %s, %s: %s' % (p, c, why) for p, c, why in unsourced]
L += ['', 'Counts: %d rows (K01 to K31, with the split pictures of the draft and one line for each number no order lists); %d cells could not be sourced.' % (len(rows), len(unsourced)), '']
open(OUT + 'KIT-FINAL-REPORT-r2.md', 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print(json.dumps({'rows': len(rows), 'bins': tot, 'g2r4': g2names and [p for p, _ in g2names], 'unsourced': len(unsourced), 'clock': CLOCK}, default=dict))
