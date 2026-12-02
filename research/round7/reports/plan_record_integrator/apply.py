#!/usr/bin/env python3
"""Plan record integrator: PLAN.md, the two READMEs and section 14 of the systems file.

Run as
    python3 apply.py --root <copy of the repo>
    python3 apply.py --root <copy of the repo> --check-only
    python3 apply.py --root <base copy> --check-only --emit   (also writes edits.json and EDITS.md beside this file)

Rules kept (COMMON.md): an edit is applied only if its old string occurs exactly once in
its file; if any edit of any file fails that, nothing is changed in any file, the edit is
printed and the exit code is 1. All edits of a file are checked against the file as it is,
then applied. No two old strings overlap. A second run finds every new string in place,
changes nothing and exits 0. One line is printed per file.

Brandon's words are never typed here. They are read by this script:
  - the three sections of his messages of Nov 30 from his_words_sections.md, the copy of
    the lead's file that lies beside this script (its sha256 is checked);
  - his message of about 12:30 AM MT, Nov 30, from the two bullets of PLAN.md under the
    heading of that time, in the copy the script is run on.
Python 3 standard library only.
"""
import argparse
import hashlib
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
HIS_FILE = os.path.join(HERE, 'his_words_sections.md')
HIS_SHA256 = '97cf28ceb0e8b9b10772adf7ec874d461fe19a29992690be2d6a52b4070d57f2'
CLOCK_A3 = '6:04 PM'  # the clock read when edit P03 was written (TZ=America/Boise date)

PLAN = 'PLAN.md'
SYS = 'game-plan/GAME-PLAN-systems.md'
GPR = 'game-plan/README.md'
ROOTR = 'README.md'

LEAD = '/home/user/workspace/dk_decisions/round7/lead/'
TASK = LEAD + 'integrate2/TASK-plan_record_integrator.md'


def die(msg):
    print('STOP: ' + msg)
    sys.exit(1)


def read_his_sections():
    raw = open(HIS_FILE, 'rb').read()
    sha = hashlib.sha256(raw).hexdigest()
    if sha != HIS_SHA256:
        die('his_words_sections.md is not the lead\'s file (sha256 %s)' % sha)
    return raw.decode('utf-8')


def message_lines(text, heading):
    """The bullets of his message under a heading: the lines between 'His message, whole:' and the next blank line, without the leading '- '."""
    i = text.find(heading + '\n')
    if i < 0 or text.count(heading + '\n') != 1:
        die('heading not found exactly once: ' + heading)
    j = text.find('His message, whole:\n\n', i)
    nxt = text.find('\n## ', i + 1)
    if j < 0 or (nxt >= 0 and j > nxt):
        die('no message under: ' + heading)
    body = text[j + len('His message, whole:\n\n'):]
    body = body[:body.find('\n\n')]
    out = []
    for line in body.split('\n'):
        if not line.startswith('- "'):
            die('unexpected line in his message under: ' + heading)
        out.append(line[2:])
    return out


