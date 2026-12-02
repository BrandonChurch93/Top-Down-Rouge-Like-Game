#!/usr/bin/env python3
"""check_md.py <label1>=<outdir1>=<build1> [<label2>=<outdir2>=<build2>]: writes CHECK.md from the .tsv files of
the checks. Every number in the file is put in by this script from counts.py; the words are the checker's."""
import sys, os, subprocess
from counts import counts
from lib import tsv, HERE
AFTER = [a[6:].split('=') for a in sys.argv[1:] if a.startswith('after:')]
runs = [a.split('=') for a in sys.argv[1:] if not a.startswith('after:')]
C = [counts(o, b) for l, o, b in runs]
a = C[0]; z = C[-1]; L0 = runs[0][0]; LZ = runs[-1][0]; oz = runs[-1][1]
def n(c, k):
    for kk, v in c.items():
        if kk.strip() == k: return v
    for kk, v in c.items():
        if k in kk: return v
    return 0
def both(k): return '%s' % n(a, k) if len(C) == 1 else '%s on the %s, %s on the %s' % (n(a, k), L0, n(z, k), LZ)
now = subprocess.check_output("TZ=America/Boise date '+%-I:%M %p'", shell=True, text=True).strip()
keys = []
for c in C:
    for k in c:
        if k not in keys: keys.append(k)
tab = ['| Count (MEASURED, counts.py) | ' + ' | '.join(l for l, o, b in runs) + ' |', '|---|' + '---:|' * len(runs)]
for k in keys: tab.append('| ' + k.replace('  ', '- ', 1) + ' | ' + ' | '.join(str(c.get(k, '-')) for c in C) + ' |')
ba = tsv(os.path.join(oz, 'boss_attacks.tsv'))
notell = [r for r in ba if r['class'] in ('strike only, no tell', 'no sound at all')]
notell_txt = '; '.join(r['attack'].replace(': attack ', ', ') for r in notell[:70])
rd = tsv(os.path.join(oz, 'read.tsv'))
def ids(v): return ', '.join(r['id'] for r in rd if v in r['verdict'].split('; '))
ti = tsv(os.path.join(oz, 'tiers.tsv'))
def tids(cl): return ', '.join(sorted(set(r['id'] for r in ti if r['class'].startswith(cl))))
pr = {r['test'][:30]: r for r in tsv(os.path.join(oz, 'proposals.tsv'))}
def pid(k):
    for t, r in pr.items():
        if k in r['test']: return r['ids']
    return ''
tellonly_txt = '; '.join(r['attack'].replace(': attack ', ', ') for r in ba if r['class'] == 'tell only')
psz = tsv(os.path.join(oz, 'plan_side.tsv'))
nothing_txt = '; '.join(r['thing'] for r in psz if r['found'] == 'nothing') or 'none'
flz = tsv(os.path.join(oz, 'flags.tsv'))
def flagids(k): return ', '.join(r['id'] for r in flz if r['flag'].startswith(k)) or 'none'
short_txt = flagids('tell sound under 0.6')
for c, (l, o, b) in zip(C, runs):
    c['derived'] = sum(1 for r in tsv(os.path.join(o, 'plan_side.tsv')) if r['matched_by'].startswith('derived'))
def nonok(c): return sum(c.get('  verdict ' + k, 0) for k in ('reword', 'length', 'tier', 'wrong moment'))
import re as _re
_fp = open(os.path.join(HERE, 'CHECK-first-pass.md'), encoding='utf-8').read()
def fp(k):
    m = _re.search(r'\| - ' + _re.escape(k) + r' \| (\d+) \|', _fp)
    return m.group(1) if m else 'UNKNOWN'
ru = tsv(os.path.join(oz, 'rulings.tsv'))
def _ru(k):
    for r in ru:
        if k in r['test']: return r
    raise SystemExit('no ruling test: ' + k)
def rn(k): return _ru(k)['count']
def rid(k): return _ru(k)['ids'].replace('; ', ', ') or 'none'
def rbasis(k): return _ru(k)['basis'].replace('files: ', '')
L1 = runs[1][0] if len(runs) > 2 else L0
def row(label, key, state): return '| ' + label + ' | ' + ' | '.join(str(n(c, key)) for c in C) + ' | ' + state + ' |'
bells_row = row('Rows that name a bell outside the table of rule 6', 'names a bell and whose body is not in the table', 'mended: the table has lands 6 and 7; S001, S022, S030 without a bell')
nonok_row = '| Verdict marks of the reading other than ok (a row may carry two) | ' + ' | '.join(str(nonok(c)) for c in C) + ' | mended: D149 reworded as ruled (SND-19) |'
kd = tsv(os.path.join(oz, 'kinds.tsv'))
gaps = '; '.join(r['kind'] for r in kd if r['verdict'].startswith('gap'))
# section 3c: the plan as pushed (ruling SND-17, point 3), from the .tsv files of the last outdir
import collections as _c
def _t(f):
    p = os.path.join(oz, f)
    return tsv(p) if os.path.exists(p) else []
