# add84md.py: writes FINAL-KIT-REPORT-ADDENDUM-AFTER-THE-TWELVE.md from .add84-state.json (made by add84.py). Mode 'x'.
import json, os, time
os.environ['TZ'] = 'America/Boise'; time.tzset()
O = '/home/user/workspace/r6/kit/out/pab84/'; S = json.load(open(O + '.add84-state.json')); D = S['D']; c = S['cnts']
L = ['# Final kit report: addendum after the twelve (KBA-REDRAW-65)', '',
     'Written by painter_ab, author of the final kit report (PAB84 job 1), %s (clock). Root\'s pick 455: the addendum is written by its author and the table of r6/kit/out/pab70/FINAL-KIT-REPORT-DRAFT22.tsv is not redrafted. Root\'s rulings are working picks, not approvals and not Brandon\'s rule. No bin moves.' % time.strftime('%I:%M %p MT, %a %b %d %Y'), '',
     'Cutter\'s lines are copied word for word from x_kba_REDRAW_65_handin2/KBA-REDRAW-65.md (15,019 B, 2b834557…), table "The twelve", at the line given. Project Planner\'s lines are copied word for word from r6/pp/in/mail_pp_dec2_1242.txt.', '']
grp = [('recorded stand-in', 'Recorded stand-ins (K06, K07, K20)'), ('measure owed', 'Measures owed (K01, the widest folds of K03, K18, K22)'), ('owed in his words', 'Left owed in his words (K02, K17, K21, K29, K30)')]
for kind, title in grp:
    L += ['## ' + title, '']
    for d in [d for d in D if d['kind'] == kind]:
        L += ['### %s: bin %s, unchanged' % (d['row'], d['bin']), '',
              '- Cutter (KBA-REDRAW-65.md line %s): %s' % (d['cutter_line'], d['cutter_result'].replace('| ', '')),
              '- His filed bins (line %s): %s' % (d['cutter_before_after_line'], d['cutter_before_after']),
              '- Project Planner: ' + d['planner_line'],
              '- This report: ' + d['addendum'] + ('.' if not d['addendum'].endswith('.') else ''), '']
L += ['## The three names apart, as he tables them', '']
for d in [d for d in D if d['kind'] == 'name apart']:
    L += ['- `%s` (line %s): %s' % (d['row'], d['cutter_line'], d['cutter_result']), '']
L += ['## The counts, unchanged', '',
      'The 31 kit pictures (part A of FINAL-KIT-REPORT-DRAFT22.tsv, counted again by add84.py): %d passed, %d fault, %d not judged. A count of not judged is never added to the passes or to the faults.' % (c['passed'], c['fault'], c['not judged']), '',
      '## Findings of the check (step 01), in four lines', '',
      '- a. MEASURED: every file of both hand-in folders matches his SHA256SUMS (9 of 9 in hand-in 1, 8 of 8 in hand-in 2); no file unlisted.',
      '- b. MEASURED: for all twelve his before equals his after, and my bin is among his after states. Rows where I name a difference of scope (not a bin change): K17 and K21 (his scoped after holds a fault on the Dread band / companion frame_2; my K bin is not judged), K18 (his scoped caption row is not judged; my K bin is fault, from the separately bounded Check 4 fault he names). Nothing is binned by this.',
      '- c. MEASURED: the seven pieces he names with a SHA-256 under references/kit/parts/ (tooltip.plate.webp under K02, plaque.land.plaque.png, plate.row.normal_t3.webp, card.frame.default/dark/cosmetic.frame_1 png, card.frame.evolved.frame_t5.webp) are on main at %s with his SHA-256, all seven matched; the main blob id was read through the API and the bytes hashed were local bytes with that same git blob id.' % S['head'][:8],
      '- d. MEASURED: found again from lay pixels and .lay.json: panel.gold 456×437.5 and 796×530.5 pt (rasters 912×875 at k2, 796×530 at k1, the k1 height a half pt short by whole-px rounding), cap.trigger.wide 58.5×36.5 pt (117×73 at k2), no 38.5×24 or 82×51 pt trigger lay held, and his Boss and XP run samples 24,816 and 60,180 (Point 4). None differ. Not tested: the only row of the twelve resting on lays4 is K17 (bar.boss.dread.floor), and his K17 line gives that lay no figure.', '',
      'A count is not an approval, and only Brandon approves a look.', '']
open(O + 'FINAL-KIT-REPORT-ADDENDUM-AFTER-THE-TWELVE.md', 'x', encoding='utf-8').write('\n'.join(L))
