#!/usr/bin/env python3
"""Plan-file edits for the bodies rulings LR-B1 to LR-B20 (Round 7 second pass, Nov 30, 2026).

usage:  python3 apply.py --root <repo root>

Every edit is an exact old-to-new replacement. The old text must be found exactly once in its
file, or the script stops and prints the file and the text. If the new text is already there it
prints `already applied` and goes on (for a pointer in LEAD-RULINGS.md the test is the pointer's own words, so a
pointer another script puts on the same row does not make this one run twice). One line is printed per edit.
Nothing is written unless every edit was found.

Files it edits: game-plan/ENEMIES-elites.md, game-plan/ENEMIES-bosses.md, game-plan/ENEMIES-lords.md,
game-plan/boss-cards/LA7-gloaming-glade.md, references/SHEETS-PLAN.md, and in
game-plan/LEAD-RULINGS.md only a pointer at the start of the cell of an older ruling
(LR104, LR170, LR183, LR184, LR191, LR194, LR201). It edits no caption or size table.
It never touches LR222 to LR230, adds no rows, and never touches references/ROUND6-ENTRIES.json,
references/ROUND6-*.md, prompts/08-round-6-the-fixes.md or research/round6/.
"""
import argparse, os, sys

EL = 'game-plan/ENEMIES-elites.md'
BO = 'game-plan/ENEMIES-bosses.md'
LO = 'game-plan/ENEMIES-lords.md'
LA7 = 'game-plan/boss-cards/LA7-gloaming-glade.md'
LA2 = 'game-plan/boss-cards/LA2-blackwood-weald.md'
LR = 'game-plan/LEAD-RULINGS.md'
SP = 'references/SHEETS-PLAN.md'

S_OLD = ('Once drawn it must pass `research/round6/tools/veteran_check.py PLAIN VETERAN --line 0.035` '
         'against the plain form (largest added piece at least 0.035 of the plain area).')
def s_new(replace=False):
    rep = ' --replace BOX` (BOX is drawn round the old head)' if replace else '`'
    return ('It is made by code on the untouched Round 5 veteran (LR-B19) and must pass '
            '`research/round7/reports/faults_bodies_c/veteran_check_v2.py PLAIN VETERAN --frame ROUND5_VETERAN' + rep +
            ' (LR-B1: added pieces together at least 0.035 of the plain area, at most 0.02 of the Round 5 veteran lost; '
            'the part is sized on a by-code dummy to read 0.045 or more).')

EDITS = []
def ed(name, path, old, new, marker=None):
    # marker: the text whose presence means the edit is already there (the new text unless given)
    EDITS.append((name, path, old, new, marker or new))
def vet(name, old_part, new_part, replace=False):
    ed(name, EL, old_part + ' ' + S_OLD, new_part + ' ' + s_new(replace))

# ---- ENEMIES-elites.md: the general paragraph and the 14 veteran lines of the Round 6 entries ----
ed('elites general: body size and made by code (LR-B1, LR-B19)', EL,
   "never a second behaviour on the elite's other move card.",
   "never a second behaviour on the elite's other move card. A veteran's body is the size of its plain elite in L; "
   "the added part lies outside that size, and the body is never shrunk to fit a box (LR-B19). A veteran picture is made by code: "
   "the Round 5 veteran cut-out kept pixel for pixel, the part cut from a later take or painted alone and laid at the size a by-code dummy proves, "
   "under the body where it rises from behind it and over it where it replaces an end (LR-B19). A replaced head is replaced, not laid over the old one: "
   "the staff is drawn longer and the new head stands on its top, clear above the figure. The elite's 1.35 L is then read on the box of the untouched Round 5 veteran, "
   "saved beside the tile; the longer staff and the new head stand outside it, and the whole figure's height is printed in L (LR-B1).")