_pd, _tk, _pk, _lc = _t('plan_delta.tsv'), _t('text_keys.tsv'), _t('packs.tsv'), _t('linecites.tsv')
_pdc = _c.Counter(r['what'] for r in _pd)
_tkc = _c.Counter((r['what'], 'named on' if r['on_the_map'].startswith('named') else ('held by its words, not by its key, on' if 'its words stand' in r['on_the_map'] else 'not named on')) for r in _tk)
_new_un = [r for r in _tk if r['what'].startswith('new') and not r['on_the_map'].startswith('named')]
_pkc = _c.Counter(r['answer'] for r in _pk)
_nothing = [r for r in _pk if r['answer'] == 'nothing']
_lost = [r for r in _lc if r['result'] == 'does not stand' and r['on_older_copy'] == 'stands']
_lostf = _c.Counter(r['file'] for r in _lost)
_bt = chr(96)
S3C = '\n'.join([
 '## 3c. The plan as pushed, commit 5cf695e2, against the older trial copy (ruling SND-17, point 3)',
 '',
 'STATED by Project Planner (ruling SND-17 of 1:07 PM, Dec 2, 2026, point 3): the first three builds were read against ' + _bt + '/tmp/lead_cite/tree/' + _bt + ', an older trial copy; the plan as pushed is ' + _bt + '/tmp/plan_5cf695e2/' + _bt + '. All counts below are MEASURED on the ' + LZ + ' by ' + _bt + 'plan_delta.py' + _bt + ', ' + _bt + 'packs_check.py' + _bt + ' and ' + _bt + 'linecites.py' + _bt + ' (files ' + _bt + 'plan_delta.tsv' + _bt + ', ' + _bt + 'text_keys.tsv' + _bt + ', ' + _bt + 'packs.tsv' + _bt + ', ' + _bt + 'linecites.tsv' + _bt + ').',
 '',
 '- Things of my list (2,482 on both copies): ' + ('; '.join('%s %d' % (k, v) for k, v in sorted(_pdc.items())) or 'no row') + '. No thing is gone and none is new; the heading of ' + _bt + 'STORES.md' + _bt + ' section 13 is renamed (' + _bt + 'Later, packs' + _bt + ' to ' + _bt + "Packs: the stores' side" + _bt + ').',
 '- Text keys of ' + _bt + 'GAME-PLAN-text.md' + _bt + ': ' + '; '.join('%s, %s the map %d' % (k[0], k[1], v) for k, v in sorted(_tkc.items())) + '.',
 '- New keys the map does not name by the key (%d): ' % len(_new_un) + '; '.join(_bt + r['key'] + _bt + ' ' + r['words_at_commit'] + (' (its words stand on the map: ' + r['cue_ids'] + ')' if 'its words stand' in r['on_the_map'] else '') for r in _new_un) + '. By my reading: the words of ' + _bt + 'run.teach.ride_point' + _bt + ' stand on the map as a member of U003 where the script says so (my mail of 1:18 PM asked for a member the build of 12:49 PM already held: withdrawn at 1:24 PM); ' + _bt + 'run.card.tool_dim_skip' + _bt + ' is a press on a dimmed tool (U017); the others are labels or reason lines with no moment of their own. No new key asks for a new row.',
 '- ' + _bt + 'PACKS.md' + _bt + ' sections 3 to 8, %d things on my hand list: ' % len(_pk) + '; '.join('%s %d' % (k, v) for k, v in sorted(_pkc.items())) + '.',
 '- Pack things with nothing on the map (%d): ' % len(_nothing) + ('; '.join('section %s line %s, %s' % (r['section'], r['line'], r['thing']) for r in _nothing) or 'none') + '.',
 '- Line cites of ' + _bt + 'coverage.tsv' + _bt + ' (%d distinct): %d stood on the older copy and do not stand at the commit' % (len(_lc), len(_lost)) + (' (' + ', '.join('%s %d' % kv for kv in sorted(_lostf.items())) + ')' if _lost else '') + '. The test reads a backticked word of the cite or the heading of its section number on the cited line; a cite that stands on neither copy is one the test cannot read, not a fault.',
 '- ' + _bt + 'SCREENS-run.md' + _bt + ' lines 633 and 677 (LR495): ' + _bt + 'Skip' + _bt + ' on Moments 1 to 3 of the evolution and the fusion reveal now lands on the card at rest. Ruled (SND-19, point 5): R025 plays also then, and the two screens are members of R025; done (' + _bt + 'snd19.tsv' + _bt + ').',
 '- PROPOSAL for the lead: one of the six kinds of a pack thing is ' + _bt + 'WEAPON' + _bt + '; ' + _bt + 'PACKS.md' + _bt + ' section 14 names no step for the sounds of a pack weapon, and the words sound and audio stand nowhere in that file (MEASURED, grep, 0 lines). Ruled (SND-19, point 8): it is a point of SOUND.md 11.2 (point 15 on the last build), for Brandon.',
 '- Not read whole: the twelve changed or new files of ' + _bt + 'game-plan/rulings/' + _bt + ' and ' + _bt + 'model/check_text_output.txt' + _bt + '; they were searched for sound words only.',
 ''])

# the last build against the one before, the rulings SND-17 to SND-22, the lay (from the .tsv files of the last outdir)
import hashlib as _hl
def _sha(f):
    p = os.path.join(HERE, runs[-1][2], f)
    return _hl.sha256(open(p, 'rb').read()).hexdigest() if os.path.exists(p) else 'no file'
def _t4(f):
    p = os.path.join(HERE, 'out_last4', f)
    return tsv(p) if os.path.exists(p) else []
