#!/usr/bin/env python3
"""Plan edits of the strips drafter (rows LR-S1 to LR-S30), Nov 30, 2026.
Second version, with the card edits of the lead's ruling R1 on harmless cues.

Usage:  python3 apply.py --root <repo root> [--first N]

Every edit is an exact old-to-new replacement. The old text must be found
exactly once, or the script stops and names the file and the text. If the edit
is already there the script prints `already applied` and goes on. One line is
printed per edit.

--first N turns every placeholder LR-S<n> in the new text into LR<N+n-1>
(for when the lead has fixed the final numbers). Without it the placeholders
are written as they are.

Files this script may touch (and nothing else):
  game-plan/ENEMIES-bosses.md, game-plan/ENEMIES-behaviours.md,
  game-plan/ENEMIES-lords.md, game-plan/ENEMIES-animation.md,
  game-plan/GAME-PLAN-settings.md, game-plan/BALANCE-feel.md,
  game-plan/boss-cards/LA1-borderland-keep.md, LA4-scorched-wastes.md,
  LA6-ashen-citadel.md, LA7-gloaming-glade.md, LA8-dawnreach-terrace.md,
  game-plan/LEAD-RULINGS.md (pointers at the start of an OLDER ruling's cell
  only), references/SHEETS-PLAN.md (section 11).
It edits no caption or size table that a tool reads: no tool in the repo reads
`research/round6/caption-times.md`, and that file is under `research/round6/`,
so its one wrong line (line 74) is NOT changed here; see caption_check.md.
The one table a tool does read is section 8 of game-plan/BALANCE-feel.md
(game-plan/model/check_feel.py): one row is added there (LR-S9).
"""
import argparse, os, re, sys

GP = 'game-plan/'
B = GP + 'ENEMIES-bosses.md'
BEH = GP + 'ENEMIES-behaviours.md'
L = GP + 'ENEMIES-lords.md'
AN = GP + 'ENEMIES-animation.md'
ST = GP + 'GAME-PLAN-settings.md'
BF = GP + 'BALANCE-feel.md'
LR = GP + 'LEAD-RULINGS.md'
SP = 'references/SHEETS-PLAN.md'
LA1 = GP + 'boss-cards/LA1-borderland-keep.md'
LA7 = GP + 'boss-cards/LA7-gloaming-glade.md'
LA8 = GP + 'boss-cards/LA8-dawnreach-terrace.md'
LA4 = GP + 'boss-cards/LA4-scorched-wastes.md'
LA6 = GP + 'boss-cards/LA6-ashen-citadel.md'

ALLOWED = {B, BEH, L, AN, ST, BF, LR, SP, LA1, LA4, LA6, LA7, LA8}

EDITS = []  # (ruling, file, old, new, mark or None)

def edit(ruling, path, old, new, mark=None):
    EDITS.append((ruling, path, old, new, mark))

def add_after(ruling, path, anchor, addition):
    """new = anchor + addition; already applied when the addition is there."""
    EDITS.append((ruling, path, anchor, anchor + addition, addition))

def pointer(ruling, n, topic, note):
    """Pointer at the start of the ruling cell of an older row, in the form
    already used in LEAD-RULINGS.md. Already applied when the note is there."""
    old = f'| {n} | {topic} | '
    EDITS.append((ruling, LR, old, old + note + ' ', note))

# ---- LR-S3: G2 Pounce Chain and the Giant Cut-in are FX6-2, way A ----------
edit('LR-S3', B, 'Tell: three Charge lanes, each 1.3 L wide',
     'Tell: three Charge lanes (FX6-2, way A), each 1.3 L wide')
edit('LR-S3', B, 'Each fills in 0.9 s.',
     "Each runs its chevrons for 0.9 s, reaching the lane's far end at release.")
edit('LR-S3', B, 'lane 1 shows at 0 and fills to 0.9 s', 'lane 1 shows at 0 and runs to 0.9 s')
edit('LR-S3', B, "from lane 1's end, fills to 1.35 s", "from lane 1's end, runs to 1.35 s")
edit('LR-S3', B, 'lane 3 shows at 0.9 s, fills to 1.8 s', 'lane 3 shows at 0.9 s, runs to 1.8 s')
edit('LR-S3', BEH, '| Pack Flanker giant | Giant Cut-in | Charge lane | 0.90 |',
     '| Pack Flanker giant | Giant Cut-in | Charge lane, FX6-2 | 0.90 |')
for card in (LA1, LA7, LA8):
    edit('LR-S3', card, 'giant row: lane 1.3 L wide, 2.25 L long)',
         'giant row: Charge lane FX6-2, 1.3 L wide, 2.25 L long)')
    edit('LR-S3', card, 'Pounce Chain (card G2 in the bosses file, timeline there).',
         'Pounce Chain (card G2 in the bosses file, timeline there; three Charge lanes FX6-2).')

