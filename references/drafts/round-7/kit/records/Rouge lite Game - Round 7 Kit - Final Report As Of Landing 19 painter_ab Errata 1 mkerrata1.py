# PAB-REDRAW-44 job 1: KIT-REPORT-ERRATA-1.md and .tsv. Every quote is copied by script from the frozen files at the
# stated line (read only). Writes two new files and refuses to overwrite.
import hashlib, os
W = '/home/user/workspace/'; K = W + 'r6/kit/'; O = K + 'out/pab72/'
R23 = 'r6/kit/out/pab71/FINAL-KIT-REPORT-DRAFT23.md'; R23_SHA = '9247b6fd7f3ca397cd7d5977e49fe70e03aabae550701b53c1ff1545c74f3c53'
P41 = 'r6/kit/out/pcd41/PCD41-RESULT.md'; LT = 'r6/kit/out/pcd41/LEDGER-PASS16.tsv'; LM = 'r6/kit/out/pcd41/LEDGER-PASS16.md'
PICKS = 'r6/kit/ROOT-PICKS-376-ON.md'; C42 = 'r6/kit/out/pcd42/PCD42-CHECK.tsv'; R42 = 'r6/kit/out/pcd42/PCD42-RESULT.md'
def sha(p): return hashlib.sha256(open(W + p, 'rb').read()).hexdigest()
def line(p, n): return open(W + p, encoding='utf-8', newline='').read().split('\n')[n - 1].rstrip('\r')
def cut(p, n, s):  # the words s, found at line n of p (copied, never typed into the output unless found)
    l = line(p, n); assert s in l, (p, n, s); return s
