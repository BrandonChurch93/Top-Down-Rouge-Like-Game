"""dk.shapes: the four shapes, and every shared size as a named value.

    from dk import shapes
    S = shapes.get('upright_phone')            # or shapes.get('ipad', text_scale=1.25)
    S.box        the design box: no control, word or readout lies outside it (LR-K4)
    S.page       the box a menu screen lays its content in (the design box, less S.margin on the iPad and computer)
    S.screen     the whole picture in pt (art and the dim layer reach it)
    S.main_h     a named size (list below). Use the name, never the bare number.
    S.t.title    a type size in pt, already times the text scale (list below)

Sources. LR223 (3): main 56 (52 sideways) by 120, second 52, tab 52 by 88, tapped row 52, Pause 48, gap 8,
smallest text 11, button label 15. LR-K3 (LR240): toggle, slider, stepper, small button, icon box, chip, text box,
scroll bar. LR-K4 (LR241): the design boxes; the computer is the iPad's numbers times 1.40, rounded. Kit order
(kit/kit_parts.json drawn_pt): pill, badge, section strip, pip, key cap heights. Lines marked PROPOSAL are this
library's and are listed in dk/README.md.
"""
import copy, json, os
from types import SimpleNamespace
from .box import Box, r05

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
NAMES = ('upright_phone', 'sideways_phone', 'ipad', 'computer')
DEVICES = ('touch', 'keys', 'pad')
BANNERS = ('cannot_save', 'other_tab')
TEXT_SCALES = (1.0, 1.25, 1.5)       # GAME-PLAN-settings.md line 40: Text size 100, 125, 150%

# ---- sizes of controls. The tool's rules.json is the one source for every size it tests (SCHEMA.md section 8);
#      _RULES says where each named value is read from. Sources of the numbers: LR223 (3), LR-K3, LR-K4.
_RULES = {
 'main_h': ('primary', 'h'), 'main_min_w': ('primary', 'min_w'),     # LR223 (3): 56 (52 sideways) by 120; computer 78 by 168
 'second_h': ('secondary', 'h'),                                     # LR223 (3): 52; computer 73
 'tab_h': ('tab', 'h'), 'tab_min_w': ('tab', 'min_w'),               # LR223 (3), LR-K7 (1): 52 by 88
 'row_h': ('row', 'h'),                                              # LR223 (3): a row that is tapped, at least 52
 'toggle_row_min': ('toggle', 'row_h'),                              # LR-K3 (1): the least height of the row a toggle sits in (the tool's check): 52, 52, 52, 73
 'small_h': ('small', 'h'), 'small_min_w': ('small', 'min_w'),       # LR-K3 (4): drawn 40, at least 64 wide
 'iconbox': ('iconbox', 'w'),                                        # LR-K3 (5): Pause, gear, Back, 48 by 48
 'icon': ('icon', 'w'),                                              # LR-K3 (5): Close and info on a panel, drawn 40
 'chip_h': ('chip', 'h'), 'chip_min_w': ('chip', 'min_w'),           # LR-K3 (6): 32 (iPad 36) by 56
 'toggle_w': ('toggle', 'w'), 'toggle_h': ('toggle', 'h'),           # LR-K3 (1): 60 by 32 (iPad 64 by 34)
 'knob': ('toggle', 'knob'),                                         # LR-K3 (1), (2): 28
 'groove_h': ('slider', 'groove'), 'slider_touch_h': ('slider', 'touch_h'),   # LR-K3 (2): 8; touch 48 high
 'stepper_h': ('stepper', 'h'), 'stepper_min_w': ('stepper', 'min_w'), 'stepper_max_w': ('stepper', 'std_max_w'),  # LR-K3 (3)
 'field_h': ('field', 'h'),                                          # LR-K3 (7): 52
 'seal': ('seal', 'w'),                                              # screens rows: a tapped round control, 52 across
}
_RULES_TOP = {'scroll_w': 'scrollbar_w', 'gap': 'gap_min', 'text_min': 'text_min', 'label_min': 'label_min',
              'display_face_min': 'display_face_min'}               # LR-K3 (8); LR223 (3); LR125; LR-K4 (5)