_bd, _s19, _s21, _ly, _ln, _ls = _t4('bdiff.tsv'), _t('snd19.tsv'), _t('snd21.tsv'), _t('lay.tsv'), _t('lay_names.tsv'), _t('lay_stale.tsv')
# a build after the last full run (ruling SND-23): one test only, argument after:label=outdir=build=older build=lines
AFTER1 = ''; O7 = ''
if AFTER:
    _al, _ao, _ab, _aold, _alines = AFTER[0]
    def _ta(f):
        p = os.path.join(HERE, _ao, f)
        return tsv(p) if os.path.exists(p) else []
    _ap = os.path.join(HERE, _ab, 'SOUND.md'); _araw = open(_ap, 'rb').read()
    _ash = _hl.sha256(_araw).hexdigest(); _aby = len(_araw); _aln = _araw.count(b'\n')
    _osh = _hl.sha256(open(os.path.join(HERE, _aold, 'SOUND.md'), 'rb').read()).hexdigest()
    _lp = os.path.join(HERE, _ab + '_lay', 'game-plan', 'SOUND.md')
    _lsh = _hl.sha256(open(_lp, 'rb').read()).hexdigest() if os.path.exists(_lp) else 'no file'
    _ol = _ta('only_lines.tsv'); _b5 = _ta('bdiff.tsv'); _l5 = _ta('lay.tsv')
    _named = sorted(int(x) for x in _alines.split(','))
    _diff = sorted(int(r['line_newer'] or r['line_older']) for r in _ol)
    _notnamed = [r for r in _ol if r['named_by_the_writer'] != 'named']
    _nodiff = [x for x in _named if x not in _diff]
    _hold = (not _notnamed) and (not _nodiff) and bool(_ol)
    _eq = [r['file'] for r in _b5 if r['what'] == 'byte-equal']; _df = [r['file'] for r in _b5 if r['what'] == 'differs']
    _secs = sorted(set(r['section'] for r in _ol))
    _cmd = 'only_lines.py %s %s %s %s' % (_aold, _ab, _ao, ' '.join(str(x) for x in _named))
    AFTER1 = ('The build that is laid is the ' + _al + ', the rebuild of the writer after the ruling SND-23 of Project Planner (1:51 PM; a fault of ' + _bt + 'cut.py' + _bt + ', found by the lead, not by me). MEASURED by script on my copy ' + _bt + _ab + '/SOUND.md' + _bt + ': sha256 ' + _ash + ', %s bytes, %s lines; ' % (format(_aby, ','), format(_aln, ',')) + _bt + 'game-plan/SOUND.md' + _bt + ' of my copy of the writer' + chr(39) + 's lay: ' + ('the same sha256' if _lsh == _ash else 'NOT the same, ' + _lsh) + '. By the word of the ruling that build got one test only (O7): that ' + _bt + 'SOUND.md' + _bt + ' differs from the ' + LZ + ' (sha256 ' + _osh + ') in the lines the writer names and in no other. Every other check and count of this sheet was run on the ' + LZ + ' and stands as run there; the lists of the cues and of the map, on which those checks rest, are byte-equal in the two builds (O7).\n\n')
    O7 = '\n'.join([
     '### O7. The ' + _al + ' against the ' + LZ + ' (ruling SND-23 of Project Planner): one test',
     '',
     '- MEASURED (' + _bt + _cmd + _bt + ', ' + _bt + 'only_lines.tsv' + _bt + '): the writer names %d lines (%s). Lines of ' % (len(_named), ', '.join(str(x) for x in _named)) + _bt + 'SOUND.md' + _bt + ' that differ: %d (%s), all in: %s. Lines that differ and are not named: %d. Lines named that do not differ: %d. ' % (len(_ol), ', '.join(str(x) for x in _diff), '; '.join(_secs), len(_notnamed), len(_nodiff)) + ('The test holds.' if _hold else 'THE TEST DOES NOT HOLD.'),
     '- MEASURED (' + _bt + 'bdiff.py %s %s %s' % (_aold, _ab, _ao) + _bt + '), beside the test and not asked for: byte-equal in the two builds: ' + ', '.join(_bt + f + _bt for f in _eq) + '. Differing: ' + ', '.join(_bt + f + _bt for f in _df) + '. The cue rows, the music rows and the rows of the map are the same, so the counts of section 2 hold for the ' + _al + ' as well.',
     '- UNKNOWN: whether the new sentence of 10.2 and part 9 of ' + _bt + 'BUDGET.txt' + _bt + ' hold the right numbers. That is the check of sound_numbers_checker; I did not read ' + _bt + 'cut.py' + _bt + ' and did not run it.',
     '- The lay of the ' + _al + ' (MEASURED, ' + _bt + 'lay_check.py %s_lay %s %s' % (_ab, _ab, _ao) + _bt + '): %d files, %s bytes together, over 1 MB %d. The two points of O6 for the lay were measured on the lay of the ' % (len(_l5), format(sum(int(r['bytes']) for r in _l5), ','), sum(1 for r in _l5 if int(r['bytes']) > 1048576)) + LZ + ' and were not measured again.',
     '', ''])
