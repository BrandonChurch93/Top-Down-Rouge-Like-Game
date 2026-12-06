#!/usr/bin/env python3
"""KIT 59. LEVEL UP, THE POP-UP OF THE FOUR ROUND TOOLS BY THE LEAD'S SEVEN RULINGS of Dec 6, 2026, 3:38 AM MT:
the builders' sheet. A LOOK, NOTHING CUT: no take, no src, no test moved.

The rulings, as this script draws them (proof_levelup_toolpop.py, a Pop with `ruled` set):
 1 no pointer: the pressed tool, lit in the kit's ring above the scrim, says which tool it is;
 2 one kind of pop-up over a hand, this parchment sheet (the dark Banish confirm is not touched here);
 3 Banish is three presses: the tool, CHOOSE A CARD, the card (the pick step is not drawn);
 4 a used-up tool: "None left this run." in the kit's soft ink in the help's place, what the tool does under it,
   and ONE button, CLOSE, in the middle;
 5 the focus two ways at true size on parchment: the kit's ring in its dark ink 2 px outside the button, and the
   button's own lit state;
 6 the sheet over the hand stands;
 7 the kit's sizes win: scrim 60, the cost line in the soft ink, key caps 16, button words 14; the sheet grows.

  python3 assets-src/ui-kit/proof_levelup_toolpop_ruled.py make     -> out/work/levelup/ruled_lay.json, ruled_record.json
  nice node tests/world/kit/stills.mjs --trial out/work/levelup/trial.json --lay out/work/levelup/ruled_lay.json \\
     --windows <wide | phoneUpright> --out out/work/levelup/ruled level_up/<the moments the make names>
  python3 assets-src/ui-kit/proof_levelup_toolpop_ruled.py sheet <main short>   -> assets-src/ui-kit/proof/
"""
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import proof_levelup_forms as F  # noqa: E402
import proof_levelup_options as O  # noqa: E402
import proof_levelup_toolpop as T  # noqa: E402
import proof_levelup_clean as C  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

WORK = F.WORK
# a still: its name, the tool, used up or not, the focus's way (a window of keys alone)
CASES = {
    'wide': [('reroll, ring', 'reroll', False, 'ring'), ('reroll, lit', 'reroll', False, 'lit'), ('banish', 'banish', False, 'ring'), ('hold used up', 'hold', True, 'ring')],
    'phoneUpright': [('reroll', 'reroll', False, None), ('banish', 'banish', False, None), ('hold used up', 'hold', True, None)],
}
SAYS = {
    'reroll, ring': 'REROLL, focus way A: the kit\'s ring in its dark ink, 2 px outside the go-on button.',
    'reroll, lit': 'REROLL, focus way B: the go-on button in its lit state (the kit\'s state "ready").',
    'reroll': 'REROLL, two charges left. A window of a finger: no focus, no caps.',
    'banish': 'BANISH, one charge left. CHOOSE A CARD, then the card: three presses, no second confirm.',
    'hold used up': 'HOLD, used up: "None left this run." in the help\'s place, what Hold does under it, ONE button, CLOSE.',
}


def make():
    record = json.loads((WORK / 'record.json').read_text())
    hand = O.hand_of(O.MINE)
    lay, notes = {}, {}
    for shape, cases in CASES.items():
        notes[shape] = {}
        for i, (name, tool, dead, focus) in enumerate(cases):
            one = C.Ruled(shape, hand)
            lay[f'{O.MOMENTS[i]}_{one.family}'] = C.bare(one.pop(tool, dead, focus))
            notes[shape][name] = dict(one.pop_note, moment=O.MOMENTS[i])
            print(shape, name, O.MOMENTS[i], one.pop_note)
    (WORK / 'ruled_lay.json').write_text(json.dumps(lay) + '\n')
    (WORK / 'ruled_record.json').write_text(json.dumps({'main': record['main'], 'shapes': notes}, indent=1) + '\n')


