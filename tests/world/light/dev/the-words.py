#!/usr/bin/env python3
"""THE MAKER OF tests/world/light/the-words.json AND OF ITS TWO RECORDS IN proof/ (the keeper's LOT SN (2) of
Dec 12, 2026, row O2983: the Bridge at the player's three words of flashing, by the one method).

It rides nothing and counts nothing anew: it copies the record of the tool's `measure` and the record of
flash-places.py from the tool's folder of runs, byte for byte, under their names in proof/, and writes down what
they read of each word. Every figure of the-words.json is read from those two records and from the-offer.json
(the bar, the stretch, the tool's rev); none is typed here. tests/world/light/flash-words.test.ts counts them again.

  python3 tests/world/light/dev/the-words.py --folder out/work/flash/guide-offer-la1-5-wide-37876-48c7d920 \\
      --level LA1.5 --tree "<the head the runs were drawn on, in words>" --when "<when, in words>"

BEFORE IT, each alone (a way's pictures fill a gigabyte: one way at a time, removed after the tool's reduce), for
the word reduced and then off, <N> the folder's name without `guide-`:
  node tests/world/light/dev/light-film.mjs --ride <the stretch's ride> --from <first step> --steps 180 \\
      --window wide --ways today --flashing <word> --share 0 --png --out out/work/light/png-flashing
  python3 <tool> reduce --pictures out/work/light/png-flashing/today --folder guide-<N> --window wide \\
      --word <word> --share 0
  cp out/work/light/png-flashing/FACTS.json <the tool's tree>/guide-<N>/FACTS-<word>.json
then, the run `nolight` of the same stretch standing in the folder (ride-the-offer.mjs lays it):
  python3 <tool> measure --folder guide-<N> --window wide --words nolight,reduced,off \\
      --record guide-<N>/record-wide-of-the-words.json
  python3 tests/world/light/dev/flash-places.py --tool <tool> --rev <its rev> --folder <the folder> --window wide \\
      --without nolight --with reduced,off --blocks <the bar's block> --record <the folder>/places-wide-of-the-words.json
"""
import argparse
import hashlib
import json
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
ROOT = HERE.parent.parent.parent
a = argparse.ArgumentParser()
a.add_argument('--folder', required=True, help="the tool's folder of runs of the stretch, from the repo's root")
a.add_argument('--level', required=True, help='the level of the stretch, as the-offer.json names it')
a.add_argument('--tree', required=True, help='the tree the runs were drawn on, in words')
a.add_argument('--when', required=True, help='when and how they were ridden, in words')
a = a.parse_args()

folder = ROOT / a.folder
offer = json.loads((HERE / 'the-offer.json').read_text())
stretches = [s for s in offer['stretches'] if s['level'] == a.level]
if len(stretches) != 1:
    raise SystemExit(f'the words: the-offer.json names {len(stretches)} stretches of {a.level}, one is needed')
s = stretches[0]
if hashlib.sha256((ROOT / s['ride']).read_bytes()).hexdigest() != s['rideSha256']:
    raise SystemExit(f"the words: {s['ride']} is not the ride the stretch was measured on")

tail = s['record'].split(', ', 1)[1]
rec, pla = f"flash-guide of the player's words of flashing, {tail}", f"places of flashes of the player's words of flashing, {tail}"
shutil.copyfile(folder / f"record-{s['window']}-of-the-words.json", HERE / 'proof' / rec)
shutil.copyfile(folder / f"places-{s['window']}-of-the-words.json", HERE / 'proof' / pla)
r, p = json.loads((HERE / 'proof' / rec).read_text()), json.loads((HERE / 'proof' / pla).read_text())

safe, key, bar = r['terms']['safeAreaCssPx2'], f"{offer['bar']['blockCssPx']} css px", offer['bar']['atMostOfTheGuidesBar']
# the game's word of flashing, and the name of its run in the record: the setting's own start is the offer's `without`
runs = {'on': offer['without'], 'reduced': 'reduced', 'off': 'off'}
at, own = {}, {}
for word, run in runs.items():
    x = r['words'][run]
    px = x['atCoarserBlocks'][key]['withinOneField_px'] / x['deviceScale'] ** 2
    px = int(px) if px == int(px) else px
    e = {'inOneFieldCssPx2': px, 'ofTheGuidesSafeArea': float(f'{px / safe:.3f}'), 'atMostTheLeadsBar': px / safe <= bar}
    c = p['atBlocks'][key]
    if word == 'on':
        e['places'] = c['without']['places']
    else:
        e.update(places=c['with'][run]['places'], gone=c['with'][run]['gone'], new=c['with'][run]['new'])
    e['overByTheMoment'] = x['byTheMoment']['over']
    at[word] = e
    own[word] = {'inOneFieldCssPx2': x['byThePlace']['thatWithinOneField_cssPx2'], 'ofTheGuidesSafeArea': x['byThePlace']['shareOfTheSafeArea']}
facts = {w: json.loads((folder / f'FACTS-{w}.json').read_text()) for w in ('reduced', 'off')}
new = {run: [{'row': n['row'], 'col': n['col'], 'mostFlashesInASecond': n['mostFlashesInASecond'], 'transitionsWithout': len(n['transitionsAtPictures']['without']),
              'transitionsWithTheWord': len(n['transitionsAtPictures']['with'])} for n in p['atBlocks'][key]['with'][run]['theNewPlaces']] for run in ('reduced', 'off')}
out = {
    'line': "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.",
    'what': "The Bridge at the player's three words of flashing (game-plan/GAME-PLAN-settings.md l.36), measured by the one method (the effects painter's tool; the lead's fb48) on the stretch of the floors' offer, the game as it is on main with NO light pass. The keeper's LOT SN (2) of Dec 12, 2026, row O2983. Read by tests/world/light/flash-words.test.ts, which counts every figure here anew from the two records in proof/. One level, one window, one stretch: no figure here is of any other. No light is offered and none is laid (the lead's fb71).",
    'madeBy': 'tests/world/light/dev/the-words.py (its head says the commands before it); no figure typed by hand',
    'row': 'O2983',
    'level': s['level'], 'ride': s['ride'], 'rideSha256': s['rideSha256'], 'rideGitBlob': s['rideGitBlob'], 'steps': s['steps'], 'window': s['window'],
    'record': rec, 'places': pla,
    'runs': runs,
    'riddenWith': {
        'tool': offer['riddenWith']['tool'],
        'on': "the offer's own run of this stretch (out/work/flash, ridden Dec 11, 2026 for row O2858; the record of the offer in proof/ reads the same figure)",
        'reduced': facts['reduced']['made'], 'off': facts['off']['made'],
        'theSceneTook': {w: facts[w].get('sceneTook') for w in facts},
        'when': a.when,
        'tree': a.tree,
    },
    'atTheBarsBlock': at, 'atTheToolsBlock': own,
    'theNewPlaceUnderAWord': {
        'read': "ONE block of the bar's size is over the guide's three flashes in a second under a word and not at the setting's start; STATED from the places record (a probe of this seat around the tool's own functions). The block's count of transitions is said for both; whose paint it is was NOT READ.",
        'atTheBarsBlock': new,
    },
    'notMeasured': ['any other level, window or stretch at Reduced or Off', "LA1.1's stretch at Reduced or Off (at On every way read no place at the bar's block there)", 'the light (none is laid)', 'what the eye sees: no picture of these runs was looked at'],
}
(HERE / 'the-words.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'the words: wrote tests/world/light/the-words.json and the two records in proof/: {json.dumps(at)}')