def _holds(t): return '%d tests, %d hold' % (len(t), sum(1 for r in t if r['result'] == 'holds'))
_bdS = [r for r in _bd if r['file'] == 'SOUND.md' and r['what'].startswith('line')]
_bdS_txt = ', '.join(_re.sub(r'^line (\d+) -> (\d+), (.*)$', r'\2 (\3)', r['place']) for r in _bdS)
_bdeq = ', '.join(_bt + r['file'] + _bt for r in _bd if r['what'] == 'byte-equal')
_bddf = ', '.join(_bt + r['file'] + _bt for r in _bd if r['what'] == 'differs')
_bdc = [r for r in _bd if r['file'] == 'cues.tsv' and (r['what'].startswith('row') or r['what'].startswith('cell'))]
_bdg = [r for r in _bd if r['file'] == 'coverage.tsv' and r['what'] == 'row gone']
_bdn = [r for r in _bd if r['file'] == 'coverage.tsv' and r['what'] == 'row new']
_bdx = [r for r in _bd if r['file'] == 'coverage.tsv' and r['what'].startswith('cell changed')]
def _bdcount(k): return next((r['older'] + ' to ' + r['newer'] for r in _bd if r['what'] == 'count: ' + k), 'UNKNOWN')
_lyc = _c.Counter(r['folder'] for r in _ly)
_lnc = _c.Counter(r['where_it_stands'].split(';')[0].split(',')[0] for r in _ln)
_ln_no = [r for r in _ln if r['where_it_stands'].startswith('NOT')]
_ln_out = [r for r in _ln if r['where_it_stands'].startswith('outside')]
_ls_no = [r for r in _ls if r['against_the_lay'].startswith('NOT')]
_cz = {r['id']: r for r in tsv(os.path.join(HERE, runs[-1][2], 'cues.tsv'))}
O56 = '\n'.join([
 '### O5. The build of 1:34 PM against the build of 1:28 PM (rulings SND-21 and SND-22 of Project Planner)',
 '',
 '- MEASURED (' + _bt + 'bdiff.py last3 last4' + _bt + '): byte-equal: ' + (_bdeq or 'none') + '. Differ: ' + (_bddf or 'none') + '.',
 '- ' + _bt + 'SOUND.md' + _bt + ': %d lines changed, gone or new, at lines ' % len(_bdS) + (_bdS_txt or 'none') + '. Read by me: each is of SND-21 or SND-22.',
 '- ' + _bt + 'cues.tsv' + _bt + ': %d rows gone, new or changed in a cell; so no row was read again and the verdicts of the reading stand.' % len(_bdc),
 '- ' + _bt + 'coverage.tsv' + _bt + ': rows ' + _bdcount('rows') + '; gone %d (' % len(_bdg) + ('; '.join(_bt + r['place'] + _bt + ', ' + r['older'].split(' | ')[2] for r in _bdg) or 'none') + '), new %d, changed in a cell %d. Events ' % (len(_bdn), len(_bdx)) + _bdcount('events') + ', members ' + _bdcount('members') + ', with a sound ' + _bdcount('with a sound') + ', by a rule of play ' + _bdcount('rule of play') + ', left out ' + _bdcount('left out') + ', no answer ' + _bdcount('no answer') + '.',
 '- SND-21 (1:32 PM): no kind of pack thing is a mount, so the member of U026 is struck and the horse cloth is the stepper under U010. SND-22 (1:33 PM), on my fault of 1:32 PM: rule 6 of 5.8 said the game makes no sound under the store' + chr(39) + 's purchase sheet, while the rule row of the map (STO:7) says the menu' + chr(39) + 's music and air carry on; ruled: the map' + chr(39) + 's words stand and rule 6 says the same, with the UNKNOWN on whether the sheet takes the sound. The fault stood in every build since 11:53 AM and I did not see it before 1:32 PM. MEASURED on the ' + LZ + ' (' + _bt + 'snd21.tsv' + _bt + '): ' + _holds(_s21) + '. Not holding: ' + ('; '.join(r['test'] for r in _s21 if r['result'] != 'holds') or 'none') + '.',
 '- The rulings SND-17 to SND-19 on the ' + LZ + ' (' + _bt + 'snd19.tsv' + _bt + '): ' + _holds(_s19) + '. Not holding: ' + ('; '.join(r['test'] for r in _s19 if r['result'] != 'holds') or 'none') + '. The test of point 6 for U026 tests SND-21, which withdrew that part.',
 '',
 '### O6. The file list of the lay (for the lead; no fault of the list)',
 '',
 '- MEASURED (' + _bt + 'lay_check.py' + _bt + ' on my copy of the writer' + chr(39) + 's ' + _bt + 'lay/' + _bt + ', ' + _bt + 'lay.tsv' + _bt + '): %d files: ' % len(_ly) + '; '.join('%s %d' % kv for kv in sorted(_lyc.items())) + '. Bytes together %s; over 1 MB %d. ' % (format(sum(int(r['bytes']) for r in _ly), ','), sum(1 for r in _ly if int(r['bytes']) > 1000000)) + 'Files of ' + _bt + 'game-plan/sound/' + _bt + ' not named in the paragraph ' + _bt + 'Where the files are' + _bt + ' of SOUND.md: %d. ' % sum(1 for r in _ly if r['named_in_section_1_of_SOUND.md'] == 'NOT NAMED') + 'Laid files that differ from the file of the same name in my copy of the build: %d (of %d that I copied).' % (sum(1 for r in _ly if r['against_my_copy_of_the_build'] == 'DIFFERS'), sum(1 for r in _ly if r['against_my_copy_of_the_build'] != 'not in my copy of the build')),
 '- Weight: middle, for the lay. MEASURED (' + _bt + 'lay_stale.tsv' + _bt + ', by ' + _bt + 'git ls-tree' + _bt + ' on the commit 5cf695e2, read only): the repo already holds %d files in ' % len(_ls) + _bt + 'research/round7/reports/sound_plan_writer/' + _bt + '; %d of them are not in the record of the lay, so a copy of the lay over the repo leaves them as they stood: ' % len(_ls_no) + ', '.join(_bt + os.path.basename(r['file_in_the_repo_at_5cf695e2']) + _bt for r in _ls_no) + '. %d of them carry a name the lay puts in ' % sum(1 for r in _ls_no if r['the_same_name_is_laid_at']) + _bt + 'game-plan/' + _bt + ' (an old ' + _bt + 'SOUND.md' + _bt + ' of ' + next((r['bytes_at_the_commit'] for r in _ls_no if r['file_in_the_repo_at_5cf695e2'].endswith('/SOUND.md')), 'UNKNOWN') + ' bytes among them). Right (PROPOSAL): the sound commit removes them.',
 '- Weight: light, for the lay. MEASURED (' + _bt + 'lay_names.tsv' + _bt + '): SOUND.md names %d files in code marks. Neither in the lay nor at 5cf695e2, standing on this machine in the folder of their helper (%d): ' % (len(_ln), len(_ln_no)) + ', '.join(_bt + r['name_in_code_marks_in_SOUND.md'] + _bt for r in _ln_no) + '. Outside this repo (%d): ' % len(_ln_out) + ', '.join(_bt + r['name_in_code_marks_in_SOUND.md'] + _bt for r in _ln_out) + '. UNKNOWN to me whether the lay of Project Planner brings the first group.',
 ''])