# ---- sizes the tool does not test, pt (computer: px). One row per name: upright, sideways, iPad, computer.
_SIZES = {
 'touch':         (48,  48,  48,  0),        # LR223 (1); the computer has no touch rectangle (LR-K4 (1))
 'pill_h':        (28, 28, 36, 52),       # kit order, pill.dark on the phones; iPad and computer PROPOSAL (w): it holds `number` at the G2R-13 sizes (painted counter pills 37.6 pt, 55.6 px)
 'badge_h':       (20, 20, 24, 36),       # kit order, badge; computer PROPOSAL: it holds `fine` at 26 px
 'strip_h':       (32, 28, 40, 48),       # a section head's row (the iron strip, the `rules` form, the pill's row); kit order on the phones, iPad and computer PROPOSAL
 'gold_strip_h':  (36, 36, 60, 82),       # the gold strip, the one strongest head of a screen; its word in `head` (G2R-13a point 8: 36 on the phones; iPad, computer PROPOSAL: 1.5 times `head`)
 'pip':           (8,   8,   10,  12),       # kit order, pips (6 to 10; 8 to 12; 10 to 16)
 'fade_w':        (24,  24,  28,  38),       # P2C-120 (a): the fade at a side of a row of chips that scrolls sideways, where more of it lies. STATED by the lead: about 24 pt on the phones. iPad and computer PROPOSAL: half the Back box (S.iconbox), as on the phones
 'pip_l':         (14, 14, 21, 30),       # G2R-13 point 31: a pip where the rank is the thing read
 'pip_row':       (10, 10, 14, 20),       # G2R-13 Part 2, P2-55 (`upgrades UQ2`): a rank pip on a row, between the name and the price
 'pip_row_pitch': (14, 14, 20, 28),       # the same: from one row pip to the next
 # ---- G2R-13 Part 2: the named values of P2-8, P2-16, P2-22, P2-32, P2-43, P2-47 and P2-55. 0: the shape has no such value (see the note).
 'hud_slot':      (24, 28, 44, 72),       # P2-8 (`hud 6`): a slot of the HUD, two rows of six on every shape
 'resume_tile':   (48, 58, 72, 108),      # P2-8 (`title 14`): the Resume panel's named tile
 'side_lost_w':   (0, 269, 348, 668),     # P2-16, S7: the side panel of Controller lost (upright: the panel stands at the foot, as wide as the box gives)
 'side_fallen_w': (0, 309, 400, 718),     # P2-16: the side panel of FALLEN, as painted, its inner edge 1 L clear of the rider's ring
 'equip_w':       (139, 0, 0, 0),         # P2-22: `EQUIP` at a foot bar's trailing end on the upright phone, as painted; the other shapes: w.equip_w(S, word)
 'evolve_choice_art': (128, 96, 136, 192),     # P2C-49 (b): the ceiling of the new weapon's picture, square, where the Evolve or Fuse choice shows one card alone (STATED by the lead; painted on UI84 m1). Its floor is card_well.
 'rail_w':        (0, 158, 0, 0),         # P2C-5, P2C-40: the sideways phone's rail of a run panel (Level up, Evolve or Fuse), one width at every Text size. The chest's rail is as wide as its gold block (the chest writer's count).
 'boss_bar_h':    (16, 16, 24, 38),       # P2-32: the boss's bar
 'boss_bar_w':    (0, 296, 400, 625),     # P2-32: its length (upright: from the slots to S.boss_bar_x1)
 'boss_bar_x1':   (377, 0, 0, 0),         # P2-32: the bar's right end on the upright phone
 'supplies_well': (96, 84, 132, 156),     # P2-43: the Supplies hand's well, 1.5 times that shape's card_well
 'loadout_preview_min': (120, 120, 120, 120),   # P2-47: the Loadout's preview is never under this. The ruling gives one number; taken for every shape as written
 'loadout_preview': (150, 150, 150, 150),       # P2-47: the preview's height where the column scrolls under it (the height `m2` paints). One number in the ruling
 'gold_block_h':  (48, 45, 69, 88),       # P2-55 (`chest 9`): the gold block of the chest, Victory and Defeat: 0.86 of the `main` beside it
 'hero_start_w':    (308, 235, 311, 530),  # SHARED S1: the Land view's START, as wide as painted (STATED by its writer)
 'hero_title_w':  (331, 303, 0, 0),         # SHARED S1: the Title's RIDE and MAIN MENU (STATED by the Title writer; no painting for the iPad and the computer: its column's width there)
 'hero_continue_w': (353, 318, 457, 713),  # SHARED S1: the Ending's CONTINUE
 'lettering_title_w': (335, 305, 630, 720),  # SHARED S2: the DUSK KNIGHT lettering on the Title, laid by its width (MEASURED by the menus_a drafter)
 'lettering_main_w':  (312, 256, 466, 573),
 'lettering_main_card_w': (0, 218, 0, 0),    # P2-45: on the sideways Main beside a Resume card, the word alone (STATED by the Title writer)
 'action_col_w':  (343, 306, 456, 796),     # the Title's and the Main menu's column of actions, the painted stack (STATED by the Title writer)  # SHARED S2: on the Main menu (MEASURED by the Title writer)
 'knight_l':      (32.1, 32.1, 49.3, 80.0),  # 1 L, the knight's length on screen (STATED BALANCE-feel.md lines 57 to 60); the Results writer's ask
 'knight_marker_h': (68, 68, 100, 116),    # SHARED S4: the knight marker on the World map (P2C-75: on the computer each screen takes its painting's height)
 'knight_land_h': (60, 68, 100, 168),      # P2C-72 (f), P2C-75: the knight on the Land view; the computer's 168 px stands beside a seal of 128 px. The upright phone's 60 is P2C-169 (g) (it was 68; the twentieth stamp)
 'node_seal':     (52, 56, 92, 128),       # `land_view 1` (menus_b.md line 91): a level's seal across; its number in `number_l`
 'buy_tile':      (94, 94, 120, 160),      # `store 7`: the Buy prompt's picture tile on `well.art` (STATED by the Store writer)
 'prompt_plain_w': (0, 530, 770, 1016),    # SHARED S7: a plain confirm or notice is as wide as its longest line asks, up to this; upright the full column
 'prompt_buy_w':   (0, 470, 635, 1060),    # SHARED S7: the Buy prompt
 'prompt_refund_w': (0, 0, 467, 1000),     # SHARED S7: the Refund prompt (the sideways phone is not named)
 'notice_w':      (348, 357, 500, 934),     # P2C-31 (the HUD's caption room: 357 and 934 where P2-31 read 390 and 976); P2-31 (the lessons writer's read-offs, out/found_banner/look/DIFF.md): the notice plate is never wider than this
 'map_panel_w':   (0, 216, 0, 440),         # the World map's side panel (the World map writer: UI70-4; P2-46 for the computer)
 'level_panel_w': (0, 277, 360, 633),       # the Land view's level panel (the Land view writer: UI71-4_m1 take 2, UI71-2_m1, UI71-1_m1); upright: the page's width
 'chest_card_pic': (85, 62, 125, 186),     # the chest's summary card: the picture's field, high (the chest writer, UI22 m6, by eye; its DIFF.md)
 'pause_h':       (0, 0, 0, 820),          # SHARED S7: Pause's height on the computer
 'outfitter_preview_h': (190, 0, 0, 0),    # P2-49: the Outfitter's preview on the upright phone
 'pause_w':       (0, 0, 788, 1180),       # SHARED S7: Pause on the iPad and the computer (820 px high there); the left column two fifths
 'cap_slot_h':    (29, 29, 29, 43),       # P2-55 (`remap_keys 12`): the key cap inside a slot (48 pt, 72 px), its letters in `small`. The iPad's is the phones' (the ruling names 29 pt and 43 px)
 'card_well':     (64,  56,  88,  104),      # PROPOSAL (w): the picture's well on a choice card (MEASURED by the run measurer on the painted Level up: 64.6 by 62.7 pt on the upright phone)
 'foot_art':      (16,  16,  22,  30),       # PROPOSAL (w): a small picture before a card's foot line (painted: about 16 pt beside a line of 12)
 'cap_h':         (24,  24,  28,  34),       # kit order, key and controller caps (20 to 28; 24 to 32; 24 to 40)
 'divider_h':     (18,  18,  20,  24),       # kit order, divider
 'slot_s':        (36,  32,  40,  50),       # PROPOSAL: a small slot at the head of a row (the damage rows of Victory and Defeat, a build strip)
 'slot_l':        (42, 36, 50, 72),       # G2R-13 point 32, G2R-13a point 21: a build strip's slot
 'slot_min':      (24,  24,  32,  40),       # PROPOSAL (w): the least a build strip's slot is drawn (twelve in one row; MEASURED painted: 28.1 by 25.8 pt on the upright phone)
                                             # sideways, iPad, computer UNKNOWN until the measurers' tables
 'title_plate_w': (340, 305, 500, 800),   # G2R-13 point 21: the head's own plate, up to; as wide as its word and its air ask
 'title_plate_h': (80, 64, 104, 140),       # G2R-13 point 21, G2R-13a point 18
 'title_plate_s_h': (56, 56, 76, 96),       # PROPOSAL: the small head's plate (the word in `display2`: the Level up on iPad and computer, correction 15): about 1.7 times the word
 'crest_w':       (216, 163, 304, 425),   # the crest piece at S.crest_h (one piece, 1628 by 429: the seal fills its height; K where the word is narrower, point 21)
 'crest_h':       (57, 43, 80, 112),       # G2R-13 point 21, G2R-13a point 18: the seal on a head
 'pip_pitch':     (19, 19, 28, 40),       # G2R-13 point 31: from one large pip to the next
 'crest_plate_h': (51, 43, 80, 112),      # G2R-13a point 18: the seal on a plate of its own (the upright phone's is 51; on a panel S.crest_h)
 'crest_s_w':     (156, 159, 213, 296),      # the crest piece at S.crest_s_h
 'crest_s_h':     (41, 42, 56, 78),       # G2R-13a point 18: the seal on a small head (the Level up's, a prompt on the sideways phone)
 'header_seal':   (30, 42, 62, 100),       # G2R-13a point 19: the seal on the header. Upright: above the word, astride the plate's top edge; elsewhere at the word's left inside the bar
 'wallet_h':      (34, 34, 52, 78),       # G2R-13a point 19: the wallet's plate; its figure in the role `wallet`
 'section_pill_h':(24,  22,  40,  47),       # G2R-13 point 33: a section head's pill
 'card_band':     (6,   6,   8,   12),       # third corrections list, point 20 (a): the band every Card Frame is drawn with on a choice card (iPad and computer: working numbers), so a frame never changes a card's size
 'counter_h':     (24,  24,  38,  56),       # G2R-13 point 22: the counter's pill beside a head (iPad, computer MEASURED by the measurers: 37.6 pt, 55.6 px). w
 'head_rule_w':   (200, 160, 280, 395),      # G2R-13 point 22: the rule with a diamond under a head, about (upright MEASURED 202; computer 395 on Pause; others w)
 'hero_min_w':    (180, 156, 248, 392),      # PROPOSAL: 2.8 times the hero's height, so it reads as a plate
 'label_floor':   (15,  15,  18,  26),       # G2R-13 point 14, G2R-13a point 6: the least size of a word on a control
 'page_frame_corner': (0, 0, 30, 42),     # the corner block of the page's riveted frame (w.page_frame): the kit's lays, 60 px at 2048 by 1536 px and 42 px at 1920 by 1080 px
                                          # (STATED on the rows of frame.page in parts.json; P2C-96 (d): about 30 pt, times 1.4). 0: no frame on the phones (P2C-96 (d))
 'ornament_w':    (33, 33, 35, 49),        # PROPOSAL: the corner ornament of the parchment panel (w.panel(parchment=True)): painted about 72 px wide on the 852 px upright
                                          # board (STATED: KIT-REDRAW-ORDER.md line 274), 33 pt; elsewhere 1.75 times S.panel_in. Its height is the piece's (72 by 54 px)
 'main_max_w':    (361, 272, 320, 448),      # PROPOSAL: a main button that stands alone on a wide view is no wider than this (the upright phone's
                                             # full width; elsewhere 2.27 times S.main_min_w, rounded), so it reads as a button, not a bar
 'node_max':      (56,  56,  64,  90),       # RULINGS-3 F12: a level node is drawn S.seal (52) to 56 pt on the phones; iPad, computer: kit list
 'node_badge':    (20,  20,  24,  28),       # kit list, node.badge (18 to 22; 22 to 26; 24 to 30), MEASURED by eye there
 'ribbon_h':      (36,  36,  36,  50),       # RULINGS-3 F12, LR-U18: ribbon.caption, at least; it grows with its words
 'tab_pad':       (16,  16,  16,  23),       # RULINGS-5 L15 (1): from a tab's left and right edges to its label, at least
 'card_floor':    (8,   8,   10,  14),       # RULINGS-G2 G2R-9 (1): a card's inset before the real pieces; the frame rule never gives less
 'badge_air':     (8,   8,   8,   11),       # RULINGS-G2, fourth corrections list 24 (c) (the lead, 11:54 PM MT Nov 30): from the riding badges' feet to the name, where the hand holds with it
 'badge_air_min': (2,   2,   2,   3),        # the same: else this. It is the first thing a hand gives up. Computer: PROPOSAL (2 pt as px)
 'pad_min':       (8,   8,   8,   11),       # RULINGS-3 T1 (3): padding is given up down to this
 'art_min':       (48,  48,  48,  67),       # RULINGS-3 T1 (3): then a card's picture down to this
 'stat_h':        (56,  48,  60,  84),       # plate.stat. Upright and iPad MEASURED by the pilot; sideways kit order; computer iPad times 1.40
 'header_h':      (72, 52, 96, 128),       # G2R-13 points 23, 24: the header's plate (sideways: the short form)
 'pad':           (12,  10,  14,  20),       # PROPOSAL: room inside a panel, card or plate
 'pad_s':         (8,   8,   8,   11),       # PROPOSAL: the small room (inside a row plate, between a label and its value)
 'margin':        (0,   0,   14,  48),       # PROPOSAL: S.page is the design box less this (iPad 24 pt from the edge)
 'dock_pad':      (16,  0,   0,   0),        # under the dock. SCREENS-menus line 541 (Buy ends at y 802 of 818), line 542 (at y 369); others PROPOSAL
 'panel_in':      (19,  19,  20,  28),       # from a panel's edge to its content. RULINGS-G2 G2R-7: at least the panel's band (11 pt),
                                            # the focus ring's reach (7) and 1 pt: 19 on both phones; iPad and computer stand
 'tip_max_w':     (329, 329, 360, 420),      # kit order, tooltip
 'tip_min_h':     (44,  44,  44,  48),       # kit order, tooltip
 'stick_s':       (116, 116, 116, 0),        # LR-K8 (1), BALANCE-feel section 5
 'stick_m':       (145, 145, 145, 0),
 'stick_l':       (174, 174, 174, 0),
}