def build(root):
    his_text = read_his_sections()
    plan_text = open(os.path.join(root, PLAN), encoding='utf-8').read()
    q1230 = message_lines(plan_text, "## Brandon's words of about 12:30 AM MT, Nov 30, 2026")
    if len(q1230) != 2:
        die('his message of about 12:30 AM MT, Nov 30 is not two bullets in PLAN.md')
    q215 = message_lines(his_text, "## Brandon's words of about 2:15 PM MT, Nov 30, 2026")
    if len(q215) != 1:
        die('his message of about 2:15 PM MT, Nov 30 is not one bullet in his_words_sections.md')
    Q1, Q2, Q3 = q1230[0], q1230[1], q215[0]

    E = []

    def add(id_, ruling, file_, old, new, note, sources):
        E.append({'id': id_, 'ruling': ruling, 'file': file_, 'old': old, 'new': new, 'note': note, 'sources': sources})

    # ------------------------------------------------------------------ PLAN.md
    last_3_30 = ("- The composing of every screen and state on four shapes, and the second pass on the Round 6 pictures "
                 "still at fault, by the reference chat.\n")
    add('P01', 'LR459, LR467 (his three messages of Nov 30; the lead\'s three sections)', PLAN,
        last_3_30,
        last_3_30 + '\n' + his_text,
        'Task A1: the three sections of PLAN-sections-his-words.md, byte for byte, directly before the new section and the heading Open, for Brandon. The line above is repeated unchanged as the anchor.',
        [['HIS', 1, 77]])

    a2 = (
        "## Rulings LR333 to LR477, Nov 30, 2026, 10:12 AM to 4:57 PM MT\n"
        "\n"
        "Three of these rulings rest on words of Brandon's, each quoted whole in its own section above: LR339 on his words of about 12:24 PM MT, Nov 29 (the view size), LR459 on his two messages of the morning of Nov 30 (the title word), and LR467 on his words of about 2:15 PM MT, Nov 30 (which attacks get a ground mark). Every other point is a PROPOSAL of Project Planner's, made under his words of about 12:30 AM MT, Nov 30. His two messages of the morning were answered in the chat, the first before his second came and the second at 10:27 AM MT (`research/round7/lead/RULINGS-6.md`, TW6), and the reply sent just before 2:19 PM MT told him LR467 in brief with its two open calls. He has seen none of the rest and chose none of it, and each is his to change.\n"
        "\n"
        "What was written: 145 rulings, in `game-plan/LEAD-RULINGS.md`, `<the heading of the new section there; the lead fills this in>`, in eight groups.\n"
        "\n"
        "- LR333, with LR458, LR464 to LR466, LR471 and LR473 to LR477, where a danger mark is painted and what counts as a way out: the hit rule and every number stay, and each danger mark is painted as its card shape grown by `mark_paint_outset_L` = 0.47 L, so that the painted edge is the line the dodge and way-out checks already measure to, and a hit lands only with the rider's ground pivot at least 0.15 L inside the paint (LR333); a way out counts only with 1.16 L of floor neither painted nor solid at its tightest point, which between two damage cards is 2.1 L, and `EscapeGap` and `boss_safe_gap_L` both become 2.1 L (LR458). Every card was read again against that width, and eleven cards change: M4 Bolt Wall and W4 Muster Line in shape and nine others in a number (LR471 (14) point 2). The new setting names are `way_out_solid_L`, `way_out_clear_L`, `mark_state`, `marksman.wall.gap_lines_over`, `marksman.wall.gap_fit_min_range_L`, `warlord.muster.gap_offset_L`, `owl.feather.bank_step_deg`, `runner.caltrop.spacing_L`, `ferryman.pocket_ring_L`, `ettin.chunk.dist_L` and `hierarch.post_offset_L` (LR471 (14) point 4), with `mark_preview_dash_L`, `mark_preview_gap_L` and `mark_preview_close_s` for the dashes of a preview (LR471 (2a)). Marks that overlap are each painted whole, one over another, the one that lands soonest on top, and the wash's stacking stops at two (LR464 (4)); the Bolt's track is shown whole from the first frame of the tell, the stretch not yet lit drawn faint, and its lit stretch carries a dark surround (LR464 (1) and (7)). The reference chat has the order on how floor marks are painted from now on (LR465). No shown take carries a danger mark painted by the picture model; a picture that is not a shown take, the FX3, FX6 and FX8 tiles and the 88 screens and finished views are kept as records (LR466). LR473 to LR477 answer part 8 of the reference chat's fifth note, on the marks: a regular's wind-up is shown without the mark in the moving preview too (LR473), the collisions with LR467 (LR474), the scoring of sheet QV (LR475), the painting back (LR476) and the Bolt's dark surround as built (LR477).\n"
        "- LR334 to LR377, the screens in a run: the 44 open questions, one ruling each. Two rules serve several of them: a notice that passes on its own is drawn one at a time, never takes focus and never stops the clock; and a dimmed button that the player could expect to work carries one reason line under it.\n"
        "- LR378 to LR457, the screens outside a run: the 80 open questions, one ruling each. Three rules serve several of them: the coin pill stands at the right end of the header bar on every menu view that has a header bar; a standing banner never takes focus and stays while its condition holds; and a picture that needs a value no checked save holds keeps the nearest checked save's values and carries the tile label `Layout fixture: values not modelled`. Five of the 80 are his alone (LR382, LR413, LR443, LR453, LR455) and one is an addition of Project Planner's that he can cut (LR403 (a)); the list below holds them.\n"
        "- LR459, the title word on pictures painted before the name: the game's title is Dusk Knight, the word ROUGELITE on an older picture is the old placeholder with no way into the game, and the sections of about 10:10 AM and 10:24 AM MT above hold the rest.\n"
        "- LR460 to LR463, corrections: key names in the text file (LR460), the sorting line, by which blind readers put a strip's cut bodies in time order (LR461), the look forms (LR462), and a new entry for moment 7 of `AT93-1` (LR463).\n"
        "- LR467, which attacks get a ground mark: ruled in ten points on his words of about 2:15 PM MT, Nov 30, which the section of that time above holds whole, with how Project Planner reads them and which calls in it are Project Planner's.\n"
        "- LR468 to LR470, the interface kit, second file: the cutter's gaps 1 to 26 (LR468), the picks 1 to 54 (LR469), and the eleven questions of 4:33 AM MT with the proposals 6a to 6e (LR470). A part is passed, shown with a fault or not yet judged, and no screen is called final while it uses a part that is not passed (LR469 (42)).\n"
        "- LR472, composed screens: a prompt's title is laid for its key's widest fill, so that a prompt has one size whatever it names (LR472 (1)); and the answers to the compose tool builder's job 4 report, in nine points (LR472 (2)).\n"
        "\n"
        "The section Rulings LR231 to LR332 above lists three points as still being worked at 3:30 AM MT. The 124 questions are ruled (LR334 to LR457). Where the rider's hurt area sits (LR324) is closed by LR333. The composing of every screen and state, and the second pass on the Round 6 pictures still at fault, go on.\n"
    )
    add('P02', 'LR333 to LR477', PLAN,
        "## Open, for Brandon\n",
        a2 + "\n## Open, for Brandon\n",
        'Task A2: the new section. First paragraph and the line What was written are the lead\'s, letter for letter, with the marker left for the lead; the eight bullets and the closing paragraph are worded from the ruling files.',
        [['TASK', 26, 49], ['ANSWERS', 144, 144], ['R6', 16, 16], ['COMMON', 43, 78], ['PLANB', 643, 662], ['HIS', 1, 1], ['HIS', 24, 24], ['R6', 21, 21], ['R6', 27, 30], ['R6', 105, 109], ['R6', 224, 224],
         ['G_WIDTHS', 263, 293], ['G_WIDTHS', 316, 325], ['G_B4', 32, 37], ['G_B2', 13, 13], ['G_B6', 5, 5], ['G_M5B', 33, 35], ['KIT2', 1, 1],
         ['G2', 15, 27], ['G_WHO', 1, 1], ['G_P8', 1, 1], ['G_P8', 95, 95], ['R7', 39, 39]])

    add('P03', 'LR333 to LR477', PLAN,
        "Brought up to date on Nov 30, 2026, at 3:30 AM MT, after rulings LR231 to LR332 (the section above). Before that it was brought up to date earlier that night,",
        "Brought up to date on Nov 30, 2026, at " + CLOCK_A3 + " MT, after his messages of about 10:10 AM, 10:24 AM and 2:15 PM MT that day and rulings LR333 to LR477 (the sections above). Before that it was brought up to date on Nov 30, 2026, at 3:30 AM MT, after rulings LR231 to LR332. Before that it was brought up to date earlier that night,",
        'Task A3, first point: the new first sentence (the lead\'s words, with the clock read when this edit was written) and the old first sentence in the form the lead gives.',
        [['TASK', 51, 53], ['ANSWERS', 141, 141], ['CLOCK', 1, 1]])

    add('P04', 'LR443', PLAN,
        "(LR110; the list is under What the sentence approved, above).",
        "(LR110; the list is under What the sentence approved, above). The mutation names stay as their keys have them until he confirms them; a name is text by code (LR443).",
        'Task A3, The working names: RULINGS-6.md line 194 (M66), its words.',
        [['R6', 194, 194]])

    add('P05', 'LR459 (4), LR378', PLAN,
        "He has not spoken on it.",
        "He has not spoken on it. The lettering stays his to choose, and no kit part carries the title (LR459 (4)). The composed Title has a reserved box for it: until he picks the lettering the box holds `menu.title.logo` set by code in the display face, the tile says `Title lettering: stand-in set by code`, and nothing is painted for it (LR378).",
        'Task A3, The title\'s lettering: RULINGS-6.md line 14 (TW4) and line 113 (M1), their words.',
        [['R6', 14, 14], ['R6', 113, 113]])

    add('P06', 'LR468 (7)', PLAN,
        "He has not seen that edit.",
        "He has not seen that edit. The app icon is still his to look at, `UI55-1` beside `UI9-4`; the emblem pressed into the crest of every panel is the main shape of the app icon, laid by code as one file, and it follows his pick (LR468 (7)).",
        'Task A3, every bullet searched: KIT-RULINGS-2.md line 63 (KG7) speaks of the app icon as still his to look at. Added to the end of the bullet.',
        [['KIT2', 63, 63]])

    pictures = ("Three pictures made for his look are in `research/round7/lead/g23/for_brandon/`: `brandon_honest_paint.jpg` (where the rider is hurt), `brandon_overlap_paint.jpg` (when attacks overlap) and `brandon_bolt_line.jpg` (the Bolt's line). He has not been sent them yet; they go to him with the summary.")
    add('P07', 'LR333, LR464 (4), LR464 (1), (7), (9), LR458, LR471, LR467 (4), LR369, LR412, LR334 to LR457', PLAN,
        "\n- The mounts, two older points.",
        "\n- Things decided for him on Nov 30 that wait for his look (each a PROPOSAL of Project Planner's, LR333 to LR477): where a danger mark is painted, each mark as its card shape grown by `mark_paint_outset_L` = 0.47 L (LR333); marks that overlap each painted whole, the one that lands soonest on top (LR464 (4)); the Bolt's track shown whole from the first frame of the tell, its lit stretch with a dark surround and the stretch not yet lit drawn faint, at `bolt_track_ghost_strength` 0.50 and on LA5 0.65 (LR464 (1), (7) and (9)); a way out 2.1 L wide between two damage cards (LR458), and the cards changed for it, M4 Bolt Wall and W4 Muster Line in shape and nine others in a number (LR471); the two calls his words of about 2:15 PM MT, Nov 30 left open, that the hound's pounce (Cut-in) gets no mark and that the shots of elites and bosses keep their lines, told to him in the reply sent just before 2:19 PM MT, Nov 30, and not answered when the section of about 2:15 PM MT above was written, at 5:38 PM MT (LR467 (4)); on FALLEN, the field frozen under a crimson-dark vignette at the screen's edges only (LR369); the knight marker on the World Map, drawn as the crimson rider of `UI12-2` (LR412); and the answers to the 124 questions about what a screen shows, as a whole (LR334 to LR457). " + pictures + "\n- The mounts, two older points.",
        'Task A3: the new bullet after Things decided for him on Nov 30, worded the same way; its last two sentences are the lead\'s, letter for letter. The following bullet\'s opening is repeated unchanged as the anchor.',
        [['TASK', 51, 67], ['R6', 21, 21], ['R6', 224, 224], ['G_B4', 32, 37], ['G_B2', 13, 13], ['G_B6', 5, 7], ['G_B7', 15, 15],
         ['G_WIDTHS', 263, 275], ['G_WHO', 37, 42], ['HIS', 68, 68], ['R6', 78, 78], ['R6', 154, 154], ['PLANB', 660, 660]])

    add('P08', 'LR453, LR455, LR456', PLAN,
        "no round draws either again for its words (LR103).",
        "no round draws either again for its words (LR103). Ruled again on Nov 30 for the composed screens: the ending's words are his, and until then the Ending holds `DUSK KNIGHT`, the painting and `CONTINUE`, no prose (LR453); the names in the credits are his, and until then the Credits hold the title over an empty panel, with Back as the arrow box (LR455); `WORLD MAP` shows only in the campaign's finale, and a later viewing of the Credits shows Back alone (LR456).",
        'Task A3, The ending\'s words and the names in the credits: RULINGS-6.md lines 207, 209 and 210 (M76, M78, M79), their words.',
        [['R6', 3, 3], ['R6', 207, 210]])

    add('P09', 'LR382, LR430, LR413, LR403 (a)', PLAN,
        "\n\nNot asked again: the nine mounts are looks only",
        "\n- The NEW mark and the equipped rider in the title art. Both stay proposals of record, and both are drawn as the plan has them so that he can judge them on the composed Main (LR382). The mark itself stays his to pass (LR430).\n"
        "- The emblems on the eight lord flags of the World Map. They are working emblems, a PROPOSAL of Project Planner's (`game-plan/SCREENS-menus.md`, the row World map, realm), and the eight are drawn until he answers (LR413).\n"
        "- The controller list in Remap, an addition of Project Planner's that he can cut (LR403 (a)). When a controller is attached, the Remap view holds a second list for it, under two tabs `Keyboard` and `Controller`. It is shown to him as an addition, and no layout depends on it: without it the view has no tabs."
        "\n\nNot asked again: the nine mounts are looks only",
        'Task A3: three new bullets after the bullet on the ending\'s words. RULINGS-6.md lines 117 (M5), 178 (M53, last sentence), 155 (M36) and 142 (M26a), their words. The opening of the next paragraph is repeated unchanged as the anchor.',
        [['R6', 117, 117], ['R6', 178, 178], ['R6', 155, 155], ['R6', 142, 142], ['SMENUS', 479, 479]])

    add('P10', 'LR467, LR333, LR464', PLAN,
        "- The danger marks: the shapes and what they mean are kept, the paint changes, and `FX9-3` and `FX9-6` are each split in two (LR160 to LR164).",
        "- The danger marks: the shapes and what they mean are kept, the paint changes, and `FX9-3` and `FX9-6` are each split in two (LR160 to LR164). Which attacks carry a mark is settled by his words of about 2:15 PM MT, Nov 30 (LR467), and where and how a mark is painted is ruled again in LR333 and LR464, each a PROPOSAL of Project Planner's that waits for his look.",
        'Task A3: the closing sentence of the bullet The danger marks, the sense as the task gives it.',
        [['TASK', 68, 68]])

    block215 = ("Settled by his words of about 2:15 PM MT, Nov 30:\n"
                "\n"
                "- Which attacks show an outline on the ground. Not every enemy's: elites and bosses do, and so does an attack that is not just a swing in front of the enemy and goes across the map. A swing in front of an enemy gets none, and a projectile gets none. How Project Planner reads this, and the calls in it that are Project Planner's and not his, are in the section of that time above and in LR467.\n")
    add('P11', 'LR467', PLAN,
        "(MEASURED from the pictures; `game-plan/BALANCE-feel.md`, section 1).\n",
        "(MEASURED from the pictures; `game-plan/BALANCE-feel.md`, section 1).\n\n" + block215,
        'Task A3: the block after Settled by his words of about 12:24 PM MT, Nov 29 and its bullet, the lead\'s words letter for letter.',
        [['TASK', 60, 66]])

    add('P12', 'LR333 to LR477', PLAN,
        "and nothing in rulings LR222 to LR332 is a limit of his.\n",
        "and nothing in rulings LR222 to LR332 is a limit of his. It holds after his messages of Nov 30, 2026, of about 10:10 AM, 10:24 AM and 2:15 PM MT: they state none, and nothing in rulings LR333 to LR477 is a limit of his.\n",
        'Task A4: the closing sentence of Not decided here, the lead\'s words letter for letter.',
        [['TASK', 71, 71], ['ANSWERS', 142, 142]])

    # ---------------------------------------------- game-plan/GAME-PLAN-systems.md, section 14
    add('S01', 'LR222 to LR477, LR467', SYS,
        "The nine are listed in `PLAN.md`, under What the sentence approved.\n",
        "The nine are listed in `PLAN.md`, under What the sentence approved.\n"
        "\n"
        "Brought up to date on Nov 30, 2026, after rulings LR222 to LR477. HIS (Nov 30, about 12:30 AM MT, to Project Planner): " + Q1 + " and " + Q2 + ". So while he sleeps Project Planner keeps working with the reference chat, and a decision that comes up is made on Project Planner's best recommendation, thought through, by what gives the player the most fun, the best experience and the highest quality; rulings made under these words start at LR231, and each is a PROPOSAL of Project Planner's and his to change. HIS (Nov 30, about 2:15 PM MT, to Project Planner): " + Q3 + ". So the outline on the ground that shows where an attack will land is not drawn for every enemy: it is drawn for elites and bosses, and for an attack that is not just a swing in front of the enemy and goes across the map, and a swing in front of an enemy and a projectile get none (LR467). His words of Nov 30 are whole in `PLAN.md`, under the four headings of that date.\n",
        'Task B, first point: the new paragraph, with his words of about 12:30 AM MT read by this script from PLAN.md and those of about 2:15 PM MT read from his_words_sections.md, each followed by one sentence from the lines Settled by these words of its section.',
        [['TASK', 77, 77], ['PLANB', 617, 627], ['HIS', 49, 59], ['LRB', 284, 284], ['LRB', 312, 312]])

    add('S02', 'LR459 (4), LR378', SYS,
        "and a separate logo is made for the store page.",
        "and a separate logo is made for the store page. It stays his to choose, and no kit part carries the title (LR459 (4)); until he picks the lettering, the composed Title holds `menu.title.logo` set by code in a reserved box (LR378).",
        'Task B, What only he can decide: the short form of P05.',
        [['R6', 14, 14], ['R6', 113, 113]])

    add('S03', 'LR468 (7)', SYS,
        "is edited once into a plain square without rounded corners.",
        "is edited once into a plain square without rounded corners. The emblem pressed into the crest of every panel is the main shape of the app icon, one file that follows his pick (LR468 (7)).",
        'Task B, What only he can decide: the short form of P06.',
        [['KIT2', 63, 63]])

    add('S04', 'LR453, LR455', SYS,
        "- The ending's words and the names in the credits (LR103).",
        "- The ending's words and the names in the credits (LR103). Until he gives them, the Ending holds `DUSK KNIGHT`, the painting and `CONTINUE`, no prose (LR453), and the Credits hold the title over an empty panel (LR455).",
        'Task B, What only he can decide: the short form of P08.',
        [['R6', 207, 209]])

    add('S05', 'LR230, LR225, LR233, LR232, LR110, LR443, LR247 (4), LR231 to LR332, LR333 to LR477, LR382, LR430, LR413, LR403 (a)', SYS,
        "\n\nSettled by his own words on Nov 29:\n",
        "\n- The ground view: flat or tilted. Working rule: flat (LR230). He has never been shown the two side by side; the reference chat makes one pair, and he is shown it.\n"
        "- The White Hart's picture: the first take `MO15-1` or the second take `MO16-1` (LR225). Working picture: the first take, `MO15-1` (LR233). He is shown both.\n"
        "- The typeface. PROPOSAL: Vollkorn Bold for headings, buttons and numbers, with Noto Sans for small text (LR232). He has not seen the boards; they go to him.\n"
        "- The working names: the two new lands, their lords, enemies and bosses, and the eighteen mutation stages (LR110). The mutation names stay as their keys have them until he confirms them (LR443).\n"
        "- Whether the game has shrines the rider can use. The plan has shrines only as scenery, and the word was struck from the guide arrows (LR247 (4)).\n"
        "- Things decided for him on Nov 30 that wait for his look, LR231 to LR332. PROPOSAL: one coded outline pair on every body and the rider (LR323); the bodies sent back or made by code (LR248 to LR267); the selected tab painted without rivets and the Codex's three tabs at 13 pt (LR332); the Store's tabs as a block of always-visible tabs on the upright phone (LR244, LR332).\n"
        "- Things decided for him on Nov 30 that wait for his look, LR333 to LR477. PROPOSAL: where a danger mark is painted (LR333); how marks are painted where they overlap (LR464 (4)); the Bolt's track (LR464 (1), (7) and (9)); the way-out width of 2.1 L (LR458) and the cards changed for it (LR471); the two calls of LR467 (4), told to him just before 2:19 PM MT, Nov 30; the vignette on FALLEN (LR369); the knight marker on the World Map (LR412); the answers to the 124 questions about what a screen shows (LR334 to LR457). Three pictures made for his look are in `research/round7/lead/g23/for_brandon/`; he has not been sent them yet.\n"
        "- The mounts, two older points: to confirm that `MO1` means the horse, and whether a lord's mount can also be bought. Working pick: earned from lords, not sold (D32).\n"
        "- Whether a mount shows every mutation line it has, or at most three. Working pick: every line (D30).\n"
        "- The NEW mark and the equipped rider in the title art. Both are drawn as the plan has them so that he can judge them on the composed Main (LR382); the mark itself stays his to pass (LR430).\n"
        "- The emblems on the eight lord flags of the World Map. The eight working emblems are drawn until he answers (LR413).\n"
        "- The controller list in Remap. PROPOSAL: a second list for a controller, under two tabs `Keyboard` and `Controller`; an addition he can cut, and no layout depends on it (LR403 (a))."
        "\n\nSettled by his own words on Nov 29:\n",
        'Task B, What only he can decide: every point PLAN.md\'s list holds after A3 that section 14 did not hold, in the section\'s short form, added after its last bullet. The lines already there are kept. The next heading line is repeated unchanged as the anchor.',
        [['PLANB', 670, 686], ['R6', 117, 117], ['R6', 178, 178], ['R6', 155, 155], ['R6', 142, 142], ['R6', 194, 194],
         ['TASK', 51, 67], ['R6', 224, 224], ['SYSB', 651, 671]])

    add('S06', 'LR467', SYS,
        "Every number in the plan is written for it.\n",
        "Every number in the plan is written for it.\n"
        "\n"
        "Settled by his own words on Nov 30:\n"
        "\n"
        "- Which attacks show an outline on the ground (his words of about 2:15 PM MT, Nov 30, in the paragraph above that begins Brought up to date on Nov 30, 2026). Not every enemy's: elites and bosses do, and so does an attack that is not just a swing in front of the enemy and goes across the map. A swing in front of an enemy gets none, and a projectile gets none. How Project Planner reads this, and the calls in it that are Project Planner's and not his, are in `PLAN.md`, under Brandon's words of about 2:15 PM MT, Nov 30, 2026, and in LR467.\n",
        'Task B: the block Settled by his own words on Nov 30, the one bullet of P11 in the section\'s form.',
        [['TASK', 60, 66], ['HIS', 49, 49]])

    add('S07', 'LR467, LR333, LR464', SYS,
        "(LR160 to LR164, after LR17).",
        "(LR160 to LR164, after LR17). Which attacks carry a mark is settled by his words of about 2:15 PM MT, Nov 30 (LR467), and where and how a mark is painted is ruled again in LR333 and LR464, each a PROPOSAL of Project Planner's that waits for his look.",
        'Task B, No longer open choices, the bullet on danger marks: the same pointer as P10.',
        [['TASK', 68, 68]])

    add('S08', 'LR230, LR232, LR231, LR323, LR333, LR458, LR471, LR464 (4), LR464 (1), LR467 (1), LR467 (2), LR425', SYS,
        "- Every mutation line shown at once, not at most three (D30).\n",
        "- Every mutation line shown at once, not at most three (D30).\n"
        "- The ground flat to the screen: everything that lies on the ground is drawn at its true shape, and the tilt of the land paintings is not the game's (LR230).\n"
        "- The typeface: Vollkorn Bold for titles, button labels, names and numerals, and Noto Sans for small text and help lines (LR232).\n"
        "- Every screen picture made by the compose tool from painted blank kit parts, painted art and words set in the typeface; the generator never paints a whole screen, a word or a size (LR231).\n"
        "- One coded outline pair on every enemy, giant, boss, lord and the rider, on every land: the dark edge `#141516`, 0.0207 L wide, and the ivory companion `#E7E6E1`, 0.0104 L, just inward (LR323).\n"
        "- Each danger mark painted as its card's shape grown by `mark_paint_outset_L`, 0.47 L; the hit rule and every number stay, and a hit lands only with the rider's ground pivot at least 0.15 L inside the paint (LR333).\n"
        "- A way out counted only with 1.16 L of floor neither painted nor solid at its tightest point; between two damage cards that is 2.1 L, and `EscapeGap` and `boss_safe_gap_L` are both 2.1 L (LR458, LR471).\n"
        "- Marks that overlap each painted whole, one over another, the one that lands soonest on top, with the wash's stacking stopped at two (LR464 (4)).\n"
        "- The Bolt's track shown whole from the first frame of the tell, the stretch not yet lit drawn faint (LR464 (1)).\n"
        "- No ground mark on a regular enemy's close strike or on a regular enemy's shot; the wind-up is the warning (LR467 (1) and (2)). That a swing in front of an enemy and a projectile get none is his word (above). Which attacks count as a close strike is Project Planner's reading, and so is its line at 2.0 L, `regular_mark_min_travel_L` (LR467 (1)).\n"
        "- The wallet in the Outfitter's header; nothing is bought there (LR425, which amends LR127).\n",
        'Task B, Working picks made for him: the ten lines of the lead\'s list, each from its row or ruling file.',
        [['LRB', 308, 308], ['LRB', 318, 319], ['LRB', 410, 410], ['R6', 21, 21], ['R6', 224, 224], ['G_B4', 32, 34],
         ['G_B2', 13, 13], ['G_WHO', 19, 31], ['R6', 170, 170], ['G_WIDTHS', 290, 292]])

    # ------------------------------------------------------------ game-plan/README.md
    add('S09', 'LR225 (3), LR233', SYS,
        "- The ninth mount: the White Hart, `MO15-1`, with one second take (LR111 to LR117)." + "\n",
        "- The ninth mount: the White Hart, `MO15-1`, with one second take (LR111 to LR117). The second take is drawn (`MO16-1`); the working picture is the first take (LR233), and which of the two is the picture is his to pick (LR225 (3))." + "\n",
        'The lead\'s answer A12 point 8, letter for letter: the line The ninth mount under No longer open choices is brought up to LR225 and LR233.',
        [['ANSWERS', 148, 148], ['LRB', 303, 303], ['LRB', 320, 320]])

    add('S10', 'LR233', SYS,
        "(LR72, LR111; MO15-1 until its second take passes).",
        "(LR72, LR111); the working picture is the first take, `MO15-1` (LR233).",
        'The lead\'s answer A12 point 8, letter for letter: the working pick White Hart is brought up to LR233.',
        [['ANSWERS', 149, 149], ['LRB', 320, 320]])

    add('G01', 'LR222 to LR477; LR339, LR459, LR467', GPR,
        "His words of Nov 29 are whole in `PLAN.md`, under the four headings of that date.\n",
        "His words of Nov 29 are whole in `PLAN.md`, under the four headings of that date.\n"
        "\n"
        "Brought up to date on Nov 30, 2026. Round 6 was run, and the reference chat reported on it (`PLAN.md`, under The reference chat's report on Round 6, Nov 29, 2026, 11:50 PM MT): at its tenth landing, at 12:25 AM MT, Nov 30, all 842 entries had landed (STATED, its commit messages), and 1,129 pictures are shown, 932 as passes and 197 with a fault written on them (MEASURED by Project Planner); a second pass on the pictures still at fault follows. Rulings LR222 to LR230 were written in the night, before Brandon's words of about 12:30 AM MT, Nov 30, 2026; LR231 to LR332 were made in the night under those words, and LR333 to LR477 in the day under them. Three of the day's rest on words of his: LR339 on his words of about 12:24 PM MT, Nov 29 (the view size), LR459 on his two messages of the morning of Nov 30 (the title word), and LR467 on his words of about 2:15 PM MT, Nov 30 (which attacks get a ground mark). All the others are PROPOSALS of Project Planner's: he has seen none of them and chose none, and each is his to change. His words of Nov 30 are whole in `PLAN.md`, under the four headings of that date.\n",
        'Task C, first point: the new paragraph, five sentences after its opening. Round 6 from PLAN.md lines 602 to 614 only; LR222 to LR230 as LEAD-RULINGS.md line 284 has them (written before his words).',
        [['TASK', 85, 85], ['PLANB', 602, 615], ['LRB', 282, 284], ['LRB', 312, 312], ['TASK', 26, 33]])

    add('G02', 'LR467', GPR,
        "with times, reach, danger mark and sound.",
        "with times, reach, danger mark and sound; a regular enemy's close strike and its shot have no ground mark (LR467).",
        'Task C, the table What his message asked, the row on enemy attacks: the fewest words. RULING-MARKS-WHO.md lines 28 and 29 (MW1 points 3 and 4).',
        [['G_WHO', 28, 29]])

    add('G03', 'LR222 to LR477', GPR,
        "Project Planner's rulings, LR1 to LR221, made where two files disagreed or a file left a gap. LR1 to LR94 are of Nov 28, 2026. LR95 to LR221, of Nov 29, 2026, carry out the nine recommendations on Round 5. A ruling wins over a file. They are Project Planner's decisions, not Brandon's |",
        "Project Planner's rulings, LR1 to LR477, made where two files disagreed or a file left a gap. LR1 to LR94 are of Nov 28, 2026. LR95 to LR221, of Nov 29, 2026, carry out the nine recommendations on Round 5. LR222 to LR332, of Nov 30, 2026, up to 3:25 AM MT, are on the Round 6 run (to LR230) and on the second pass and the kit (from LR231). LR333 to LR477, of Nov 30, 2026, 10:12 AM to 4:57 PM MT, are on where a danger mark is painted and which attacks get one, what counts as a way out, the 124 open questions of the screens, the title word and the interface kit. A ruling wins over a file. They are Project Planner's decisions, not Brandon's; LR339, LR459 and LR467 rest on words of his, which `PLAN.md` holds whole |",
        'Task C, the table The files, the row of LEAD-RULINGS.md: LR1 to LR477, with one clause each for LR222 to LR332 and LR333 to LR477, and the three rulings that rest on his words.',
        [['LRB', 280, 280], ['LRB', 308, 308], ['LRB', 310, 310], ['PLANB', 643, 643], ['TASK', 26, 33], ['TASK', 49, 49], ['R6', 5, 5], ['R6', 19, 23], ['R6', 101, 101], ['R6', 222, 222]])

    add('G04', 'LR231, LR331 (6)', GPR,
        "the reviewers' reports behind LR95 to LR221, the proofs and the tools.\n",
        "the reviewers' reports behind LR95 to LR221, the proofs and the tools.\n"
        "- `research/round7/`: the work of Nov 30, 2026: Project Planner's ruling files under `lead/`, the helpers' reports under `reports/`, and the lists of every screen and state under `compose/list/`.\n"
        "- The check of text fit of record: from Nov 30, 2026 it is `dk/tests/check_text_real.py` of the compose tool (LR331 (6)), which sets every string in the real typeface and measures it. The old `model/check_text.py` counts characters; it stays as the record.\n",
        'Task C, Outside this folder: one line for research/round7/ and one for the check of record, in the words of PLAN.md lines 656 to 658 and 660.',
        [['PLANB', 654, 660], ['LRB', 312, 314]])

    add('G05', 'LR378, LR459 (4)', GPR,
        "the title lettering (`UI32`).",
        "the title lettering (`UI32`). Until he picks the lettering, the composed Title holds `menu.title.logo` set by code in a reserved box, and no kit part carries the title (LR378, LR459 (4)).",
        'Task C, Still Brandon\'s to decide: the short form of P05.',
        [['R6', 14, 14], ['R6', 113, 113]])

    add('G06', 'LR453, LR455, LR443, LR468 (7), LR382, LR430, LR413, LR403 (a), LR333 to LR477', GPR,
        "- The ending's words and the names in the credits (LR103).\n- A moving preview of the chest opening and the evolution: in or out.\n",
        "- The ending's words and the names in the credits (LR103, LR453, LR455).\n- A moving preview of the chest opening and the evolution: in or out.\n"
        "- The ground view, flat or tilted; the working rule is flat (LR230).\n"
        "- The White Hart's picture, `MO15-1` or `MO16-1`; the working picture is `MO15-1` (LR225, LR233).\n"
        "- The typeface; the working pick is Vollkorn with Noto Sans (LR232).\n"
        "- The working names of the two new lands, their lords, enemies and bosses, and of the eighteen mutation stages (LR110, LR443).\n"
        "- The export of the app icon (LR159), and with it the crest's emblem, which follows his pick (LR468 (7)).\n"
        "- Whether the game has shrines the rider can use (LR247 (4)).\n"
        "- The mounts: that `MO1` means the horse, whether a lord's mount can also be bought, and whether a mount shows every mutation line it has or at most three.\n"
        "- The NEW mark and the equipped rider in the title art (LR382, LR430), the emblems on the eight lord flags of the World Map (LR413), and the controller list in Remap, an addition of Project Planner's that he can cut (LR403 (a)).\n"
        "- What was decided for him on Nov 30 and waits for his look: rulings LR231 to LR332 and LR333 to LR477, each a PROPOSAL of Project Planner's. `PLAN.md` names the points and the three pictures made for his look.\n",
        'Task C, Still Brandon\'s to decide: every point of the long lists that was not here, named in a few words with its LR number; the two lines above are repeated, the first with LR453 and LR455 added.',
        [['PLANB', 670, 686], ['R6', 117, 117], ['R6', 155, 155], ['R6', 142, 142], ['R6', 178, 178], ['R6', 194, 194], ['R6', 207, 209], ['KIT2', 63, 63], ['COMMON', 60, 60], ['TASK', 51, 67]])

    add('G07', 'LR467', GPR,
        "the size every number in the plan is written for.\n",
        "the size every number in the plan is written for.\n"
        "- Which attacks show an outline on the ground. His words of about 2:15 PM MT, Nov 30, 2026, are whole in `PLAN.md`. Not every enemy's: elites and bosses do, and so does an attack that is not just a swing in front of the enemy and goes across the map. A swing in front of an enemy gets none, and a projectile gets none. How Project Planner reads this is in LR467.\n",
        'Task C, No longer on that list: the short form of P11.',
        [['TASK', 60, 66], ['HIS', 49, 49]])

    add('G08', 'LR333, LR464', GPR,
        "He chose no detail of them, and each is his to change.\n",
        "He chose no detail of them, and each is his to change. Where and how a danger mark is painted is ruled again in LR333 and LR464, each a PROPOSAL of Project Planner's that waits for his look.\n",
        'Task C, No longer on that list: the pointer of P10 on the danger marks, in short.',
        [['TASK', 68, 68]])

    add('G09', 'LR230, LR232, LR231, LR323, LR333, LR464 (4), LR464 (1), LR458, LR471, LR467 (1), LR425', GPR,
        "and of the eighteen mutation stages.\n",
        "and of the eighteen mutation stages.\n"
        "- The ground is flat to the screen (LR230).\n"
        "- The typeface is Vollkorn Bold with Noto Sans (LR232), and every screen is composed by code from painted parts, painted art and words set in that typeface (LR231).\n"
        "- One coded outline pair on every body and the rider (LR323).\n"
        "- A danger mark is painted as its card's shape grown by `mark_paint_outset_L` (LR333); marks that overlap are each painted whole (LR464 (4)); the Bolt's track shows whole from the first frame of the tell (LR464 (1)).\n"
        "- A way out is 2.1 L wide between two damage cards (LR458, LR471).\n"
        "- A regular enemy's close strike and its shot carry no ground mark; the line at 2.0 L, `regular_mark_min_travel_L`, is Project Planner's (LR467 (1)).\n"
        "- The wallet stands in the Outfitter's header (LR425).\n",
        'Task C, Working picks he can overrule: the short form of S08.',
        [['LRB', 308, 308], ['LRB', 318, 319], ['LRB', 410, 410], ['R6', 21, 21], ['R6', 224, 224], ['G_B4', 32, 34], ['G_B2', 13, 13], ['G_WHO', 19, 31], ['R6', 170, 170]])

    add('G10', 'LR248 to LR267', GPR,
        "go back in Round 6 (LR170 to LR182).",
        "go back in Round 6 (LR170 to LR182). Round 6 was run; the bodies sent back or made by code after it are in LR248 to LR267.",
        'Task C, Known limits: a closing sentence where PLAN.md says what became of it (PLAN.md lines 651 and 670 to 683, its words).',
        [['PLANB', 643, 683]])

    add('G11', 'LR231', GPR,
        "go back in Round 6 (LR126 to LR158).",
        "go back in Round 6 (LR126 to LR158). Round 6 was run; since Nov 30, 2026 every screen is composed again by code, and the Round 6 and earlier screen pictures stand as look references (LR231).",
        'Task C, Known limits: a closing sentence from LR231\'s row (LEAD-RULINGS.md line 318), its words.',
        [['LRB', 318, 318]])

    add('G12', 'LR331 (6), LR231', GPR,
        "What each printed on Nov 28 is saved beside it in `model/`.\n",
        "What each printed on Nov 28 is saved beside it in `model/`.\n"
        "- `check_text.py` is the old check of text fit, which counts characters. It stays as the record and is still run. It ends with exit code 1 on one refusal that is taken, `menu.codex.tab_bestiary`; any other error of it still fails (LR331 (6)).\n"
        "- From Nov 30, 2026 the plan's check of text fit is `check_text_real.py` of the compose tool (`research/round7/compose/`, LR231), run as `python3 -m dk.tests.check_text_real`. It makes the same eight checks with every width measured in the real typefaces, and it must exit 0 (LR331 (6)).\n",
        'Task C, How to check it: the check of record with its command, as LR331 (6) gives it (LEAD-RULINGS.md line 418); the tool\'s folder as LR231\'s row names it (line 318).',
        [['LRB', 418, 418], ['LRB', 318, 318], ['PLANB', 656, 658]])

    # ---------------------------------------------------------------------- README.md
    add('R01', 'LR222 to LR230', ROOTR,
        "Five reference rounds are done, and the game is still at the reference stage:",
        "Five reference rounds are done and the sixth, Round 6, was run; a second pass on its pictures still at fault follows. The game is still at the reference stage:",
        'Task D, the stage paragraph: what PLAN.md states of Round 6 (lines 602 to 614) and nothing else. PLAN.md does not say that Round 6 is closed, so this does not either.',
        [['PLANB', 602, 615]])

    add('R02', 'LR222 to LR477', ROOTR,
        "The rulings now run LR1 to LR221.",
        "The rulings now run LR1 to LR477: LR222 to LR332, of Nov 30, 2026, up to 3:25 AM MT, are on the Round 6 run, the second pass and the interface kit, and LR333 to LR477, of the same day, 10:12 AM to 4:57 PM MT, are on the danger marks, the way out, the open questions of the screens, the title word and the kit. They are PROPOSALS of Project Planner's that Brandon has not seen, but for three that rest on words of his (`PLAN.md`, under Rulings LR333 to LR477).",
        'Task D: LR1 to LR477 with one clause each for LR222 to LR332 and LR333 to LR477.',
        [['LRB', 280, 280], ['LRB', 310, 310], ['PLANB', 643, 643], ['TASK', 26, 33], ['R6', 5, 5], ['R6', 19, 23], ['R6', 101, 101], ['R6', 222, 222]])

    add('R03', 'LR231', ROOTR,
        "Its prompt is `prompts/08-round-6-the-fixes.md`.\n",
        "Its prompt is `prompts/08-round-6-the-fixes.md`. It was run: at the reference chat's tenth landing (12:25 AM MT, Nov 30, 2026) all 842 entries had landed (STATED, its commit messages), and 1,129 pictures are shown, 932 as passes and 197 with a fault written on them (MEASURED by Project Planner). A second pass on the pictures still at fault follows (`PLAN.md`, under The reference chat's report on Round 6).\n"
        "- A seventh round of work (`research/round7/`) is under way. It goes without the picture generator where that cannot hold a size or a word: every screen is composed by code from painted blank parts, painted art and words set in a real typeface (LR231). Brandon's words of Nov 30, 2026 are whole in `PLAN.md`, and what was decided for him that day waits for his look (`PLAN.md`, under Open, for Brandon).\n",
        'Task D: Round 6 was run, from PLAN.md lines 602 to 614 only; a seventh round of work, with LR231 in the words of PLAN.md line 649.',
        [['PLANB', 602, 615], ['PLANB', 649, 649], ['TASK', 95, 95]])

    add('R04', 'LR222 to LR477', ROOTR,
        "Its `README.md` is the way in. Kept for the record |\n",
        "Its `README.md` is the way in. Kept for the record |\n"
        "| `research/round7/` | How the Round 6 run was judged and the rulings from LR222 on were made: Project Planner's ruling files (`lead/`), the helpers' reports behind the rulings (`reports/`), and the compose tool with the lists of every screen and state (`compose/`, `compose/list/`). The work goes on |\n",
        'Task D, the table Folders: a row for research/round7/ in the manner of the row for research/round6/.',
        [['LRB', 284, 284], ['LRB', 314, 314], ['PLANB', 606, 614], ['PLANB', 660, 660]])

    add('R05', 'LR222 to LR477', ROOTR,
        "and brought up to date on Nov 29, 2026, after Round 5: rules, numbers,",
        "and brought up to date on Nov 29, 2026, after Round 5 " + "and on Nov 30, 2026, after rulings LR222 to LR477" + ": rules, numbers,",
        'The lead\'s answer A12 point 9: the row of game-plan/ in the table Folders gains the words I offered, put after the words after Round 5 so that the sentence stays true.',
        [['ANSWERS', 150, 150]])

    return E, his_text


