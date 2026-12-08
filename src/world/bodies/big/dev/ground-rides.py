#!/usr/bin/env python3
# THE GROUND UNDER ONE BIG BODY'S FEET, ride by ride: a record made of what dev/flinch-count.mjs wrote with --ground
# (--out), for the reading of whether a solid prop or a wall of the map stops the body where it would else move
# (the Quarrelmaster's rest: src/sim/boss/marksman.ts, act; src/sim/boss/role.ts, roundSolids). It plays nothing
# and counts nothing of the rules itself: it reads the files the count wrote, and says for each ride that holds
# the body's fight the map's shape, whether the field wrote walls of the map, the solids of the body's footing of
# which a part lies inside its ring's wall (by class), the steps a solid is within the feelers, the steps the
# body's edge is on or in a solid, the least clear ground to a solid and to a wall of the map, the steps of its
# rest, those it stood in (a speed of 0), those the rules held it in (a Freeze or a stun), the steps alive its code
# named a flinch pose, and what its death's hitstop names. Where the count wrote a row a step (--steps) it says
# also the rest's steps it stood in and was NOT held, and the blows sent to it by the fight's word.
#
#   python3 src/world/bodies/big/dev/ground-rides.py <look> <out.json> <count with --ground> [<count with --ground> ...]
#   python3 src/world/bodies/big/dev/ground-rides.py enemy_la1_brigand_quarrelmaster \
#     assets-src/body-la1-brigand-quarrelmaster/proof/GROUND-RIDES.json out/work/giants/qm-ground.json \
#     out/work/giants/qm-ground-walled.json out/work/giants/qm-steps-walled.json
#
# A ride named in two of the files is one ride: its two counts must say the same, and the rows of the one that has
# them are read. It calls no git and reads no clock: the tree and the time are the report's to say.
import json, sys

look, out = sys.argv[1:3]
paths = sys.argv[3:]
if not paths: raise SystemExit('Name the counts: ground-rides.py <look> <out.json> <count with --ground> ...')
by = {}
order = []
for path in paths:
    j = json.load(open(path))
    for r in j['rides']:
        if r.get('refused'): raise SystemExit(f'{r["ride"]}: refused by the count ({r["refused"]}); hand a count of rides that play')
        if r.get('playsAgainEqual') is not True: raise SystemExit(f'{r["ride"]}: not played again equal')
        fights = [f for f in r['fights'] if f['look'] == look and f['counted']]
        if not fights: continue
        if len(fights) != 1: raise SystemExit(f'{r["ride"]}: {len(fights)} fights of {look}; this record is of one a ride')
        f = fights[0]
        if 'ground' not in f: raise SystemExit(f'{path}: {r["ride"]} was counted without --ground')
        w = f['words']
        rest = w.get('rest', {})
        row = {
            'ride': r['ride'], 'level': r.get('level'), 'seed': r.get('seed'), 'rideSteps': r['steps'], 'share': j['share'],
            'fromStep': f['fromStep'], 'toStep': f['toStep'], 'ground': f['ground'],
            'stepsByWord': {k: x['steps'] for k, x in w.items()}, 'stoodByWord': {k: x['stood'] for k, x in w.items()}, 'heldByWord': {k: x['held'] for k, x in w.items()},
            'restSteps': rest.get('steps', 0), 'restStood': rest.get('stood', 0), 'restHeld': rest.get('held', 0),
            'flinchAlive': sum(x['flinch'] for x in w.values()), 'died': f['died'], 'dying': f['dying'],
        }
        rows = f.get('rows')
        if rows is not None:
            alive = [x for x in rows if 'dead' not in x]
            row['restStoodAndNotHeld'] = sum(1 for x in alive if x['word'] == 'rest' and x['speed'] == 0 and not x['held'])
            row['restMovedWhileHeld'] = sum(1 for x in alive if x['word'] == 'rest' and x['speed'] > 0 and x['held'])
            blows = {}
            for x in alive:
                if x['hit']: blows[x['word']] = blows.get(x['word'], 0) + 1
            row['blowsByWord'] = blows
        elif row['restStood'] == 0:
            row['restStoodAndNotHeld'] = 0
        else:
            row['restStoodAndNotHeld'] = None  # not known without a row a step (--steps)
        before = by.get(r['ride'])
        if before is not None:
            for k in ('ground', 'stepsByWord', 'stoodByWord', 'heldByWord', 'fromStep', 'toStep', 'share', 'flinchAlive', 'died'):
                if before[k] != row[k]: raise SystemExit(f'{r["ride"]}: its two counts differ in {k}')
            if rows is None: continue
        else:
            order.append(r['ride'])
        by[r['ride']] = row