# ---- LR-S8 and LR-S12: the mark's fill on a still; when a mark clears -------
add_after('LR-S8, LR-S12', AN, 'the mark and the body never disagree (PROPOSAL).',
    "\n- On a still (a strip moment or a plate) the mark shows its progress for the moment's time: fill = t / T. "
    "Wind-up key k of n stands at 0.8 x (k - 1) / (n - 1), so the first key shows the whole outline, empty; "
    "the last tell moment is drawn at the end of its hold and shows 100%, captioned `held to release`. "
    "A fill within 5 points of this stands (LR-S8, PROPOSAL)."
    "\n- The outline holds from tell frame 1 to the end of its own strike and clears on that frame; in a chain "
    "each mark clears at the end of its own strike. On a strip `live` means the mark whose strike is running; "
    "a mark still in its tell shows its fill; a mark whose strike has ended is not drawn (LR-S12, PROPOSAL).")

# ---- LR-S9: a lord's moving front with no depth on its card is 0.7 L -------
edit('LR-S9', L, 'The moving antler front travels at 4.5 L per 0.65 s.',
     'The moving antler front (0.7 L deep, `lord_moving_head_depth_L`) travels at 4.5 L per 0.65 s.')
edit('LR-S9', L, 'drives the 1.6 L wide lance front at 5 L per 0.60 s;',
     'drives the 1.6 L wide lance front (0.7 L deep, `lord_moving_head_depth_L`) at 5 L per 0.60 s;')
edit('LR-S9', L, 'only the moving head hurts.',
     'only the moving head (0.7 L deep, `lord_moving_head_depth_L`) hurts.')
edit('LR-S9', L, 'its leading head enters the marked fan',
     'its leading head, a 13 degree wedge (0.7 L of arc at the 3.1 L rim, from `lord_moving_head_depth_L`), enters the marked fan')
add_after('LR-S9', BF,
    '| `boss_leading_edge_L` | 1.0 | L | Depth of travelling boss leading-edge hurt band (`STATED` in bosses) | No |',
    "\n| `lord_moving_head_depth_L` | 0.7 | L | Depth, front to back, of a lord's moving front or head where its card gives none (`STATED` in lords, Targeting) | No |")

# ---- LR-S10: the gate ------------------------------------------------------
add_after('LR-S10', L, 'gate-side offset up to 4 L from locked center.',
    ' The gate is the rim point where the lord enters; the back is the rim point opposite; the gate line is the '
    'diameter through both and runs straight up and down the screen, with the gate at the top (LR-S10).')
edit('LR-S10', B, 'with two gates on opposite sides drawn as barred gaps in the wall',
     'with two gates on opposite sides, at the top and the bottom of the ring (LR-S10), drawn as barred gaps in the wall')

# ---- LR-S11: edge widths are screen widths ---------------------------------
add_after('LR-S11', ST, '(true shape, no squash: the ground is flat to the screen, LR230).',
    ' The widths are screen widths, the same all round the mark; on a picture at another scale they scale '
    'with its px per L only (LR-S11).')

# ---- LR-S23: harmless cues -------------------------------------------------
edit('LR-S23', ST,
     'Non-damaging cues have no strike front, danger wash, release flash or filling countdown;',
     'Non-damaging cues have no strike front, danger wash, release flash or filling countdown, and no closed '
     'outline, apex or flat fill (LR-S23);')

# ---- LR-S24: the three cards whose words change (ruled by the lead, R1) ----
# No number and no settings key changes. Anchored on the old words.
edit('LR-S24', LA7,
     'its head, the last 1.0 L, is a disc with a thin silver rim (neutral, never the danger colour)',
     "its head, the last 1.0 L, is the shadow of the Hob's own head and ears, a tone darker than the stretch, "
     'with a few separated silver glints on its edge that never join into a rim (neutral, never the danger colour)')
edit('LR-S24', LA7, 'silver rim glinting', 'silver glints on its head')
edit('LR-S24', LA6,
     'a neutral 3.0 L banner aura ring (`marshal.aura_radius_L` = 3.0) glows warm orange on the basalt around the '
     'Marshal whenever any guard stands inside it, and turns flickering grey the instant',
     'a neutral 3.0 L banner aura (`marshal.aura_radius_L` = 3.0) of separated segments with the ally pennant (LR162), '
     'never one closed ring and with no glow on the floor, shows warm amber around the Marshal whenever any guard '
     'stands inside it, and its segments turn ash grey and flicker the instant')