vet('EN144-1 chain: test line', '(Cross-Snap is a second chain lane).', '(Cross-Snap is a second chain lane).')
vet('EN144-2 spikes: 0.20 L, roots 0.10 L',
    'rising at least 0.15 L above the plain back line (Fourth Snapping Lunge: one more strike).',
    'each rising at least 0.20 L above the plain back line on a root at least 0.10 L wide (Fourth Snapping Lunge: one more strike).')
vet('EN144-3 forks: roots 0.08 L, stones stay crimson',
    'each fork at least 0.15 L long and standing clear of the plain outline; the wands keep their plain length (Double-X Volley: wider twin origins).',
    'each fork at least 0.15 L long past the hex stone on a root at least 0.08 L wide and standing clear of the plain outline; the wands keep their plain length and the hex stones stay crimson as on the plain card (Double-X Volley: wider twin origins).')
vet('EN144-4 crossbar: test line', '(Three-Ring Snare: a third ring).', '(Three-Ring Snare: a third ring).')
vet('EN145-1 horn: 0.35 L, root 0.14 L',
    'about 0.25 L long (Turnback Lance: it charges back).',
    'at least 0.35 L long past the shell edge on a root at least 0.14 L wide (Turnback Lance: it charges back).')
vet('EN145-2 star: 0.40 L on a staff 0.15 L longer',
    'each arm at least 0.20 L, wider than the plain sunburst (Four-Way Solar Cross); the palm orb of EN24-2 comes back in the danger colour as on the plain card.',
    "the star 0.40 L across (not under 0.35 L, not over 0.45 L), standing on a staff drawn 0.15 L longer than the Round 5 veteran's, clear above the figure; the old sunburst head goes (Four-Way Solar Cross); the palm orb of EN24-2 comes back in the danger colour as on the plain card.",
    replace=True)
vet('EN145-3 shards: roots 0.10 L',
    'the tallest at least 0.25 L above the head (five splinters instead of three).',
    'the tallest at least 0.25 L above the head, each on a root at least 0.10 L wide (five splinters instead of three).')
vet('EN145-4 crescents: 0.30 L on a staff 0.10 L longer',
    'about 0.30 L across, the upper one turned against the lower (Staggered Twin-Wave: two waves).',
    "each 0.30 L across (not under 0.30 L, not over 0.35 L), the upper one turned against the lower, standing on a staff drawn 0.10 L longer than the Round 5 veteran's, clear of the body; the old staff head goes; the fan of crimson crystal shards stays as on the plain card (Staggered Twin-Wave: two waves).",
    replace=True)
vet('EN145-5 chimneys: roots 0.12 L',
    'rising at least 0.25 L above the helm, an ember-orange glow in the cracks, which must pass `research/round6/tools/danger_check.py` with no excluded box (Ashen Finality: he bursts on death).',
    'rising at least 0.25 L above the helm, each on a root at least 0.12 L wide, an ember-orange glow in the cracks, which must pass `research/round6/tools/danger_check.py` with no excluded box (Ashen Finality: he bursts on death).')
vet('EN145-6 halo: test line', 'its spokes echoing the radial-spoke Cinder Burst ring.', 'its spokes echoing the radial-spoke Cinder Burst ring.')
vet('EN146-1 chain loops: test line', '(Inward Chain Snap: he reels the chains in).', '(Inward Chain Snap: he reels the chains in).')
vet('EN146-2 hoop: test line', '(Closing Rim Echo: a second, outer ring).', '(Closing Rim Echo: a second, outer ring).')
vet('EN146-3 eight-point head: 0.45 L on a staff 0.15 L longer',
    'making an eight-point head at least 0.25 L across (Star-Turn: a 45-degree follow-up); the gold ground ring of EN38-1 comes back.',
    "making an eight-point head 0.45 L across (not under 0.40 L, not over 0.50 L) on a staff drawn 0.15 L longer than the Round 5 veteran's, its points standing clear of the helm's horns (Star-Turn: a 45-degree follow-up); the gold ground ring of EN38-1 comes back.",
    replace=True)
