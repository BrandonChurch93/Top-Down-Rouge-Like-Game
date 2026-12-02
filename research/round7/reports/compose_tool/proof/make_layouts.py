#!/usr/bin/env python3
"""Proof material only: writes the layout files in layouts/ for the proofs (Pause on four shapes, the level-up
cards on the upright phone, and one layout that is wrong on purpose). A layout is plain JSON and can as well be
written by hand; this script only saves typing the four rows.   Usage: python3 proof/make_layouts.py"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROWS = [('Greatsword', 3, 'Evolves with Whetstone'), ('Knight\u2019s Lance', 5, 'Evolves with Gilded Spurs'),
        ('Gilded Spurs', 2, 'Evolves Knight\u2019s Lance'), ('Whetstone', 1, 'Evolves Greatsword or Spiked Flail')]
r2 = lambda v: round(v, 2)

def backdrop(shape, W, H, dim=0.6):
    return [dict(name='field (painted art)', picture=f'art/field_{shape}.jpg', box=[0, 0, W, H], bleed=True),
            dict(name='scrim', fill=f'rgba(6,5,3,{dim})', box=[0, 0, W, H], bleed=True)]

def panel(x, y, w, h, slice_pt, title, title_size, title_y, title_h):
    cs = slice_pt / 76
    return [dict(name='panel', part='panel_frame', box=[x, y, w, h], slice_pt=slice_pt),
            dict(name='crest', part='crest', box=[r2(x + w/2 - 552*cs/2), r2(y - 50*cs), r2(552*cs), r2(146*cs)]),
            dict(name='title', text=title, style='title', size=title_size, box=[x, title_y, w, title_h])]

def button(name, kind, label, icon, box, size, icon_h, **kw):
    d = dict(name=name, role='primary' if kind == 'gold' else 'secondary', part='btn_gold' if kind == 'gold' else 'btn_iron', box=[r2(v) for v in box],
             text=label, style='button_on_gold' if kind == 'gold' else 'button_on_iron', size=size)
    if icon: d.update(icon=icon, icon_h=icon_h)
    d.update(kw); return d

def tab(name, sel, label, box, size, **kw):
    return dict(name=name, role='tab', part='tab', state='selected' if sel else 'unselected', box=[r2(v) for v in box], text=label,
                style='tab_selected' if sel else 'tab_unselected', size=size, **kw)

def stats(x, y, w, h, fl, fv):
    pad = w*0.08; cw = (w - 2*pad)/3; ch = []; top = (h - (fl + fv)*1.22)/2
    for i, (lab, val, ic) in enumerate([('Time', '07:42', None), ('Gold so far', '624', 'icon_coin'), ('Kills', '2,504', 'icon_skull')]):
        cx = pad + i*cw
        ch.append(dict(name=f'stat {lab} label', text=lab, style='small', size=fl, box=[r2(cx), r2(top), r2(cw), r2(fl*1.22)]))
        v = dict(name=f'stat {lab} value', text=val, style='number', size=fv, box=[r2(cx), r2(top + fl*1.22), r2(cw), r2(fv*1.22)], gap=4)
        if ic: v.update(icon=ic, icon_h=r2(fv*0.95))
        ch.append(v)
        if i: ch.append(dict(name=f'stat rule {i}', fill='linear-gradient(#0000,#b58a2e,#0000)', box=[r2(cx), r2(h*0.21), 1, r2(h*0.58)]))
    return dict(name='stat plate', role='read', part='stat_plate', box=[r2(x), r2(y), r2(w), r2(h)], children=ch)

def row(i, x, y, w, h, fn, fs, one_line):
    name, rank, evo = ROWS[i]; sl = h - 10; tx = sl + 22; tw = w - tx - 8; pw = r2(fs*0.95)
    ch = [dict(name=f'row {i+1} slot', part='slot', box=[5, 5, sl, sl], children=[dict(name=f'row {i+1} art', part=f'icon_weapon{i+1}', box=[3, 3, sl-6, sl-6])]),
          dict(name=f'row {i+1} rule', fill='linear-gradient(#0000,#9a7526,#0000)', box=[sl+12, r2(h*0.14), 1, r2(h*0.72)])]
    if one_line:
        ny, ly = r2(h/2 - (fn + fs)*1.2/2), r2(h/2 - (fn + fs)*1.2/2 + fn*1.2)
    else:
        ny = r2(h/2 - (fn + 2*fs)*1.2/2); ly = r2(ny + fn*1.2)
    ch.append(dict(name=f'row {i+1} name', text=name, style='item_name', size=fn, align='left', box=[tx, ny, tw, r2(fn*1.2)]))
    for p in range(rank): ch.append(dict(name=f'row {i+1} pip {p+1}', part='pip', box=[r2(tx + p*(pw+1)), r2(ly + fs*0.12), pw, pw]))
    rx = r2(tx + rank*(pw+1) + 6); rw = r2(fs*3.6)
    ch.append(dict(name=f'row {i+1} rank', text=f'Rank {rank}', style='small', size=fs, align='left', box=[rx, ly, rw, r2(fs*1.2)]))
    if one_line: ch.append(dict(name=f'row {i+1} evolves', text=evo, style='small_dim', size=fs, align='left', box=[r2(rx + rw + 4), ly, r2(w - 8 - (rx + rw + 4)), r2(fs*1.2)]))
    else: ch.append(dict(name=f'row {i+1} evolves', text=evo, style='small', size=fs, align='left', box=[tx, r2(ly + fs*1.2), tw, r2(fs*1.2)]))
    return dict(name=f'row {i+1}', role='read', part='row_plate', box=[r2(x), r2(y), r2(w), r2(h)], children=ch)

def write(name, d):
    json.dump(d, open(f'{ROOT}/layouts/{name}.json', 'w'), indent=1, ensure_ascii=False); print(f'layouts/{name}.json', len(json.dumps(d)), 'bytes')

# ---------------- Pause, upright phone (393 x 852 pt)
def pause_upright():
    W, H = 393, 852; px, py, pw, ph = 12, 118, 369, 700; cx, cw = px + 18, pw - 36
    e = backdrop('upright_phone', W, H)
    e.append(dict(name='Pause box', role='pause', part='pause_box', state='dimmed', box=[W-12-48, 59, 48, 48], icon='pause_glyph', icon_h=24))
    e += panel(px, py, pw, ph, 35, 'PAUSED', 48, 167, 40)
    e.append(dict(name='title rule', part='divider', box=[r2(px + pw/2 - 123), 209, 246, 18.4]))
    e.append(stats(cx, 230, cw, 56, 13, 19))
    tw = (cw - 8)/2
    e += [tab('tab BUILD', True, 'BUILD', [cx, 296, tw, 52], 19, focus=True), tab('tab STATS', False, 'STATS', [cx + tw + 8, 296, tw, 52], 19)]
    e += [row(i, cx, 356 + i*80, cw, 72, 18, 13, False) for i in range(4)]
    e.append(dict(name='footer rule', fill='linear-gradient(90deg,#0000,#8b6a25 15%,#8b6a25 85%,#0000)', box=[cx, 679, cw, 1]))
    e += [button('RESUME', 'gold', 'RESUME', 'icon_play', [cx, 686, tw, 56], 19, 28), button('SETTINGS', 'iron', 'SETTINGS', 'icon_gear', [cx + tw + 8, 688, tw, 52], 17, 26),
          button('RESTART', 'iron', 'RESTART', 'icon_restart', [cx, 750, tw, 52], 17, 24), button('LEAVE', 'iron', 'LEAVE', 'icon_door', [cx + tw + 8, 750, tw, 52], 17, 27)]
    return dict(screen='Pause (UI26 / UI61), Build selected', shape='upright_phone', elements=e)

# ---------------- Pause, sideways phone (852 x 393 pt)
def pause_sideways():
    W, H = 852, 393; px, py, pw, ph = 100, 20, 637, 352
    e = backdrop('sideways_phone', W, H)
    e.append(dict(name='Pause box', role='pause', part='pause_box', state='dimmed', box=[W-59-48, 8, 48, 48], icon='pause_glyph', icon_h=24))
    e += panel(px, py, pw, ph, 26, 'PAUSED', 31, 55, 26)
    lx, lw = px + 16, 252; rx = lx + lw + 14; rw = px + pw - 16 - rx; bw = (lw - 8)/2; tw = (rw - 8)/2
    e.append(stats(lx, 92, lw, 56, 12, 17))
    e += [button('RESUME', 'gold', 'RESUME', 'icon_play', [lx, 160, lw, 52], 18, 26), button('SETTINGS', 'iron', 'SETTINGS', 'icon_gear', [lx, 222, lw, 52], 17, 25),
          button('RESTART', 'iron', 'RESTART', 'icon_restart', [lx, 284, bw, 52], 16, 22), button('LEAVE', 'iron', 'LEAVE', 'icon_door', [lx + bw + 8, 284, bw, 52], 16, 25)]
    e += [tab('tab BUILD', True, 'BUILD', [rx, 92, tw, 52], 18, focus=True), tab('tab STATS', False, 'STATS', [rx + tw + 8, 92, tw, 52], 18)]
    e += [row(i, rx, 152 + i*52, rw, 46, 15, 12, True) for i in range(4)]
    return dict(screen='Pause (UI26 / UI61), Build selected', shape='sideways_phone', elements=e)

# ---------------- Pause, two areas side by side: iPad (u = 1) and computer (u = 1.4)
def pause_two_area(shape, W, H, u, pause_box, top):
    pw, ph = 660*u, 500*u; px, py = r2((W - pw)/2), top
    e = backdrop(shape, W, H)
    e.append(dict(name='Pause box', role='pause', part='pause_box', state='dimmed', box=pause_box, icon='pause_glyph', icon_h=r2(pause_box[3]/2)))
    e += panel(px, py, pw, ph, r2(30*u), 'PAUSED', r2(40*u), r2(py + 44*u), r2(36*u))
    lx, lw = px + 22*u, 270*u; rx = lx + lw + 16*u; rw = px + pw - 22*u - rx; tw = (rw - 8*u)/2; y0 = py + 98*u
    e.append(stats(lx, y0, lw, 60*u, r2(13*u), r2(19*u)))
    e += [button('RESUME', 'gold', 'RESUME', 'icon_play', [lx, y0 + 72*u, lw, 56*u], r2(20*u), r2(28*u)),
          button('SETTINGS', 'iron', 'SETTINGS', 'icon_gear', [lx, y0 + 140*u, lw, 52*u], r2(18*u), r2(26*u)),
          dict(name='left rule', fill='linear-gradient(90deg,#0000,#8b6a25 15%,#8b6a25 85%,#0000)', box=[r2(lx), r2(y0 + 225*u), r2(lw), 1]),
          button('RESTART', 'iron', 'RESTART', 'icon_restart', [lx, y0 + 258*u, lw, 52*u], r2(18*u), r2(24*u)),
          button('LEAVE', 'iron', 'LEAVE', 'icon_door', [lx, y0 + 322*u, lw, 52*u], r2(18*u), r2(27*u))]
    e += [tab('tab BUILD', True, 'BUILD', [rx, y0, tw, 52*u], r2(19*u), focus=True), tab('tab STATS', False, 'STATS', [rx + tw + 8*u, y0, tw, 52*u], r2(19*u))]
    e += [row(i, rx, y0 + 62*u + i*80*u, rw, 72*u, r2(18*u), r2(13*u), False) for i in range(4)]
    return dict(screen='Pause (UI26 / UI61), Build selected', shape=shape, elements=e)

# ---------------- Level-up cards, upright phone: painted art in picture slots
def levelup_upright():
    W, H = 393, 852; x, w = 20, 353
    e = backdrop('upright_phone', W, H, 0.66)
    e += panel(x, 86, w, 72, 22, 'LEVEL UP', 30, 112, 36)
    slots = []
    for g in range(2):
        for i in range(6):
            s = dict(name=f'build slot {g*6+i+1}', part='slot', box=[r2(14 + g*171 + i*26), 12, 24, 24])
            if g == 0 and i == 0: s['children'] = [dict(name='build slot 1 art', part='icon_weapon1', box=[2, 2, 20, 20])]
            slots.append(s)
    slots.append(dict(name='build rule', fill='linear-gradient(#0000,#b58a2e,#0000)', box=[176, 8, 1, 32]))
    e.append(dict(name='build strip', role='read', part='stat_plate', box=[x, 164, w, 48], children=slots))
    cards = [('Pyre Nova', 'Weapon', 'New', 'A ring of flame spreads from you and pushes foes back.', 'Evolves with Hourglass', 'art/pyre_nova.png'),
             ('Greatsword', 'Weapon', 'Rank 1 to 2', 'Damage +33%', 'Evolves with Whetstone', 'art/greatsword.png'),
             ('Whetstone', 'Relic', 'New', 'Sharpens every weapon you carry. Damage +8%', 'Evolves Greatsword or Spiked Flail', 'art/whetstone.png')]
    for i, (nm, kind, rank, desc, evo, art) in enumerate(cards):
        tx, tw = 127, w - 127 - 12
        e.append(dict(name=f'card {nm}', role='row', part='card_parchment', box=[x, 220 + i*136, w, 128], children=[
            dict(name=f'{nm} art (painted)', picture=art, fit='contain', box=[10, 10, 108, 108]),
            dict(name=f'{nm} kind', text=kind, style='ink_tag', size=11, align='left', box=[tx, 12, tw, 14]),
            dict(name=f'{nm} name', text=nm, style='ink_name', size=22, align='left', box=[tx, 24, tw, 27]),
            dict(name=f'{nm} rank', text=rank, style='ink_text', size=13, align='left', box=[tx, 52, tw, 16]),
            dict(name=f'{nm} words', text=desc, style='ink_text', size=13, align='left', valign='top', lines=2, box=[tx, 68, tw, 32]),
            dict(name=f'{nm} evolves', text=evo, style='ink_tag', size=12, align='left', box=[tx, 101, tw, 15])]))
    bw = (w - 8)/2
    tools = [('Reroll 2', 'icon_restart', 'Redraw unheld choices. Guarantees stay.'), ('Hold 1', None, 'Save an item for the next hand.'),
             ('Banish 1', None, 'Remove an item for this run. You still choose.'), ('Skip +8 XP', None, 'Pass and regain part of this level\u2019s experience.')]
    for i, (lab, ic, cap) in enumerate(tools):
        bx, by = x + (i % 2)*(bw + 8), 632 + (i//2)*92
        e.append(button(lab, 'iron', lab, ic, [bx, by, bw, 52], 17, 22))
        e.append(dict(name=f'{lab} caption', text=cap, style='small', size=11, lines=2, valign='top', box=[r2(bx), by + 55, r2(bw), 28]))
    return dict(screen='Level-up cards (UI21), three stacked cards', shape='upright_phone', elements=e)

# ---------------- wrong on purpose: the tool must exit 1 on this
def bad():
    W, H = 393, 852
    e = backdrop('upright_phone', W, H)
    e += [dict(name='Pause box', role='pause', part='pause_box', box=[345, 26, 40, 40], icon='pause_glyph', icon_h=20),
          button('RESUME', 'gold', 'RESUME THE RUN NOW', 'icon_play', [30, 300, 100, 50], 14, 24),
          button('SETTINGS', 'iron', 'SETTINGS', 'icon_gear', [134, 300, 160, 52], 17, 26),
          tab('tab BUILD', True, 'BUILD', [30, 380, 80, 44], 19),
          dict(name='small print', text='Evolves Greatsword or Spiked Flail', style='small', size=10, box=[30, 440, 120, 14]),
          dict(name='close', role='icon', part='pip', box=[300, 380, 20, 20]), dict(name='info', role='icon', part='pip', box=[330, 380, 20, 20])]
    return dict(screen='Wrong on purpose', shape='upright_phone', elements=e)

if __name__ == '__main__':
    os.makedirs(f'{ROOT}/layouts', exist_ok=True)
    write('pause_upright_phone', pause_upright()); write('pause_sideways_phone', pause_sideways())
    write('pause_ipad', pause_two_area('ipad', 1024, 768, 1.0, [966, 37, 48, 48], 148))
    write('pause_computer', pause_two_area('computer', 1920, 1080, 1.4, [1836, 46, 64, 64], 210))
    write('levelup_upright_phone', levelup_upright())
    json.dump(bad(), open(f'{ROOT}/proof/bad_example_upright_phone.json', 'w'), indent=1, ensure_ascii=False); print('proof/bad_example_upright_phone.json')