# ---- the one type scale, pt at Text size 100% (computer: px). Faces: LR232.
#      Where the plan gives two sizes for one kind of text the larger is taken; dk/README.md has the table of sources.
_TYPE = {
 # RULINGS-G2 G2R-13 Part 1 point 7, with the corrections of 10:27 PM: the sizes at Text size 100%, read from the paintings (the lead's table). The two
 # phones share one scale but for the heads (point 9); the iPad and the computer have their own (point 12).
 # The cells are as G2R-13a left them (10:40 PM): no cell is a working number. A change of a size is made here and nowhere else.
 #             upright sideways iPad computer
 'display':       (46, 34, 60, 82),   # the head of a whole panel or of a reveal. Set by fit: DISPLAY_STEPS, w.head_fit()
 'display2':      (32, 32, 44, 56),   # a panel's title inside a view, a prompt's title, a head that shares its line with a counter
 'title':         (28, 28, 52, 72),       # the header's title
 'head':      (24, 24, 40, 55),   # a detail's name, a box's own title, a total
 'section':   (16, 16, 26, 39),   # a section head (w.section_head: pill or rules)
 'name_l':        (21, 21, 30, 42),   # the name on a choice card
 'call':          (21, 21, 30, 55),   # G2R-13 Part 2, P2-7: a short call to the player on the field (the boss warning's name, `Hold to ride`): `name_l` on three shapes, `head`'s cell on the computer
 'name':          (16, 16, 22, 42),       # a name, on up to two lines (LR316; G2R-13a point 4: one name size, no name is shrunk to its cell)
 'label':     (20, 20, 26, 32),   # a row's label
 'body':          (16, 16, 20, 30),       # running text, a line of facts; in Bold a prompt's lines (G2R-13a point 7)
 'lock':          (16, 16, 20, 30),   # G2R-13 Part 2, P2-3: the pair of lines that says how a locked thing is won (the cells of `body`), Bold
 'small':     (14, 14, 18, 26),   # stat lines, helper lines
 'fine':          (12, 12, 16, 26),   # a foot line, a badge's word
 'number':    (18, 18, 24, 38),   # a number that is read (price, count, time)
 'value':     (16, 16, 22, 34),   # a value at a row's end; the value shown in a stepper
 'number_l':  (28, 28, 38, 56),   # a reward's figure
 # ---- roles the table does not name. PROPOSAL of the library: each is set with the table's nearest role.
 'section_pill': (16, 16, 26, 32),  # the word on a section head's pill (G2R-13a point 22; the `rules` form keeps `section`)
 'wallet':    (18, 18, 30, 46),   # the wallet's figure on its plate in the header (G2R-13a point 19)
 'count':     (16, 16, 22, 34),   # a number in a pill, a badge or at a row's end: set with `value`
 'heading':   (22, 22, 36, 50),   # a heading in mixed case inside a view; phones as before, iPad and computer in `head`'s proportion
 'badge':         (12, 12, 16, 26),   # the word on a badge: set with `fine`
 'mark':      (16, 16, 22, 34),   # a number that is part of a drawn thing (a level node's number): set with `value`
 # ---- words on plates. A button's word is no role a writer passes: w.button() sets it from its kind (KINDS below).
 #      These roles are the size a word takes on a writer's own plate and the floor of a ladder.
 'button':    (19, 19, 27, 38),   # retired for buttons (G2R-13 point 14): the word on a writer's own gold plate
 'button2':   (17, 17, 24, 34),   # retired for buttons: the word on a writer's own iron plate
 'button_s':  (15, 15, 18, 26),   # the least size of a word on a control (point 14: 15 pt, iPad 18; computer 26 px: G2R-13a point 6, nothing on the computer under 26 px)
 'tab':           (18, 18, 26, 38),   # a tab's word (point 13); it steps down to `button_s` (point 17)
 'chip':          (18, 18, 26, 28),       # a chip's word, mixed case (point 13)
 'tool':      (22, 22, 28, 31),   # a Level up tool's word (point 13)
 'hud':       (14, 14, 18, 26),   # PROPOSAL of the HUD's writer (Nov 30, 12:44 PM): the level word, health, gold, kills. Vollkorn Bold
 'hud_clock': (22, 22, 28, 40),   # PROPOSAL of the HUD's writer: the run clock. Vollkorn Bold
 'hud_name':  (14, 14, 16, 26),   # PROPOSAL of the HUD's writer: the boss's name on its plate, the phase tag. Vollkorn Bold
 'boss_name': (16, 16, 22, 34),   # SHARED S5, P2-32: the boss's name on its plate: the cells of `value`, gold, Bold, and it does not grow (LR327 (1)). PROPOSAL: a role of its own, so no module passes a flag
 'boss_tag':  (16, 16, 26, 32),   # the tags under the boss's bar: the cells of `section_pill`, fixed (LR327 (1)). PROPOSAL as above
 'hud_tag':   (12, 12, 12, 26),   # PROPOSAL of the HUD's writer: READY over a slot, the +{n} after the level word
}

