#!/usr/bin/env python3
"""make_record.py <outdir of the last build> "<label>=<outdir>=<build>" ...
Makes record/ (ruling RECORD-1 of Project Planner): my sheets, lists, scripts and notes, with a README.md. No copy of a
file of the writer, of the plan or of the sound list goes in. Also puts the lists of the last build at the top of my folder."""
import sys, os, shutil, re
from lib import HERE, write_tsv
from counts import counts
import hashlib
oz = sys.argv[1]; runs = [a.split('=') for a in sys.argv[2:] if not a.startswith('after:')]
AFTER = [a[6:].split('=') for a in sys.argv[2:] if a.startswith('after:')]  # after:label=outdir=build, the build that got one test only (SND-23)
REC = os.path.join(HERE, 'record')
if os.path.isdir(REC): shutil.rmtree(REC)
os.makedirs(os.path.join(REC, 'mails'))
LISTS = {
 'plan_side.tsv': 'check 1: every thing of my plan-side list and what the map answers it with',
 'boss_attacks.tsv': 'check 1: the 192 attacks of the 48 boss cards, tell and strike',
 'kinds.tsv': 'check 2: the kinds of sound a game of this sort has, the claim of practice, the plan line, the sound',
 'sample.tsv': 'check 3: the fixed sample of rows that were read',
 'read.tsv': 'check 3: my verdict on each row read',
 'flags.tsv': 'check 3: the pattern flags over every row of cues.tsv (SOUND.md 11.2 point 12 cites it)',
 'tiers.tsv': 'check 4: the rows listed for the lead to rule on',
 'stated.tsv': 'check 5: the STATED passages of SOUND.md 4.1 and 5 against the place they name',
 'proposals.tsv': 'check 5: the tests of the rules of section 5',
 'rulings.tsv': 'the ruling of Project Planner of 12:40 PM, points A to D, tested',
 'plan_delta.tsv': 'ruling SND-17: my things, the old trial copy of the plan against the commit 5cf695e2',
 'text_keys.tsv': 'ruling SND-17: the text keys new, gone or changed at the commit, and whether the map names them',
 'packs.tsv': 'ruling SND-17: the 56 things of PACKS.md sections 3 to 8 and their answer on the map',
 'linecites.tsv': 'ruling SND-17: every line cite of coverage.tsv, tested on the plan at the commit',
 'snd19.tsv': 'the rulings SND-17 to SND-19, tested',
 'snd21.tsv': 'the rulings SND-21 and SND-22, tested',
 'bdiff.tsv': 'the build of 1:34 PM against the build of 1:28 PM',
 'lay.tsv': 'the file list of the lay of the sound plan',
 'lay_names.tsv': 'every file name SOUND.md gives in code marks, and where it stands',
 'lay_stale.tsv': 'what the repo at 5cf695e2 already holds in the record folder of the writer, against the lay',
}
STATE = {
 'read_first.tsv': 'state of read.py: the hashes of the rows read at the first reading',
 'read_seen.tsv': 'state of read.py: the hashes of every row I have read',
 'reading_hashes.tsv': 'state of read.py: the hashes of the rows as they stood in the builds of 12:21 PM, 12:49 PM and 1:28 PM',
 'things_1249_hashes.txt': 'state of snd21.py: short hashes of the names of the things of the map of the build of 12:49 PM',
}
SHEETS = {
 'CHECK.md': 'the sheet: what was checked, the counts, what stands (SOUND.md 11.2 point 14 cites its section 4)',
 'CHECK-first-pass.md': 'the sheet as it stood after the first pass (12:22 PM)',
 'CHECK-second-pass.md': 'the sheet as it stood after the second pass (12:33 PM)',
 'CHECK-third-pass.md': 'the sheet as it stood at 1:19 PM',
}
SCRIPTS = {
 'lib.py': ('shared helpers; names the plan copy', ''),
 'plan_things.py': ('check 1: the things of the plan, from its catalogues', 'imported'),
 'plan_things_hand.py': ('check 1: the things I listed by hand from the screens and the systems', 'imported'),
 'plan_side.py': ('check 1', 'python3 plan_side.py <build> <outdir>'),
 'boss_attacks.py': ('check 1, the boss cards', 'python3 boss_attacks.py <build> <outdir>'),
 'kinds_hand.py': ('check 2: my list of kinds, with the claim of practice of each', 'imported'),
 'kinds.py': ('check 2', 'python3 kinds.py <build> <outdir>'),
 'sample.py': ('check 3: the fixed sample', 'python3 sample.py <build> <outdir>'),
 'verdicts_hand.py': ('check 3: my verdicts of the first reading (11:53 AM build)', 'imported'),
 'verdicts_last.py': ('check 3: my verdicts of the second reading (12:21 PM build)', 'imported'),
 'verdicts_last2.py': ('check 3: my verdicts of the third reading (12:49 PM build)', 'imported'),
 'verdicts_last3.py': ('check 3: my verdicts of the fourth reading (1:28 PM build)', 'imported'),
 'read.py': ('check 3: puts the verdicts on the sample; `mark` records what was read', 'python3 read.py <build> <outdir> [mark]'),
 'rd.py': ('check 3: prints rows of cues.tsv for reading, bounded', 'python3 rd.py <build> <id> ...'),
 'show.py': ('prints rows of a list, bounded', 'python3 show.py <file> ...'),
 'desc_flags.py': ('check 3: the pattern flags', 'python3 desc_flags.py <build> <outdir>'),
 'tiers.py': ('check 4', 'python3 tiers.py <build> <outdir>'),
 'stated.py': ('check 5: the STATED passages', 'python3 stated.py <build> <outdir>'),
 'proposals.py': ('check 5: the rules', 'python3 proposals.py <build> <outdir>'),
 'rulings.py': ('the ruling of 12:40 PM', 'python3 rulings.py <build> <outdir>'),
 'pdiff.py': ('one plan file, the old trial copy against the commit', 'python3 pdiff.py <path under the plan> [width]'),
 'plan_delta.py': ('ruling SND-17', 'python3 plan_delta.py <build> <outdir>'),
 'packs_check.py': ('ruling SND-17, PACKS.md', 'python3 packs_check.py <build> <outdir>'),
 'linecites.py': ('ruling SND-17, the line cites of the map', 'python3 linecites.py <build> <outdir>'),
 'snd19.py': ('rulings SND-17 to SND-19', 'python3 snd19.py <build> <outdir>'),
 'snd21.py': ('rulings SND-21 and SND-22', 'python3 snd21.py <build> <outdir> [the build before]'),
 'runall.sh': ('all of the above that take one build', './runall.sh <build> <outdir> [lines to print of each]'),
 'bdiff.py': ('one build against the build before', 'python3 bdiff.py <older build> <newer build> <outdir>'),
 'only_lines.py': ('one test: SOUND.md of two builds differs in the lines named and in no other (ruling SND-23)', 'python3 only_lines.py <older build> <newer build> <outdir> <line> ...'),
 'lay_check.py': ('the file list of the lay', 'python3 lay_check.py <copy of the lay> <build> <outdir>'),
 'counts.py': ('the counts of the sheet, from the lists of one outdir', 'imported'),
 'check_md.py': ('writes CHECK.md', 'python3 check_md.py "<label>=<outdir>=<build>" ... ["after:<label>=<outdir>=<build>=<older build>=<line>,<line>"]'),
 'make_record.py': ('makes this folder', 'python3 make_record.py <outdir of the last build run in full> "<label>=<outdir>=<build>" ... ["after:<label>=<outdir>=<build>"]'),
}
for f in LISTS:
    shutil.copy(os.path.join(HERE, oz, f), os.path.join(REC, f)); shutil.copy(os.path.join(HERE, oz, f), os.path.join(HERE, f))
