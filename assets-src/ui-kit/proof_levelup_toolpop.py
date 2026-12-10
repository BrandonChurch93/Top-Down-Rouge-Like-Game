#!/usr/bin/env python3
"""KIT 55. THE POP-UP OF THE FOUR ROUND TOOLS, a first sheet in the game's own kit pieces (the lead's order of Dec 6,
2026, 1:37 AM MT, on the planner's detail: the planning chat's file of 1:29 AM, section 1, and the lead's four rulings
at its end). Brandon's words of 12:16 AM: "when you click on those we should get like a modal pop-up or something
that explains what it actually does. And then there's a cancel/confirmation buttons at the bottom."

A LOOK, NOTHING CUT: no take, no src, no test moved. Drawn by the game's own painter through the stills tool on the
working pictures of KIT 50 (out/work/levelup/trial.json), over option E's hand (proof_levelup_options.py).

  python3 assets-src/ui-kit/proof_levelup_toolpop.py make            -> out/work/levelup/pop_lay_1.json, pop_record.json
  nice node tests/world/kit/stills.mjs --trial out/work/levelup/trial.json --lay out/work/levelup/pop_lay_1.json
     --windows <w> --out out/work/levelup/pop level_up/<moment> ...
  python3 assets-src/ui-kit/proof_levelup_toolpop.py sheet <main short>   -> assets-src/ui-kit/proof/

Every size below is the PLANNER'S (pt at Text size 100, STATED by his reviewer) unless it says MINE.
"""
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import proof_levelup_options as O  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

F = O.F
WORK = O.WORK
SHEET_BOX = {'phoneUpright': (24.0, 551.3, 369.0, 719.3), 'wide': (263.6, 215.5, 608.6, 389.5)}     # x0, y0, x1, y1 with ONE help line
MEDALLION = 48.0
TITLE = 16.0
LINE = 13.0
COST_INK = 'ink_soft'          # MINE: the planner's rgb 118,58,6 is no ink of the kit; the kit's soft ink (styles.json `treatments`) stands in
BUTTON = (148.7, 48.0)
PAD = 16.0
SCRIM = 'rgba(5,4,3,0.62)'
CAP = (5.0, 11.0)              # MINE: a key cap as the kit's tools wear it (5 pt over the button's lower edge, 11 under: 16 pt for an 11 pt letter). The planner: 11 pt
CAP_WIDE = 2.6                 # MINE: a word cap (Esc, Enter) is this many times as wide as tall
POINTER = (15.0, 11.0)         # MINE: the planner gives the pointer no size
RING = 1.34                    # MINE: the kit's medallion ring round the pressed tool, this many times the tool across
TITLE_TOP, HELP_TOP, LINE_GAP = 30.0, 52.0, 5.0      # MINE: where the three lines begin under the sheet's upper edge
# The words. A key where the text file has one; the planner's NEW words as he gives them (the lead's ruling 4)
TOOLS = {
    'reroll': {'at': 0, 'title': 'REROLL', 'help': 'run.card.help_reroll', 'go': 'REROLL'},
    'hold': {'at': 1, 'title': 'HOLD', 'help': 'run.card.help_hold', 'go': 'CHOOSE A CARD'},
    'banish': {'at': 2, 'title': 'BANISH', 'help': 'run.card.help_banish', 'go': 'CHOOSE A CARD'},
    'skip': {'at': 3, 'title': 'SKIP', 'help': 'run.card.help_skip', 'go': 'SKIP'},
}
COST = 'Uses 1 of {charges} left this run.'
CASES = [('reroll', False), ('banish', False), ('hold', True)]        # the lead's three: Reroll, Banish, a used-up Hold
MOMENTS = O.MOMENTS


HIDDEN = 'damage number'


def without(elements, start):
    """A lay without the elements whose name begins so, at any depth."""
    out = []
    for e in elements:
        if e.get('name', '').startswith(start):
            continue
        out.append(dict(e, children=without(e['children'], start)) if e.get('children') else e)
    return out


