#!/usr/bin/env python3
"""The four views of the first ruled form of the light (the lead's fb40, fb41 and fb42 of Dec 10, 2026): level one of the
first land in each window, ONE state drawn three ways (the game as it is | the first ruled form | the named
fallback), beside SC1, LA1 and FX7-1, the time of a picture under each; and, where a second folder of stills made
with --look is given, the same state with the two picks of this seat that wait for the lead's word.

  python3 tests/world/light/dev/ruled-sheet.py <the stills' folder of light-still.mjs> <the references' folder> \\
      [--picks <a second stills' folder, made with --look tests/world/light/dev/ruled-form-with-the-two-picks.json>] [--late]

--late: the stills are of a state late in a level (a stored ride played far): the pages say so in their names, and
the record is ruled-form-late.json, so that the sheet of the early state stays beside it.

It lays what light-still.mjs wrote; of its own it reads only how many px of a window the picks move. The pages go
to tests/world/light/proof/ as JPEG under 3 MB each, with their record ruled-form.json.
"""
import json, os, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, fit, about, ms, COL, OUT, NAMES, REFS  # noqa: E402

MODES = (('today', 'THE GAME AS IT IS (no light)'), ('light', 'THE FIRST RULED FORM: the light, the white grade, the coded shadows of the third way laid paler where bodies stand together, the bodies near a weapon lit'),
         ('fallback', 'THE NAMED FALLBACK (kit/03-METHOD.md l.154): no light map, the grade and the coded shadows alone'))


def words(look):
    s = look['shadow']
    return (f"THE LOOK (src/core/look/index.ts, LA1; every figure a PICK): ambient {look['ambient']}, grade {look['grade']} (the lead's fb40, a); a live weapon's light: colour {look['weapon']['colour']}, "
            f"reach {look['weapon']['reachL']} L, gain {look['weapon']['gain']}; " + (f"a gem's: reach {look['gem']['reachL']} L, gain {look['gem']['gain']}" if look['gem']['gain'] else "a gem gives no light on this land (fb42, b, a working pick)") + f"; all lights together at most {look['most']}; "
            f"of the light above white {look['glow']} laid back on the floor as glow under the plan's weapon_ground_alpha_max, and the same once more on the bodies near a weapon (fb40, a); "
            f"the coded shadow of the third way (fb41, A WORKING PICK, NOT APPROVED): a thrown oval, half length {s['longR']}, half width {s['wideR']} of the body's radius, its middle {s['offR']} away, "
            f"{s['ofContact']} of the plan's contact shadow; a pool at the foot, {s['pool']['wideR']} by {s['pool']['deepR']}, {s['pool']['ofContact']} of it"
            + (f"; bodies that stand together lay their shadows paler, reach {s['together']['reachR']} of the body's radius (the crowd's cure, fb42, a: YES, into the look of Land 1; rule 22 of the light's tests)" if s.get('together') else '') + '.')


def centre(win, w, h):
    lit = win['stills']['light']['facts']
    v, gb = win['stills']['light']['view'], lit.get('glowBox')
    if not gb: return w // 2, h // 2
    return (round((lit['x0'] + (gb['c0'] + (gb['cols'] - 1) / 2) * lit['cellL'] - v['x']) * v['pxPerL'] + w / 2),
            round((lit['y0'] + (gb['r0'] + (gb['rows'] - 1) / 2) * lit['cellL'] - v['y']) * v['pxPerL'] + h / 2))