# The same cue on two other lines of the LA6 card (not named by the lead; same meaning kept):
edit('LR-S24', LA6, 'while the neutral 3.0 L banner aura ring glows around his boots',
     'while the segments of the neutral 3.0 L banner aura show around his boots')
edit('LR-S24', LA6, '3.0 L Marshal banner aura ring and 0.9 L ember rifts',
     '3.0 L Marshal banner aura (separated segments, both states) and 0.9 L ember rifts')
edit('LR-S24', LA4,
     'inside a neutral tan swirl ring (radius `goldthief.burrow_ring_L` = 1.5 L, never the danger colour)',
     'inside a neutral tan swirl of flying sand, a loose spiral with no ring edge and no dark eye '
     '(reaching `goldthief.burrow_ring_L` = 1.5 L from the Strider, never the danger colour)')
edit('LR-S24', LA4, 'straight into the neutral 1.5 L swirl ring before', 'straight into the neutral 1.5 L swirl before')

# ---- LR-S24: section 6 of BALANCE-feel.md, wording only; then form words on the six cue rows ----
edit('LR-S24', BF, 'last 1.00 L is the head disc |', 'last 1.00 L is the head |')
edit('LR-S24', BF, 'The rim is neutral', 'The glints are neutral')
edit('LR-S24', BF, '| PR17-5 | Marshal banner aura ring and ember rift |', '| PR17-5 | Marshal banner aura and ember rift |')
add_after('LR-S24', BF, 'Sand-Plunge Collapse, 1.50 radius.',
    ' Form (LR-S24): a loose spiral of flying sand with no ring edge and no dark eye, its outer arm reaching 1.50 L from the Strider.')
add_after('LR-S24', BF, 'The preceding 3.00 L Shockwave is separate.',
    ' Form (LR-S24): streaming sand streaks, open at both sides, no outline and no point at the Roc.')
add_after('LR-S24', BF, "or tint the wedge danger.",
    ' Form (LR-S24): heat shimmer and scorch flecks on the basalt, no orange fill and no bright edge; the jammed groove stays.')
add_after('LR-S24', BF, 'making the aura dangerous.',
    ' Form (LR-S24): separated segments with the neutral ally pennant (LR162), never one closed ring, no glow on the floor and no hot core line; '
    'warm amber while any guard stands inside, ash grey and flickering when none does; both states are drawn side by side.')
add_after('LR-S24', BF, 'and the centre is the pin test.',
    " Form (LR-S24): a soft cast shadow, plum-charcoal, no solid black; the last 1.00 L is the shadow of the Hob's own head and ears, "
    'a tone darker than the stretch, with three to five separated silver glints on its edge that never join into a rim.')
add_after('LR-S24', BF, "Do not inherit PR9-2's drawn scale.",
    ' Form (LR-S24): one inlaid hand through the centre, wall to wall, no orb and no end glow.')

# ---- references/SHEETS-PLAN.md, section 11 ---------------------------------
add_after('LR-S5, LR-S13, LR-S14, LR-S17, LR-S20, LR-S28, LR-S29', SP,
    '0.22 L for the regular Single Bolt, Fan Shot and Acid Glob, and the card\'s own width where it gives one. It is laid by code.',
    "\n- Attack strips, added on Nov 30, 2026 (LR-S5, LR-S13, LR-S14, LR-S17, LR-S20, LR-S28, LR-S29). Every mark on a "
    "strip's ground is laid by code at the card's numbers, from the painted start along the painted bearing; the "
    "generator paints no mark. A strip's px per L comes from its body. A body's place is tested in L against the laid "
    "marks (0.5 L, or 0.25 L where the card gives two decimals); a body outside that goes back, drawn onto a picture "
    "that already carries the marks. No picture carries the words `not to scale`. A strip has no shape rule; its size "
    "is written on the tile. A helper the card names is drawn from its own cut-out, passed in.")
add_after('LR-S4', SP,
    'and `caption-times.md` is right where they differ.',
    ' Where `caption-times.md` and a card differ, the card is right and its time is printed (LR-S4): line 74, '
    'AT41-1 m3, prints `Recovery 0.50 s` where card G1 gives `Recovery, 0.6 s`.')
add_after('LR-S5, LR-S22', SP,
    "the gem edge proof on the LA8 floor (`SC9-1`) and the White Hart's game-size proof (`MO16-1`).",
    ' Added on Nov 30, 2026: `AT141-1_plate1`, a by-code test companion made in Round 6 for a Test that named a plate '
    'no entry ordered (LR-S22), and `AT140-2_plate1`, the Giant Dawn Lancer\'s lane and Landing ring at the card\'s '
    'numbers, to be made by code (LR-S5).')

