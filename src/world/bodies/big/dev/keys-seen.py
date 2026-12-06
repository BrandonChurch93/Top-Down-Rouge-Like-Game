"""Which painted keys of a big body a whole fight shows, read from what still.mjs --keys wrote.

    python3 src/world/bodies/big/dev/keys-seen.py out/work/giants/keys-fox/KEYS-fight0-wide.json body-la1-fox-plunder-rider

`still.mjs --replay <ride> --fight <n> --keys whole` plays the fight from its warning to the step no fight stands,
draws every step and keeps, for each, what the rules said and the key the body's code named for the item its
painter was handed (dev.ts, painted: BigBody.poseAt, the call the painter itself makes). This script counts:

  - every key of the part's part.json (the edges left out): in how many steps it was named, how many times it
    came, and the shortest time it stood (a key that stands a step or two is one no player reads);
  - THE KEYS NO STEP OF THE FIGHT NAMED: painted, packed, and not seen in this ride;
  - under each word of the rules, the clips named, so that a flinch laid over a tell, a strike or a recovery
    (game-plan/ENEMIES-bosses.md l.228) stands out;
  - the steps in which the body was not painted (the sink's `now` did not move: he was outside the window);
  - under each word of the rules: the steps it was said, those of them painted, those in which a flinch key was
    named with their share of the painted ones, and (where the record holds the speed the body's code was told)
    those in which he stood, speed 0 (THE FLINCH AT A RIDE, the lead's ruling of Dec 6, 2026, 4:58 AM MT).

It judges nothing and changes nothing: it prints, and writes the same as JSON beside the file it read. One ride is
one ride: a key this ride does not show may be one another ride shows (the opening of a punish the rider never
earns), and the print says so.
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', '..', '..', '..', 'assets-src')
# the rules' words under which the plan lets no flinch key take a key's place (ENEMIES-bosses.md l.228; big.ts)
NO_FLINCH = ('tell', 'strike', 'recovery', 'recover', 'opening', 'entry', 'gored', 'shied', 'spilled')


def clip_of(key):
    cut = key.rfind('-')
    return key[:cut] if cut > 0 and key[cut + 1:].isdigit() else key


def main():
    path, part = sys.argv[1], sys.argv[2]
    f = json.load(open(path))
    frames = [x['name'] for x in json.load(open(os.path.join(SRC, part, 'part.json')))['frames'] if not x['name'].startswith('edge-')]
    rows = f['rows']
    steps = {k: 0 for k in frames}
    came, shortest, run = {}, {}, {}
    words, unpainted, unknown, said = {}, 0, set(), {}
    before = None
    for r in rows:
        painted = r['key'] is not None and (before is None or r['now'] != before)
        before = r['now']
        now = set(r['key'].split(' + ')) if painted else set()
        if not painted:
            unpainted += 1
        for k in now:
            if k not in steps:
                unknown.add(k)
                continue
            steps[k] += 1
            if k not in run:
                came[k] = came.get(k, 0) + 1
            run[k] = run.get(k, 0) + 1
        for k in [k for k in run if k not in now]:
            shortest[k] = min(shortest.get(k, run[k]), run[k])
            del run[k]
        word = r['says'].split(' ')
        phase = word[1] if len(word) > 1 else word[0]
        tally = said.setdefault(phase, {'steps': 0, 'painted': 0, 'flinch': 0, 'stood': 0, 'flinchStood': 0, 'speedKnown': 0, 'held': 0, 'flinchHeld': 0, 'heldKnown': 0})
        tally['steps'] += 1
        if painted:
            hit = any(clip_of(k) == 'flinch' for k in now)
            tally['painted'] += 1
            tally['flinch'] += 1 if hit else 0
            if r.get('speed') is not None:
                tally['speedKnown'] += 1
                tally['stood'] += 1 if r['speed'] <= 0 else 0
                tally['flinchStood'] += 1 if hit and r['speed'] <= 0 else 0
            if r.get('stunned') is not None:
                tally['heldKnown'] += 1
                tally['held'] += 1 if r['stunned'] else 0
                tally['flinchHeld'] += 1 if hit and r['stunned'] else 0
        at = words.setdefault(phase, {})
        for k in now:
            at[clip_of(k)] = at.get(clip_of(k), 0) + 1
    for k in run:
        shortest[k] = min(shortest.get(k, run[k]), run[k])
    never = [k for k in frames if steps[k] == 0]
    flinch = {w: c['flinch'] for w, c in words.items() if w in NO_FLINCH and c.get('flinch')}
    brief = sorted((k for k in frames if steps[k] and shortest[k] <= 2), key=frames.index)
    print(f"{part}: {os.path.basename(f['replay'])}, fight {f['fight']}, {f['window']} window, pack {f['pack']}: {len(rows)} steps from the warning (step {f['warningStep']})"
          f"{' to the step no fight stands' if f['toTheFightsEnd'] else ' to the last step of the ride' if f.get('toTheRidesLastStep') else ', NOT to the fight' + chr(39) + 's end'}; not painted in {unpainted} of them")
    print(f"  keys of part.json (edges left out): {len(frames)}; named in a step: {len(frames) - len(never)}; IN NO STEP: {len(never)}: {', '.join(never) or 'none'}")
    print(f"  keys whose shortest stand was 2 steps or fewer: {', '.join(f'{k} ({shortest[k]})' for k in brief) or 'none'}")
    print(f"  flinch keys under a word that lets none (l.228): {', '.join(f'{w} {n} steps' for w, n in flinch.items()) or 'none'}")
    if unknown:
        print(f"  NAMED AND NOT IN part.json: {', '.join(sorted(unknown))}")
    for w, c in words.items():
        print(f"  {w}: {', '.join(f'{k} {n}' for k, n in sorted(c.items(), key=lambda x: -x[1]))}")
    print('  a flinch key by the word of the rules (steps said; painted; a flinch key named, its share of the painted; he stood, speed 0; a flinch key while he stood):')
    for w, t in said.items():
        share = f"{100 * t['flinch'] / t['painted']:.2f} percent" if t['painted'] else 'none painted'
        stood = f"{t['stood']} of {t['speedKnown']} with a speed told; {t['flinchStood']}" if t['speedKnown'] else 'no speed in the record'
        held = f"; the item said stunned (a Freeze or a stun) in {t['held']} of {t['heldKnown']}, a flinch key in {t['flinchHeld']} of those" if t['heldKnown'] else ''
        print(f"    {w}: {t['steps']}; {t['painted']}; {t['flinch']}, {share}; {stood}{held}")
    out = os.path.splitext(path)[0] + '-seen.json'
    json.dump({'part': part, 'read': os.path.basename(path), 'replay': f['replay'], 'fight': f['fight'], 'window': f['window'], 'pack': f['pack'], 'steps': len(rows),
               'toTheFightsEnd': f['toTheFightsEnd'], 'notPainted': unpainted, 'keys': {k: {'steps': steps[k], 'came': came.get(k, 0), 'shortest': shortest.get(k, 0)} for k in frames},
               'inNoStep': never, 'flinchUnderAWordThatLetsNone': flinch, 'namedAndNotInThePart': sorted(unknown), 'clipsByWord': words, 'flinchByWord': said}, open(out, 'w'), indent=1)
    print(f'  written: {out}')


if __name__ == '__main__':
    main()
