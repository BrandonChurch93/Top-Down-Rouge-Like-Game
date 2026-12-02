#!/usr/bin/env python3
"""The cutter's points 2 and 4 (KBA-REDRAW-57): lays beyond the ten, each with its case, and two runs laid the third way with every term, into lays4/. Scratch lay.py (dkd/lay.py) beside
release 6's live compose.py and parts (copies in dkd/). No browser. Nothing is written into lays/, lays3/ or the live tool."""
import sys, os, json, hashlib, subprocess, shutil
R = '/tmp/compose_tool_builder/r6'; OUT = os.path.abspath(os.environ['LAYS4_OUT']); D = os.environ['LAYS4_TOOL']
assert OUT != R + '/lays4' and not OUT.startswith('/home/user/workspace'), 'not into lays4/ and not into the workspace'
K = D + '/k-measure'; F3 = '/home/user/workspace/dk_decisions/round7/lead/farm/r3/layouts'; REPO3 = 'research/round7/lead/farm/r3/layouts'
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def flat(els, out):
    for e in els:
        out.append(e); flat(e.get('children', []) if isinstance(e.get('children'), list) else [], out)
    return out
def swapped(rel, pick, change, what):
    """A scratch copy of a layout of round 3 with one swap -> (its path, what it is in words)."""
    L = json.load(open(f'{F3}/{rel}.json')); n = 0
    for e in flat(L['elements'], []):
        if pick(e): change(e); n += 1
    p = f'{OUT}/layouts/{rel}.json'; os.makedirs(os.path.dirname(p), exist_ok=True); json.dump(L, open(p, 'w'), ensure_ascii=False, indent=1)
    return p, (f'a scratch copy of round 3\'s file {REPO3}/{rel}.json (SHA-256 {sha(f"{F3}/{rel}.json")}), not a layout of a round: {n} of its elements {what}; nothing else differs. '
               f'It lies in this folder as layouts/{rel}.json (MEASURED by the tool builder: made by lays4.py from that file)'), n
cap = lambda rel: swapped(rel, lambda e: e.get('part') == 'key.wide' and e.get('text') in ('LT', 'RT'), lambda e: e.__setitem__('part', 'cap.trigger.wide'), 'draw the part cap.trigger.wide in place of the part key.wide (the caps with the words LT and RT)')
def floor_(e): e.pop('fill'); e['part'] = 'bar.boss.dread.floor'; e['name'] = "Dread bar floor (bar.boss.dread.floor, stretched once under the frame's clear well)"
floor = lambda rel: swapped(rel, lambda e: str(e.get('name', '')).startswith('Dread bar floor') and e.get('fill'), floor_, 'draws the part bar.boss.dread.floor in place of its fill rgb(35,31,23) (the Dread bar\'s floor; its name says so now)')
round3 = lambda rel: (f'{F3}/{rel}.json', None, 1)
# part, w, h, k, the layout (a file of round 3 as it is, or a scratch copy with a swap), other ids of the K record, the point of the cutter's ask
JOBS = [('panel.gold', 796, 530.5, 1, round3, 't150/title/returning_resume_computer', [], 2),
        ('panel.gold', 456, 437.5, 2, round3, 't150/title/returning_resume_ipad', [], 2),
        ('cap.trigger.wide', 58.5, 36.5, 2, cap, 't150/remap_keys/controller_caps_ipad', ['key.wide'], 2),
        ('cap.trigger.wide', 69, 43, 1, cap, 't100/remap_keys/capture_pad_computer', ['key.wide'], 2),
        ('cap.trigger.wide', 42, 26, 3, cap, 't150/loadout/focus_ride_out_sideways_phone', ['key.wide'], 2),
        ('bar.boss.dread.floor', 254.5, 16, 3, floor, 't100/boss_bar/bar_dread_sideways_phone', [], 2),
        ('bar.boss.track', 199, 16, 3, round3, 't100/boss_bar/bar_twin_upright_phone', [], 4),
        ('bar.xp.track', 932, 17, 2, round3, 't125/chest/chest_summary_redraw_0_ipad', [], 4)]
bad = 0; n = 0
for pid, w, h, k, how, rel, kas, point in JOBS:
    lf, words, nsw = how(rel); stem = f'{pid}__{w:g}x{h:g}pt__k{k:g}'
    cmd = [sys.executable, '-B', D + '/lay.py', pid, '--w', str(w), '--h', str(h), '--k', str(k), '--out', OUT, '--layout', lf, '--k-record', K]
    for x in kas: cmd += ['--k-as', x]
    if words is None: cmd += ['--layout-as', f'{REPO3}/{rel}.json', '--layout-is', 'a layout of round 3 as the farm built it, read by lay.py from the lead\'s folder of this machine; nothing in it is changed']
    else: cmd += ['--layout-is', words]
    r = subprocess.run(cmd, capture_output=True, text=True, env=dict(os.environ, DK_REPO='/home/user/workspace/tdr_r6', PYTHONDONTWRITEBYTECODE='1')); jp = f'{OUT}/{stem}.lay.json'
    if r.returncode or not os.path.isfile(jp) or nsw == 0: print('FAIL', stem, r.returncode, 'swaps', nsw, r.stdout[-500:], r.stderr[-500:]); bad += 1; continue
    J = json.load(open(jp)); nc = len(J.get('cases') or []); ok = J['replay'].startswith('the same to the pixel') and nc > 0; bad += not ok; n += 1; kc = J['made_from']['first_k_record']
    gen = [q for q in J['map']['segments'] if q.get('generated')]
    print(('ok ' if ok else 'NOT OK ') + f'point {point} {stem}: {J["map"]["raster_px"]} px; cases {nc} ({", ".join(sorted({str(c_["element"]) for c_ in J["cases"]}))[:80]}); way: {J["map"]["way"][:60]}; third way: {bool(gen)}; K: ' + (f'line {kc["case"]["line"]} {kc["case"]["module"]}, {kc["lines_with_this_box"]} lines' if kc.get('case') else 'none'))
print(f'{n} records, {bad} not as they must be'); sys.exit(1 if bad else 0)
