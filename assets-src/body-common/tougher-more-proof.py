#!/usr/bin/env python3
"""A TOUGHER BODY THROUGH ITS STATES, LATER LEVELS AND ANOTHER SEED: the record, counts alone, no sheet (the mapper's
row O1995, by its owner's words: "The iPad and the sideways phone; levels after LA1.6; another seed").

Reads every run src/world/bodies/dev/tougher-states.mjs wrote under out/work/bodies/tougher-more/<run>/ with
`--levels <n,n> --counts` (and `--seed <n>` for another seed): levels of land 1 played by the rules in the bodies' page
with the game's own lines; from the first tick a level held a regular with a further picture the scene was asked its
list on every tick under the player's Flashing on, reduced and off, and every draw of such a body was noted by the
word of its body (Enemy.tougher) and the state its item says, with the `picture` it carried and the part of every
frame laid. No still is cut and no sheet is laid: the sheets of these states are tougher-states-proof.py's.

The script STOPS, and writes nothing, where
  - no run stands, a run was not made on a clean tree, or the runs are not of one tree, ride, starter and page,
  - a draw went wrong: a body with the word carried another picture than the further or laid a frame of the first
    part, or one without the word carried a picture or laid a frame of the further part,
  - a body that should have been drawn laid nothing, or a dead body whose own death is spent laid a frame,
  - a draw's item named a body whose word the page did not know,
  - a level before the setting `tier2_from_level` drew a body with the word, or a level from it on drew none.

Writes assets-src/body-common/proof/tougher-more.json (tests/world/bodies/tougher-more.test.ts holds it).

  python3 assets-src/body-common/tougher-more-proof.py
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'tougher-more')
PROOF = os.path.join(HERE, 'proof')
RECORD = 'tougher-more.json'
FLASHINGS = ['on', 'reduced', 'off']
TAGS = ['flash', 'hit', 'held', 'heldFlash', 'dying', 'dyingHeld', 'spent', 'leaving', 'other']
# what the runs must be at one in: the record says each once
ONE = ('tree', 'ride', 'starter', 'within', 'stepHz', 'tier2FromLevel', 'landLevels', 'browser', 'drawing', 'page', 'word', 'flashings', 'keptAlive')


def stop(why):
    sys.exit(f'STOPPED, nothing written: {why}')


def cells(where, look, n, word):
    """One look's bodies of one word in one level: every cell gated, and kept for the record."""
    mine, other = (n['further'], n['first']) if word == 'tougher' else (n['first'], n['further'])
    picture = str(n['picture']) if word == 'tougher' else 'none'
    out, draws = {}, 0
    for flashing in FLASHINGS:
        out[flashing] = {}
        for tag in TAGS:
            t = n['said'][flashing][word][tag]
            at = f"{where}: {look} {'with' if word == 'tougher' else 'without'} the word, Flashing {flashing}, {tag}"
            if t['wrong'] or t['parts'].get(other, 0):
                stop(f"{at}: {t['wrong']} of {t['draws']} draw(s) went wrong, frames by part {t['parts']}, pictures {t['pictures']}")
            if t['draws'] and list(t['pictures']) != [picture]:
                stop(f"{at}: pictures {t['pictures']}: {picture} alone was awaited")
            if tag == 'spent':
                if t['nothing'] != t['draws'] or t['parts']:
                    stop(f"{at}: {t['draws'] - t['nothing']} of {t['draws']} draw(s) laid a frame, by part {t['parts']}: a body whose own death is spent lays nothing")
            elif t['nothing']:
                stop(f"{at}: {t['nothing']} of {t['draws']} draw(s) laid no frame of either part: a body that should have been drawn was not")
            elif t['draws'] and not t['parts'].get(mine, 0):
                stop(f"{at}: {t['draws']} draw(s) and no frame of {mine}")
            draws += t['draws']
            out[flashing][tag] = {k: t[k] for k in ('draws', 'bodies', 'wrong', 'nothing', 'pictures', 'parts')}
    return out, draws