T = f"""# CHECK.md: the sound list, checked from the plan's side (checker two, sound_coverage_checker)

Written {now} MT, Wed Dec 2, 2026 (clock read), by `check_md.py`. Folder: `/home/user/workspace/dk_decisions/round7/sound_coverage_checker/`.

Labels: MEASURED (a count by one of my scripts, on the build named), STATED (the file and line, or the page and the day), UNKNOWN, PROPOSAL (mine unless another name stands). Quotation marks hold Brandon's words alone; a file's or a page's words stand in code marks. No ElevenLabs call was made and no credit was spent. Nothing of the writer's was run, copied or changed; the plan copy was read only.

## 1. What was checked, on which build

Builds (copies of the writer's folder, read only): {'; '.join('`%s/` = %s' % (b, l) for l, o, b in runs)}. `at-start/` is the copy of 11:44 AM (1,187 cue rows), kept and not reported on.

{AFTER1}The reading of check 3 (every sample row read by me, not by script) was done on the build of 11:53 AM (`verdicts_hand.py`); every row of the sample whose text changed, and every new row of the sample, was read again on the build of 12:21 PM (`verdicts_last.py`) and again on the build of 12:49 PM (`verdicts_last2.py`) and on the build of 1:28 PM (`verdicts_last3.py`). The build of 12:49 PM is the writer's build after the ruling of Project Planner of 12:40 PM (SND-14 in the writer's mail); `rulings.py` tests that ruling point by point. MEASURED by `sha256sum` at 12:50 PM and again at 12:53 PM: `last2/SOUND.md` b1a4ab11d725613548ff3c6d363aa3ed0db376945d009870ed327ed87382639c, `last2/cues.tsv` 858b1618cedf018afdd7b465285d45180b503d8dc6c486a4e3ccdbe9d01c30a0, `last2/music.tsv` 71d25b7e168c4ac1f8a5b9527d71e2e5779d6e90ef4ba2ace01e7ba1ef628296, equal to the writer's word of 12:49 PM and to the files in its folder. The build of 1:28 PM (`last3/SOUND.md` 78f14baa895f4c3349468b5fe73b76d6b7ad7dceaee073b424fd5594a15cc0fd) is the rebuild against the plan as pushed, commit 5cf695e2, after the rulings SND-17 to SND-19; `snd19.py` tests them. The last build is the small rebuild after the rulings SND-21 and SND-22 (the writer's mail of 1:34 PM; copied 1:35 PM). MEASURED by this script as it wrote this file: `{runs[-1][2]}/SOUND.md` {_sha('SOUND.md')}, `cues.tsv` {_sha('cues.tsv')}, `coverage.tsv` {_sha('coverage.tsv')}, `music.tsv` {_sha('music.tsv')}. It was tested as a difference against the build of 1:28 PM (`bdiff.py`, `snd21.py`) and every other check was run on it again.

| Check of the task | Script (argument: the build folder, then the folder for the output) | Output |
|---|---|---|
| 1. The plan against the list | `plan_things.py`, `plan_things_hand.py`, `plan_side.py`, `boss_attacks.py` | `plan_side.tsv`, `boss_attacks.tsv` |
| 2. What a high-quality mobile game of this kind has | `kinds_hand.py`, `kinds.py` | `kinds.tsv` |
| 3. The descriptions, read | `sample.py` (the fixed sample), `verdicts_hand.py`, `verdicts_last.py`, `verdicts_last2.py` and `verdicts_last3.py` (my verdicts of the four readings), `read.py`, `desc_flags.py` (patterns over every row) | `read.tsv`, `sample.tsv`, `flags.tsv` |
| 4. The tiers | `tiers.py` | `tiers.tsv` |
| 5. The rules of section 5 | `stated.py`, `proposals.py` | `stated.tsv`, `proposals.tsv` |
| The ruling of Project Planner of 12:40 PM, points A to D | `rulings.py` | `rulings.tsv` |
| The plan as pushed, commit 5cf695e2 (ruling SND-17, point 3) | `pdiff.py`, `plan_delta.py`, `packs_check.py`, `linecites.py` | `plan_delta.tsv`, `text_keys.tsv`, `packs.tsv`, `linecites.tsv` |
| The rulings SND-17 to SND-19 | `snd19.py` | `snd19.tsv` |
| The rulings SND-21 and SND-22 | `snd21.py` | `snd21.tsv` |
| All of the above on one build | `runall.sh <build> <outdir>` | |
| One build against the build before | `bdiff.py <older build> <newer build> <outdir>` | `bdiff.tsv` |
| The file list of the lay | `lay_check.py <copy of the lay> <build> <outdir>` | `lay.tsv`, `lay_names.tsv`, `lay_stale.tsv` |
| This file | `counts.py`, `check_md.py` | `CHECK.md` |

## 2. The counts

{chr(10).join(tab)}

## 3. What stands on the {LZ}, in order of weight

Each: the place, the words as they stand, the words or number I hold to be right. MEASURED on the {LZ}: no thing of my plan-side list is without an answer ({n(z, 'found: nothing')}), no boss attack is without a tell sound ({n(z, 'with no tell sound')} of 192) or without a strike answer ({n(z, 'tell only')}), no kind of check 2 has an event in the plan and no sound ({n(z, 'the list has no sound (fault)')}). No fault of the list stands open on the {LZ}. Open, by weight: the first point of O6 (middle) and the second (light), both for the lay of Project Planner and neither a fault of the list. O1 and O2 stood against the ruling of Project Planner of 12:40 PM on the build of 12:49 PM and are closed by the ruling SND-19 (1:22 PM); O5 is the last build against the one before it; O6 is the file list of the lay, with two points for the lead. The rest is with the lead or Brandon by ruling, or is a flag I read and do not hold as a fault. Section 3b says what became of the faults of the two passes before.

### O1. Tell sounds that run past their tell (ruling B, SOUND.md 5.4). Closed by the ruling SND-19, point 1

- MEASURED (`rulings.tsv`): {rn('run past their tell')} rows are one file for the tell and the strike of their attack, and are longer than the tell: {rid('run past their tell')}. Of them, named neither in 5.4 nor in 11.2: {rn('of them, rows')}.
- STATED (ruling SND-19 of Project Planner, 1:22 PM, point 1): the four rows stand and 5.4 gains the exception. STATED (SOUND.md of the {LZ}, section 5.4): `Where a body makes one unbroken sound from its tell into its strike, the row is one file as long as the two together, and the strike has no second sound.` MEASURED (`snd19.tsv`): 5.4 names the four rows; the check of B142, B409 and B589 places the hardest point of the sound at the end of the tell, 0.9 s, within 0.05 s; 11.2 point 13 says ruled, under the exception of 5.4.
- `flags.tsv` still lists {flagids('tell sound longer')} as `tell sound longer than the tell time`: the pattern knows no exception. They are two of the four rows and are not faults.
- The other half of the ruling is done. MEASURED: {n(z, 'tell sound under 0.6 of the tell time')} tell sounds are under 0.6 of their tell ({short_txt}); rows of them that do not say the rest is silent on purpose: {rn('does not say the rest is silent')}; B308 fills its tell with three plays (rows that fail: {rn('B308')}); 11.2 point 12 is closed (still open: {rn('11.2 point 12')}).

### O2. D149 (ruling C). Closed by the ruling SND-19, point 2

- The ruling of 12:40 PM: D142, D149, D156 and D160 become many voices on one held note. On the build of 12:49 PM D149 stepped its note up four times: five pitches in 1.3 s.
- As it stands on the {LZ}, D149: `{_cz['D149']['sounds_like']}` As ruled (read).
- D156 (one low note, a silence, `then the same note one step higher`): stands, by the same ruling.
- D076 (one low sustained tone), D142 and D160: as ruled (read). The script's own test of the words finds {rn('D076')} + {rn('D142')} + {rn('D149')} + {rn('D156')} + {rn('D160')} rows that fail.

### O3. The rest of the ruling of 12:40 PM, checked

- A, the tiers. MEASURED: of M012, B001, U001, U002, R009, R021 and R029, not `must`: {rn('the seven cues')}. The list now has {n(z, 'tier must')} `must` rows. `Every other tier stands` (the ruling, in code marks as a mail's words): `tiers.tsv` is kept as the list the lead ruled on ({n(z, 'check 4: rows in tiers.tsv')} rows, {n(z, 'distinct cues')} cues: first five minutes not `must` {n(z, 'first five minutes, not must')}, warnings and tells not `must` {n(z, 'a warning or tell, not must')}, presses {n(z, 'a press of a button, not must')}, the chest {n(z, 'the chest, not must')}, the level-up hand {n(z, 'the level-up hand, not must')}, hurt {n(z, 'hurt, not must')}). No fault is held on any of them.
- C, horns and stingers. MEASURED: war horn and warning drum rows that 5.7 does not put on Effects volume: {rn('5.7 does not put on Effects')}; that are rows of `music.tsv`: {rn('warning drum that are rows of music')}. The six stingers that 5.7 does not put on Music volume: {rn('5.7 does not put on Music')}; that are not rows of `music.tsv`: {rn('not rows of music.tsv')}. Stingers with no `must` effect beside them in `music.tsv`: {rn('no effect beside them')}. Read: S025 with M013 and U006; S022 with D007; S030 with U033; S031 with U034; S023 with R029; S019 with the eight ring wall rows and B005; all fifteen are `must` effect rows. A player with Music at 0 still hears each of those moments.
- C, the count of the list. MEASURED from `cues.tsv` and `music.tsv` of the {LZ}: {rbasis('count of the list')}; SOUND.md section 1 says the same (difference: {rn('count of the list')}). By tier, the effects (MEASURED, `counts.py`): must {n(z, 'effects of tier must')}, must and should {n(z, 'effects of tier must or should')}, all {n(z, 'effects (cue rows')}, the counts of SOUND.md 9.5 as the writer mailed them (726, 1,261 and 1,332); the credits beside them in 9.5 are the numbers checker's.
- D, the gap of the lance and the Bulwark. W026 and W027 stand, with no picture on a run screen by SOUND.md 11.2 point 3 itself ({pid('no run screen shows')}); gone, or the gap no longer named: {rn('W026 or W027')}. With the lead, for Brandon.
- The five kinds with no event in the plan stand in SOUND.md 11.2 point 14, one line each. The point cites `research/round7/reports/sound_coverage_checker/CHECK.md`, section 4, with no line number (ruling SND-19, point 4; `snd19.tsv`). Section 4 of this file and its heading stand as they stood at 1:19 PM.
- E, whether the order of the bells holds by ear: UNKNOWN until the first listening stop. F, as corrected at 1:18 PM: at the commit 5cf695e2 `GAME-PLAN-systems.md` line 606 names `SOUND.md` as the sound list and gives the older file only as the record it replaces; the lines that still give `research/round2/sound_asset_list.md` and not `SOUND.md` number {n(z, 'names the older list')} (MEASURED by `proposals.py`; the D56 row of the table of decisions). My word of 12:57 PM, `lines 606 and 765`, is withdrawn: it was read on the old trial copy. The lead's, at the lay.

### O4. Flags of the pattern script that I read and do not hold as faults

- `more than 5 takes`: {pid('more takes than 5')}. 5.2 names the two as sets of surfaces and `SETS.tsv` gives each take its own words. An exception said in the text.
- `leans on another sound`: {n(z, 'leans on another sound')} rows. Read by the flagged words: each compares inside its own description or with a thing of the world; none leans on another cue.
- `loop with a single event in it`: {flagids('loop with a single event')}. False flags: W051 is one even note made to repeat; S001 is a land track whose wooden block marks the turn of the phrase.
- `press sound over 0.3 s`: {flagids('press sound over')}. Read by name: each is the answer to a press (a purchase, a refund, a card chosen, `COLLECT`), not the tap itself.
- `count or source left open`: {flagids('count or source left open')}. A018 said `A few pebbles` and now says `Three pebbles` (ruling SND-19, point 3).
- `bell`: {n(z, 'flag: bell')} rows name a bell; with a body outside the table of rule 6: {n(z, 'names a bell and whose body is not in the table')}. Names of the table that stand nowhere in the plan: {n(z, 'stands nowhere in the plan files')}.
- The verdicts of the rows read, on the {LZ}: ok {n(z, 'verdict ok')}, reword {n(z, 'verdict reword')} ({ids('reword') or 'none'}), length {n(z, 'verdict length')}, tier {n(z, 'verdict tier')}, wrong moment {n(z, 'verdict wrong moment')}, to read {n(z, 'verdict to read')}.
- STATED passages of 4.1 and 5 that name a plan file or `PRACTICE.md`: {n(z, 'stands')} stand at the place named, {n(z, 'named by words')} more stand with the file named by words only, {n(z, 'not found')} not found; {n(z, 'page')} are given to web pages and were not opened again by me.

{O56}
{O7}## 3b. The faults of the two passes before and what became of them

The first pass was made on the {L0} and mailed to the writer at 12:02, about 12:09 and 12:19 PM and to the lead at 12:22 PM (`CHECK-first-pass.md` is that report as it stood). The second was made on the {L1} and mailed to the writer at 12:31 PM (faults 20 to 24) and to the lead at 12:34 PM (`CHECK-second-pass.md`). The numbers below are by the scripts as they stand now, one column for each build. The plan was read in the copy `/tmp/lead_cite/tree/` for the two builds before and from the repo at commit 5cf695e2 for the last (`plan_5cf695e2/`).

| Fault | {' | '.join(l for l, o, b in runs)} | State on the last |
|---|{'---:|' * len(runs)}---|
{row('Boss attacks with no tell sound, of 192', 'with no tell sound', 'mended')}
{row('Boss attacks with a tell and no strike answer', 'tell only', 'mended: four member things added, no new sound')}
{row('Things of my list found nowhere in the map', 'found: nothing', 'mended')}
{row('Map rows classed as a rule of play whose note names a family sound', 'whose own note says a family row', 'mended: the family cue stands in cue_ids')}
{row('`must` one-shots of group S under `Stingers follow Music volume`', 'Stingers follow Music volume', 'ruled (C): horns and drum on Effects, six stingers on the music line')}
{row('War horn rows that say they play before a lord', 'before a lord there is no horn', 'mended')}
{row('Rows of group S that name a horn against 5.6', 'no music track holds a horn', 'mended')}
{row('Rows that say `war horn` outside the eight', 'says war horn', 'mended')}
{row('A large low drum outside the warning', 'a large low drum outside the warning', 'mended')}
{row('Tell sounds longer than the tell, where the row gives the tell time', 'tell sound longer than the tell time', 'ruled (SND-19): the four rows stand under the exception of 5.4; the two flagged are of the four')}
{row('Tell sounds under 0.6 of the tell', 'tell sound under 0.6 of the tell time', 'ruled (B): each says the rest is silent, or fills the tell')}
{row('Loops under 3 s', 'loop under 3 s', 'mended')}
{row('Loops with a single event', 'loop with a single event in it', 'mended (those left are false flags, O4)')}
{row('Loops whose moment is `At random gaps`', 'loop whose moment', 'mended')}
{row('Rows that play `At random gaps` against 5.9', 'row that plays `At random gaps`', 'mended: `While the drawn prop is in view`')}
{row('Rows that lean on another sound (flag)', 'leans on another sound', 'mended (those left do not lean on a cue, O4)')}
{row('A count or a source left open (flag)', 'count or source left open', 'mended; A018 says `Three pebbles`')}
{row('A count in the moment that differs from the description', 'count in the moment differs', 'mended: B660 five coins')}
{row('A doubled ending or a stray space', 'form of the words', 'mended')}
{bells_row}
{row('A name of the table of bells that the plan does not have', 'stands nowhere in the plan files', 'mended: `Radiant Glory`')}
{row('5.2 take counts that differ from `cues.tsv`', 'take counts in the text', 'mended')}
{row('5.4 a cue on a tick of damage', 'tick of damage', 'mended: W048 plays once for the circle')}
{row('5.9 cue that carries meaning and is not `must`', 'carries meaning and is not', 'mended by ruling A')}
{row('The seven cues ruled `must` that are not `must`', 'the seven cues', 'mended by ruling A')}
{nonok_row}

Mended words of the second reading, read again on the last build (`verdicts_last2.py`): P007 (the strap and the cup, no breath), L016 (three barks), L068, L069 and L071 (a struck metal bar, no bell), S001 (a wooden block), S011 and S015 (the endings), S022 and S030 (no bell), A014 (two bubbles), A060 (starts at once), B540 (one ending), B660 (five coins), D002, D032, X007, X009, X024 (`the flash of Radiant Glory` in the table).

Withdrawn in writing: my first report gave {fp('found: nothing')} things found nowhere and {fp('with no tell sound')} attacks with no tell on the {L0}. Those were made with my first matcher, which looked for the names of the plan in the list. The second matcher also reads the writer's map (`coverage.tsv`) by the plan line and the name, and gives the figures of the table above. The two first figures are withdrawn; the faults they stood for were real and are mended.

{S3C}
## 4. What a high-quality mobile game of this kind has (check 2)

Brandon: "pretty much everything that a typical high-quality mobile game would have in it sound wise needs to be accounted for ours as well". `kinds.tsv` holds {n(z, 'check 2: kinds')} kinds, each with the claim of practice and its label, the plan line of the event, and the cue IDs.

- The plan has the event and the list has the sound: {n(z, 'the plan has the event and the list has the sound')}.
- The plan has the event and the list has no sound: {n(z, 'the list has no sound (fault)')}.
- The plan has no such event (gaps for Brandon, not faults of the list): {n(z, 'gap for Brandon')}: {gaps}.

On the gaps. Low health: STATED (third party page on Vampire Survivors, no date, read Dec 2, 2026): `The wiki does not document a dedicated low-health warning cue`; Survivor.io UNKNOWN; SOUND.md 11.2 names the gap. Wave or timer marks: UNKNOWN for both games; the plan parks the clock at a boss and marks no other minute. Weather: the plan has none. Daily or milestone rewards: STATED, `GAME-PLAN-systems.md` line 57, `No ads, energy, daily rewards, mail, events or second currency`, so this one is ruled out by the plan, not open. Touch feedback on a phone: not a sound; SOUND.md 11.2 names it.

Two places where the list goes its own way from the baseline, both sound to me: a purchase that fails is heard as the denied sound (U017), with no sound of its own; Vampire Survivors' one voice (the evolution's announcer) has no twin, by the rule of no spoken words.

What the practice rests on: `PRACTICE.md` part 2 (lines 161 to 241); for Vampire Survivors a third party walkthrough with no author and no date (https://teemo.dev/game-design/vampire-survivors/systems/audio-design-and-feedback/), a fan soundboard of Jan 26, 2023 (https://www.101soundboards.com/boards/76130-vampire-survivors-soundboard), the wiki pages Music and Options (https://vampire.survivors.wiki/w/Music , https://vampire.survivors.wiki/w/Options); for Survivor.io players' posts (https://www.reddit.com/r/Survivorio/comments/z96lxj/survivor_io_sound_design/ , https://www.reddit.com/r/Survivorio/comments/1bd6y44/anyone_else/) and one review (https://hardcoreios.com/super-ninja-survivor-io-review/). All read by me on Dec 2, 2026. No page lists the effects of Survivor.io: UNKNOWN. No game was played or heard by me.

## 5. What could not be checked, and why

- Whether any description makes the sound it names: UNKNOWN until a sound is made. No generation is allowed (house rule 17), and I cannot hear.
- The rows outside the sample: read by pattern only (`desc_flags.py`), not by me. The sample is {n(z, 'of them in the fixed sample')} of {n(z, 'cue rows of the build')} rows.
- Rows marked `to read` on the {LZ}: {n(z, 'verdict to read')}.
- The writer's count of {n(z, 'coverage rows of the build')} things with 0 without an answer is the count of its own map; I did not run its scripts. My list has {n(z, 'check 1: things on my plan-side list')} things of the plan and is made another way, so the two totals are not the same count.
- Survivor.io's own list of effects, and how either game limits voices: UNKNOWN (no page found; `PRACTICE.md` line 175 says the same).
- The passages of section 5 given to web pages ({n(z, 'page')}): not opened again by me in check 5; the numbers checker and the researcher hold them.
- The 24 regular enemies of lands 7 and 8 are not drawn (`PROPOSAL, to be drawn` in `ENEMIES-rosters.md`); their families can only be checked against words.
- Whether a store's purchase sheet takes the game's sound on a phone: UNKNOWN (SOUND.md 5.8 rule 6, by the ruling SND-22); I read no page on it.
- The lay: I tested the file list and the names SOUND.md cites; I did not run the writer's `lay.py` or its proof run, and I did not read the 62 files of its record.
- The writer's build changed while I worked; a copy can be taken between two of its files. Every script runs again on the build the writer names as last.
"""
TL = T.split(chr(10))
l1 = next(i for i, l in enumerate(TL) if l.startswith('- The plan has no such event (gaps for Brandon')) + 1
l2 = next(i for i, l in enumerate(TL) if l.startswith('On the gaps. Low health')) + 1
T = T.replace('@@L1@@', str(l1)).replace('@@L2@@', str(l2))
open(os.path.join(HERE, 'CHECK.md'), 'w', encoding='utf-8').write(T)
print('the five kinds stand at lines', l1, 'and', l2)
print('CHECK.md written', len(T), 'chars;', now)