assert sha(R23) == R23_SHA
assert sha(R42) == '64c4397ddf6e1a8028feb968f411d280f84e116e8832328a42b34080872652f2'
assert sha(LT) == '2aec0915f7f8dec012e843b399abbd59adc56d65500cf3486c35959a75a7214a' and sha(LM) == 'e056b2700e0539c689aa42870db9fc1274ecf68f02fe4ecb3d38f61fcc64fcd2'
# (finding, report line, as landed, should read, evidence file, evidence line, evidence words, label, painter_ab's reading)
F = [
 ('1', 77, cut(R23, 77, "painter_cd on pass 16 (PCD41-RESULT.md, its first line, copied):"),
  "painter_cd on pass 16 (PCD41-RESULT.md, its line 3, copied; line 1 is the title and line 2 is blank):",
  P41, 3, cut(P41, 3, "MEASURED by painter_cd, Wed Dec  2 03:49:24 MST 2026: 136 entries / 297 take or version rows."), 'MEASURED',
  'A fault, as he says: line 1 of PCD41-RESULT.md is "%s", line 2 is blank, and the words the report copies are line 3, copied exactly (MEASURED by painter_ab).' % line(P41, 1)),
 ('2', 38, cut(R23, 38, "| slot.hud.final Take 2 | by code (pick 399) |"),
  "| slot.hud.final Take 2 | look_developer_a, by code, on order LDA-REDRAW-27 (pick 399) |",
  LT, 434, cut(LT, 434, "STATED look_developer_a"), 'STATED',
  'A fault, as he says: the "made by" cell names a way and not the maker; the ledger names look_developer_a (STATED there, by the maker\'s record). The should-read line also mends finding 3.'),
 ('3', 38, cut(R23, 38, "| slot.hud.final Take 2 | by code (pick 399) |"),
  "| slot.hud.final Take 2 | look_developer_a, by code, on order LDA-REDRAW-27 (pick 399) |",
  LT, 434, cut(LT, 434, "LDA-REDRAW-27; KBA-REDRAW-53 Job 1 and KBA-REDRAW-54 Job 1; root picks 399/367"), 'STATED',
  'A fault on line 38, as he says: the maker\'s order is not named in section b. Not a fault on line 61: line 61 is root\'s pick 399 copied whole, equal to line 42 of %s (MEASURED by painter_ab); the report copies picks whole and does not add to them, so line 61 is not mended.' % PICKS),
 ('4', 39, cut(R23, 39, "| the Dread floor (bar.boss.dread.floor) | cut from the landed track (pick 398) |"),
  "| the Dread floor (bar.boss.dread.floor) | knight_builder_a, cut from the landed track (pick 398) |",
  LT, 231, cut(LT, 231, "STATED knight_builder_a"), 'STATED',
  'A fault, as he says: the "made by" cell names a way and not the maker; the ledger names the cutter, knight_builder_a.'),
 ('5a', 27, cut(R23, 27, "They are takes on main that Project Planner's composer has not laid, so they move no bin and are not binned here."),
  "They are takes on main that move no bin and are not binned here. Four of them (panel.gold Take C, slot.hud.final Take 2, the Dread floor, the trigger cap Take 1) are among Project Planner's ten release 6 scratch lays (commit 7c40ba5901be3d8dbf9de9e0921a4d1c745c410c), a real record of its own; no owed measure has been read on a lay of any of the eight, so none moves a bin.",
  LM, 16, cut(LM, 16, "Ten release 6 scratch lays"), 'STATED',
  'A fault, as he says: "has not laid" is wrong for four of the eight. The report itself, line 29, copies the cutter: "%s" (MEASURED by painter_ab), and its rows on lines 36 to 40 quote his KBA-REDRAW-58 reads of those lays. Which four: STATED by painter_cd (PCD42-CHECK.tsv) and by the cutter\'s KBA-REDRAW-58 mails named in those rows.' % cut(R23, 29, "Ten of ten release-6 scratch lays bound")),
 ('5b', 83, cut(R23, 83, "- The eight pieces of section b move no bin until his composer lays them."),
  "- The eight pieces of section b move no bin until an owed measure is read on his composer's lay of them; the release 6 scratch lays of four of them are not such a read.",
  R23, 29, cut(R23, 29, "These are adapter proofs, not C10 grain identities, composed looks, cutter scores or approvals."), 'MEASURED',
  'The same fault as 5a, on the line he names as 83 (MEASURED by painter_ab: it is the line in "Still open at landing 19").'),
]
# his ten notes, word for word from his table
rows = [l.rstrip('\r').split('\t') for l in open(W + C42, encoding='utf-8', newline='').read().split('\n') if l.strip()]
hd = rows[0]; notes = [dict(zip(hd, r)) for r in rows[1:] if len(r) > 2 and r[2] == 'NOTE']
assert len(notes) == 10 and sum(1 for r in rows[1:] if len(r) > 2 and r[2] == 'FINDING') == 5
r42 = open(W + R42, encoding='utf-8').read().split('\n')
assert not os.path.exists(O + 'KIT-REPORT-ERRATA-1.md') and not os.path.exists(O + 'KIT-REPORT-ERRATA-1.tsv')
L = ['# Errata 1 to "Rouge lite Game - Round 7 Kit - Final Report As Of Landing 19 painter_ab.md" (landing 21, commit cd42249ac064e5ebfae475a32db2662ae1201a0f)', '',
 'Prepared by painter_ab for root (PAB-REDRAW-44). The landed report is not written again; this sheet lands beside it. Line numbers are those of the landed file, byte-equal to r6/kit/out/pab71/FINAL-KIT-REPORT-DRAFT23.md (sha256 %s, MEASURED). Root\'s working picks; not Brandon\'s rule, not an approval. Only Brandon approves a look.' % R23_SHA, '',
 'Read by painter_cd (PCD-REDRAW-42), a second hand, by script against his ledger pass 16 (r6/kit/out/pcd42/PCD42-RESULT.md, sha256 64c4397d..., and PCD42-CHECK.tsv). His counts, word for word: "%s" and "%s"' % (r42[0], r42[1]), '',
 'painter_ab read each finding himself against the frozen files first. Four of the five stand as he wrote them; finding 3 stands for line 38 and not for line 61 (see its row).', '',
 '## The findings', '']
for f in F:
    L += ['### Finding %s, report line %d' % (f[0], f[1]), '',
          '- As landed (line %d): "%s"' % (f[1], f[2]),
          '- Should read: "%s"' % f[3],
          '- Evidence (%s, %s:%d): "%s"' % (f[7], f[4].replace('r6/kit/', ''), f[5], f[6]),
          '- painter_ab: ' + f[8], '']
L += ['No bin, no count and no table row changes: the data table (landed as "Rouge lite Game - Round 7 Kit - Final Report As Of Landing 19 painter_ab - Data.tsv") and the Path To Done stand as landed.', '',
      '## His ten notes, no change made for them', '',
      'Word for word from his table (PCD42-CHECK.tsv: point, check, then his detail):', '']
L += ['- %s | %s | %s' % (n['point'], n['check'], n['detail']) for n in notes]
L += ['']
open(O + 'KIT-REPORT-ERRATA-1.md', 'x', encoding='utf-8').write('\n'.join(L))
T = ['finding\treport_line\tas_landed\tshould_read\tevidence_file\tevidence_line\tevidence_words\tlabel']
for f in F:
    for x in f[:8]: assert '\t' not in str(x) and '\n' not in str(x)
    T.append('\t'.join([f[0], str(f[1]), f[2], f[3], f[4], str(f[5]), f[6], f[7]]))
open(O + 'KIT-REPORT-ERRATA-1.tsv', 'x', encoding='utf-8').write('\n'.join(T) + '\n')
print('findings', len(F), 'notes', len(notes))