# RULINGS-3 T1 (1): reading text grows with the Text size setting; these roles do not. Named by T1: buttons, tabs,
# header titles, the title lettering, the HUD. A badge grows, and its plate with it (RULINGS-5 L2). `mark`: SCHEMA.md section 2.2 (words that are part of a picture).
# Ruled as proposed (RULINGS-5 L2): `head` is fixed (panel and prompt titles are set in capitals, as header titles);
# `chip`, `value`, `heading`, `count`, `number` and a section strip's `label` grow (mixed case, or a value).
VICTORY_DIM = 0.50              # G2R-13 Part 2, P2-14: Victory's ground is the field, sharp, under black of about 50%; no HUD
PAUSE_LEFT = 0.40               # SHARED S7: of Pause's width on the iPad and the computer the left column takes two fifths
SEAL_LAP = 0.40                 # P2-9: of a seal that laps a plate's top edge this share stands above the edge (CREST_LAP is the same number)
PAINTED = {
 # name: (upright, sideways, iPad, computer px)   who read it, on what
 'boss_plate_h':     (25, 25, 36, 53),         # the boss's name plate with one line. Boss writer: UI57-4_m2 raw.tsv row 505, UI57-2_m2 row 496, UI57-1_m2 table row 176
 'stat_plate_w':     (106, 164, 235.5, 361),   # Victory's stat plate. Results writer: UI62-1 (MEASURES.md line 19), UI66-3_m4_c raw.tsv 75, UI66-2_m4_c raw.tsv 269, UI66-1_m4 table 149
 'stat_plate_h':     (49, 33, 56, 88),
 'defeat_stat_w':    (0, 0, 0, 466),           # Defeat's column of three on the computer. Results writer: UI63-1_m3 table.md line 44
 'defeat_stat_h':    (0, 0, 0, 62),
 'victory_ribbon_w': (232, 135, 194.5, 233),   # the red ribbon under VICTORY. Results writer: upright by eye (one part in ten), raw.tsv 73, 267, table.md 142
 'victory_ribbon_h': (55, 33, 75, 86),
 # the evolution (`evolution O11`). Evolve writer, about 5 pt error; sheets in out/evolution/look/DIFF.md, section "P2-31"
 'evolve_part_w':    (148, 154, 227, 379),     # a part card; UI59-3_m1_c and m2 take 2, UI59-4_m2 take 2, UI59-2_m2, UI59-1_m2 take 2
 'evolve_part_well': (108, 120, 190, 310),     # the picture's height on it
 'evolve_reveal_w':  (298, 215, 370, 600),     # the new card, moment 3; UI59-3_m3 take 2, UI59-4_m3 take 2, UI59-2_m3 take 2, UI59-1_m3
 'evolve_reveal_well': (196, 130, 215, 320),
 'evolve_rest_w':    (311, 520, 329, 525),     # the card at rest, moment 4; the sideways 520 is the writer's PROPOSAL (no painting)
 'evolve_rest_well': (150, 0, 140, 180),
 'evolve_part_seal': (20, 21, 28, 39),         # the wax seal on a part card's top edge: half the small head seal
 'evolve_choice_w':  (361, 520, 413, 612),     # one offer card; UI84-3, -2, -1; the sideways is the writer's PROPOSAL
 'evolve_choice_w2': (361, 363, 361, 563),     # each of two offer cards
 'evolve_tilt':      (8, 8, 8, 8),             # degrees: the two parts, away from each other
 'evolve_tilt_new':  (5, 5, 5, 5),             # degrees: the new card, moment 3
 # the chest (`chest 5`, `chest 12`). Chest writer, out/chest/look/DIFF.md, section "Part 2: named values"; by eye (about 5 pt, 15 px) unless it says measurer
 'chest_card_w':     (130.5, 122, 194, 314),   # the summary card; UI22 m6; upright by the measurer
 'chest_card_gap':   (12, 17, 32, 43),         # between cards; upright ruled (P2-21)
 'chest_cards_top':  (229, 137, 248, 390),     # y of the cards' top edge
 'chest_w':          (174.5, 172, 214, 430),   # the chest's body; upright by the measurer
 'chest_foot':       (724, 375, 682, 942),     # y of the chest's foot; upright by the measurer
 'chest_lock_tile':  (90, 80, 131, 200),       # a lock-in tile, square; ruled `chest 12`
 'chest_lock_gap':   (14, 30, 42, 85),
 'chest_lock_rise':  (14, 10, 10, 10),         # the middle tile stands higher
 'chest_lock_foot':  (543, 239, 438, 634),     # y of the outer tiles' foot
 'mount_name_plate_w': (0, 0, 720, 1008),      # the Stable writer, 2:03 AM MT Dec 1 (P2-34, P2-31): Mount won's name plate. iPad MEASURED by the writer on UI46-2 state 1 (about 4 pt of error); the computer a PROPOSAL (the iPad's times 1.40)
 'mount_name_plate_h': (0, 0, 78, 109),
 'chest_fan_turn':   (8, 8, 8, 8),             # degrees: the fan's outer items, outward
 'chest_fan_item':   (149, 93, 150, 248),      # an item's longer side in the fan
 'chest_peak_w':     (129, 122, 194, 314),     # the peak's one card; UI23 m1
 'chest_peak_w3':    (120.5, 111, 193, 290),   # each of three; UI23 m2
 'chest_peak_w5':    (100, 100, 153, 280),     # each of five; UI23 m3
 'resume_card_art_w': (118, 88, 150, 210),     # the Resume card's picture (`title 7`). Title writer, its DIFF.md
 'resume_card_art_h': (97, 56, 106, 154),
 # Victory and Defeat. Results writer, 1:56 AM, Dec 1: look_measurer_upright_run/MEASURES.md lines 19, 26; look_measurer_computer/table.md line 149
 'stat_plate_gap':   (4, 4, 6, 16.5),          # between stat plates; upright 4.2 and computer 16.5 MEASURED; sideways and iPad the writer's PROPOSAL
 'damage_row_h':     (28, 28, 37, 49),         # a damage row's least height (P2-44); upright 28.1 and computer 49 MEASURED; iPad the writer's PROPOSAL
 'gold_strip_share': (0.6, 0.6, 0.6, 0.6),     # the GOLD strip's share of the two boxes' width (iPad strip MEASURED 318 px, raw.tsv line 271)
 'fallen_ring_l':    (3, 3, 3, 3),             # P2-35: the ring round the fallen rider, in L (S.knight_l)
 # the Credits (`campaign_ending`). Ending writer, its DIFF.md; 0: the page's width, or the band's
 'credits_w':        (0, 562, 736, 1094),
 'credits_top':      (54, 27, 70, 74),
 'credits_foot':     (802, 353, 686, 1014),
 'credits_map_w':    (0, 245, 389, 566),
 # Upgrades. Upgrades writer, 1:48 AM, Dec 1 (out/upgrades/look/DIFF.md)
 'forge_panel_share': (0, 0, 0, 0.72),         # the forge panel's share of the screen's width on the computer
 'upgrade_card_share': (0, 0.46, 0.46, 0),     # the card's share of list and card, sideways phone and iPad
 # the Resume panel's land column. Title writer, 1:52 AM, Dec 1: sideways off UI82-2_m1; iPad and computer its PROPOSAL (no reference: grown as the tile grows)
 'resume_land_w':    (0, 110, 136, 205),
 'resume_land_pic_min': (0, 100, 124, 186),
 # the Codex. Codex writer, 1:59 AM, Dec 1, by eye ("about"); 0: not read on that shape
 'codex_emblem':     (56, 0, 0, 0),            # the achievements' emblem; UI79-3_m1 take 2
 'codex_armoury_well': (103, 70, 0, 0),        # the Armoury's detail picture well; UI77-1_m1 take 2, UI77-2_m1 take 2
 'codex_cell_w':     (112, 0, 0, 0),           # a Bestiary cell; UI78-3_m1 take 2
 'codex_cell_h':     (115, 0, 0, 0),
 'codex_cell_pitch': (0, 0, 186, 349),         # the Bestiary cells' pitch; UI78-2_m1, UI78-1_m1
 'lost_w_large':     (0, 309, 0, 0),           # Controller lost on the sideways phone at Text size 125% and 150% (`pause 10`). Pause writer, PROPOSAL of its: the same part's painted FALLEN width (R6 UI65-4 m1 take 2); out/controller_lost/look/DIFF.md
}
#                    # P2-31: sizes a block left to the painted figure. name: (upright, sideways, iPad, computer), read off the painting by the screen's
                                # writer with the measurer's table, written in its DIFF.md with the sheet, and asked of the library builder; never typed in a module
