#!/usr/bin/env python3
# WHERE ONE BIG BODY'S FLINCH IS NAMED, ride by ride: a record made of what dev/flinch-count.mjs wrote (--out), at
# the two ends of a tick (--share 0, the tick as it begins; --share 1, the state as the capture draws it), beside
# what the body's part holds of the flinch. It plays nothing and counts nothing itself: it reads the two files the
# count wrote of the SAME rides and the part's book, and says for each ride whether it was counted, how many steps
# of the body's fight it holds, how many of them are rest, in how many of the rest it stood (a speed of 0) or was
# held by the rules, in how many steps alive the body's code named a flinch pose and which, in how many a pose of
# its own stood on a flinch key (the Quarrelmaster's jam), and what the hitstop of its death names.
#
#   python3 src/world/bodies/big/dev/flinch-rides.py <look> <part folder> <count at share 0> <count at share 1> <out.json>
#   python3 src/world/bodies/big/dev/flinch-rides.py enemy_la1_brigand_quarrelmaster assets-src/body-la1-brigand-quarrelmaster \
#     out/work/giants/qm-count-share0.json out/work/giants/qm-count-share1.json assets-src/body-la1-brigand-quarrelmaster/proof/FLINCH-RIDES.json
#
# It calls no git and reads no clock: the tree and the time are the report's to say.
import json, sys, os

look, part, at0, at1, out = sys.argv[1:6]
book = json.load(open(os.path.join(part, 'part.json')))
frames = book['frames'] if isinstance(book['frames'], list) else list(book['frames'].keys())
names = [f if isinstance(f, str) else f['name'] for f in frames]
record = {
    'look': look, 'part': part,
    'thePartHolds': {'frames': len(names), 'flinch': sorted(n for n in names if n.startswith('flinch-')), 'edgeFlinch': sorted(n for n in names if n.startswith('edge-flinch-'))},
    'shares': {},
}

def fight_row(f):
    w = f['words']
    rest = w.get('rest', {})
    return {
        'fromStep': f['fromStep'], 'toStep': f['toStep'],
        'steps': sum(x['steps'] for x in w.values()),
        'stepsByWord': {k: x['steps'] for k, x in w.items()},
        'restSteps': rest.get('steps', 0), 'restStood': rest.get('stood', 0), 'restHeld': rest.get('held', 0),
        'flinchAlive': sum(x['flinch'] for x in w.values()),
        'flinchPoses': {k: sum(x['flinchKeys'].get(k, 0) for x in w.values()) for k in sorted({k for x in w.values() for k in x['flinchKeys']})},
        'ownPoseOnAFlinchKey': {k: sum((x.get('ownPoseOnAFlinchKey') or {}).get(k, 0) for x in w.values()) for k in sorted({k for x in w.values() for k in (x.get('ownPoseOnAFlinchKey') or {})})},
        'died': f['died'], 'dying': f['dying'],
    }

rides_of = {}
for share, path in ((0, at0), (1, at1)):
    j = json.load(open(path))
    if j['share'] != share: raise SystemExit(f'{path} is of the share {j["share"]}, not {share}')
    rows = []
    for r in j['rides']:
        if r.get('refused'):
            rows.append({'ride': r['ride'], 'counted': False, 'refused': r['refused']})
            continue
        if r.get('playsAgainEqual') is not True: raise SystemExit(f'{r["ride"]}: not played again equal, and not refused')
        fights = [fight_row(f) for f in r['fights'] if f['look'] == look and f['counted']]
        rows.append({'ride': r['ride'], 'counted': True, 'rideSteps': r['steps'], 'seed': r.get('seed'), 'fights': fights})
    record['shares'][str(share)] = rows
    rides_of[share] = [x['ride'] for x in rows]
if rides_of[0] != rides_of[1]: raise SystemExit('the two counts are not of the same rides in the same order')

for share in ('0', '1'):
    rows = record['shares'][share]
    held = [x for x in rows if x['counted'] and x['fights']]
    fights = [f for x in held for f in x['fights']]
    record['shares'][share] = {
        'rides': rows,
        'sum': {
            'ridesHanded': len(rows), 'ridesRefused': sum(1 for x in rows if not x['counted']), 'ridesWithNoFightOfIt': sum(1 for x in rows if x['counted'] and not x['fights']),
            'ridesWithItsFight': len(held), 'fights': len(fights), 'steps': sum(f['steps'] for f in fights),
            'restSteps': sum(f['restSteps'] for f in fights), 'restStood': sum(f['restStood'] for f in fights), 'restHeld': sum(f['restHeld'] for f in fights),
            'flinchAlive': sum(f['flinchAlive'] for f in fights),
            'ownPoseOnAFlinchKey': sum(sum(f['ownPoseOnAFlinchKey'].values()) for f in fights),
            'ridesWithAnOwnPoseOnAFlinchKey': sum(1 for x in held if any(sum(f['ownPoseOnAFlinchKey'].values()) > 0 for f in x['fights'])),
            'deaths': sum(1 for f in fights if f['died']), 'deathsWhoseHitstopNamesAFlinchKey': sum(1 for f in fights if f['died'] and f['dying']['flinch'] > 0),
        },
    }
    s = record['shares'][share]['sum']
    print(f'share {share}: {s["ridesHanded"]} rides handed, {s["ridesRefused"]} refused, {s["ridesWithNoFightOfIt"]} with no fight of it, {s["ridesWithItsFight"]} with its fight: {s["steps"]} steps; rest {s["restSteps"]}, stood in {s["restStood"]}, held in {s["restHeld"]}; a flinch pose alive in {s["flinchAlive"]}; a pose of its own on a flinch key in {s["ownPoseOnAFlinchKey"]} steps of {s["ridesWithAnOwnPoseOnAFlinchKey"]} rides; {s["deaths"]} deaths, a flinch key in the hitstop of {s["deathsWhoseHitstopNamesAFlinchKey"]}')
print(f'the part holds of the flinch: {record["thePartHolds"]["flinch"]} and {record["thePartHolds"]["edgeFlinch"]}')
with open(out, 'w', newline='\n') as fh:
    json.dump(record, fh, indent=1)
    fh.write('\n')
print('written', out)
