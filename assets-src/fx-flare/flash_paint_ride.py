#!/usr/bin/env python3
"""WHICH PAINT FLASHES: the stretch of a stored measure ridden again with ONE thing left out at a time, Flashing on beside
Flashing off (the lead's fx167 of Dec 12, 2026, 10:53 PM MT, on my pick (4) of fx178; his idle16 of 10:55 PM MT: "each look
left out in turn"). A MEASURE AND A RECORD ONLY: it builds nothing, it turns no file of the game, it commits nothing.

    python3 -B assets-src/fx-flare/flash_paint_ride.py --record assets-src/fx-flare/proof/flash-measure-o3486-wide.record.json \\
        --out out/work/paint-o2983 --main <the full sha of the main under the tree> --stage plan|bases|kinds|looks

The ride, the first step, the window and the two figures the bases must read again are taken BY NAME from --record (a record
of flash_guide.py's `measure`); the block, the stretch and the coarser blocks from flash_guide.py itself. No number of the
game and no figure of a measure is typed here but the three bounds of the disk below, which are the prober's and the lead's.

THE RUNS, each ONE job of src/world/effects/dev/still.mjs --guide (the pictures of the stretch brought to blocks in the page),
named by --guideas, one after the other, never two at once:
  bases   <word>-base                       all as the game lays it, with --guidekinds true (what the scene listed over the stretch)
  kinds   <word>-no-<kind>                  one KIND calmed: every weapon's shape painted by nothing (--calm shape:mute), the white of a
                                            hit body not laid (--calm enemy:noflash), the numbers, the sparks, the bursts, the rings, the
                                            traces, the swings, the shots painted by nothing (--calm <kind>:mute); a kind the base of that
                                            word did not list is passed over
          <word>-no-all                     ALL of those kinds calmed at once (of those the base listed): what is left of the count when
                                            every one of them is out. Not 0: the rest lies in a kind this script does not calm (the
                                            floor, the gems, the marks of a state, the hazards, the bodies as they move), and it is said
  looks   <word>-no-look-<look>             one weapon's look painted by nothing (--guidemute <look>), every look of kind `shape` the
                                            base of that word listed; ridden for a word only where its `no-shape` run reads fewer px
                                            than its base (else the weapons' shapes carry nothing of it and no look is ridden)
<word> is on and off (the player's Flashing; off by --flashing off).

AFTER EACH JOB, in this order, and it STOPS at the first thing not as looked for, removing nothing more:
  1. the job's exit is 0 and its .f32 and .json stand, and the run's own facts say the word, the kinds calmed and the looks painted
     by nothing that were asked (read back from what the page answered, not taken from the asking);
  2. the job's own copies <out>/assets and <out>/.vite are removed (the lead's pr170 (9): those two dirs of a still job's own folder);
  3. flash_guide.py `measure` of that one run writes <out>/record-<name>.json (never written over: a run whose record stands is
     passed over, so a stopped lot is taken up where it stood);
  4. the md5 and the size of the run's .f32 are added to <out>/f32-sums.txt, and THEN that one .f32 is removed by its whole path
     (59,719,680 B a run on the computer: thirty of them do not fit the disk). The record and the facts stay.
  5. bases only: the base must read, at the coarser block the working bar is held at, the very px of --record for that word
     (0 px off wanted); if not, STOP: the tree, the ride or the tool is not the one of the record.
BEFORE EACH JOB: no node and no chrome alive, and the free disk not under BEGIN_MB; while it rides the free disk is read every
five seconds and the job is killed under KILL_MB (then nothing is removed and the script ends 4). A JOB RIDES IN A GROUP OF ITS
OWN and a kill ends THE WHOLE of it (K1, Dec 12, 2026, 11:02:51 PM MT: "the watcher ends the node alone; a browser it started
may live on. Start each job in a group of its own and end the WHOLE group, and say after a kill what is still alive."): the
group of the job, and every process that descends from the job, listed BEFORE the kill (the browser is started in a group of
its own by its driver, so the job's group alone would miss it), each by its own number; what is alive after is said.

IT WRITES under <out> alone (which must lie under out/work of this clone): guide-<name>-wide.json, record-<name>.json,
f32-sums.txt, job-<name>.log, paint-table.json (made anew at each stage's end from the records that stand), and what the job
itself lays there. IT REMOVES: <out>/assets, <out>/.vite, <out>/guide-<name>-wide.f32, each by its whole path, nothing else.
IT CALLS: node (the stills tool), python3 (flash_guide.py), pgrep, df, `git rev-parse HEAD` under the flag. No fetch, no push,
no commit, no other git.
"""
import argparse
import hashlib
import json
import os
import shutil
import signal
import subprocess
import sys
import threading
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import flash_guide as FG  # noqa: E402  (its terms and its readers alone)