FIXED = ('display', 'display2', 'title', 'head', 'number_l', 'button', 'button2', 'button_s', 'tab', 'tool', 'mark', 'hud', 'hud_clock', 'hud_name', 'hud_tag', 'boss_name', 'boss_tag')       # ruled: RULINGS-5 L2 (a badge grows)

# ---- buttons: kinds, plates and words (RULINGS-G2 G2R-13 Part 1 point 13). (plate height, word size) per shape,
#      pt (computer px), with the corrections of 10:27 PM (the sideways iron plates are 52: LR223 (3)). The phones' plates are LR223's and LR240's; the iPad's and computer's the painted ones.
#      A word on a plate of another height scales with the plate (point 14). `w`: working, see _TYPE.
KINDS = {
 #               upright    sideways   iPad       computer        (as G2R-13a left the cells)
 'hero':       ((64, 44),  (56, 38),  (88, 50),  (140, 90)),    # gold; the one action a view exists for
 'hero_title': ((86, 54),  (64, 44),  (100, 64), (162, 80)),    # the Title's own hero (iPad, computer: no painting; laid values)
 'main':       ((56, 32),  (52, 30),  (80, 38),  (102, 56)),
 'second':     ((52, 28),  (52, 28),  (68, 30),  (90, 45)),     # and danger, warn
 'second2':    ((72, 28),  (60, 28),  (84, 30),  (118, 45)),    # iron; a word and a helper line under it.
                                                                # The table gives no word: PROPOSAL `second`'s, not scaled
 'small':      ((40, 18),  (40, 18),  (48, 24),  (72, 34)),     # in a row, a notice, a card
 'dock':       ((56, 18),  (52, 18),  (80, 28),  (96, 36)),     # iron, icon at the left: STORE, STABLE, CODEX
 'tool':       ((52, 22),  (52, 22),  (64, 28),  (76, 31)),
 'tab':        ((52, 18),  (52, 18),  (64, 26),  (75, 38)),
 'chip':       ((40, 18),  (40, 18),  (52, 26),  (52, 28)),     # mixed case
}
KINDS['danger'] = KINDS['warn'] = KINDS['second']
BTN_LADDER = (1.0, 0.85, 0.72, 0.61)            # point 14: a word steps down so until it fits, then G2R-5's cures
DISPLAY_STEPS = (1.0, 0.87, 0.74, 0.65)         # point 8 (rewritten by correction 8): `display` by fit on one line; a head of three words or more, or one that holds at none, is set in `display2`
DISPLAY2_STEPS = (1.0, 0.87, 0.75)              # point 8
DISPLAY2_PLATE_STEPS = DISPLAY2_STEPS + (0.72,)  # P2C-140 (b): a head on a plate of its own stays on one line down to a fourth step of `display2` (23, 23, 31.5 pt, 40.5 px)
PLATE_HEAD_FROM = (1, 0, 0, 0)                  # G2R-13a point 9: a head on a plate of its own starts at this step of `display` (the upright phone: 40)
CREST_LAP = 0.40                                # G2R-13a point 18: the seal laps over the edge it stands on by this share of its height
TITLE_STEPS = (1.0, 0.86, 0.72)                 # point 8: then the title takes a row of its own
LIST_PITCH = 1.1                                # point 10: single lines stacked as a list stand at 1.1 times their size
CAP_H = 0.676                                   # Vollkorn Bold: a capital's height as a share of the type size (MEASURED on the font file)