def sheet(main_short):
    record = json.loads((WORK / 'ruled_record.json').read_text())
    if not record['main'].startswith(main_short):
        raise SystemExit(f"the lays were made on main {record['main'][:8]}, not {main_short}")
    sizes = F.windows()
    got, proved = {}, []
    for window, cases in CASES.items():
        w, h = sizes[window]
        for name, _, _, _ in cases:
            im = F.still('ruled', record['shapes'][window][name]['moment'], window)
            if im.size != (w, h):
                raise SystemExit(f'{window} {name}: {im.size}, not the window {w}x{h}')
            got[(window, name)] = im
        names = [c[0] for c in cases]
        for i, a in enumerate(names):          # THE PROOF: every two stills of one window differ
            for b in names[i + 1:]:
                count = F.apart(got[(window, a)], got[(window, b)])
                if count == 0:
                    raise SystemExit(f'{window}: {a} and {b} are EQUAL: no sheet')
                proved.append(f'{window}: {a} and {b} differ in {count} px of {w * h}')
    pad, gap = 40, 28
    zw_w = 0.45
    ww, wh = round(sizes['wide'][0] * zw_w), round(sizes['wide'][1] * zw_w)
    uw, uh = round(sizes['phoneUpright'][0] * 0.5), round(sizes['phoneUpright'][1] * 0.5)
    W = pad * 2 + 4 * ww + 3 * gap
    wide, up = record['shapes']['wide'], record['shapes']['phoneUpright']
    ring = T.STYLES['focus_ring']
    head = [
        (F.SHEET_INK, f"NOT APPROVED, NOTHING CUT, nothing of it is built: the pop-up by the lead's seven rulings of 3:38 AM MT, drawn by the game's own painter from trial layouts at Text size 100 on main {record['main'][:8]}, the hand under it E's. The two numbers and the mount's bar of the stand-in field are not drawn."),
        (F.SHEET_INK, "1 NO POINTER: the pressed tool stands lit in the kit's ring (ring.medallion) above the scrim. 2 ONE KIND OF POP-UP: this parchment sheet (card.frame.default); the dark Banish confirm of today is not touched and not drawn. 3 BANISH IS THREE PRESSES: the tool, CHOOSE A CARD, the card; the pick step (CANCEL at the foot where the tools stood) is NOT DRAWN here. 6 The sheet over the hand stands."),
        (F.SHEET_INK, f"4 A USED-UP TOOL: \"{T.NONE_LEFT}\" in the kit's soft ink in the help's place, the help line under it in the ink, ONE button in the middle, CLOSE (the text file's menu.common.close, on button.iron: MINE, a button that only closes is the iron one). On the computer its cap is Esc: no Enter."),
        (F.SHEET_INK, f"5 THE FOCUS TWO WAYS (the computer alone; a window of a finger shows none). A: the kit's ring in its dark ink ({ring['dark']}, styles.json focus_ring.dark), {T.RING_OUT_PX} px of the window outside the button, {ring['gold_w']} px wide (MINE: the width of the kit's gold line). B: the button in the kit's state \"{T.LIT}\" (glow_gold; MINE: the kit names no lit state of a button, this is the stronger of its two gold glows). The used-up sheet and Banish are drawn with A."),
        (F.SHEET_INK, f"7 THE NEW SIZES: scrim {T.KIT_DIM} (styles.json dim_layer); the cost line in the kit's soft ink; button words {T.RULED_WORDS:.0f} pt (were 13); key caps {T.CAP[0] + T.CAP[1]:.0f} pt tall, {T.CAP[0]:.0f} over the button's lower edge and {T.CAP[1]:.0f} under; the computer's sheet {wide['banish']['sheet'][2]} x {wide['banish']['sheet'][3]} pt (the planner's 345 x 174): it grows upward by the caps' {T.CAP[1]:.0f} pt and keeps {wide['banish']['under_caps']} pt under them. The upright phone's sheet {up['banish']['sheet'][2]} x {up['banish']['sheet'][3]} pt, unchanged; buttons {up['banish']['button'][0]} x {up['banish']['button'][1]} pt on both."),
        (F.SHEET_DIM, "THE WORDS: the help lines, CANCEL and CLOSE are src/data/text.json's; the titles, \"Uses 1 of {charges} left this run.\", CHOOSE A CARD and \"None left this run.\" are working words with no key."),
    ]
    canvas = Image.new('RGB', (W, 9000), F.SHEET_GROUND)
    d = ImageDraw.Draw(canvas)
    F.words(d, (pad, pad), 'Dusk Knight: Level Up, the pop-up of the round tools by the seven rulings (computer and upright phone)', 44, F.SHEET_GOLD)
    y = O.text_block(d, pad, pad + 70, W - 2 * pad, None, head, 22) + 14
    F.words(d, (pad, y), f"THE COMPUTER ({wide['banish']['W']:.0f} x {wide['banish']['H']:.0f} pt)", 28, F.SHEET_GOLD)
    y += 44
    low = y
    for j, (name, _, _, _) in enumerate(CASES['wide']):
        x = pad + j * (ww + gap)
        canvas.paste(got[('wide', name)].resize((ww, wh), Image.LANCZOS), (x, y))
        low = max(low, O.text_block(d, x, y + wh + 10, ww, None, [(F.SHEET_GOLD, SAYS[name]), (F.SHEET_INK, measured(wide[name]))], 19))
    y = low + gap
    # AT TRUE SIZE: the sheet of each computer still, a px of the window a px here
    F.words(d, (pad, y), 'AT TRUE SIZE (a px of the 1920 x 1080 window is a px here): the two ways of the focus, and the used-up sheet', 28, F.SHEET_GOLD)
    y += 44
    px = sizes['wide'][0] / wide['banish']['W']
    low = y
    x = pad
    for name in ('reroll, ring', 'reroll, lit', 'hold used up'):
        sx, sy, sw, sh = wide[name]['sheet']
        box = (round((sx - 14) * px), round((sy - T.MEDALLION / 2 - 10) * px), round((sx + sw + 14) * px), round((sy + sh + 12) * px))
        crop = got[('wide', name)].crop(box)
        canvas.paste(crop, (x, y))
        low = max(low, O.text_block(d, x, y + crop.size[1] + 10, crop.size[0], None, [(F.SHEET_GOLD, SAYS[name])], 19))
        x += crop.size[0] + gap
    y = low + gap
    F.words(d, (pad, y), f"THE UPRIGHT PHONE ({up['banish']['W']:.0f} x {up['banish']['H']:.0f} pt)", 28, F.SHEET_GOLD)
    y += 44
    low = y
    for j, (name, _, _, _) in enumerate(CASES['phoneUpright']):
        x = pad + j * (uw + gap)
        canvas.paste(got[('phoneUpright', name)].resize((uw, uh), Image.LANCZOS), (x, y))
        low = max(low, O.text_block(d, x, y + uh + 10, uw, None, [(F.SHEET_GOLD, SAYS[name]), (F.SHEET_INK, measured(up[name]))], 19))
    tx = pad + 3 * (uw + gap) + 20
    faults = [f'{i + 1}. {t}' for i, t in enumerate(FAULTS)]
    ty = O.text_block(d, tx, y, W - pad - tx, "THE KIT BUILDER'S FAULTS OF THIS SHEET, worst first", [(F.SHEET_INK, t) for t in faults], 20)
    ty = O.text_block(d, tx, ty + 16, W - pad - tx, 'NOT DRAWN', [(F.SHEET_DIM, NOT_DRAWN)], 20)
    canvas = canvas.crop((0, 0, W, max(low, ty) + pad))
    F.PROOF.mkdir(exist_ok=True)
    stem = 'Dusk Knight - Level Up pop-up of the round tools by the seven rulings, not approved, nothing cut, main '
    for old in F.PROOF.glob(stem + '*'):
        old.unlink()
    name = f"{stem}{record['main'][:8]} - {canvas.size[0]}x{canvas.size[1]}.webp"
    how = F.save_webp(canvas, F.PROOF / name)
    (WORK / 'ruled_proved.txt').write_text('\n'.join(proved) + '\n')
    least = min(proved, key=lambda line: int(line.split(' differ in ')[1].split(' px')[0]))
    print(f'level up pop-up by the rulings: {len(proved)} pairs of stills proven different before the sheet was written, none is equal; the least: {least}')
    print(f'  {name}  {(F.PROOF / name).stat().st_size} B, {how}')