BEGIN_MB = 2400     # the lead's line for a still job on this seat (K1, Dec 12, 2026, 9:53:37 PM MT: "the line of 2,400 MB for a stills run is the leads")
KILL_MB = 1700      # the watcher's (K1, Dec 12, 2026, 7:38 to 8:28 PM MT: "you stop it under 1,650"; held a little over it)
SHM_MB = 900       # K1, Dec 12, 2026, 11:18:36 PM MT: "/dev/shm over 900 MB after a job is a STOP."
JOB_S = 900         # one job's longest time; a run of 180 pictures took about 210 s on this seat (Dec 12, 2026, 9:46 PM MT)
WINDOW = 'wide'
WORDS = ('on', 'off')
# dev.ts, calmKinds, kind:how. The kinds are the contract's own names (src/contracts/world.ts, WorldKind): those that move or light up about the knight.
KINDS = (('shape', 'mute'), ('enemy', 'noflash'), ('number', 'mute'), ('spark', 'mute'), ('burst', 'mute'), ('ring', 'mute'), ('trace', 'mute'), ('swing', 'mute'), ('shot', 'mute'))
BAR_K = max(FG.COARSER)   # the coarser block the working bar is held at (the tool's own: BLOCK_CSS times this)
# The line that stands beside every figure of this script, as K1 gave it for the lead (Dec 12, 2026, 11:02:51 PM MT), STATED, not measured here:
BESIDE = 'approved pictures NOT CHECKED, 172 of 172 not laid'


def stop(why, code=1):
    print(f'flash paint ride: STOP: {why}', file=sys.stderr, flush=True)
    sys.exit(code)


def free_mb():
    return shutil.disk_usage(ROOT).free // (1024 * 1024)


def shm_mb():
    return shutil.disk_usage('/dev/shm').used // (1024 * 1024)


def alive(name):
    return int(subprocess.run(['pgrep', '-c', name], capture_output=True, text=True).stdout.strip() or 0)


def descend(pid):
    """Every process that descends from pid, by /proc, read before a kill (after it the children hang under another)."""
    kids = {}
    for d in Path('/proc').iterdir():
        if d.name.isdigit():
            try:
                kids.setdefault(int((d / 'stat').read_text().rsplit(')', 1)[1].split()[1]), []).append(int(d.name))
            except (OSError, IndexError, ValueError):
                pass
    out, todo = [], [pid]
    while todo:
        for k in kids.get(todo.pop(), []):
            out.append(k)
            todo.append(k)
    return out


def end_whole(job):
    """The job's whole group and every process that descends from it are ended; what is alive after is returned as words."""
    below = descend(job.pid)
    try:
        os.killpg(job.pid, signal.SIGKILL)       # the job leads a group of its own (start_new_session)
    except ProcessLookupError:
        pass
    for k in below:                              # the browser and its children: in a group of their own, each by its number
        try:
            os.kill(k, signal.SIGKILL)
        except ProcessLookupError:
            pass
    job.wait()
    time.sleep(2)
    left = [k for k in below if Path(f'/proc/{k}').exists()]
    return f'ended: the group {job.pid} and {len(below)} below it; alive after: node {alive("node")}, chrome {alive("chrome")}, of its own {len(left)} {left}'