vet('EN146-4 bell: on a short arm, 0.30 L (LR-B7)',
    'a second chime bell hung below the first on the chime-staff, at least 0.20 L across, hanging clear of the plain outline; the triple halo stays as on the plain form (Harmonic Echo-Ring: the staff tolls twice).',
    'a second chime bell hung from a short arm at the head of the chime-staff, beside the first, over open air, at least 0.30 L across (LR-B7); the triple halo stays as on the plain form (Harmonic Echo-Ring: the staff tolls twice).')

# ---- ENEMIES-bosses.md ----
ed('bosses: the core is scaled by code, the figure is written as drawn (LR-B5)', BO,
   'never shrink the core body inside a fixed box (PROPOSAL).',
   'never shrink the core body inside a fixed box (PROPOSAL). The core is one box marked on the cut-out (head to rump or tail root; no wings, tail, crest or cargo), '
   'saved beside the tile, and scaled by code to its size: `1.60 L` (`1.50 L` to `1.70 L`) for the eight Skylords. The whole figure\'s longest side is printed in L and written on the card as drawn; '
   '`2.40 L` is the size of a Skylord with wings swept or half folded and is not a gate, and a Skylord drawn with wings spread is not shrunk to fit it. Wingspan is never measured on a side or three-quarter picture. '
   'Marks on a Skylord\'s strips are laid from the core\'s scale (LR-S14). Each land\'s contact board at game size shows the Skylord beside its lord, and the lead looks at that board before the size is called final (LR-B5, PROPOSAL).')
ed('bosses value tests: a prop the card paints dark is left out (LR-B12)', BO,
   '`camo_de12_pct` is the share of body pixels within CIELAB colour difference 12 of the floor under them.',
   '`camo_de12_pct` is the share of body pixels within CIELAB colour difference 12 of the floor under them. A carried prop that the card itself names in a dark or floor-like colour is left out of that share and of the grey level measured with it, '
   'by a marked box saved beside the tile; nothing else is left out (LR-B12).')

# ---- LA2 card: the Owl's bars (LR-B12) ----
ed('LA2 card: the Owl is barred in pale silver-grey, not charcoal (LR-B12)', LA2,
   'Broad moon-pale silver-and-charcoal barred owl (',
   'Broad moon-pale silver owl with pale silver-grey barring and no dark bars on the feathers (LR-B12; ')

# ---- ENEMIES-lords.md ----
ed('lords phase outlines: which picture a phase is tested against (LR-B3)', LO,
   '(the overlap is rounded to two places before the test).',
   '(the overlap is rounded to two places before the test). A phase is tested against the shown take of the other phase from the same round where that phase has an entry in the round, '
   'and against the earlier round\'s tile only where it has none; the pair of phase II and phase III is measured once, on the two shown takes, after both are drawn (LR-B3).')

# ---- LA7 card: the Boggart's slab ----
ed('LA7 card: the slab is one prop (LR-B16)', LA7,
   "Its club is a broad grey standing slab as tall as the Boggart's chest, its spiral face 1.5 L across, about 0.4 L thick. The face carries the double spiral, and the slab tapers to a narrow end wrapped in silver birch root for the grip.",
   "Its club is a broad grey standing slab as tall as the Boggart's chest. The slab is one prop (LR-B16), the same on the plain Boggart, on the stronger form and on the Standing Stone strip: "
   "a box 1.50 L long, 1.00 L tall and 0.40 L thick, the two spirals on one 1.50 L by 1.00 L face, and a grip wrapped in silver birch root on one short end, outside the 1.50 L. "
   "It is painted once, alone, and placed by code at this size.")

# ---- SHEETS-PLAN.md section 11 ----
ed('SHEETS-PLAN section 11: a tile waits on a faulted plain (LR-B9)', SP,
   'A plain body before its stronger form, its tougher form and its veteran trim;',
   'A plain body before its stronger form, its tougher form and its veteran trim (a tile whose `Drawn after` tile is shown with a fault is not drawn: it reads `waits on` that tile and carries no fault of its own, LR-B9);')