rides = [by[k] for k in order]
classes = {}
for x in rides:
    for k, n in x['ground']['byClass'].items(): classes[k] = classes.get(k, 0) + n
known = [x for x in rides if x['restStoodAndNotHeld'] is not None]
total = {
    'rides': len(rides), 'ridesByMap': {m: sum(1 for x in rides if x['ground']['map'] == m) for m in sorted({x['ground']['map'] for x in rides})},
    'ridesWithASolidInsideTheRingsWall': sum(1 for x in rides if x['ground']['solidsOfTheFootingInsideTheRingsWall'] > 0), 'solidsInsideByClass': classes,
    'ridesWithASolidWithinTheFeelers': sum(1 for x in rides if x['ground']['stepsASolidIsWithinTheFeelers'] > 0), 'stepsASolidIsWithinTheFeelers': sum(x['ground']['stepsASolidIsWithinTheFeelers'] for x in rides),
    'stepsItsEdgeIsOnOrInASolid': sum(x['ground']['stepsItsEdgeIsOnOrInASolid'] for x in rides),
    'ridesTheFieldWroteWallsOfTheMap': sum(1 for x in rides if x['ground']['theFieldWroteWallsOfTheMap']),
    'steps': sum(sum(x['stepsByWord'].values()) for x in rides), 'restSteps': sum(x['restSteps'] for x in rides), 'restStood': sum(x['restStood'] for x in rides), 'restHeld': sum(x['restHeld'] for x in rides),
    'ridesWhoseRestStoodAndNotHeldIsKnown': len(known), 'restStoodAndNotHeld': sum(x['restStoodAndNotHeld'] for x in known),
    'flinchAlive': sum(x['flinchAlive'] for x in rides),
    'deaths': sum(1 for x in rides if x['died']), 'deathsWhoseHitstopNamesAFlinchKey': sum(1 for x in rides if x['died'] and x['dying']['flinch'] > 0), 'deathsInsideAFreeze': sum(1 for x in rides if x['died'] and x['died']['insideAFreeze']),
}
for x in rides:
    g = x['ground']
    print(f'{x["ride"]}: {g["map"]}; inside the ring\'s wall {g["solidsOfTheFootingInsideTheRingsWall"]} {g["byClass"]}; within the feelers {g["stepsASolidIsWithinTheFeelers"]} steps; on or in one {g["stepsItsEdgeIsOnOrInASolid"]}; '
          f'rest {x["restSteps"]}, stood {x["restStood"]}, held {x["restHeld"]}, stood and not held {x["restStoodAndNotHeld"]}; a flinch pose alive {x["flinchAlive"]}; '
          f'{"did not die" if not x["died"] else "died" + (" inside a Freeze" if x["died"]["insideAFreeze"] else "") + ", the hitstop names " + str(x["dying"]["keys"])}' + (f'; blows by word {x["blowsByWord"]}' if 'blowsByWord' in x else ''))
print('sum:', json.dumps(total))
with open(out, 'w', newline='\n') as fh:
    json.dump({'made': 'src/world/bodies/big/dev/ground-rides.py', 'look': look, 'counts': paths, 'sum': total, 'rides': rides}, fh, indent=1)
    fh.write('\n')
print('written', out)
