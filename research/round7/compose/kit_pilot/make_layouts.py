#!/usr/bin/env python3
"""The two proofs RULINGS-3 G22 asks of the first kit pilot, as layout files. No picture is used: parts only.
  1. way 4: `panel.frame` at its largest use on the iPad and on the computer (and the two phones), to be looked at
     at full size for a repeat that can be seen along its edges.
  2. way 2: `button.iron` with its centre made from `floor.iron` (`button.iron.way2`) beside the same plate with
     its own painted run, at the widest use on the sideways phone and on the computer.
Sizes: the kit list's largest uses (kit_parts.json, `drawn_pt` of panel.frame and button.iron), held inside the
design boxes of rules.json. PROPOSAL: the computer's widest iron plate is taken as 505 px (361 pt times 1.40) and
616 px (440 pt times 1.40, the run the kit list asks for); the kit list says only "168 or more".
Usage: python3 kit_pilot/make_layouts.py   -> kit_pilot/panel_<shape>.json, kit_pilot/panel_hollow_<shape>.json (the frame alone,
when floor.iron is not cut yet), kit_pilot/iron_<shape>.json"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
R = json.load(open(os.path.join(ROOT, 'rules.json')))['shapes']
PANEL = dict(upright_phone=(361, 758), sideways_phone=(734, 357), ipad=(720, 640), computer=(1100, 900))     # kit_parts.json panel.frame drawn_pt
IRON = dict(upright_phone=[(361, 52), (176, 52)], sideways_phone=[(272, 52)], ipad=[(361, 52), (176, 52)], computer=[(616, 73), (505, 73), (168, 73)])
BG = '#3a4a2a'      # a plain mid green behind the panel so its outer edge can be seen; not a game colour


def panel(shape, hollow=False):
    W, H = R[shape]['pt']; x0, y0, x1, y1 = R[shape]['design_box']; w, h = PANEL[shape]; w, h = min(w, x1 - x0), min(h, y1 - y0)
    x, y = round(x0 + (x1 - x0 - w) / 2, 1), round(y0 + (y1 - y0 - h) / 2, 1)
    return dict(screen=f'Kit pilot proof 1 (G22 way 4): panel.frame at its largest use, {w} by {h}', screen_id='KIT-PILOT-1', shape=shape,
                notes=['Look at the four edges at full size: can a repeat be seen? If yes, the edges go to way 3 (RULINGS-3 G22 (4)).',
                       'The measures file says in a NOTE how long each painted run is and whether it was mirrored and repeated.'],
                elements=[dict(name='plain ground', fill=BG, box=[0, 0, W, H], bleed=True),
                          dict(name='panel', part='panel.frame', box=[x, y, w, h], **(dict(floor=False) if hollow else {}))])


def iron(shape):
    W, H = R[shape]['pt']; x0, y0, x1, y1 = R[shape]['design_box']; sc = R[shape].get('scale', 1); ts = R[shape]['text_min']; els = [dict(name='plain ground', part='floor.iron', box=[0, 0, W, H], bleed=True)]
    y = y0 + 16 * sc; gap = 14 * sc; ch = round(ts * 1.5, 1)
    for w, h in IRON[shape]:
        w = min(w, x1 - x0 - 32); x = round(x0 + (x1 - x0 - w) / 2, 1)
        for part, cap in (('button.iron', f'{w} wide: its own painted run'), ('button.iron.way2', f'{w} wide: centre from floor.iron (way 2)')):
            els.append(dict(name=f'caption {part} {w}', text=cap, free=True, style='small', size=ts, align='left', box=[x, y, min(max(w, 300 * sc), x1 - x), ch], scales=False)); y += ch + 4
            els.append(dict(name=f'{part} {w}', part=part, role='secondary', box=[x, round(y, 1), w, h])); y += h + gap
        y += gap
    # the same pair with a label, as it is used
    w, h = IRON[shape][-1]; w = min(max(w, round(176 * sc)), (x1 - x0 - 32 - 16 * sc) // 2); x = x0 + 16
    for part in ('button.iron', 'button.iron.way2'):
        els.append(dict(name=f'labelled {part}', part=part, role='secondary', box=[x, round(y, 1), w, h], text='RESTART', free=True, style='button_on_iron', size=19 * sc if sc == 1 else 27)); x += w + 16 * sc
    return dict(screen='Kit pilot proof 2 (G22 way 2): button.iron, own run beside centre from floor.iron', screen_id='KIT-PILOT-2', shape=shape,
                notes=['Each pair is the same piece at the same size: above with its own painted run, below with the face cropped from floor.iron and brought to its tone.',
                       'If the two cannot be told apart at full size, way 2 is proved for the whole kit (RULINGS-3 G22).'], elements=els)


for shape in R:
    for nm, fn in (('panel', panel), ('panel_hollow', lambda s: panel(s, True)), ('iron', iron)):
        json.dump(fn(shape), open(os.path.join(HERE, f'{nm}_{shape}.json'), 'w'), indent=1); print(f'kit_pilot/{nm}_{shape}.json')