def bar_px(measure):
    """The px of blocks over three flashes in one second within one field, at the bar's block."""
    return measure['atCoarserBlocks'][f'{FG.BLOCK_CSS * BAR_K} css px']['withinOneField_px']


def read_record(out, name):
    f = out / f'record-{name}.json'
    return json.loads(f.read_text())['words'][name] if f.exists() else None


def ride(a, out, name, words, extra, head, src):
    """One job, its measure, its sums, its removals. Returns the measure of the run."""
    got = read_record(out, name)
    if got is not None:
        print(f'{name}: its record stands, passed over', flush=True)
        return got
    if (out / 'WAIT').exists():                        # K1, 11:18:36 PM MT: "If I say WAIT, you halt between two jobs." The file is laid by my hand, not by this script
        stop(f'{name}: {out.relative_to(ROOT)}/WAIT stands: halted between two jobs; taken up again when it is gone', 5)
    if alive('node') or alive('chrome'):
        stop(f'{name}: a node or a chrome is alive; no job is begun beside one')
    if free_mb() < BEGIN_MB:
        stop(f'{name}: {free_mb()} MB free, under {BEGIN_MB}: no still job is begun', 3)
    f32, facts = out / f'guide-{name}-{WINDOW}.f32', out / f'guide-{name}-{WINDOW}.json'
    cmd = ['nice', 'node', 'src/world/effects/dev/still.mjs', '--windows', WINDOW, '--packed', 'public/assets', '--out', str(out.relative_to(ROOT)),
           '--replay', src['replay'], '--guide', f'{src["first"]}:{FG.STRETCH_STEPS}', '--guideblock', str(FG.BLOCK_CSS), '--guideas', name] + words + extra
    print(f'{name}: {" ".join(cmd)}  ({free_mb()} MB free)', flush=True)
    t0 = time.time()
    killed = []
    with open(out / f'job-{name}.log', 'w') as log:
        job = subprocess.Popen(cmd, cwd=ROOT, stdout=log, stderr=subprocess.STDOUT, start_new_session=True)   # a group of its own

        def watch():
            while job.poll() is None:
                if free_mb() < KILL_MB or time.time() - t0 > JOB_S:
                    killed.append(f'{free_mb()} MB free after {round(time.time() - t0)} s')
                    killed.append(end_whole(job))
                    return
                time.sleep(5)
        w = threading.Thread(target=watch, daemon=True)
        w.start()
        code = job.wait()
        w.join()
    if killed:
        stop(f'{name}: the job was KILLED by the watcher ({killed[0]}); {killed[1]}; nothing is removed', 4)
    if alive('node') or alive('chrome'):
        stop(f'{name}: the job ended {code} and left alive: node {alive("node")}, chrome {alive("chrome")}; nothing is ended and nothing is removed')
    if shm_mb() > SHM_MB:
        stop(f'{name}: /dev/shm holds {shm_mb()} MB after the job, over {SHM_MB}; nothing is removed')
    if code != 0 or not f32.exists() or not facts.exists():
        stop(f'{name}: the job ended {code} (its log: {out.relative_to(ROOT)}/job-{name}.log); nothing is removed')
    # What the PAGE says it did, read back from the run's own facts and held to what was asked (never taken from the asking): the player's
    # word, the kinds calmed (dev.ts, calmKinds answers them all), the looks painted by nothing (dev.ts, muteShapes). Not so: a STOP.
    did = json.loads(facts.read_text())
    asked = {'flashing': 'off' if '--flashing' in words else 'on',
             'calm': sorted(extra[extra.index('--calm') + 1].split(',')) if '--calm' in extra else [],
             'mutedShapes': sorted(extra[extra.index('--guidemute') + 1].split(',')) if '--guidemute' in extra else []}
    read = {'flashing': did.get('flashing'), 'calm': sorted(did.get('calm') or []), 'mutedShapes': sorted(did.get('mutedShapes') or [])}
    if read != asked:
        stop(f'{name}: the run\'s facts say {json.dumps(read)}, asked was {json.dumps(asked)}; nothing is removed')
    for d in (out / 'assets', out / '.vite'):          # the job's own copies, by whole path (the lead's pr170 (9))
        if d.is_dir() and not d.is_symlink() and d.parent == out:
            shutil.rmtree(d)
    m = subprocess.run([sys.executable, '-B', str(HERE / 'flash_guide.py'), 'measure', '--folder', str(out.relative_to(ROOT)), '--window', WINDOW, '--words', name,
                        '--head', head, '--main', a.main, '--record', str(out / f'record-{name}.json')], cwd=ROOT, capture_output=True, text=True)
    if m.returncode != 0:
        stop(f'{name}: the measure ended {m.returncode}: {m.stderr.strip()[:300]}; its .f32 stays')
    got = read_record(out, name)
    if got is None:
        stop(f'{name}: the measure wrote no record; its .f32 stays')
    with open(out / 'f32-sums.txt', 'a') as sums:
        sums.write(f'{hashlib.md5(f32.read_bytes()).hexdigest()}  {f32.stat().st_size}  {f32.name}\n')
    os.remove(f32)                                     # that one file, by its whole path, after its record and its sum stand
    print(f'{name}: {bar_px(got)} px at {FG.BLOCK_CSS * BAR_K} css px, {got["byThePlace"]["thatWithinOneField_px"]} px at {FG.BLOCK_CSS}; '
          f'{round(time.time() - t0)} s; {free_mb()} MB free; /dev/shm {shm_mb()} MB; {BESIDE}', flush=True)
    return got


