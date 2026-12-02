"""Defeat (Screen 14 of SCREENS-run.md): what was kept and lost, and three ways on: RETRY, UPGRADES, MAIN MENU.
It does not lie over the run: it stands on the Defeat background Brandon picked (LR75), with no HUD and no dim
layer. Wide shapes: the fallen knight at the left, the panel at the right (Round 5 UI28-1, -2, -4). Upright phone:
the fallen knight at the top, the panel under him, the rows in a list that scrolls over the three actions (R44).
Rulings: RULINGS-6 R42 (the boss-ring loss stands as drawn in Round 5: a dash for every value no sample holds, the
LR102 label), R43 (nothing composed changes for the age rating), R44 (upright phone: the rows scroll over the
actions), R38 (a weapon revealed stands in the strip under the header's values).
The panel's arrangement is Victory's (screens/victory.py); the rows and the strip are the library's.
Run:  bash ../dk_decisions/round7/lead/g2/slot.sh python3 make.py defeat --text-scale all
"""
import math
from dk import widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, N
from screens import boss_bar
from screens import victory as V

ID = 'UI63'
TITLE = 'Defeat'
SHEETS = ['UI63', 'UI66', 'UI28', 'UI31']      # Round 6 UI63-1, -2 (moment 3), UI66 moment 5; Round 5 UI28-1 to -4
FX = V.FX

ART_SHARE = 0.22                        # Round 5 UI28-3: the fallen knight has the top 22% of the upright phone
ART_MIN_L = 3                           # PROPOSAL: and never less than 3 L of height or width (knight, horse, sword, banner)
HINT = 'menu.upgrades.up_damage'          # sample B's first buy: MIGHT (SCREENS-run.md line 822)
FIXTURE_FILL = 0.5                      # R42: the boss-ring fixture's bar states nothing; half, as Round 5 drew it

# ---- the checked samples (BALANCE.md section 10, lines 706 and 716; SCREENS-run.md lines 826 and 840)
DMG_B = [('greatsword', 13913, 35), ('knight_lance', 9004, 24), ('spiked_flail', 8404, 22), ('frost_horn', 4483, 17),
         ('iron_bulwark', 3306, 19), ('censer', 2609, 8)]
DMG_D = [('greatsword', 98708, 103), ('spiked_flail', 71354, 76), ('frost_horn', 65693, 72), ('thunder_bell', 59291, 66),
         ('longbow', 33175, 43), ('iron_bulwark', 33048, 45)]
B = {'clock': '06:39', 'kills': 2014, 'level': 19, 'total': 461, 'damage': DMG_B,
     'gold': [('gold_kept', {}, 401), ('gold_lost', {}, 134), ('survival_bonus', {'n': 2}, 50), ('base_pay', {}, 10)]}
D = {'clock': '15:55', 'kills': 7021, 'level': 36, 'total': 828, 'damage': DMG_D,
     'gold': [('gold_kept', {}, 743), ('gold_lost', {}, 248), ('survival_bonus', {'n': 3}, 75), ('base_pay', {}, 10)],
     'ring': {'kind': 'lord', 'name': 'enemy_la1_castellan_vane', 'hp': 0.62, 'phase': 2, 'phases': 3}}
OWED_WORDS = ('Defeat background, clean plate: the fallen knight here', 'Defeat background: the knight here',
              'Defeat art', 'Art')        # the placeholder's words, the longest that fits its window
DASH = V.DASH             # the library's short dash (sheet item 59, P2C-143 (c))
WON = [('run.result.weapon_revealed', {'weapon': 'pyre_nova'}, 400)]     # R38, LR23: the thing a lost reveal level still gives
# R42: no sample holds the Giant Boar Raider loss: every value is a dash, the bar's fill states nothing
NONE = {'clock': None, 'kills': None, 'level': None, 'total': None, 'damage': [(None, None, None)] * 6,
        'gold': [('gold_kept', {}, None), ('gold_lost', {}, None), ('survival_bonus', {'n': DASH}, None), ('base_pay', {}, None)],
        'ring': {'kind': 'boss', 'name': 'enemy_la1_giant_boar_raider', 'hp': FIXTURE_FILL, 'fixture': True}}