# THE LEAD'S RULINGS of Dec 6, 3:38 AM MT on the first sheet's faults (a Pop with `ruled` set draws by them):
# 1 no pointer; 7 the kit's sizes win: the scrim is the kit's dim layer (styles.json `dim_layer`), the cost line in the
# kit's soft ink, button words RULED_WORDS pt at least; a window of a finger shows no focus.
RULED_WORDS = 14.0             # the lead: "button words 14 at least"
NONE_LEFT = 'None left this run.'      # the lead's ruling 4 of 3:38 AM: a used-up tool's line, in the help's place, in the kit's soft ink (working words, no key)
RING_OUT_PX = 2                # the lead's ruling 5: the focus ring "in the dark ink 2 px outside the button" (px of the window)
LIT = 'ready'                  # MINE: "the button's own lit state" is the kit's state `ready` (styles.json: glow_gold, the stronger of its two gold glows)
STYLES = json.loads((O.F.ROOT / 'src/data/ui/styles.json').read_text())
KIT_DIM = json.loads((O.F.ROOT / 'src/data/ui/styles.json').read_text())['dim_layer']['color']


class Pop(O.Opt):
    ruled = False

    def pop(self, tool, dead, focus=None):
        """`focus` (a ruled pop-up on a window of keys): 'ring', the kit's ring in its dark ink outside the button; 'lit', the button's lit state."""
        t = TOOLS[tool]
        counts = [2, 1, 1, None]
        forms = ['charge'] * 4
        if dead:
            counts[t['at']] = 0
            forms[t['at']] = 'spent'
        self.tool_forms, self.tool_counts = forms, counts
        out = self.opt_E()
        caps = None if self.touch else 'keys'
        T, _, gap = self.p['tools']
        tx = (self.W - 4 * T - 3 * gap) / 2 + t['at'] * (T + gap)
        ty = self.tools_top(caps)
        out.append({'name': 'pop-up scrim', 'box': [0, 0, self.units_w, self.units_h], 'fill': KIT_DIM if self.ruled else SCRIM, 'bleed': True})
        # the pressed tool again, above the scrim, in the kit's medallion ring
        name, icon, key, _ = self.TOOLS[t['at']]
        rw = T * RING
        rh = rw * 375 / 411
        out.append(self.el('pressed tool ring', tx + T / 2 - rw / 2, ty + T / 2 - rh / 2, rw, rh, part='ring.medallion'))
        out += self.tool(f'{name} pressed', tx, ty, icon, forms[t['at']], count=counts[t['at']] if tool != 'skip' else None, skip=18 if tool == 'skip' else None,
                         cap=None if caps is None else key)
        # the sheet: the planner's box; a second help line makes it grow upward from the same lower edge (the lead's ruling 3)
        x0, y0, x1, y1 = SHEET_BOX[self.shape]
        w = x1 - x0
        lh = LINE * O.LINE_H
        help_n = len(O.lines_of(O.TEXT[t['help']], LINE, w - 2 * PAD - O.SLACK))
        y0 -= (help_n - 1) * lh
        h = y1 - y0
        keys = not self.touch
        bw, bh = BUTTON
        grow = (y1 - y0 - (help_n - 1) * lh - 168.0) if keys else 0       # the computer's sheet is taller by what the caps ask (the planner: 6)
        if self.ruled and keys:       # ruling 7: key caps of the kit's 16 pt, "the sheet grows by what that needs": the caps' part under the button, and the pad under them
            grow = CAP[1]
            y0 = y1 - 168.0 - (help_n - 1) * lh - grow
            h = y1 - y0
        by = h - PAD - bh - grow
        kids = [
            self.el('pop-up title', PAD, TITLE_TOP, w - 2 * PAD, TITLE * 1.1, style='ink_name', size=TITLE, scales=False, line_height=1.0, text=t['title']),
            self.el('pop-up help', PAD, HELP_TOP, w - 2 * PAD, help_n * lh, style='ink_text', size=LINE, scales=True, lines=2, line_height=O.LINE_H, text_key=t['help']),
        ]
        cy = HELP_TOP + help_n * lh + LINE_GAP
        if dead and self.ruled:       # ruling 4: "None left this run." in the help's place, in the soft ink; what the tool does under it
            kids[1] = self.el('pop-up none left', PAD, HELP_TOP, w - 2 * PAD, lh, style='ink_text', size=LINE, scales=True, line_height=O.LINE_H, treatment=COST_INK, text=NONE_LEFT)
            kids.append(self.el('pop-up help', PAD, HELP_TOP + lh + LINE_GAP, w - 2 * PAD, help_n * lh, style='ink_text', size=LINE, scales=True, lines=2, line_height=O.LINE_H, text_key=t['help']))
        elif dead:
            kids.append(self.el('pop-up reason', PAD, cy, w - 2 * PAD, lh, style='ink_text', size=LINE, scales=True, line_height=O.LINE_H, treatment=COST_INK, text_key='run.card.tool_dim_used'))
        elif tool == 'skip':
            kids.append(self.el('pop-up gives', PAD, cy, w - 2 * PAD, lh, style='ink_text', size=LINE, scales=True, line_height=O.LINE_H, treatment=COST_INK, text_key='run.card.tool_skip_xp', vars={'xp': 18}))
        else:
            kids.append(self.el('pop-up cost', PAD, cy, w - 2 * PAD, lh, style='ink_text', size=LINE, scales=True, line_height=O.LINE_H, treatment=COST_INK,
                                text=COST.replace('{charges}', str(counts[t['at']]))))
        word = RULED_WORDS if self.ruled else LINE
        if self.ruled:
            # ruling 4: a used-up tool has ONE button, CLOSE (the text file's menu.common.close), in the middle; no dead go-on button, no Enter
            lit = {'state': LIT} if focus == 'lit' else {}
            if dead:
                held = (w - bw) / 2
                kids.append(self.el('CLOSE', held, by, bw, bh, role='secondary', part='button.iron', style='button_on_iron', size=word, scales=False, text_key='menu.common.close', **lit))
                caps_at = [('Esc', held)]
            else:
                held = w - PAD - bw
                kids.append(self.el('CANCEL', PAD, by, bw, bh, role='secondary', part='button.iron', style='button_on_iron', size=word, scales=False, text_key='run.card.cancel'))
                kids.append(self.el('go on', held, by, bw, bh, role='primary', part='button.gold', style='button_on_gold', size=word, scales=False, text=t['go'], **lit))
                caps_at = [('Esc', PAD), ('Enter', held)]
            if focus == 'ring':       # ruling 5: the kit's ring in its dark ink, RING_OUT_PX px of the window outside the button
                ring = STYLES['focus_ring']
                px = self.W / F.windows()[self.shape][0]          # a px of the window in pt
                line = ring['gold_w'] * px                         # MINE: as wide as the kit's gold line
                out_by = RING_OUT_PX * px + line / 2
                kids.append(self.el('focus ring (dark ink, trial)', held - out_by, by - out_by, bw + 2 * out_by, bh + 2 * out_by, stroke=ring['dark'], stroke_w=round(line * self.k, 2),
                                    radius=round((ring['radius'] * px + out_by) * self.k, 2)))
        else:
            kids.append(self.el('CANCEL', PAD, by, bw, bh, role='secondary', part='button.iron', style='button_on_iron', size=word, scales=False, text_key='run.card.cancel',
                                **({'state': 'focused'} if dead else {})))
            go = {'role': 'primary', 'style': 'button_on_gold', 'size': word, 'scales': False, 'text': t['go']}
            if dead:
                go.update(part='button.disabled', state='disabled')
            else:
                go.update(part='button.gold', state='focused')
            kids.append(self.el('go on', w - PAD - bw, by, bw, bh, **go))
            caps_at = [('Esc', PAD), ('Enter', w - PAD - bw)]
        if keys:
            ch = CAP[0] + CAP[1]
            for key_word, bx in caps_at:
                kids.append(self.el(f'cap {key_word}', bx + (bw - ch * CAP_WIDE) / 2, by + bh - CAP[0], ch * CAP_WIDE, ch, part='key.wide', style='small_bold', size=F.CAP_TEXT, scales=True, text=key_word))
        face = 'trial.tool.round.spent' if dead else 'trial.tool.round'
        med = {'part': face}
        if dead:
            medkids = [self.el('pop-up medallion picture', 0, 0, MEDALLION, MEDALLION, icon=icon, icon_h=MEDALLION * F.ICON_SHARE, opacity=F.SPENT_ICON)]
            med['children'] = medkids
        else:
            med.update(icon=icon, icon_h=MEDALLION * F.ICON_SHARE)
        kids.append(self.el('pop-up medallion', (w - MEDALLION) / 2, -MEDALLION / 2, MEDALLION, MEDALLION, bleed=True, **med))
        pw, ph = POINTER
        if not self.ruled:
            out.append(self.el('pop-up pointer', tx + T / 2 - pw / 2, y1 - 1.5, pw, ph, part='tooltip.pointer'))
        sheet = self.el('pop-up sheet', x0, y0, w, h, part='card.frame.default', effect='panel_shadow', children=kids)
        slice_pt = F.find(self.today['elements'], 'card Greatsword').get('slice_pt')
        if slice_pt is not None:
            sheet['slice_pt'] = slice_pt
        out.append(sheet)
        badge_top = ty - F.BADGE_OUT * self.t
        self.pop_note = {
            'sheet': [round(x0, 1), round(y0, 1), round(w, 1), round(h, 1)], 'help_lines': help_n,
            'help_w': round(F.text_w(O.TEXT[t['help']], LINE), 1), 'room': round(w - 2 * PAD, 1),
            'over_badges': round(badge_top - y1, 1), 'button': [bw, bh], 'button_top': round(y0 + by, 1),
            'go_w': round(F.text_w(t['go'], word), 1), 'word': word, 'side': [round(x0, 1), round(self.W - x1, 1)],
            'covers': round(y0 - MEDALLION / 2, 1), 'W': self.W, 'H': round(self.H, 1),
            'under_caps': round(h - by - bh - CAP[1], 1) if keys else None, 'focus': focus,
        }
        return out