# ---- pointers on older rulings (game-plan/LEAD-RULINGS.md) -----------------
pointer('LR-S5, LR-S13, LR-S15, LR-S17, LR-S20', 'LR95', 'Attack strips: what a strip is, and three classes of fault',
    "(Added to on Nov 30, 2026 by LR-S5, LR-S13, LR-S15, LR-S17 and LR-S20: no picture carries the words `not to scale`; "
    "every ground mark is laid by code at the card's numbers from the painted start along the painted bearing; a body's "
    "place is tested in L against the laid marks; a rigid prop with a card size is placed by code. Where the words below "
    "and those rulings differ, they are right.)")
pointer('LR-S4', 'LR97', "Attack strips: where a caption's time comes from",
    "(Read with LR-S4 of Nov 30, 2026: where the caption table and a card differ the card's time is printed; "
    "line 74 of the table, AT41-1 m3, is wrong.)")
pointer('LR-S10', 'LR100', 'Dawn Archon, R6 and R8: which axis',
    "(Read with LR-S10 of Nov 30, 2026: the gate line runs straight up and down the screen, with the gate at the top.)")
pointer('LR-S11', 'LR160', 'Mark paint',
    "(Read with LR-S11 of Nov 30, 2026: the 6 px and 3 px are widths on the screen, the same all round the mark, "
    "and scale only with a picture's px per L.)")
pointer('LR-S12', 'LR161', 'Non-colour timing and linger',
    "(Read with LR-S12 of Nov 30, 2026: each mark clears at the end of its own strike; on a strip a mark whose strike "
    "has ended is not drawn.)")
pointer('LR-S23, LR-S24', 'LR162', 'Harmless marks',
    "(Added to on Nov 30, 2026 by LR-S23 and LR-S24: what only danger may look like, how a harmless cue is drawn "
    "and read, and the six cues that are drawn again as things.)")
pointer('LR-S16', 'LR164', 'Lord arena geometry',
    "(Read with LR-S16 of Nov 30, 2026: the 29 plates of AT142 to AT150 are made again in this form; "
    "the squashed plates are retired.)")
pointer('LR-S8', 'LR167', 'Mark clock',
    "(Read with LR-S8 of Nov 30, 2026: on a still the fill is the moment's time over the tell; wind-up key k of n "
    "stands at 0.8 x (k - 1) / (n - 1); the last tell moment, held to release, shows 100%.)")
pointer('LR-S3', 'LR217', 'Danger marks, which FX6 way a fight card means',
    "(Read with LR-S3 of Nov 30, 2026: G2 Pounce Chain and the Giant Cut-in are FX6-2, way A, as the Cut-in they "
    "come from; the word `fills` in card G2 was a slip and is corrected there.)")
pointer('LR-S27, LR-S30', 'LR226', "Old marks on a painted floor (the reference chat's working pick JOIN, settled)",
    "(Added to on Nov 30, 2026 by LR-S27 and LR-S30: point 6 gains two lines, the torso length within 10% and a "
    "reviewer's tick `same floor painting, same view`; a by-code removal that leaves any part of an old mark goes on "
    "to the join of point 3.)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    ap.add_argument('--first', type=int, default=None,
                    help='final number of LR-S1; placeholders LR-S<n> become LR<first+n-1>')
    a = ap.parse_args()

    def num(t):
        if a.first is None or t is None:
            return t
        return re.sub(r'LR-S(\d+)', lambda m: 'LR%d' % (a.first + int(m.group(1)) - 1), t)

    for i, (ruling, path, old, new, mark) in enumerate(EDITS, 1):
        if (mark if mark is not None else new) in old:
            sys.exit(f'STOP edit {i} ({ruling}): the new text is inside the old text; widen both')
    done = skipped = 0
    for i, (ruling, path, old, new, mark) in enumerate(EDITS, 1):
        assert path in ALLOWED, path
        full = os.path.join(a.root, path)
        if not os.path.isfile(full):
            sys.exit(f'STOP edit {i} ({ruling}): no such file: {path}')
        s = open(full, encoding='utf-8').read()
        new_n, mark_n = num(new), num(mark if mark is not None else new)
        short = ' '.join(old.split())[:70]
        if mark_n in s:
            print(f'{i:02d} {ruling} | {path} | already applied | {short}')
            skipped += 1
            continue
        c = s.count(old)
        if c != 1:
            sys.exit(f'STOP edit {i} ({ruling}): old text found {c} times, not once, in {path}:\n{old}')
        s = s.replace(old, new_n)
        open(full, 'w', encoding='utf-8').write(s)
        print(f'{i:02d} {ruling} | {path} | applied | {short}')
        done += 1
    print(f'{len(EDITS)} edits: {done} applied, {skipped} already applied')


if __name__ == '__main__':
    main()