ed('SHEETS-PLAN section 11: what the better take is (LR-B11)', SP,
   'uses the better take, named as such.',
   'uses the better take, named as such. The better take, for every kind of picture (LR-B11): first, a take that changes something the Keep line names and the Change did not ask for is not shown while another take keeps it; '
   'then the take nearest the line on the entry\'s first numeric test; inside the tool\'s tie band, the later take. A part that code lays afterwards (ground shadow, string, rim) never counts against a take.')

# ---- LEAD-RULINGS.md: pointers at the start of older rulings' cells only ----
def ptr(lr_head, text):
    ed('pointer on ' + lr_head.split(' | ')[0].strip('| '), LR, lr_head, lr_head + text + ' ', marker=text)
ptr('| LR104 | Round 6: what is drawn, in what order, and what waits | ',
    '(Read with LR-B9 and LR-B11 of Nov 30, 2026: a tile whose Drawn after tile is shown with a fault waits and carries no fault; the shown take is the one that keeps what Keep names, then the one nearest the line.)')
ptr('| LR170 | Cap-Blight Toadstool | ',
    '(Read with LR-B17 of Nov 30, 2026: the root basket is darkened by code by one stated factor and never stretched; the tougher form waits on the plain.)')
ptr('| LR183 | Lords, phase pictures | ',
    '(Read with LR-B3 of Nov 30, 2026: a phase is tested against the shown take of the other phase from the same round; the pair is measured once.)')
ptr('| LR184 | Danger colour on bodies | ',
    "(Read with LR-B8 of Nov 30, 2026: a body prompt's colour sentence names the card's danger source; the test leaves its box out and counts inside it.)")
ptr('| LR191 | Bosses and giants (`ENEMIES-bosses.md` section 2; `LA2` to `LA6` cards) | ',
    "(Read with LR-B5 of Nov 30, 2026: a Skylord's marked core is scaled by code to 1.60 L and the whole figure is written as drawn; 2.40 L is not a gate.)")
ptr('| LR194 | Frostpeak Pass and dark-floor boss contrast (`LA5-frostpeak-pass.md`, `LA2`, `LA3`) | ',
    '(Read with LR-B12 of Nov 30, 2026: a carried prop the card names dark is left out of the camouflage share and the grey level, by a marked box; nothing else is left out.)')
ptr('| LR201 | Veteran trim, the one part | ',
    '(Read with LR-B1, LR-B7 and LR-B19 of Nov 30, 2026: the test is version 2, frame held, added pieces summed and at most 0.02 of the Round 5 veteran lost, in place of the largest single piece and `adds more outline than it loses`; a veteran is made by code on the untouched Round 5 veteran; the bell hangs from a short arm.)')

ALLOWED = (EL, BO, LO, LA7, LA2, LR, SP)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    root = ap.parse_args().root
    texts = {}
    done = already = 0
    for name, path, old, new, marker in EDITS:
        assert path in ALLOWED and old != new
        full = os.path.join(root, path)
        if path not in texts:
            if not os.path.isfile(full):
                sys.exit('STOP: file not found: ' + full)
            texts[path] = open(full, encoding='utf-8').read()
        t = texts[path]
        if marker in t:
            print('already applied | %s | %s' % (path, name)); already += 1; continue
        n = t.count(old)
        if n != 1:
            sys.exit('STOP: old text found %d times (must be exactly once)\nfile: %s\nedit: %s\ntext: %s\nNothing was written.' % (n, full, name, old))
        texts[path] = t.replace(old, new)
        print('edited | %s | %s' % (path, name)); done += 1
    for path, t in texts.items():          # nothing is written unless every edit was found
        full = os.path.join(root, path)
        if open(full, encoding='utf-8').read() != t:
            open(full, 'w', encoding='utf-8').write(t)
    print('%d edits made, %d already applied, %d in all' % (done, already, len(EDITS)))

if __name__ == '__main__':
    main()
