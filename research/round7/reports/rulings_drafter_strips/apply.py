#!/usr/bin/env python3
"""Plan edits of the strips drafter (rows LR-S1 to LR-S30 and the later row
LR-T8), Nov 30, 2026. Third version: the card edits of the lead's ruling R1 on
harmless cues, and the wording edits of his cue rulings (lead/RULINGS-CUES.md,
2:29 AM MT), which are all tagged LR-T8. The cue edits change words only: no
number, time or size.

Usage:  python3 apply.py --root <repo root> [--first N]

Every edit is an exact old-to-new replacement. The old text must be found
exactly once, or the script stops and names the file and the text. If the edit
is already there the script prints `already applied` and goes on. One line is
printed per edit.

--first N turns every placeholder LR-S<n> in the new text into LR<N+n-1>
(for when the lead has fixed the final numbers). Without it the placeholders
are written as they are. LR-T8 is never changed by this script: the integrator
maps LR-T placeholders.

Files this script may touch (and nothing else):
  game-plan/ENEMIES-bosses.md, game-plan/ENEMIES-behaviours.md,
  game-plan/ENEMIES-lords.md, game-plan/ENEMIES-animation.md,
  game-plan/GAME-PLAN-settings.md, game-plan/BALANCE-feel.md,
  game-plan/ENEMIES-elites.md, game-plan/ENEMIES-rosters.md,
  game-plan/boss-cards/LA1-borderland-keep.md, LA2-blackwood-weald.md,
  LA3-blighted-mire.md, LA4-scorched-wastes.md, LA5-frostpeak-pass.md,
  LA6-ashen-citadel.md, LA7-gloaming-glade.md, LA8-dawnreach-terrace.md,
  game-plan/LEAD-RULINGS.md (pointers at the start of an OLDER ruling's cell
  only), references/SHEETS-PLAN.md (section 11 for the LR-S rows; the sheet
  lists and the notes of FX9, AT7, AT14, PR16 and PR17 for LR-T8).
It edits no caption or size table that a tool reads: no tool in the repo reads
`research/round6/caption-times.md`, and that file is under `research/round6/`,
so its one wrong line (line 74) is NOT changed here. The lead ruled (I5) that
the two caption tables are inputs and are corrected in place with the
correction marked; the two marked lines are written out in caption_check.md
for whoever makes that edit.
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
LA2 = GP + 'boss-cards/LA2-blackwood-weald.md'
LA3 = GP + 'boss-cards/LA3-blighted-mire.md'
LA5 = GP + 'boss-cards/LA5-frostpeak-pass.md'
EL = GP + 'ENEMIES-elites.md'
RO = GP + 'ENEMIES-rosters.md'

ALLOWED = {B, BEH, L, AN, ST, BF, LR, SP, LA1, LA2, LA3, LA4, LA5, LA6, LA7, LA8, EL, RO}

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
    "marks (0.5 L, or 0.25 L where the card gives two decimals); a body outside that is drawn again, onto a picture "
    "that already carries the marks. No picture carries the words `not to scale`, but for the seven tiles of LR-T6 (1), "
    "which keep them until the second pass makes them again. A strip has no shape rule; its size "
    "is written on the tile. A helper the card names is drawn from its own cut-out, passed in.")
add_after('LR-S4', SP,
    'and `caption-times.md` is right where they differ.',
    ' Where `caption-times.md` and a card differ, the card is right and its time is printed (LR-S4): line 74, '
    'AT41-1 m3, printed `Recovery 0.50 s` where card G1 gives `Recovery, 0.6 s`; the two caption tables are inputs, '
    'and a wrong line is corrected in place with the correction marked in the line.')
add_after('LR-S5, LR-S22', SP,
    "the gem edge proof on the LA8 floor (`SC9-1`) and the White Hart's game-size proof (`MO16-1`).",
    ' Added on Nov 30, 2026: `AT141-1_plate1`, a by-code test companion made in Round 6 for a Test that named a plate '
    'no entry ordered (LR-S22), and `AT140-2_plate1`, the Giant Dawn Lancer\'s lane and Landing ring at the card\'s '
    'numbers, to be made by code (LR-S5).')

# ======== LR-T8: the lead's cue rulings (lead/RULINGS-CUES.md), wording only ========
T = 'LR-T8'
NOT = 'no ring line, no band edge, no fill, no glow on the floor'

# ---- The Rallying Roar (W2) is a gust: the kit ------------------------------
edit(T, B,
     "- Tell: a neutral ring from the banner, 0 to 6 L, drawn like the behaviours file's neutral spawn cues "
     "(pale, broken rim, no danger colour), because it never hurts the knight; filling for 0.9 s. To be drawn. "
     "Sound: a long, ragged war cry.",
     "- Tell: nothing is drawn on the floor but litter stirring at the banner's foot; the body's keys and the cry "
     "carry the 0.9 s wind-up. On release a neutral gust spreads from the banner, 0 to 6 L: separated puffs of the "
     "land's own litter, thin and pale, with no ring line, no band edge, no fill, no glow and no danger colour, "
     "because it never hurts the knight (LR-T8). To be drawn. Sound: a long, ragged war cry.")
edit(T, B, 'a band 0.4 L thick grows to the ring wall.',
     'the gust grows from the banner to the ring wall; its front of separated puffs is 0.4 L deep and has no line '
     'and no edge.')
edit(T, B, 'before the band reaches them, then keep moving', 'before the gust reaches them, then keep moving')
edit(T, B, 'Rallying Roar: the neutral band passing guards and their pale gold rim glow',
     'Rallying Roar: the gust of separated litter puffs passing guards and their pale gold rim glow')

# ---- The Roar on the eight cards --------------------------------------------
for card, note, litter in ((LA1, 'the roar', 'road dust and straw'),
                           (LA7, 'the long horn note', 'petals and moth dust'),
                           (LA8, 'a deep bell note', 'pale stone dust')):
    edit(T, card, f'{note} as the neutral band starts', f'{note} as the gust starts')
    edit(T, card, 'Neutral pale ring, never the danger colour; pale gold rim glow on the guards',
         f'Neutral gust from the banner: separated thin pale puffs of {litter}, with {NOT}, '
         'never the danger colour; pale gold rim glow on the guards')
# LA2, the Wolfmother's Counting Howl
edit(T, LA2, 'Only her own neutral W2 band can cue', 'Only her own neutral W2 gust can cue')
edit(T, LA2, 'travel: neutral band moves while eyes stay half closed',
     'travel: the gust of dead leaves spreads while eyes stay half closed')
edit(T, LA2, 'Neutral band centred on standard;',
     f'Neutral gust from the standard (separated thin pale puffs of dead leaves, {NOT});')
edit(T, LA2, "W2's neutral band traces living wolves and their attack order with one, then two pale paw ticks.",
     "W2's gust passes the living wolves and leaves one, then two pale paw prints beside them in their attack order.")
# LA3, the Bell-Captain's Bank-Turn Toll
edit(T, LA3, 'travel: neutral band rolls out and living guards get pale rims',
     'travel: the gust of marsh mist and reed chaff rolls out and living guards get pale rims')
edit(T, LA3, 'Neutral haste band as kit;',
     f'Neutral haste gust as kit (separated thin pale puffs of marsh mist and reed chaff, {NOT});')
# LA4, the Sand-Khan's Sun-Disc Flare
edit(T, LA4, '(held as the neutral ring finishes)', "(held as sand stirs at the standard's foot)")
edit(T, LA4, 'holds banner aloft as the pale-gold ring expands to the wall',
     'holds banner aloft as the gust of sand spreads to the wall')
edit(T, LA4, 'Neutral pale broken-rim ring 0 to 6 L (never danger colour), 0.9 s tell',
     f'Neutral gust 0 to 6 L (separated thin pale puffs of sand, {NOT}, never danger colour), 0.9 s tell')
# LA5, the Mammoth Bull's Trumpet, and LA6, the Marshal's Citadel Warcry
for card in (LA5, LA6):
    edit(T, card, '(0.9 s tell, neutral broken ring 0 to 6 L, 1.0 s wave;',
         '(0.9 s tell, neutral gust 0 to 6 L, 1.0 s wave;')
edit(T, LA5, 'Trunk blasts a visible pale-gold sonic ring outward from 0 to 6 L',
     'Trunk blasts a gust of powder snow outward from 0 to 6 L (separated thin pale puffs, no ring line)')
edit(T, LA5, 'Neutral broken ring expanding 0 to 6 L (no damage).',
     f'Neutral gust spreading 0 to 6 L (separated thin pale puffs of powder snow, {NOT}; no damage).')
edit(T, LA6, 'as a neutral pale-gold command ring races from 0 to 6 L',
     'as a neutral gust of pale ash with gold flecks, never glowing, spreads from 0 to 6 L')
edit(T, LA6, 'Neutral broken ring expanding 0 to 6 L (no damage).',
     f'Neutral gust spreading 0 to 6 L (separated thin puffs of pale ash with gold flecks, never glowing, {NOT}; '
     'no damage).')
# The Roar's own strip row in the sheets plan (line 1537). The lead's section F lists this line for
# `neutral broken aura ring`; his Roar ruling says no ring. The Roar ruling is followed; see notes.md.
edit(T, SP, '| 7 | neutral aura ring (`FX9-5`) |',
     '| 7 | the neutral gust of separated litter puffs (LR-T8; no ring and no `FX9-5` mark) |')

# ---- Section A: rings, rims, circles and outlines ---------------------------
edit(T, LA2, 'each root hand sends a shoot along a neutral ring on the floor.',                      # C5
     'each root hand sends a shoot creeping over the floor in an arc; the shoots are drawn as roots, no ring is '
     'drawn under them and they never join into a closed loop.')
edit(T, LA3, 'with neutral sinkhole rim when legal', 'with neutral dashed sinkhole rim when legal')     # C6
edit(T, LA3, 'separate clapper, sinkhole rim and trapped bell keys',            # same cue, line 217 of the card
     'separate clapper, dashed sinkhole rim and trapped bell keys')
edit(T, LA3, 'visible neutral mound outline |', 'visible neutral mound outline in separated segments |')  # C7
edit(T, LA3, 'has a neutral approach circle radius',                                                 # C8
     'has a neutral broken approach circle (separated segments) radius')
edit(T, LA5, "a pale-cyan frost lock ring flashes cleanly around his mortar's feet (harmless to the rider)",  # C9
     "a broken ring of pale-cyan frost shards snaps up around his mortar's feet and glints once (harmless to the rider)")
edit(T, LA5, 'Mortarman frost lock ring,', 'Mortarman frost lock shards,')
edit(T, LA6, "a bright pale-gold crossfire rim flashes around the overlapping warden's feet during the tell.",  # C10
     "a bright pale-gold rim light flashes on the overlapping warden's own body, and a broken pale-gold foot rim "
     "(separated segments) shows at his feet during the tell.")
edit(T, LA6, 'Crossfire pale-gold foot rim,', 'Crossfire pale-gold broken foot rim,')
edit(T, LA7, 'as a thin neutral silver outline;', 'as a thin neutral silver outline of a standing arch;')  # C11
edit(T, LA7, 'a second arch shows as a silver outline 3 L away',
     'a second arch shows as a thin neutral silver outline of a standing arch 3 L away')
edit(T, EL, 'strikes shield boss once as bone-gold aura ring locks at 3.00 L',                        # C12
     'strikes shield boss once as broken bone-gold aura ring locks at 3.00 L')
edit(T, EL, 'plus reusable bone-gold aura ring and ally pennant overlay',
     'plus reusable broken bone-gold aura ring and ally pennant overlay')
for old, new in (('a non-danger brass-gold pulse ring', 'a non-danger brass-gold broken pulse ring'),   # C13
                 ('a warm sickly-amber aura ring', 'a warm sickly-amber broken aura ring'),             # C14
                 ('ice-blue non-danger rune ring', 'ice-blue non-danger broken rune ring'),             # C15
                 ('ember-gold non-danger aura ring', 'ember-gold non-danger broken aura ring'),         # C16
                 ('silver-gold non-danger aura ring', 'silver-gold non-danger broken aura ring'),       # C17
                 ('geometric gold non-danger aura ring', 'geometric gold non-danger broken aura ring'),  # C18
                 ('as shimmering sand rings spin', 'as shimmering broken sand rings spin'),             # C19
                 ('faint summoning root circles', 'faint broken summoning root circles'),               # C20
                 ('faint summoning ash circles', 'faint broken summoning ash circles')):                # C21
    edit(T, RO, old, new)
edit(T, BEH, 'S2 spills a low neutral ring,', 'S2 spills a low burst of smoke and grit in separated puffs,')  # C22
edit(T, BEH, "War Banner's octagonal outline stays neutral", "War Banner's octagonal broken outline stays neutral")  # C23
edit(T, BEH, 'change the neutral outline only;', 'change the neutral broken outline only;')
edit(T, L, 'Existing pools keep their original remaining lifetime but deal no damage during safety; keep a '  # C24
     'non-damaging outline until they expire.',
     'Existing pools keep their original remaining lifetime and their look, but deal no damage during safety; '
     'the safety is shown on the knight, not on the pools.')
edit(T, L, 'A non-damaging future Arena ring of radius 6.25 L, concentric with the old 8 L rim, 2.00 s. Broad',  # C25
     'A non-damaging future Arena rim of radius 6.25 L, concentric with the old 8 L rim, 2.00 s, shown in '
     'separated runs and never as a closed line before the wall stands. Broad')

# ---- Section B: glow or light on the floor ----------------------------------
edit(T, LA5,                                                                                          # C27
     "A pale-blue 120 deg blind-side arc (1.5 to 3.5 L off the bald left head's flank) glows softly whenever the "
     "rider rides inside it and fills over 1.5 s (`ettin.blind_hold_s` = 1.5) while the blind head leans down "
     "sniffing toward the hooves and the bearded right head cranes around searching.",
     "The blind side (120 deg, 1.5 to 3.5 L off the bald left head's flank) is marked by separated pale segments "
     "along its outer edge and at its two ends: grey-blue while the rider is outside it, pale blue while he rides "
     "inside (a flat change of colour, no glow). While he stays inside, the segments turn frost-white one at a time "
     "over 1.5 s (`ettin.blind_hold_s` = 1.5) and the blind head leans down sniffing toward the hooves in step, "
     "while the bearded right head cranes around searching.")
edit(T, LA5, 'Ettin 120 deg pale-blue blind-side arc,', 'Ettin 120 deg blind-side segments,')
edit(T, LA5, 'glows bright cyan at its base;',                                                        # C28
     'has its spikes light bright cyan from within (the light is on the ice, not on the floor);')
edit(T, LA4, 'by a thin, harmless glowing gold tether-ribbon)',                                       # C29
     'by a thin, harmless gold tether-ribbon that sags between them)')
edit(T, LA4, 'glowing gold tether-ribbon VFX when Outriders are linked',     # same cue, line 142 of the card
     'gold tether-ribbon VFX (no glow) when Outriders are linked')
edit(T, LA6, 'the overlapping section of the 2 L Landing ring flashes pale stone-grey.',              # C30
     'the cooled step plate under the 2 L Landing ring flashes pale stone-grey along its own cracked rim; the '
     'Landing ring keeps the danger colour everywhere.')
edit(T, LA7, 'with a thread of silver light drawn between the two arches',                            # C31
     'with a thread of silver gossamer strung between the two arches')
edit(T, LA8, 'the branch it will take glints gold along its length (neutral, never the danger colour).',  # C32
     'a single small glint on the metal runs along the branch it will take (neutral, never the danger colour; '
     'no glow on the stone).')
edit(T, LA2, 'Their ends glow pale at lock and the rising stakes pull',                               # C33
     'At lock a pale sprout breaks the floor at each end and the rising stakes pull')

# ---- Section C: a flat fill, or a mark that fills ---------------------------
edit(T, LA7, ' round it that fills over `duchess.bud_grow_s` = 2.0 s.',                               # C35
     ' round it; the bud itself swells in three steps over `duchess.bud_grow_s` = 2.0 s and the circle does not fill.')
edit(T, LA7, 'leaves a bud and a neutral growth circle (signature)',         # line 103 follows C35
     'leaves a bud and a neutral dotted growth circle that does not fill (signature)')
edit(T, LA7, 'its ring stays filled with a soft grey cloud for `deathshead.cloud_life_s` = 3.0 s.',   # C36
     'a soft grey dust cloud hangs where the ring was for `deathshead.cloud_life_s` = 3.0 s: drifting haze with a '
     'ragged edge, no ring line.')
edit(T, LA7, 'afterwards a soft grey dust cloud fills the ring, drawn as drifting haze,',  # same cue, line 132
     'afterwards a soft grey dust cloud hangs where the ring was, drawn as drifting haze with a ragged edge, no ring line,')
edit(T, LA4, "A soft, non-damaging dark shadow wedge appears behind the Archer's opposite shaded shoulder.",  # C37
     "The Archer's own cast shadow lengthens behind his shaded shoulder: soft-edged, touching his feet, with no "
     "straight edges and no outline.")
edit(T, LA6, 'a faint neutral 20 deg heat-band wedge (`arbalester.overheat_arc_deg` = 20) appears',   # C38
     'a faint neutral 20 deg band of heat shimmer and scorch flecks (`arbalester.overheat_arc_deg` = 20; no fill, '
     'no bright edge) appears')
edit(T, LA2, 'use neutral contour rather than damage fill', 'use neutral broken contour rather than damage fill')  # C39

# ---- Section D: danger's own named shape used for something harmless --------
edit(T, L, 'Two non-damaging 0.65 L radius Landing rings, 1.10 s. Hollow wedges rotate in place.',    # C40
     'Two neutral spawn marks of radius 0.65 L (three separated arcs and a hollow lip notch), 1.10 s. The arcs '
     'turn slowly in place.')
edit(T, L, 'The rammers step out within their rings, no damage.', 'The rammers step out within their marks, no damage.')

# ---- Section F: the sheets plan; and the picture names that mirror the cards -
edit(T, SP, 'neutral aura ring, edge marker | 6 |', 'neutral broken aura ring, edge marker | 6 |')          # 686
edit(T, SP, 'the neutral aura ring for buffs', 'the neutral broken aura ring for buffs')                    # 1320
edit(T, SP, 'neutral aura ring, edge marker.', 'neutral broken aura ring, edge marker.')                    # 1333
edit(T, SP, '- `FX9-5`: Neutral aura ring, three moments', '- `FX9-5`: Neutral broken aura ring, three moments')  # 1339
edit(T, SP, '| 9 | neutral aura ring (`FX9-5`) |', '| 9 | neutral broken aura ring (`FX9-5`) |')            # 1443
edit(T, SP, '| 11 | neutral aura ring (`FX9-5`) |', '| 11 | neutral broken aura ring (`FX9-5`) |')          # 1444
edit(T, SP, 'stretching to 3.0 L with a silver rim)',                                                       # 1737
     "stretching to 3.0 L, its last 1.0 L the shadow of the Hob's own head with three to five separated silver "
     "glints on its edge)")
edit(T, SP, "the Marshal's 3.0 L banner ring,", "the Marshal's 3.0 L banner aura in separated segments,")   # 1737
edit(T, SP, '3.0 L Marshal banner aura ring and 0.9 L ember rifts.',                                        # 2047
     '3.0 L Marshal banner aura in separated segments and 0.9 L ember rifts.')
# Picture names that repeat the card names changed above (C27, C9, C10); not in the lead's tables.
edit(T, SP, 'Ettin 120 degree pale-blue blind-side arc.', 'Ettin 120 degree blind-side segments.')          # 2035
edit(T, SP, 'Mortarman frost lock ring.', 'Mortarman frost lock shards.')                                   # 2038
edit(T, SP, 'Crossfire pale-gold foot rim.', 'Crossfire pale-gold broken foot rim.')                        # 2045
edit(T, BF, '| PR16-1 | Ettin blind-side arc |', '| PR16-1 | Ettin blind-side segments |')
edit(T, BF, '| PR16-4 | Mortarman frost lock ring |', '| PR16-4 | Mortarman frost lock shards |')
edit(T, BF, '| PR17-3 | Crossfire pale-gold foot rim |', '| PR17-3 | Crossfire pale-gold broken foot rim |')

# ---- pointers on older rulings (game-plan/LEAD-RULINGS.md) -----------------
pointer('LR-S5, LR-S13, LR-S15, LR-S17, LR-S20', 'LR95', 'Attack strips: what a strip is, and three classes of fault',
    "(Added to on Nov 30, 2026 by LR-S5, LR-S13, LR-S15, LR-S17 and LR-S20: no picture carries the words `not to scale`, but for the seven "
    "tiles of LR-T6 (1) until the second pass makes them again; "
    "every ground mark is laid by code at the card's numbers from the painted start along the painted bearing; a body's "
    "place is tested in L against the laid marks; a rigid prop with a card size is placed by code. Where the words below "
    "and those rulings differ, they are right.)")
pointer('LR-S4', 'LR97', "Attack strips: where a caption's time comes from",
    "(Read with LR-S4 of Nov 30, 2026: where the caption table and a card differ the card's time is printed; "
    "line 74 of the table, AT41-1 m3, printed 0.50 s against the card's 0.6 s and is corrected in place, with the "
    "correction marked in the line.)")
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
    "(Read with LR-S16 of Nov 30, 2026: the 29 plates of AT142 to AT150 are laid again in this form; "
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
# ---- fifth job: the lead's RULINGS-5.md, Part 5 (CU3, CU5, CU6), all under LR-T8 ----
# CU3: the Horned Warden's wolves and the Gloaming Queen's hounds step out at neutral spawn marks, not Landing rings.
edit(T, L, "Two hollow 0.7 L radius Landing rings, 1.10 s. Paw-shaped ticks rotate.",
     "Two neutral spawn marks of radius 0.7 L (LR162: three separated arcs and a hollow lip notch), 1.10 s. "
     "Paw-shaped ticks stand on the arcs and turn with them in place.")
edit(T, L, "wolves emerge at the ring centers;", "wolves emerge at the mark centres;")
edit(T, L, "Do not mistake the hollow entrance rings for bites.", "Do not mistake the neutral spawn marks for bites.")
edit(T, L, "Two hollow 0.7 L Landing rings, 1.10 s. Pale paw marks orbit clockwise and never fill the center.",
     "Two neutral spawn marks of radius 0.7 L (LR162: three separated arcs and a hollow lip notch), 1.10 s. "
     "Pale paw marks stand on the arcs, turn clockwise in place and never fill the centre.")
# CU5: the Sled-Robber's release ring takes `broken`, as line 159 of its card has it.
edit(T, LA5, "Sled-Robber neutral trace-release ring", "Sled-Robber neutral broken trace-release ring")
edit(T, SP, "- `PR16-5`: Sled-Robber neutral trace-release ring.", "- `PR16-5`: Sled-Robber neutral broken trace-release ring.")
edit(T, BF, "| PR16-5 | Sled-Robber trace-release ring |", "| PR16-5 | Sled-Robber broken trace-release ring |")
# CU6: the Chime Caller's octagon.
edit(T, EL, "as octagonal floor outline completes", "as the eighth separated side of the octagon appears; its corners stay open")
edit(T, EL, "sending a clean bone-gold octagon ripple out to 3.40 L",
     "sending separated bone-gold motes out to the octagon at 3.40 L, with no line that travels")
edit(T, EL, "1.50 s refresh ripple", "1.50 s refresh pulse of motes on the statues")
edit(T, EL, "the octagonal bone-gold outline", "the broken octagonal bone-gold aura")
pointer('LR-T8', 'LR162', 'Harmless marks',
    "(Read with LR-T8 of Nov 30, 2026: a harmless ring is separated segments; a harmless effect that spreads is "
    "things in motion, never a line or band that travels; the Rallying Roar is a gust.)")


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
