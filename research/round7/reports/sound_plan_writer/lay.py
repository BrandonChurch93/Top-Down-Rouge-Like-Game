#!/usr/bin/env python3
"""lay.py: lays the files of the sound plan out as they go into the repo (ruling SND-16 of Project Planner,
Dec 2, 12:55 PM) and proves that the scripts of game-plan/sound/ stand alone. Makes no call. Run last, after
build.py, budget.py, counts.py, render.py and notes.py. Its print is LAY.txt.

lay/game-plan/SOUND.md
lay/game-plan/sound/                          the lists and scripts the figures are made from, nothing else
lay/research/round7/reports/sound_plan_writer/  the writer's record; no second copy of a list
"""
import glob, hashlib, os, re, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
LAY = os.path.join(HERE, 'lay')
SOUND = ['cues.tsv', 'music.tsv', 'MUSIC-PLAN.md', 'coverage.tsv', 'SETS.tsv', 'group_b_items.tsv', 'giant_cards.tsv', 'rates.json',
         'src/first_batch.txt', 'src/things.txt',
         'lib.py', 'budget.py', 'counts.py', 'cut.py',
         'BUDGET.txt', 'ORDER.tsv', 'SECOND-CUT.tsv', 'budget.json', 'COUNTS.txt', 'counts.json']
RECORD = (['NOTES.md', 'MERGE-LOG.tsv', 'SOUND.frame.md', 'build.py', 'render.py', 'notes.py', 'lib_readers.py',
           'resnap.py', 'view.py', 'card_check.py', 'attack_rows.py', 'frame_parts.py', 'lay.py',
           'planmap.py', 'plan_points.py', 'PLAN-LINES.tsv',
           'rulings/SND-15.received.txt', 'rulings/SND-16.received.txt', 'rulings/SND-23.received.txt', 'rulings/SND-25.received.txt', 'rulings/SND-26.received.txt', 'rulings/SND-27.received.txt', 'rulings/SND-28.received.txt', 'rulings/SND-29.received.txt',
           'cut_test.py', 'CUT-TEST.txt']
          + sorted(os.path.basename(p) for p in glob.glob(os.path.join(HERE, 'patch_*.py')))
          + sorted('src/' + os.path.basename(p) for p in glob.glob(os.path.join(HERE, 'src', '*'))
                   if 'src/' + os.path.basename(p) not in SOUND))
README = """# The sound plan: the writer's record

The final sound list is `game-plan/SOUND.md`, with the lists and scripts it is made from in `game-plan/sound/`.
This folder is the record of the sound plan writer: how that list was built on Dec 2, 2026 from the sheets of
the nine readers, the rulings of Project Planner and the faults the two checkers found. It holds no copy of a list.

- `NOTES.md`: what stands, what was merged or dropped and why, the writer's own choices, what is not checked.
- `MERGE-LOG.tsv`: every reader row that was joined, split or reworded, with the reason.
- `SOUND.frame.md`: the text of `SOUND.md` before `render.py` writes the figures and the tables into it.
- `build.py`, `render.py`, `notes.py`, `lib_readers.py`, `resnap.py`, `view.py`, `card_check.py`, `attack_rows.py`,
  `frame_parts.py`, `lay.py`: the build. `src/` holds the writer's choices that `build.py` reads.
- `patch_*.py`: each change after a ruling or a checker's fault, named by the clock (Mountain Time). Each was run once.

To make the figures again nothing here is needed: run `python3 budget.py`, `python3 counts.py` and
`python3 cut.py NUMBER` in `game-plan/sound/`. To build the list again from the readers' sheets, put the files of
this folder and of `game-plan/sound/` into one folder beside the readers' folders and `lead/sound/BRIEF.md`, set
`PLAN_MD` to the path of the plan's `PLAN.md`, and run
`LOCK_IDS=1 python3 build.py && python3 budget.py && python3 counts.py && python3 render.py && python3 notes.py`.
No script makes an ElevenLabs call. No credit was spent.
"""
out = []
def w(s=''):
    out.append(s)
def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()

faults = []
if os.path.isdir(LAY):
    shutil.rmtree(LAY)