def make():
    record = json.loads((WORK / 'record.json').read_text())
    hand = O.hand_of(O.MINE)
    lay, notes = {}, {}
    for shape in SHEET_BOX:
        notes[shape] = {}
        for i, (tool, dead) in enumerate(CASES):
            one = Pop(shape, hand)
            lay[f'{MOMENTS[i]}_{one.family}'] = without(one.pop(tool, dead), HIDDEN)      # without the two numbers of the made-up field (the lead, 3:02 AM MT)
            notes[shape][f"{tool}{' used up' if dead else ''}"] = dict(one.pop_note, moment=MOMENTS[i])
            print(shape, tool, 'used up' if dead else '', one.pop_note)
    (WORK / 'pop_lay_1.json').write_text(json.dumps(lay) + '\n')
    (WORK / 'pop_record.json').write_text(json.dumps({'main': record['main'], 'shapes': notes}, indent=1) + '\n')


SAYS = {
    'reroll': 'REROLL, two charges left. The go-on button in focus (ruling 2): REROLL redraws and spends one.',
    'banish': 'BANISH, one charge left. CHOOSE A CARD starts the pick step; the picked card opens the two-button confirm (four presses in all).',
    'hold used up': 'HOLD, used up (ruling 1): the reason in place of the cost line, the go-on button grey and dead, CANCEL works and holds the focus (MINE: a dead button cannot hold it).',
}
HEAD = [
    "NOT APPROVED, NOTHING CUT: a first look in the game's own kit pieces. No take, no file of the game and no test moved. Drawn by the game's own painter from trial layouts, at Text size 100.",
    "The planner's detail (planning chat, 1:29 AM, section 1) with the lead's four rulings: a press on a tool opens a sheet over a scrim: the tool's picture, its name, one line of what it does, one line of what it costs, CANCEL and a go-on button. Nothing is spent on opening. The hand under it is E.",
    "The pieces: the sheet is the card's own frame and parchment (card.frame.default); the buttons are button.iron, button.gold and button.disabled; the pressed tool stands above the scrim in the kit's medallion ring (ring.medallion); the pointer is the kit's tooltip pointer; the caps are key.wide. The medallion and the tools are KIT 50's working pictures.",
    "The NEW words are drawn as the planner gives them (ruling 4): the titles, 'Uses 1 of {charges} left this run.', CHOOSE A CARD, and the go-on words. The help lines and CANCEL are the text file's own.",
    "The two numbers of the made-up field (164 and 96) are NOT DRAWN: this script takes the pieces named 'damage number ...' out of every lay (the lead, 3:02 AM: they are the planning's stand-in field, not the game's).",
]
FAULTS = [
    "THE POINTER DOES NOT MATCH: the kit's one pointer is the dark tooltip's (dark face, gold edge); under a parchment sheet it reads as a foreign piece. Owed if this look is taken: a pointer in the card's parchment and rim; or the sheet takes the dark tooltip frame.",
    "TWO KINDS OF POP-UP OVER ONE HAND: this sheet is parchment with a medallion; the Banish confirm that follows it two presses later is today's dark panel with crest and seal (src/ui/layouts/banish_confirm). One of the two should follow the other.",
    "BANISH IS FOUR PRESSES and two pop-ups (tool, CHOOSE A CARD, the card, BANISH). The first pop-up could say what the second confirms; or, once a player has seen it, the Settings switch the planner names.",
    "The go-on words CHOOSE A CARD stand twice (Hold, Banish) and say nothing of the tool; on the used-up Hold a dead CHOOSE A CARD invites nothing. 'Used this run' stands in the cost line's place and ink and reads as a cost, not as a no.",
    "THE FOCUS IS NOT SEEN: the go-on button holds the focus (ruling 2; state 'focused' of the kit) and no ring reads on a gold button over parchment; nor on CANCEL of the used-up Hold. On the computer the cap 'Enter' stands under a dead button and invites a press that does nothing.",
    "The sheet covers the lowest card of the upright hand (E's third row) and, on the computer, the middle of all three cards: a player cannot read the hand while he reads what Reroll would do to it. Held by the planner's box; a lower, wider sheet would cover less on the computer.",
    "The three lines are centred and close: title 16 pt, help 13 pt, cost 13 pt in 58 pt of height; on the upright phone the sheet is 345 of 393 pt wide (24 pt at each side) and holds 313 pt of words, yet the buttons' words are 13 pt where the kit's prompt buttons carry 18 and 19.5 pt.",
]
NOT_HELD = [
    "SCRIM rgb 5,4,3 at 62 percent: the kit names three dim layers, black at 45 (a prompt over a run panel), 60 and 75 percent (styles.json); no 62. Drawn by a fill of its own.",
    "THE COST LINE'S COLOUR rgb 118,58,6: no ink of the kit (ink 7,1,0; soft ink 74,48,24; good; danger). The painter takes no colour of an element's own: drawn in the kit's soft ink (rgb 74,48,24), which reads little apart from the help line over it.",
    "KEY CAPS of 11 pt (11.7 by his reviewer): the kit's caps are 16 pt tall for an 11 pt letter (the tools' caps: 5 pt over the lower edge, 11 under). Drawn at the kit's 16; so the computer's sheet, 6 pt taller by the planner, leaves 5 pt under the caps, not 16.",
    "BUTTON WORDS at 13 pt: the kit's prompt buttons carry 18 and 19.5 pt on the upright phone and 14 and 15.5 pt on the computer (banish_confirm). Drawn at 13 as given.",
    "TITLE 16 pt capitals in ink: the kit's prompts carry their title in the gold title face at 32 pt on the dark panel. On parchment the name's ink style stands (ink_name).",
    "THE LIT RING: the kit has no ring cut for a round tool of 48 or 52 pt; the medallion ring (ring.medallion, leaves and four studs) stands in, about a third wider than the tool.",
    "16 pt OVER THE BADGES: by the kit's own tools the planner's lower edge stands {over} pt over the top of the count badges on these two windows, not 16.0.",
]