def main():
    argv = sys.argv[1:]
    picks = None
    if '--picks' in argv:
        i = argv.index('--picks'); picks = argv[i + 1]; del argv[i:i + 2]
    late = '--late' in argv
    if late: argv.remove('--late')
    form = 'the first ruled form late in a level' if late else 'the first ruled form'
    stills, refs = argv[0], argv[1]
    facts = json.load(open(os.path.join(stills, 'FACTS.json')))
    pf = json.load(open(os.path.join(picks, 'FACTS.json'))) if picks else None
    os.makedirs(OUT, exist_ok=True)
    record = {'made': 'python3 tests/world/light/dev/ruled-sheet.py ' + ' '.join(sys.argv[1:]), 'stills': facts['made'], 'picksStills': pf['made'] if pf else None, 'browser': facts['browser'],
              'drawing': facts['drawing'], 'seed': facts['seed'], 'holdS': facts['holdS'], 'ride': facts.get('ride'), 'toStep': facts.get('toStep'), 'look': facts['look'],
              'picksLook': pf['look'] if pf else None, 'windows': {}, 'pages': []}
    ref = [(label, Image.open(os.path.join(refs, f)).convert('RGB')) for f, label in REFS]
    for name, win in facts['windows'].items():
        w, h = win['width'], win['height']
        ims = {m: Image.open(os.path.join(stills, win['stills'][m]['file'])).convert('RGB') for m, _ in MODES}
        lit = win['stills']['light']['facts']
        held = win['held']
        where = (f"the stored ride {facts['ride']} played as stored to its step {facts['toStep']}, tick {held['tick']}" if facts.get('ride')
                 else f"seed {facts['seed']}, the knight held still {facts['holdS']} s of the rules' clock, tick {held['tick']}")
        p = Page(f"Dusk Knight, working: the light and the grade, {form}. Level one of the first land, {NAMES.get(name, name)}, {w}x{h}")
        p.text(f"A WORKING PICK, NOT APPROVED: what Brandon has not seen is not approved. ONE state of a run of the real rules ({where}; {held['enemies']} enemies, {held['gems']} gems; "
               f"live: {', '.join(held['shapes']) or 'no shape'}), drawn three ways on the build's own scene and render path. R2 by {win['r2']} (the scene builder's head is not under main). "
               f"The packs are this disk's own cut of the sources. The light of this picture: {lit['lights']} lights, {lit['shadows']} coded shadows, a table of {lit['cols']} by {lit['rows']} cells.")
        p.text(words(facts['look']))
        p.text("WHERE A PLAYER SEES IT (fb40, c): in every level of the first land, from the first step: under every body its shadow thrown down and to the right and a pool at its foot; "
               "about the knight, while a weapon of his is live, the ground and the bodies near it a little warmer and brighter. Marks, enemy shots, bars and the outline pair are laid after it and not changed by it.")
        p.y += 8
        p.row([(label, fit(ims[m]), ms(win['cost'], m)) for m, label in MODES])
        cx, cy = centre(win, w, h)
        p.row([('The same, about the middle of the light, one px of the game for one px of the page', about(ims[m], cx, cy, COL, 520), []) for m, _ in MODES])
        rec = {'size': [w, h], 'held': held, 'r2': win['r2'], 'cost': {m: {k: v for k, v in c.items() if k not in ('ms', 'beginMs')} for m, c in win['cost'].items()},
               'todayAgainSame': win['todayAgainSame'], 'light': lit, 'sha256': {m: win['stills'][m]['sha256'] for m, _ in MODES}}
        if pf and name in pf['windows']:
            pw = pf['windows'][name]
            b = Image.open(os.path.join(picks, pw['stills']['light']['file'])).convert('RGB')
            a = np.asarray(ims['light']).astype(int); bb = np.asarray(b).astype(int)
            moved = int((a != bb).any(2).sum()); darker = int(((bb - a).min(2) < 0).sum()); brighter = int(((bb - a).max(2) > 0).sum())
            plit = pw['stills']['light']['facts']
            rec['picks'] = {'pxMoved': moved, 'pxDarker': darker, 'pxBrighter': brighter, 'ofPx': w * h, 'light': plit,
                            'cost': {m: {k: v for k, v in c.items() if k not in ('ms', 'beginMs')} for m, c in pw['cost'].items()}, 'sha256': pw['stills']['light']['sha256']}
            p.text("THE SAME STATE WITH THE TWO PICKS OF THIS SEAT THAT WAIT FOR THE LEAD'S WORD (not in the look): bodies that stand together lay their shadows paler, so that a horde's ground is not one dark "
                   "mass (rule 19 of the light's tests); and on a day land a gem gives no light (late in a level hundreds lie, and their halos lay a pale veil over the ground).", 17, True)
            p.row([('THE FIRST RULED FORM, as above', about(ims['light'], cx, cy, COL, 520), ms(win['cost'], 'light')),
                   ('WITH THE TWO PICKS', about(b, cx, cy, COL, 520), ms(pw['cost'], 'light') + [f"MEASURED on the two stills: {moved:,} of {w * h:,} px differ ({brighter:,} brighter, {darker:,} darker); {plit['lights']} lights, {plit['shadows']} coded shadows."]),
                   ('THE GAME AS IT IS', about(ims['today'], cx, cy, COL, 520), ms(win['cost'], 'today'))])
        p.row([(label, fit(im), []) for label, im in ref])
        record['windows'][name] = rec
        p.save(f'Dusk Knight - Working - the light and the grade, {form}, {NAMES.get(name, name)}', record)
    with open(os.path.join(OUT, 'ruled-form-late.json' if late else 'ruled-form.json'), 'w') as f:
        json.dump(record, f, indent=1); f.write('\n')


if __name__ == '__main__':
    main()