def moments():
    def mo(mid, entry, note, base=B, **over):
        return dict({'id': mid, 'entry': entry, 'state': dict(base, **over.pop('state', {})), 'note': note}, **over)
    wide = ['computer', 'ipad', 'sideways_phone']
    return [
        mo('defeat_standard', 'The knight falls for the first time, outside any ring',
           'Sample B, the first defeat on Land 1 level 1: TIME 06:39, KILLS 2,014, LEVEL 19, Gold kept 401, Gold lost '
           '134, total 461; the hint Your gold can buy MIGHT. directly over UPGRADES', state={'hint': HINT},
           ref='/tmp/ref/d_up_m1.webp'),
        mo('defeat_boss_ring', 'The knight falls inside a boss\'s ring',
           f'{FX} (LR102, R42): the Giant Boar Raider loss; a dash for every value no sample holds, a bar that states '
           'nothing, no percent, no hint', base=NONE, state={'fx': True}, ref='/tmp/ref/d_comp_m2.webp'),
        mo('defeat_lord_ring', 'The knight falls inside a lord\'s ring',
           'Sample D: Castellan Vane, Phase 2 of 3, the bar at 62% with its two notches at 1/3 and 2/3 (LR68); '
           'Gold kept 743, Gold lost 248, total 828', base=D, ref='/tmp/ref/d_comp_m3.webp'),
        mo('defeat_later', 'A later defeat', 'Sample B without the first-buy hint: UPGRADES is a plain `second` button and the three stand at their own heights',
           ref='/tmp/ref/d_up_m1.webp'),
        mo('defeat_weapon_revealed', 'A run lost on a reveal level after the weapon was found',
           f'{FX} (LR102): no checked sample is a level 5 loss; sample B\'s values with Weapon revealed: Pyre Nova and '
           'its price line, 400 gold, in the strip (R38, LR23)',
           state={'won': WON, 'fx': True}),
        mo('defeat_focus_retry', 'Defeat opened with a controller', 'Controller focus proof: the focus outline on RETRY',
           state={'device': 'pad'}, shapes=wide, ref='/tmp/ref/d_side_m3.webp'),
    ] + ([mo('defeat_probe_widest', 'A probe, not a moment (P2C-100 (f)): DK_PROBE=1',
             f'{FX} (LR102): sample D\'s values with the six widest names one run can hold in the damage rows',
             base=D, state={'widest': True, 'fx': True}, shapes=wide)] if V.PROBE else [])


# ------------------------------------------------------------------ the ring block (LR68): this screen's own
class RingBlock:
    """The boss's or lord's name and its health bar as it stood when the knight fell, under the title, as painted
    (UI63-1 m3): one plain line in `name`, then the HUD's own red bar (screens/boss_bar.py health()) at the HUD's
    named height and length (P2-32), cut to the panel where the panel is narrower. A lord's two notches stand at
    1/3 and 2/3. It states a snapshot: no percent, no row under it (the phase is in the line)."""
    def __init__(self, ring):
        self.ring = boss_bar.filled(None, ring)
        nm = N(ring['name'])
        self.words = (K('run.defeat.ring_heading_lord', boss=nm, phase=ring['phase'], phases=ring['phases'])
                      if ring['kind'] == 'lord' else K('run.defeat.ring_heading', boss=nm))
        self.line = w.L(self.words, 'name', tone='plain', lines=2)     # plain, as painted: gold is the title's and the total's

    def bar(self, S, width): return min(S.boss_bar_w or width, width), S.boss_bar_h

    def over(self, S): return boss_bar.over_bar(S.boss_bar_h)          # a notch stands this far over the bar, above and below

    def h(self, S, width):
        return r05(self.line.h(S, width) + V.gap_s(S) + self.bar(S, width)[1] + 2 * self.over(S))

    def make(self, S, box):
        bw, bh = self.bar(S, box.w); lh = self.line.h(S, box.w)
        bb = Box(r05(box.cx - bw / 2), box.y + lh + V.gap_s(S) + self.over(S), bw, bh)
        # the box keeps a second line for the longest name; a name on one line stands at its foot, on its bar
        out = [self.line.make(S, Box(box.x, box.y, box.w, lh), align='center', valign='bottom', name='ring heading')]
        out += boss_bar.health(S, {'boss_bar': bb}, self.ring)
        return out