FAULTS = [
    "THE FOCUS, WAY B, IS NOT SEEN ALONE: the lit gold button is brighter, and its glow is lost on the parchment; a player who sees no unlit gold button beside it cannot tell it is in focus. Way A reads at once on both buttons; MY PICK is A.",
    "WAY A's ring is a hair line: 3 px of dark ink on parchment, crossed below by the key cap (Enter, Esc), which stands 5 pt over the button's lower edge. It could take the kit's whole ring (dark, then gold) or a wider dark line; not drawn, not asked.",
    "\"None left this run.\" in the kit's soft ink (rgb 74,48,24) reads little apart from the help line in the ink (rgb 7,1,0) under it: the two lines look alike in weight. The order (the no first, what the tool does under it) is my reading of ruling 4.",
    "CLOSE stands on the iron button with the cap Esc under it: Enter would press it too (it holds the focus) and no cap says so.",
    "The sheet covers the lowest card of the upright hand and the middle of all three cards on the computer (ruling 6: it stands).",
    "The titles are 16 pt capitals in the ink where the kit's prompts carry a gold title of 32 pt on a dark panel: on parchment the ink stands; a size between was not tried.",
]
NOT_DRAWN = ('Skip; the pick step after CHOOSE A CARD with CANCEL at the foot where the tools stood; the phone held sideways and the iPad; Text size 125 and 150; a help line of two lines; '
             'a controller\'s caps; the opening and closing motion. The dark Banish confirm of today is not touched.')


def measured(note):
    x, y, w, h = note['sheet']
    caps = '' if note.get('under_caps') is None else f" {note['under_caps']} pt under the caps."
    return (f"MEASURED by the script: sheet {w} x {h} pt at x {x}, y {y}; the help line {note['help_w']} pt in a room of {note['room']} pt, {note['help_lines']} line(s); "
            f"buttons {note['button'][0]} x {note['button'][1]} pt, words {note['word']:.0f} pt; the sheet's lower edge {note['over_badges']} pt over the tools' count badges.{caps}")


def main(argv):
    if len(argv) >= 2 and argv[1] == 'make':
        return make()
    if len(argv) >= 3 and argv[1] == 'sheet':
        return sheet(argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv)