_R = json.load(open(os.path.join(ROOT, 'rules.json')))     # design boxes (LR-K4 (2), (3)), px per pt, Pause boxes


class Shape:
    """One shape at one text scale. Attributes are the named sizes; S.t.<role> are the type sizes."""
    def __init__(self, name, text_scale=1.0):
        if name not in NAMES: raise ValueError(f'shape must be one of {NAMES}, not {name!r}')
        if text_scale not in TEXT_SCALES: raise ValueError(f'text scale must be one of {TEXT_SCALES}, not {text_scale!r}')
        i = NAMES.index(name); d = _R['shapes'][name]; self.i = i
        self.name = name; self.text_scale = text_scale; self.k = d['px_per_pt']
        self.W, self.H = d['pt']; self.screen = Box(0, 0, self.W, self.H)
        self.box = Box.ltrb(*d['design_box']); self.pause_box = Box(*d['pause_box'])
        self.is_touch = name != 'computer'; self.is_phone = name in ('upright_phone', 'sideways_phone')
        self.is_upright = name == 'upright_phone'; self.is_wide = name != 'upright_phone'
        self.u = d.get('scale', 1.0)        # 1.40 on the computer (LR-K4 (1)); see S.pt()
        for key, (a, b) in _RULES.items(): setattr(self, key, d['sizes'][a][b])
        for key, rk in _RULES_TOP.items(): setattr(self, key, d[rk])
        for key, row in _SIZES.items(): setattr(self, key, row[i])
        # G2R-13 point 13: the plates of the kinds. rules.json holds the floors the tool tests; the table rules.
        for key, kind in (('main_h', 'main'), ('second_h', 'second'), ('small_h', 'small'), ('tab_h', 'tab'), ('chip_h', 'chip'),
                          ('hero_h', 'hero'), ('hero_title_h', 'hero_title'), ('second2_h', 'second2'), ('dock_h', 'dock'), ('tool_h', 'tool')):
            setattr(self, key, KINDS[kind][i][0])
        self.row_min = self.row_h                                  # the floor of a thing that is tapped as a row is (rules.json `row.h`; a tapped card, a tile): the lint's number
        self.row_h = max(self.row_h, (0, 0, 62, 0)[i])             # third corrections list, point 17 (a): the iPad's row is 62 pt (painted 61.4 and 63.0 on UI69-2_m6); rules.json keeps 52 as the floor
        self.iconbox = (48, 48, 56, 76)[i]                         # point 13, G2R-13a point 17: the Back box (and Pause, Close)
        self.gearbox = (48, 48, 64, 76)[i]                         # the gear
        self.hero_title_min_w = r05(self.hero_title_h * 2.8)
        self.page = self.box.inset(self.margin)
        self.tap = max(self.touch, 0)             # the touch space a small control must be given (0 on the computer)
        self.t = SimpleNamespace(**{role: row[i] for role, row in _TYPE.items()})     # sizes at Text size 100%
        self.device = 'touch' if self.is_touch else 'keys'     # the device last used: 'touch', 'keys' or 'pad' (RULINGS-6 M25)
        self.banner = None                                      # a standing banner of rule BN: 'cannot_save' or 'other_tab'

    # RULINGS-G2 G2R-6: these two are no numbers of their own any more. What a framed piece holds starts at the
    # frame's band plus a quarter of S.pad_s (widgets.frame_in), read on the kit's piece.
    @property
    def card_in(self):
        """From a card's edge to what it holds, for a dark card and a gold one alike (12 pt; computer 14): a card
        keeps one room in all its states (RULINGS-G2 G2R-9 (2)). Another frame, a set of frames, or a dark card
        that is never gold: w.card_in(S, frame, among)."""
        from . import widgets
        return widgets.card_in(self, 'dark')

    @property
    def ribbon_pad(self):
        """From the caption ribbon's edge to what it holds, on all four sides (13 pt; computer 14): w.ribbon_in(S)."""
        from . import widgets
        return widgets.ribbon_in(self)

    def using(self, *, device=None, banner=None):
        """This shape with another device last used ('touch', 'keys', 'pad': RULINGS-6 M25, key and controller caps and
        the focus ring show when it is not touch) or with a standing banner ('cannot_save', 'other_tab': rule BN).
        A moment says it at the top of build(): S = S.using(device='pad')."""
        if device not in (None,) + DEVICES: raise ValueError(f'device must be one of {DEVICES}, not {device!r}')
        if banner not in (None,) + BANNERS: raise ValueError(f'banner must be one of {BANNERS}, not {banner!r}')
        if device == 'touch' and not self.is_touch: raise ValueError('the computer has no touch (LR-K4 (1))')
        s = copy.copy(self)
        if device: s.device = device
        if banner: s.banner = banner
        return s

    @property
    def shows_focus(self):
        """True when a focus ring and key or controller caps are drawn: the device last used is not touch."""
        return self.device != 'touch'

    def painted(self, name):
        """A size read off the painting by a screen's writer and named here (G2R-13 Part 2, P2-31)."""
        if name not in PAINTED: raise ValueError(f'no painted value {name!r} is named yet: its writer reads it off the painting, writes it in its DIFF.md and asks the library builder (P2-31). Named: {sorted(PAINTED)}')
        return PAINTED[name][self.i]

    def pt(self, v):
        """A size the plan gives in pt for touch shapes, as this shape draws it (times 1.40 on the computer)."""
        return r05(v * self.u)

    def size(self, name):
        if name not in size_names(): raise KeyError(f'no named size {name!r}; the names are {size_names()}')
        return getattr(self, name)

    def type_size(self, role):
        if role not in _TYPE: raise KeyError(f'no type role {role!r}; the roles are {list(_TYPE)}')
        return getattr(self.t, role)

    def scales(self, role):
        """True when the role is reading text, which grows with the Text size setting (RULINGS-3 T1 (1))."""
        self.type_size(role)
        return role not in FIXED

    def drawn(self, role):
        """The size a type role is drawn at: its size times the text scale for reading text, its size for a fixed
        role (T1). The layout file carries the size at 100% (the tool multiplies); boxes are laid for the drawn size."""
        return self.grow(self.type_size(role), role)

    def type(self, role):
        """What an element carries for its words: el(box, name, **S.type('tab'), ...). The size at 100%, and
        `scales`: whether the tool draws it larger at Text size 125% and 150% (the role decides: T1 (1))."""
        if getattr(self, 'inside', None) and role not in FIXED:      # shapes.at(): a part drawn at a lesser Text size inside a layout of a larger one
            return {'size': self.drawn(role), 'scales': False}
        return {'size': self.type_size(role), 'scales': role not in FIXED}

    def kind_h(self, kind):
        """The named plate height of a button kind (G2R-13 point 13)."""
        return KINDS[kind][self.i][0]

    def kind_word(self, kind, h=None):
        """The size of a kind's word on a plate h pt high: the table's size, scaled with the plate (point 14)."""
        ph, wd = KINDS[kind][self.i]
        return wd if not h or kind == 'second2' else wd * h / ph

    def button_ladder(self, kind, h=None):
        """The sizes a button's word may take on a plate h pt high, largest first: the kind's size scaled with the
        plate, then the steps of BTN_LADDER, none under `button_s` (the least word on a control). Always
        len(BTN_LADDER) long, so a group of unlike kinds steps together, each on its own ladder (point 16)."""
        top = self.kind_word(kind, h); floor = self.t.button_s
        return [max(floor, r05(top * f - 0.249)) for f in BTN_LADDER]

    def steps(self, role, steps):
        """The sizes a head may take by fit, largest first (point 8): S.steps('display', shapes.DISPLAY_STEPS)."""
        return [r05(self.type_size(role) * f) for f in steps]

    def grow(self, size, role=None):
        """A size as it is drawn at this Text size (point 11): a role that grows gains 25% and 50% of its own size,
        but never more points than `body` gains on this shape (4 and 8 pt on the phones). The cap is the tool's:
        rules.json "text_grow_max", read by dk.measure.grow_cap(); while the tool does not carry it the size grows
        in full, as the tool draws it, so a box always holds what is drawn."""
        if role is not None and role in FIXED: return size
        gain = size * (self.text_scale - 1.0)
        from . import measure
        cap = measure.grow_cap(self.name, self.text_scale)
        return size + (gain if cap is None else min(gain, cap))

    def line_h(self, role, lines=1, line_height=1.2):
        """The height that many lines of a type role need at this text scale, in pt (rounded up to half a pt)."""
        return r05(self.drawn(role) * line_height * lines + 0.249)

    def grown(self, h, role, lines=1, room=4):
        """A plate's height that holds its words at this text scale: the named height, or more when the text is larger."""
        return max(h, r05(self.line_h(role, lines) + room + 0.249))

    def __repr__(self): return f'<Shape {self.name} {self.W}x{self.H} text x{self.text_scale}>'