def spec_of(S, st):
    hint = K('run.defeat.first_buy_hint', upgrade=K(st['hint'])) if st.get('hint') else None
    return V.Spec(S, st, 'defeat', K('run.defeat.title'), hint=hint, block=RingBlock(st['ring']) if st.get('ring') else None)


def build(S, m, hug=None):
    """hug: None, or (the band, the trial's label rise) where the first count asked the panel to hug (V.HUG)."""
    st = m['state']
    if st.get('device'): S = S.using(device=st['device'])
    if st.get('widest'): st = V.widest_run(S, st)
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    spec = spec_of(S, st); spec.__dict__['hugged'] = hug; band = hug[0] if hug else 0
    deep = spec_of(S, D)             # sample D with its ring block: the deepest checked loss
    l = V.named(S, 'knight_l'); art = ART_MIN_L * l

    if S.is_upright:
        # the fallen knight keeps what the panel can spare when everything stands whole over the actions. The room is
        # read on sample D with its ring block (R44) as well as on this moment, so the panel has one place
        pw = S.box.w; level = 0; need = 0
        for sp in (spec, deep):
            fixed, gold_h, dmg_h, over = V.upright_need(S, sp, pw); need = max(need, fixed + gold_h + dmg_h)
        art_h = r05(max(art, min(S.box.h * ART_SHARE, S.box.h - over - need)))
        top = S.box.y + art_h + over
        pb = Box(S.box.x, top, pw, min(need, S.box.y1 - top))
        window = Box(S.box.x, S.box.y, S.box.w, art_h - S.gap)
    else:
        room = S.box if S.is_phone else S.page
        # one width and one height on a shape whatever the run was: read on samples B and D and on the widest name
        # of the names table (P2C-100 (e)), never on this run: the phone and the iPad take their whole room
        probes = (spec_of(S, dict(B, hint=HINT)), deep); room_w = room.w - art - S.pad
        # one form too (P2C section C, 5): the give-way level of the deepest loss the rules allow, not of this run:
        # sample D's ring block, and (since P2C-86 (b) lets sample D's gold lines stand on one line on the iPad)
        # a first loss in a ring on a reveal level with sample B's longer names, the hint and the thing won
        # and that loss with the six widest names one run can hold (P2C-100 (d): names of two lines make higher rows)
        most = spec_of(S, dict(B, hint=HINT, won=WON, ring=D['ring']))
        widest = spec_of(S, dict(V.widest_run(S, B), hint=HINT, won=WON, ring=D['ring']))
        if S.name == 'computer':
            # P2C-105 (a): the computer does not take the whole of what the names ask (1460 px at 100%; the scene
            # would keep 392). It takes the width its samples ask (1263) and, where the six widest names one run
            # can hold then stand on one line each with all six rows whole in view on a loss in a ring (sample D,
            # the run the ruling counted), the least width that does it, the gold box at its least: 1315 px at
            # 100%. Where no width of the room does that the rows scroll, and the panel takes the whole room, so
            # the most rows and the fewest names of two lines stand in view (P2C-112 (a): "a player who asked for
            # larger text asked for the words before the scene"): 1564 px at 125% and at 150%. P2C-100 (d), (3)
            # then holds the names
            pw = V.wide_width(S, spec, room_w, probes, names=False)
            late = spec_of(S, V.widest_run(S, D))
            least = V.names_least(S, late, probes + (most,), room_w)
            if least is not None:
                lvl, _, ov = V.wide_level(S, late, least, room.h)
                if V.wide_need(S, late, least, lvl)[0] + ov > room.h + 0.01: least = None
            floor = room_w if least is None else least
            if floor > pw: pw = V.wide_width(S, spec, room_w, probes, names=False, floor=floor)
        else:
            pw = V.wide_width(S, spec, room_w, probes)
        got = [V.wide_level(S, sp, pw, room.h) for sp in (spec, deep, most, widest)]
        level = max(g[0] for g in got); over = got[0][2]
        # one box on a shape and Text size whatever the run was (P2C section C, 5): the room's height, so no loss
        # moves a button
        ph = room.h - over - band
        pb = Box(room.x1 - pw, room.y + over + math.floor(band / 2), pw, ph)
        window = Box(S.box.x, S.box.y, pb.x - S.pad - S.box.x, S.box.h)

    owed = 'Defeat background (LR75): the Round 4 UI11-4 field as a clean plate for this shape'
    scr.add(w.backdrop(S, owed=owed))
    if window.w >= art - 0.5 and window.h >= art / 2:
        per = S.t.fine * 0.6                                 # a placeholder's words are one line in `fine` and do not grow
        says = [x for x in OWED_WORDS if len(x) * per <= window.w - 2 * S.pad_s] or OWED_WORDS[-1:]
        scr.add(w.placeholder(S, window, says[0]))
    panel = w.panel(S, pb, head=spec.title, small=spec.small, rule=spec.has_rule(S, level),
                    among=(K('run.victory.title'), K('run.defeat.title')), name='Defeat panel')
    scr.add(panel)
    V.fill_panel(S, scr, panel, spec, level, focus=S.shows_focus)
    if not hug and spec.__dict__.get('hug'): return build(S, m, hug=spec.__dict__['hug'])
    if hug: scr.propose(V.HUG.format(band=band))

    scr.propose('Wide shapes: the panel stands at the right, as wide as its buttons and its two boxes ask and no '
                'wider (the boxes\' ask read on the widest name of the names table, P2C-100 (e); the computer the least width '
                'that holds the widest run\'s six names on one line with all six rows in view, the gold box at its least, P2C-105 (a), '
                'and the whole room where no width does, P2C-112 (a)), and it leaves the fallen knight 3 L or more at the left. Why: the picture Brandon picked is '
                'the mood of the screen (Round 5 UI28, UI63-1); a panel wider than its words is empty iron over it.')
    if S.is_phone and not S.is_upright: scr.propose(V.NAMES_FIRST_PHONE)
    scr.propose('Upright phone: the fallen knight keeps the top 22% of the screen and gives room only when the rows '
                'would not stand whole over the actions, never under 3 L. Why: the total is what the player came '
                'for and must not be under the fold (R44).')
    if st.get('hint') and not S.is_upright:
        scr.propose('The row with the first-buy hint stands one step under its own where the hint then holds on one '
                    'line under UPGRADES and does not at the row\'s own step; at 125% and 150% it keeps the step of '
                    '100%. Why: with the kit\'s plates the sideways phone\'s row rose a step, the hint wrapped, the '
                    'buttons rose 17 pt and the two boxes fell into one list; the accepted screen (P2C-112 (g)) shows '
                    'the hint on one line and the two boxes side by side. Built so on the sideways phone alone.')
    scr.propose('The panel has one size and place on a shape and Text size whatever the run was: the room\'s height '
                'on the wide shapes, and on the upright phone the height sample D with its ring block asks. Why: a '
                'frame that jumps between a loss in a ring and one outside reads as two screens, and no loss may '
                'move a button (the first corrections, section C, 5). The first-buy hint alone moves RETRY and '
                'UPGRADES, by its own ruling (S10).')
    if spec.block is not None:
        scr.propose('The ring block is one plain line in `name` over the HUD\'s own boss bar at the HUD\'s named height '
                    'and length (P2-32), as painted on UI63-1 moment 3; no name plate and no tag under it. Why: the '
                    'player sees the bar that was on the screen when the knight fell, and the phase is in the line.')
        if st['ring'].get('fixture'):
            scr.propose('The boss-ring fixture\'s bar is half full. Why: R42 keeps Round 5, which drew a fill; an '
                        'empty bar would read as a win. The tile carries the LR102 label.')
    lay = scr.layout()
    if st.get('fx'): lay['notes'] = list(lay.get('notes', [])) + [m['note']]
    if getattr(scr, 'game_notes', None): lay['notes'] = list(lay.get('notes', [])) + scr.game_notes      # P2C-193: the two columns' numbers
    return lay