def spans(text, s):
    out, i = [], text.find(s)
    while i >= 0:
        out.append(i)
        i = text.find(s, i + 1)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    ap.add_argument('--check-only', action='store_true')
    ap.add_argument('--emit', action='store_true', help='write edits.json and EDITS.md beside this script (line numbers are those of --root)')
    a = ap.parse_args()
    if '@' in CLOCK_A3:
        die('CLOCK_A3 is not set')
    edits, his_text = build(a.root)

    ids = [e['id'] for e in edits]
    if len(set(ids)) != len(ids):
        die('an edit id is used twice')
    files = []
    for e in edits:
        if e['file'] not in files:
            files.append(e['file'])

    plan = {}
    bad = []
    for f in files:
        path = os.path.join(a.root, f)
        text = open(path, encoding='utf-8', newline='').read()
        todo, done = [], []
        for e in (x for x in edits if x['file'] == f):
            n_new = len(spans(text, e['new']))
            n_old = len(spans(text, e['old']))
            inner = len(spans(e['new'], e['old']))
            if n_new == 1 and n_old == inner:
                done.append(e)
            elif n_new == 0 and n_old == 1:
                todo.append((text.find(e['old']), e))
            else:
                bad.append((e, 'old occurs %d times, new occurs %d times' % (n_old, n_new)))
        todo.sort(key=lambda t: t[0])
        for (p1, e1), (p2, e2) in zip(todo, todo[1:]):
            if p1 + len(e1['old']) > p2:
                bad.append((e2, 'its old string overlaps that of ' + e1['id']))
        plan[f] = (path, text, todo, done)

    if bad:
        print('NOTHING CHANGED. %d edit(s) cannot be applied:' % len(bad))
        for e, why in bad:
            print('--- %s (%s) in %s: %s' % (e['id'], e['ruling'], e['file'], why))
            print('old: ' + e['old'])
            print('new: ' + e['new'])
        sys.exit(1)

    results = {}
    for f in files:
        path, text, todo, done = plan[f]
        new_text = text
        for pos, e in sorted(todo, key=lambda t: -t[0]):
            new_text = new_text[:pos] + e['new'] + new_text[pos + len(e['old']):]
        for e in (x for x in edits if x['file'] == f):
            n_new = len(spans(new_text, e['new']))
            n_old = len(spans(new_text, e['old']))
            inner = len(spans(e['new'], e['old']))
            if n_new != 1 or n_old != inner:
                print('NOTHING CHANGED. After the edits %s would not stand cleanly in %s (new %d times, old %d times).' % (e['id'], f, n_new, n_old))
                sys.exit(1)
        results[f] = (path, text, new_text, len(todo), len(done))

    if a.emit:
        emit(edits, a.root)

    changed = 0
    for f in files:
        path, text, new_text, n_todo, n_done = results[f]
        before, after = text.count('\n'), new_text.count('\n')
        if a.check_only:
            verb = 'would apply'
        else:
            verb = 'applied'
            if new_text != text:
                with open(path, 'w', encoding='utf-8', newline='') as fh:
                    fh.write(new_text)
        changed += n_todo
        print('%s: %d edits %s, %d already in place; lines %d -> %d' % (f, n_todo, verb, n_done, before, after))
    if changed == 0:
        print('Nothing to do: every new string is in place and every old string is gone. No file was changed.')
    elif a.check_only:
        print('Check only: no file was changed.')
    sys.exit(0)