def _tool_g13():
    try: return 'dim_layer_play' in json.load(open(os.path.join(ROOT, 'styles.json')))
    except (OSError, ValueError): return False


TOOL_G13 = _tool_g13()  # True once the tool holds G2R-13 Part 1 (its styles.json has `dim_layer_play`): the library then
                        # writes the new keys ("dim": "play" and "panel", "kind" on a control). Before that it writes
                        # what the tool reads, and says so in a `note`. Nothing to switch by hand.


_cache = {}
def get(name, text_scale=1.0):
    key = (name, text_scale)
    if key not in _cache: _cache[key] = Shape(name, text_scale)
    return _cache[key]


def at100(S):
    """The same shape at Text size 100% (P2C-109: what a group of buttons holds at 125% and 150% is counted there)."""
    if S.text_scale == 1.0: return S
    s = get(S.name, 1.0)
    if (getattr(S, 'device', None), getattr(S, 'banner', None)) != (getattr(s, 'device', None), getattr(s, 'banner', None)):
        s = copy.copy(s); s.device = getattr(S, 'device', None); s.banner = getattr(S, 'banner', None)      # as S.using() left it
    return s


def at(S, text_scale):
    """This shape with its reading text at another of the three Text sizes, for a part that is measured and drawn
    at that size inside this layout (P2C-147 (m), P2C-153 (a): a tag at the largest Text size that holds in its
    room). Give it to the part's own calls in S's place: w.badge(shapes.at(S, 1.25), box, ...). Its S.type(role)
    gives the size as drawn and `scales` False, since the tool would grow the word by the layout's own Text size.
    at(S, S.text_scale) is S."""
    if text_scale == S.text_scale: return S
    if text_scale not in TEXT_SCALES or text_scale > S.text_scale: raise ValueError(f'shapes.at(): one of {TEXT_SCALES} and not over this layout\'s {S.text_scale:g}, not {text_scale!r}')
    T = copy.copy(S); T.inside = getattr(S, 'inside', None) or S.text_scale; T.text_scale = text_scale
    return T