def run(name):
    path = os.path.join(OUT, name, 'TOUGHER-STATES.json')
    said = json.load(open(path))
    if 'no uncommitted file' not in said['tree']:
        stop(f"{name}: the run is not of a clean tree: {said['tree']}")
    if said['word'] != 'Enemy.tougher' or said['flashings'] != FLASHINGS or said['stills'] is not False:
        stop(f"{name}: the run is of the word {said.get('word')}, the Flashings {said.get('flashings')}, stills {said.get('stills')}: --counts was awaited")
    levels = []
    for lv in said['levels']:
        number = int(lv['level'].split('.')[1])
        where = f"{name} {lv['level']}"
        looks, with_word = {}, 0
        for look, n in lv['said'].items():
            if n['unknown']:
                stop(f"{where}: {look}: {n['unknown']} draw(s) of a body whose word the page did not know")
            plain, p = cells(where, look, n, 'plain')
            tougher, t = cells(where, look, n, 'tougher')
            with_word += t
            looks[look] = {'first': n['first'], 'further': n['further'], 'picture': n['picture'], 'unknown': n['unknown'], 'draws': {'plain': p, 'tougher': t}, 'plain': plain, 'tougher': tougher}
        if not looks:
            stop(f"{where}: the page named no regular with a further picture")
        if number < said['tier2FromLevel'] and with_word:
            stop(f"{where}: {with_word} draw(s) of a body with the word in a level before the setting's")
        if number >= said['tier2FromLevel'] and not with_word:
            stop(f"{where}: no draw of a body with the word in a level from the setting's on")
        levels.append({'level': lv['level'], 'number': number, 'watchedFrom': lv['watchedFrom'], 'watchedTicks': lv['watchedTicks'], 'rideStoodAtTick': lv['rideStoodAtTick'], 'runEnded': lv['runEnded'], 'looks': looks})
        print(f"MEASURED {where}: " + '; '.join(f"{look}: {l['draws']['plain']} draws without the word, {l['draws']['tougher']} with it, spent {sum(l[w][f]['spent']['draws'] for w in ('plain', 'tougher') for f in FLASHINGS)}" for look, l in looks.items()))
    return said, {'run': name, 'window': said['window'], 'width': said['width'], 'height': said['height'], 'capRow': said['capRow'], 'seed': said['seed'], 'levels': levels}


def main():
    names = sorted(d for d in (os.listdir(OUT) if os.path.isdir(OUT) else []) if os.path.exists(os.path.join(OUT, d, 'TOUGHER-STATES.json')))
    if not names:
        stop(f"no run stands under {os.path.relpath(OUT, ROOT)}: node src/world/bodies/dev/tougher-states.mjs --levels <n,n> --counts --out out/work/bodies/tougher-more/<run>")
    got = [run(name) for name in names]
    saids = [g[0] for g in got]
    for k in ONE:
        if len({json.dumps(s[k]) for s in saids}) != 1:
            stop(f"the runs are not of one {k}: {[s[k] for s in saids]}")
    said = saids[0]
    record = {**{k: said[k] for k in ONE}, 'runs': [g[1] for g in got],
              'draws': sum(l['draws'][w] for g in got for lv in g[1]['levels'] for l in lv['looks'].values() for w in ('plain', 'tougher')),
              'spent': sum(l[w][f]['spent']['draws'] for g in got for lv in g[1]['levels'] for l in lv['looks'].values() for w in ('plain', 'tougher') for f in FLASHINGS),
              'wrong': 0, 'unknown': 0}
    os.makedirs(PROOF, exist_ok=True)
    json.dump(record, open(os.path.join(PROOF, RECORD), 'w'), indent=1)
    open(os.path.join(PROOF, RECORD), 'a').write('\n')
    print(f"WROTE {RECORD}: {len(got)} run(s), {record['draws']} draws, {record['spent']} of spent bodies")


if __name__ == '__main__':
    main()