def cell(s, n):
    cut = s[:n]
    more = ' [cut]' if len(s) > n else ''
    return cut.replace('\\', '\\\\').replace('|', '\\|').replace('\n', ' \\n ') + more


def emit(edits, root):
    with open(os.path.join(HERE, 'edits.json'), 'w', encoding='utf-8') as fh:
        json.dump(edits, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    rows = ['# The edits of the plan record integrator',
            '',
            'Written by `apply.py --emit`. %d edits in %d files. The line is that of the old string\'s first letter in the base copy. A cell that was cut ends with [cut]; a line break is shown as \\n. The whole strings are in `edits.json`.' % (len(edits), len({e['file'] for e in edits})),
            '',
            '| id | ruling | file and line | old (first 160 letters) | new (first 240 letters) |',
            '|---|---|---|---|---|']
    for e in edits:
        text = open(os.path.join(root, e['file']), encoding='utf-8', newline='').read()
        pos = text.find(e['old'])
        if pos < 0:
            line = 'not in this copy'
        else:
            line = str(text.count('\n', 0, pos + (len(e['old']) - len(e['old'].lstrip('\n')))) + 1)
        rows.append('| %s | %s | `%s` line %s | %s | %s |' % (e['id'], e['ruling'], e['file'], line, cell(e['old'], 160), cell(e['new'], 240)))
    with open(os.path.join(HERE, 'EDITS.md'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(rows) + '\n')


if __name__ == '__main__':
    main()