def tag_scales(S):
    """The Text sizes a tag may be drawn at on this shape, largest first: this one, then the smaller ones down to
    100% (P2C-147 (m), P2C-153 (a): never under its 100% size)."""
    return [x for x in reversed(TEXT_SCALES) if x <= S.text_scale + 1e-9]


def all_shapes(text_scale=1.0): return [get(n, text_scale) for n in NAMES]


def size_names(): return sorted(list(_RULES) + list(_RULES_TOP) + list(_SIZES))


def table():
    """The sizes and the type scale as Markdown (dk/README.md carries a copy)."""
    ss = all_shapes()
    o = ['| name | upright phone | sideways phone | iPad | computer (px) |', '|---|---|---|---|---|']
    o += [f'| `{k}` | ' + ' | '.join(f'{getattr(s, k):g}' for s in ss) + ' |' for k in list(_RULES) + list(_RULES_TOP) + list(_SIZES)]
    o += ['', '| type role | upright phone | sideways phone | iPad | computer (px) |', '|---|---|---|---|---|']
    o[-2] = o[-2] + ' grows with Text size |'; o[-1] += '---|'
    o += [f'| `{k}` | ' + ' | '.join(str(v) for v in row) + f' | {"no" if k in FIXED else "yes"} |' for k, row in _TYPE.items()]
    return '\n'.join(o)


if __name__ == '__main__':
    print(table())