def listed(out, word, kind=None):
    """What the scene listed over the stretch in the base of that word: the kinds, or the looks of one kind."""
    tally = json.loads((out / f'guide-{word}-base-{WINDOW}.json').read_text()).get('listedOverTheStretch') or {}
    keys = [k.split('/', 1) for k in tally if '/' in k]
    return sorted({k for k, _ in keys}) if kind is None else sorted({l for k, l in keys if k == kind and l})


def table(out, src):
    rows = []
    for f in sorted(out.glob('record-*.json')):
        name = f.name[len('record-'):-len('.json')]
        m = json.loads(f.read_text())['words'][name]
        word = name.split('-', 1)[0]
        base = read_record(out, f'{word}-base')
        safe = m['safeAreaPx']
        rows.append({'run': name, 'flashing': m['flashing'], 'pxAtTheBarsBlock': bar_px(m), 'shareOfTheSafeArea': round(bar_px(m) / safe, 3),
                     'lessThanItsBase_px': (bar_px(base) - bar_px(m)) if base else None, 'pxAtTheToolsBlock': m['byThePlace']['thatWithinOneField_px'],
                     'mostFlashesOfABlock': m['mostFlashesOfABlockInAOneSecondPeriod'], 'thatSecondBeginsAtStep': m['byThePlace']['thatSecondBeginsAtStep']})
    said = {'line': FG.LINE, 'beside': BESIDE, 'what': 'the stretch ridden with one thing left out at a time; each figure is flash_guide.py\'s own, of the run\'s own record beside this file',
            'stretch': src, 'barsBlockCssPx': FG.BLOCK_CSS * BAR_K, 'toolsBlockCssPx': FG.BLOCK_CSS,
            'reading': 'lessThanItsBase_px is what the run WITHOUT a thing reads under the base of its word: what that thing carries of the count. The parts need not add up to the base: '
                       'two paints may flash one block, and a block is over the bar or not.',
            'runs': rows}
    (out / 'paint-table.json').write_text(json.dumps(said, indent=1) + '\n')
    for r in rows:
        print(f'{r["run"]:32} {r["pxAtTheBarsBlock"]:7} px  {r["shareOfTheSafeArea"]:6}  less than its base {r["lessThanItsBase_px"]}', flush=True)
    print(BESIDE, flush=True)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--record', required=True)
    p.add_argument('--out', required=True)
    p.add_argument('--main', required=True)
    p.add_argument('--stage', required=True, choices=('plan', 'bases', 'kinds', 'looks'))
    a = p.parse_args()
    out = (ROOT / a.out).resolve()
    if ROOT / 'out' / 'work' not in out.parents:
        stop(f'{a.out} does not lie under out/work of this clone')
    rec = json.loads((ROOT / a.record).read_text())
    if rec['window'] != WINDOW:
        stop(f'the record is of the window {rec["window"]}')
    src = {'record': a.record, 'replay': rec['words']['on']['replay'], 'first': rec['words']['on']['steps'][0], 'steps': FG.STRETCH_STEPS, 'window': WINDOW,
           'wanted': {w: bar_px(rec['words'][w]) for w in WORDS}}
    if any(rec['words'][w]['replay'] != src['replay'] or rec['words'][w]['steps'][0] != src['first'] for w in WORDS):
        stop('the record\'s words are not of one ride and one first step')
    flag = {'on': [], 'off': ['--flashing', 'off']}
    if a.stage == 'plan':
        print(json.dumps(src, indent=1))
        print('bases:', ', '.join(f'{w}-base' for w in WORDS))
        print('kinds:', ', '.join(f'{w}-no-{k} (--calm {k}:{h})' for w in WORDS for k, h in KINDS), '(a kind the base did not list is passed over)')
        print('       and <word>-no-all: every one of those kinds the base listed, calmed at once')
        print('looks: <word>-no-look-<look> for every look of kind shape the base of that word listed, where <word>-no-shape reads under its base')
        print(f'{free_mb()} MB free; a job is not begun under {BEGIN_MB} and is killed under {KILL_MB}')
        return
    head = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout.strip()
    out.mkdir(parents=True, exist_ok=True)
    base = {}
    for w in WORDS:                                      # the bases are ridden at every stage that lacks them, and held to the record
        base[w] = ride(a, out, f'{w}-base', flag[w], ['--guidekinds', 'true'], head, src)
        off = bar_px(base[w]) - src['wanted'][w]
        print(f'{w}-base against the record: {off} px off (0 wanted)', flush=True)
        if off != 0:
            stop(f'{w}-base reads {bar_px(base[w])} px at the bar\'s block, the record {src["wanted"][w]}: not the tree, the ride or the tool of the record')
    if a.stage in ('kinds', 'looks'):
        for w in WORDS:
            there = listed(out, w)
            for k, h in KINDS:
                if k not in there:
                    print(f'{w}-no-{k}: the base listed no thing of the kind {k}; passed over', flush=True)
                    continue
                ride(a, out, f'{w}-no-{k}', flag[w], ['--calm', f'{k}:{h}'], head, src)
            both = [f'{k}:{h}' for k, h in KINDS if k in there]
            if len(both) > 1:
                ride(a, out, f'{w}-no-all', flag[w], ['--calm', ','.join(both)], head, src)
    if a.stage == 'looks':
        for w in WORDS:
            none = read_record(out, f'{w}-no-shape')
            if none is None or bar_px(none) >= bar_px(base[w]):
                print(f'{w}: without every weapon\'s shape the count is not under its base: the weapons\' shapes carry nothing of it; no look is ridden', flush=True)
                continue
            for look in listed(out, w, 'shape'):
                ride(a, out, f'{w}-no-look-{look}', flag[w], ['--guidemute', look], head, src)
    table(out, src)
    print(f'flash paint ride: stage {a.stage} DONE; {free_mb()} MB free', flush=True)


if __name__ == '__main__':
    main()