gp = os.path.join(LAY, 'game-plan')
snd = os.path.join(gp, 'sound')
rec = os.path.join(LAY, 'research', 'round7', 'reports', 'sound_plan_writer')
os.makedirs(os.path.join(snd, 'src'))
os.makedirs(os.path.join(rec, 'src'))
os.makedirs(os.path.join(rec, 'rulings'))
shutil.copy2(os.path.join(HERE, 'SOUND.md'), os.path.join(gp, 'SOUND.md'))
for f in SOUND:
    shutil.copy2(os.path.join(HERE, f), os.path.join(snd, f))
for f in RECORD:
    shutil.copy2(os.path.join(HERE, f), os.path.join(rec, f))
open(os.path.join(rec, 'README.md'), 'w', encoding='utf-8').write(README)

files = sorted(os.path.relpath(os.path.join(d, f), LAY) for d, _, fs in os.walk(LAY) for f in fs)
w('LAY of the sound plan. Made by lay.py. No call is made.')
w('')
w('1. The files: %d in all' % len(files))
w('   game-plan/SOUND.md: 1; game-plan/sound/: %d; research/round7/reports/sound_plan_writer/: %d' % (
    len([f for f in files if f.startswith('game-plan/sound/')]), len([f for f in files if f.startswith('research/')])))
w('   sha256 of game-plan/SOUND.md: %s (%d bytes)' % (sha(os.path.join(gp, 'SOUND.md')), os.path.getsize(os.path.join(gp, 'SOUND.md'))))
big = max(files, key=lambda f: os.path.getsize(os.path.join(LAY, f)))
w('   largest file: %s, %d bytes; files over 5 MB: %d' % (big, os.path.getsize(os.path.join(LAY, big)),
    len([f for f in files if os.path.getsize(os.path.join(LAY, f)) > 5 * 1024 * 1024])))
if os.path.getsize(os.path.join(LAY, big)) > 5 * 1024 * 1024:
    faults.append('a file over 5 MB: ' + big)

# no second copy of a list: no file name stands in both folders
both = sorted(set(SOUND) & set(RECORD))
w('   file names that stand both in game-plan/sound/ and in the record: %d' % len(both))
if both:
    faults.append('in both folders: ' + ', '.join(both))

# every file of game-plan/sound/ is named in the paragraph of section 1, and the other way round
text = open(os.path.join(gp, 'SOUND.md'), encoding='utf-8').read()
para = [l for l in text.split('\n') if l.startswith('Where the files are.')]
named = set(re.findall(r'`([^`]+)`', para[0])) if len(para) == 1 else set()
missing = [f for f in SOUND if f not in named]
w('   files of game-plan/sound/ not named in the paragraph Where the files are (SOUND.md, section 1): %d' % len(missing))
if len(para) != 1 or missing:
    faults.append('not named in section 1: ' + ', '.join(missing))

w('')
w('2. Keys, passwords and paths of one machine')
pat_key = re.compile(r'sk_[0-9A-Za-z]{16,}|xi-api-key\s*[:=]\s*[\'"]?[0-9A-Za-z_]{16,}|(?i:password|passwd|secret|token|api[_-]?key)\s*[:=]\s*[\'"][^\'"]{8,}[\'"]')
pat_abs = re.compile(r'/home/|/tmp/|/Users/')
nkey, abs_md, abs_snd, abs_rec = 0, 0, [], []
for f in files:
    try:
        t = open(os.path.join(LAY, f), encoding='utf-8').read()
    except UnicodeDecodeError:
        faults.append('not text: ' + f)
        continue
    if pat_key.search(t):
        nkey += 1
        faults.append('holds what looks like a key: ' + f)
    if pat_abs.search(t):
        if f == 'game-plan/SOUND.md':
            abs_md += 1
        elif f.startswith('game-plan/'):
            abs_snd.append(f)
        else:
            abs_rec.append(f)
w('   files that hold what looks like a key or a password: %d' % nkey)
w('   game-plan/SOUND.md holds a path of this machine: %s' % ('yes' if abs_md else 'no'))
w('   files of game-plan/sound/ that hold one: %d %s' % (len(abs_snd), ', '.join(abs_snd)))
w('   files of the record that hold one (the record of where the build ran; allowed): %d' % len(abs_rec))
if abs_md or abs_snd:
    faults.append('a path of this machine in game-plan/')