ALIST = {}; AWORD = ''
if AFTER:
    _al, _ao, _ab = AFTER[0]
    _sh = hashlib.sha256(open(os.path.join(HERE, _ab, 'SOUND.md'), 'rb').read()).hexdigest()
    _so = hashlib.sha256(open(os.path.join(HERE, runs[-1][2], 'SOUND.md'), 'rb').read()).hexdigest()
    ALIST = {'only_lines.tsv': 'the one test of the ' + _al + ' (ruling SND-23): the lines of SOUND.md that differ from the ' + runs[-1][0] + ', and whether the writer named each'}
    shutil.copy(os.path.join(HERE, _ao, 'only_lines.tsv'), os.path.join(REC, 'only_lines.tsv')); shutil.copy(os.path.join(HERE, _ao, 'only_lines.tsv'), os.path.join(HERE, 'only_lines.tsv'))
    AWORD = 'The build that is laid is the ' + _al + ', SOUND.md sha256 ' + _sh + ' (measured by this script on my copy ' + chr(96) + _ab + '/SOUND.md' + chr(96) + '). By the ruling SND-23 it got one test only, ' + chr(96) + 'only_lines.tsv' + chr(96) + ': it differs from the ' + runs[-1][0] + ' (SOUND.md sha256 ' + _so + ') in the lines the writer names and in no other. Every other list below was made on the ' + runs[-1][0] + '; ' + chr(96) + 'cues.tsv' + chr(96) + ', ' + chr(96) + 'coverage.tsv' + chr(96) + ' and ' + chr(96) + 'music.tsv' + chr(96) + ' are byte-equal in the two builds (CHECK.md, O7).'