def sheet(main_short):
    record = json.loads((WORK / 'pop_record.json').read_text())
    if not record['main'].startswith(main_short):
        raise SystemExit(f"the lays were made on main {record['main'][:8]}, not {main_short}")
    sizes = F.windows()
    proved = []
    Z = 0.5
    pad, gap = 40, 28
    blocks = []
    for window in SHEET_BOX:
        w, h = sizes[window]
        notes = record['shapes'][window]
        got = {name: Image.open(WORK / 'pop' / 'level_up' / f"{note['moment']}_{window}.png").convert('RGB') for name, note in notes.items()}
        names = list(got)
        for im in got.values():
            if im.size != (w, h):
                raise SystemExit(f'{window}: {im.size}, not the window {w}x{h}')
        for i, a in enumerate(names):
            for b in names[i + 1:]:
                count = F.apart(got[a], got[b])
                if count == 0:
                    raise SystemExit(f'{window}: {a} and {b} are EQUAL: no sheet')
                proved.append(f'{window}: {a} and {b} differ in {count} px of {w * h}')
        blocks.append((window, notes, {n: im.resize((round(w * Z), round(h * Z)), Image.LANCZOS) for n, im in got.items()}))
    up, wide = blocks[0], blocks[1]
    uw, uh = next(iter(up[2].values())).size
    ww, wh = next(iter(wide[2].values())).size
    W = pad * 2 + 3 * ww + 2 * gap
    canvas = Image.new('RGB', (W, 9000), F.SHEET_GROUND)
    d = ImageDraw.Draw(canvas)
    F.words(d, (pad, pad), 'Dusk Knight: Level Up, the pop-up of the four round tools (upright phone and computer): Reroll, Banish, a used-up Hold', 44, F.SHEET_GOLD)
    y = O.text_block(d, pad, pad + 70, W - 2 * pad, None, [(F.SHEET_INK, t) for t in HEAD], 22) + 10
    # the computer: three in a row
    F.words(d, (pad, y), f"THE COMPUTER ({wide[1]['reroll']['W']:.0f} x {wide[1]['reroll']['H']:.0f} pt)", 28, F.SHEET_GOLD)
    y += 44
    for j, name in enumerate(wide[2]):
        canvas.paste(wide[2][name], (pad + j * (ww + gap), y))
        note = wide[1][name]
        O.text_block(d, pad + j * (ww + gap), y + wh + 10, ww, None, [(F.SHEET_GOLD, SAYS[name]), (F.SHEET_INK, measured(note))], 19)
    y += wh + 10 + 150
    # the upright phone: three in a row, the lists beside them
    F.words(d, (pad, y), f"THE UPRIGHT PHONE ({up[1]['reroll']['W']:.0f} x {up[1]['reroll']['H']:.0f} pt)", 28, F.SHEET_GOLD)
    y += 44
    for j, name in enumerate(up[2]):
        canvas.paste(up[2][name], (pad + j * (uw + gap), y))
        note = up[1][name]
        O.text_block(d, pad + j * (uw + gap), y + uh + 10, uw, None, [(F.SHEET_GOLD, SAYS[name]), (F.SHEET_INK, measured(note))], 19)
    tx = pad + 3 * (uw + gap) + 20
    over = ' and '.join(str(b[1]['reroll']['over_badges']) for b in (up, wide))
    ty = O.text_block(d, tx, y, W - pad - tx, "THE KIT BUILDER'S FAULTS, worst first", [((240, 150, 120) if i == 0 else F.SHEET_INK, f'{i + 1}. {t}') for i, t in enumerate(FAULTS)], 20)
    ty = O.text_block(d, tx, ty + 16, W - pad - tx, "WHAT OF THE PLANNER'S SIZES DOES NOT HOLD IN THE KIT", [(F.SHEET_INK, f'{i + 1}. {t.replace("{over}", over)}') for i, t in enumerate(NOT_HELD)], 20)
    ty = O.text_block(d, tx, ty + 16, W - pad - tx, 'NOT DRAWN', [(F.SHEET_DIM, 'Skip; the pick step after CHOOSE A CARD; the Banish confirm; Text size 125 and 150; the phone held sideways and the iPad; the opening and closing motion; the 350 ms guard.')], 20)
    low = max(ty, y + uh + 10 + 190)
    canvas = canvas.crop((0, 0, W, low + pad))
    F.PROOF.mkdir(exist_ok=True)
    stem = 'Dusk Knight - Level Up pop-up of the round tools, not approved, nothing cut, main '
    for old in F.PROOF.glob(stem + '*'):
        old.unlink()
    name = f"{stem}{record['main'][:8]} - {canvas.size[0]}x{canvas.size[1]}.webp"
    how = F.save_webp(canvas, F.PROOF / name)
    (WORK / 'pop_proved.txt').write_text('\n'.join(proved) + '\n')
    print(f'level up pop-up: {len(proved)} pairs of stills proven different before the sheet was written')
    print(f'  {name}  {(F.PROOF / name).stat().st_size} B, {how}')


def measured(note):
    x, y, w, h = note['sheet']
    return (f"MEASURED by the script: sheet {w} x {h} pt at x {x}, y {y} ({note['side'][0]} and {note['side'][1]} pt from the window's sides); the help line {note['help_w']} pt in a room of {note['room']} pt: "
            f"{note['help_lines']} line(s); buttons {note['button'][0]} x {note['button'][1]} pt; the sheet's lower edge {note['over_badges']} pt over the tools' count badges.")


def main(argv):
    if len(argv) >= 2 and argv[1] == 'make':
        return make()
    if len(argv) >= 3 and argv[1] == 'sheet':
        return sheet(argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv)