w('')
w('3. The scripts of game-plan/sound/ stand alone')
pat_net = re.compile(r'\b(urllib|requests|socket|http\.client|httpx|aiohttp|subprocess|os\.system|curl)\b')
pat_out = re.compile(r"'\.\.'|\.\./|\bR7\b|reader_path|expanduser|os\.environ")
net, outside = [], []
for f in ['lib.py', 'budget.py', 'counts.py', 'cut.py']:
    t = open(os.path.join(snd, f), encoding='utf-8').read()
    code = '\n'.join(l for l in t.split('\n') if not l.strip().startswith('#'))
    if pat_net.search(code):
        net.append(f)
    if pat_out.search(code):
        outside.append(f)
w('   scripts that import or name something that makes a network call or starts a program: %d %s' % (len(net), ', '.join(net)))
w('   scripts that name a path outside their folder: %d %s' % (len(outside), ', '.join(outside)))
if net or outside:
    faults.append('a script of game-plan/sound/ does not stand alone')

tmp = tempfile.mkdtemp(prefix='sound_proof_')
proof = os.path.join(tmp, 'alone', 'sound')      # nothing beside it and nothing above it but an empty folder
shutil.copytree(snd, proof)
w('   proof: game-plan/sound/ copied to a fresh folder under the temp folder of the machine, with nothing beside it; run there:')
env = {'PATH': os.environ.get('PATH', ''), 'PYTHONDONTWRITEBYTECODE': '1'}
runs = [['budget.py'], ['counts.py'], ['cut.py', '100000']]
printed = {}
for r in runs:
    p = subprocess.run([sys.executable] + r, cwd=proof, env=env, capture_output=True, text=True)
    printed[r[0]] = p.stdout
    w('     python3 %s: exit %d' % (' '.join(r), p.returncode))
    if p.returncode:
        faults.append('%s failed in the fresh folder: %s' % (r[0], p.stderr.strip()[-200:]))
for f in ['BUDGET.txt', 'ORDER.tsv', 'SECOND-CUT.tsv', 'budget.json', 'COUNTS.txt', 'counts.json']:
    same = sha(os.path.join(proof, f)) == sha(os.path.join(snd, f))
    w('     %-15s written there %s the one laid' % (f, 'equals' if same else 'DIFFERS FROM'))
    if not same:
        faults.append(f + ' differs in the fresh folder')
import json
ex = json.load(open(os.path.join(snd, 'budget.json')))['cut_example']['words']
in_md = ex in text
in_cut = ex in printed.get('cut.py', '')
w('     the example of 10.2 stands in SOUND.md: %s; python3 cut.py 100000 prints the same words: %s' % ('yes' if in_md else 'NO', 'yes' if in_cut else 'NO'))
if not (in_md and in_cut):
    faults.append('the example of 10.2 differs')
extra = sorted(set(os.listdir(proof)) - set(os.listdir(snd)))
w('     files the run made that are not laid: %d %s' % (len(extra), ', '.join(extra)))
shutil.rmtree(tmp)

w('')
w('3a. The style check of the repo on game-plan/SOUND.md of this lay (ruling SND-29)')
sc = os.environ.get('STYLE_CHECK', os.path.join(os.sep + 'tmp', 'dk_integrate', 'research', 'round5', 'audit-scripts', 'style_check.py'))
if os.path.exists(sc):
    p = subprocess.run([sys.executable, sc, os.path.join(gp, 'SOUND.md')], capture_output=True, text=True)
    w('     research/round5/audit-scripts/style_check.py exits %d' % p.returncode)
    for x in p.stdout.strip().split('\n')[1:8]:
        w('     ' + x.strip()[:160])
    if p.returncode:
        faults.append('style_check.py exits %d on game-plan/SOUND.md' % p.returncode)
else:
    w('     style_check.py was not found; the same test for a bullet under a bullet is in render.py')
    faults.append('style_check.py was not found')
w('')
w('4. Faults: %d' % len(faults))
for x in faults:
    w('   ' + x)
out.insert(1, 'Faults: %d.' % len(faults))
open(os.path.join(HERE, 'LAY.txt'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('lay/: %d files, %d faults; sha256 of lay/game-plan/SOUND.md %s' % (len(files), len(faults), sha(os.path.join(gp, 'SOUND.md'))))