for f in list(STATE) + list(SHEETS) + list(SCRIPTS): shutil.copy(os.path.join(HERE, f), os.path.join(REC, f))
for f in sorted(os.listdir(os.path.join(HERE, 'mails'))): shutil.copy(os.path.join(HERE, 'mails', f), os.path.join(REC, 'mails', f))
# the counts of every build, one list
C = [counts(o, b) for l, o, b in runs]; keys = []
for c in C:
    for k in c:
        if k not in keys: keys.append(k)
write_tsv(os.path.join(REC, 'counts_by_build.tsv'), ['count'] + [l for l, o, b in runs], [[k.strip()] + [c.get(k, '-') for c in C] for k in keys])
bt = chr(96)
R = ['# The record of sound_coverage_checker (checker two of the sound plan, Dec 2, 2026)', '',
 'This folder is laid at ' + bt + 'research/round7/reports/sound_coverage_checker/' + bt + '. It holds what I wrote while checking the sound list of Dusk Knight from the side of the plan: the sheet, the lists the sheet names, the scripts that made them, and the mails I sent. It holds no copy of a file of the writer, of the plan or of the sound list. No ElevenLabs call was made and no credit was spent.', '',
 '## The sheets', ''] + ['- ' + bt + f + bt + ': ' + d for f, d in SHEETS.items()] + ['',
 '## The lists (tab separated, UTF-8, one header row)', ''] + ([AWORD, ''] if AWORD else ['All of the last build.', '']) + ['- ' + bt + f + bt + ': ' + d for f, d in LISTS.items()] + ['- ' + bt + f + bt + ': ' + d for f, d in ALIST.items()] + [
 '- ' + bt + 'counts_by_build.tsv' + bt + ': the table of counts of CHECK.md section 2, one column a build'] + ['- ' + bt + f + bt + ': ' + d for f, d in STATE.items()] + ['',
 '## The scripts and their commands', '',
 'Python 3, no package beyond the standard library. Run them from this folder. ' + bt + '<build>' + bt + ' is a folder that holds ' + bt + 'SOUND.md' + bt + ', ' + bt + 'cues.tsv' + bt + ', ' + bt + 'coverage.tsv' + bt + ' and ' + bt + 'music.tsv' + bt + ' side by side (in the repo: ' + bt + 'game-plan/SOUND.md' + bt + ' with the files of ' + bt + 'game-plan/sound/' + bt + ' copied beside it); ' + bt + '<outdir>' + bt + ' is where the lists are written. No script of the writer is run or copied, and no script makes a call.', ''] + [
 '- ' + bt + f + bt + ': ' + d + ('. Command: ' + bt + c + bt if c and c != 'imported' else ('. Imported by the others, not run' if c == 'imported' else '')) for f, (d, c) in SCRIPTS.items()] + ['',
 '## The paths of this machine that the scripts read', '',
 '- The plan: ' + bt + 'plan_5cf695e2/' + bt + ' beside the scripts, or the path in the variable ' + bt + 'DK_PLAN' + bt + ' (' + bt + 'lib.py' + bt + '). It is a copy of ' + bt + '/tmp/plan_5cf695e2/' + bt + ', which is ' + bt + 'PLAN.md' + bt + ', ' + bt + 'README.md' + bt + ' and ' + bt + 'game-plan/' + bt + ' of the repo at commit 5cf695e2.',
 '- The older trial copy of the plan, ' + bt + '/tmp/lead_cite/tree/' + bt + ' (or ' + bt + 'DK_OLD' + bt + '): read by ' + bt + 'pdiff.py' + bt + ', ' + bt + 'plan_delta.py' + bt + ' and ' + bt + 'linecites.py' + bt + ' alone, to say what moved between that copy and the commit.',
 '- My copies of the builds of the writer, ' + bt + 'snap/' + bt + ', ' + bt + 'last/' + bt + ', ' + bt + 'last2/' + bt + ', ' + bt + 'last3/' + bt + ', ' + bt + 'last4/' + bt + ', ' + bt + 'last5/' + bt + ', and of its lay, ' + bt + 'last4_lay/' + bt + ', ' + bt + 'last5_lay/' + bt + ', in ' + bt + '/home/user/workspace/dk_decisions/round7/sound_coverage_checker/' + bt + '. They are not laid. ' + bt + 'read.py' + bt + ' and ' + bt + 'snd21.py' + bt + ' fall back to ' + bt + 'reading_hashes.tsv' + bt + ' and ' + bt + 'things_1249_hashes.txt' + bt + ' where the copies are absent; the byte-equal tests of ' + bt + 'snd21.py' + bt + ' and ' + bt + 'bdiff.py' + bt + ' need the build before.',
 '- ' + bt + '/tmp/dk_integrate' + bt + ', the repo: read only, by ' + bt + 'git cat-file -e' + bt + ' and ' + bt + 'git ls-tree' + bt + ' in ' + bt + 'lay_check.py' + bt + '.',
 '- ' + bt + '/home/user/workspace/dk_decisions/round7/' + bt + ', the folders of the helpers: ' + bt + 'stated.py' + bt + ' reads ' + bt + 'sound_practice_researcher/PRACTICE.md' + bt + ' there, and ' + bt + 'lay_check.py' + bt + ' looks there for a file SOUND.md names.', '',
 '## The mails', '',
 bt + 'mails/' + bt + ': mails I sent to the writer and to Project Planner, as sent, those I kept as files (' + ', '.join(sorted(os.listdir(os.path.join(REC, 'mails')))) + '). The first line of each gives the time. The faults mailed in the first two passes are told in ' + bt + 'CHECK-first-pass.md' + bt + ' and ' + bt + 'CHECK-second-pass.md' + bt + '.', '']
open(os.path.join(REC, 'README.md'), 'w', encoding='utf-8').write('\n'.join(R))
allf = sorted(os.path.relpath(os.path.join(d, f), REC) for d, _, fs in os.walk(REC) for f in fs)
sizes = {f: os.path.getsize(os.path.join(REC, f)) for f in allf}
keyish = [f for f in allf if f != 'make_record.py' and re.search(r'(?i)(api[_-]?key|password|secret|token)\s*[=:]\s*\S{8,}|sk-[A-Za-z0-9]{20,}|xi-api-key', open(os.path.join(REC, f), encoding='utf-8', errors='replace').read())]
big = max(sizes, key=sizes.get)
unnamed = [f for f in allf if not f.startswith('mails/') and f not in LISTS and f not in ALIST and f not in STATE and f not in SHEETS and f not in SCRIPTS and f not in ('README.md', 'counts_by_build.tsv')]
print('record/: %d files, %d bytes together; largest %s, %d bytes; over 1 MB: %d; files that hold what looks like a key or a password: %d; files the README does not name: %d' % (
    len(allf), sum(sizes.values()), big, sizes[big], sum(1 for v in sizes.values() if v > 1000000), len(keyish), len(unnamed)))
