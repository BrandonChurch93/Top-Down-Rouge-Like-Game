#!/usr/bin/env python3
"""Compose the Pause screen by code from the cut kit parts, on a layout written in points (pt).
1 CSS px = 1 pt; the page is drawn at 3 device px per pt. Words are set in Alegreya (SIL OFL).
Usage: python3 compose.py   -> out/pause_upright.png (1179x2556), out/pause_sideways.png (2556x1179), out/measure_*.json"""
import json, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PARTS = json.load(open(f'{HERE}/parts/parts.json'))
FONT = '/home/user/workspace/dk_decisions/round7/typeface_judge/fonts/Alegreya-wght.ttf'
CHROME = os.path.expanduser('~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome')
ROWS = [('Greatsword', 3, 'Evolves with Whetstone'), ('Knight\u2019s Lance', 5, 'Evolves with Gilded Spurs'),
        ('Gilded Spurs', 2, 'Evolves Knight\u2019s Lance'), ('Whetstone', 1, 'Evolves Greatsword or Spiked Flail')]

def patch(im, dst, src_xy, flip=False, feather=6):
    """copy a field patch over a leftover of the painted panel or HUD (px boxes)"""
    x0, y0, x1, y1 = dst; w, h = x1-x0, y1-y0
    p = im.crop((src_xy[0], src_xy[1], src_xy[0]+w, src_xy[1]+h))
    if flip: p = p.transpose(Image.FLIP_TOP_BOTTOM)
    from PIL import ImageFilter
    m = Image.new('L', (w, h), 0); m.paste(255, (feather, feather, w-feather, h-feather)); m = m.filter(ImageFilter.GaussianBlur(feather/2))
    im.paste(p, (x0, y0), m)

def background(shape):
    if shape == 'upright':
        im = Image.open(f'{HERE}/src/UI26-3/m1.jpg').convert('RGB').resize((1179, 2556), Image.LANCZOS); k = 3
        patch(im, (1040, 50, 1179, 232), (1040, 236), feather=8)        # old Pause box and kills pill -> grass from below
        patch(im, (0, 2436, 1179, 2484), (0, 2508), flip=True, feather=0)   # frame bottom below the 34 pt inset -> field
        patch(im, (0, 2478, 1179, 2512), (0, 2522), feather=4)
    else:
        im = Image.open(f'{HERE}/src/UI26-4/m1.jpg').convert('RGB').resize((2556, 1179), Image.LANCZOS)
        patch(im, (2196, 30, 2440, 180), (2196, 190), feather=8)         # old Pause box and kills pill
    im.save(f'{HERE}/out/bg_{shape}.jpg', quality=92)

def nine(part, x, y, w, h, scale=None, inner='', cls='', m='', repeat='round stretch', style=''):
    p = PARTS[part]; s = p['slice']; scale = scale or h / p['size'][1]
    sl = f"{s['top']} {s['right']} {s['bottom']} {s['left']}"
    bw = ' '.join(f"{v*scale:.2f}px" for v in (s['top'], s['right'], s['bottom'], s['left']))
    mm = f' data-m="{m}"' if m else ''
    return (f'<div class="n {cls}"{mm} style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;{style}">'
            f'<div class="skin" style="border-image:url(parts/{p["file"]}) {sl} fill / {bw} / 0 {repeat};border-width:{bw}"></div>'
            f'<div class="in">{inner}</div></div>')

def img(part, h, style=''):
    return f'<img src="parts/{PARTS[part]["file"]}" style="height:{h}px;{style}">'

def button(kind, label, icon, x, y, w, h, fs, ih, m):
    part, lc = ('btn_gold', 'ondark') if kind == 'gold' else ('btn_iron', 'cream')
    inner = f'{img(icon, ih)}<span class="{lc}" data-t="{m} label" style="font-size:{fs}px">{label}</span>'
    return nine(part, x, y, w, h, inner=inner, cls='btn ' + kind, m=m)

def tab(sel, label, x, y, w, h, fs, m):
    return nine('tab_selected' if sel else 'tab_unselected', x, y, w, h,
                inner=f'<span class="{"ondark" if sel else "grey"}" data-t="{m} label" style="font-size:{fs}px">{label}</span>',
                cls='tab ' + ('sel' if sel else ''), m=m)

def row(i, x, y, w, h, fs_name, fs_sub, one_line):
    name, rank, evo = ROWS[i]; sl = h - 10; pips = ''.join(img('pip', fs_sub*0.95, 'margin-right:1px') for _ in range(rank))
    slot = nine('slot', 5, 5, sl, sl, scale=0.32, inner=img(f'icon_weapon{i+1}', sl-6), cls='rel')
    if one_line:
        sub = f'<div class="sub" data-t="row{i+1} line" style="font-size:{fs_sub}px">{pips}<span style="margin:0 6px 0 5px">Rank {rank}</span><span class="dim">{evo}</span></div>'
    else:
        sub = (f'<div class="sub" data-t="row{i+1} rank" style="font-size:{fs_sub}px">{pips}<span style="margin-left:8px">Rank {rank}</span></div>'
               f'<div class="sub" data-t="row{i+1} evolves" style="font-size:{fs_sub}px">{evo}</div>')
    inner = (f'{slot}<div class="rule" style="left:{sl+12}px"></div><div class="rtext" style="left:{sl+22}px">'
             f'<div class="goldtx" data-t="row{i+1} name" style="font-size:{fs_name}px">{name}</div>{sub}</div>')
    return nine('row_plate', x, y, w, h, scale=0.36, inner=inner, cls='rowp', m=f'row {i+1} (read only)')

def stats(x, y, w, h, fs_l, fs_v):
    c = lambda lab, val, ic: (f'<div class="cell"><div class="cream2" data-t="stat {lab} label" style="font-size:{fs_l}px">{lab}</div>'
                              f'<div class="val" data-t="stat {lab} value" style="font-size:{fs_v}px">{img(ic, fs_v*0.95, "margin-right:4px") if ic else ""}{val}</div></div>')
    inner = c('Time', '07:42', None) + '<i class="vr"></i>' + c('Gold so far', '624', 'icon_coin') + '<i class="vr"></i>' + c('Kills', '2,504', 'icon_skull')
    return nine('stat_plate', x, y, w, h, inner=inner, cls='stats', m='stat plate (read only)')

def page(shape):
    if shape == 'upright':
        W, H = 393, 852; safe = dict(top=59, bottom=34, left=0, right=0)
        px, py, pw, ph = 12, 118, 369, 700; fs = 35 * 1.0; fscale = 35/76   # frame slice drawn 35 pt
        cx, cw = px + 18, pw - 36
        body = nine('pause_box', W-12-48, 59, 48, 48, inner=img('pause_glyph', 24), cls='hud', m='Pause box')
        body += nine('panel_frame', px, py, pw, ph, scale=fscale, repeat='round', cls='panel')
        cs = fscale; body += f'<img class="abs" src="parts/crest.png" style="left:{px+pw/2-552*cs/2}px;top:{py-50*cs}px;width:{552*cs}px">'
        body += f'<div class="abs title goldtx" data-t="title" style="left:{px}px;width:{pw}px;top:167px;font-size:50px;line-height:40px">PAUSED</div>'
        body += f'<img class="abs" src="parts/divider.png" style="left:{px+pw/2-123}px;top:209px;width:246px">'
        body += stats(cx, 230, cw, 56, 13, 19)
        tw = (cw-8)/2
        body += tab(True, 'BUILD', cx, 296, tw, 52, 19, 'tab BUILD') + tab(False, 'STATS', cx+tw+8, 296, tw, 52, 19, 'tab STATS')
        for i in range(4): body += row(i, cx, 356 + i*80, cw, 72, 18, 13, False)
        body += f'<div class="abs hr" style="left:{cx}px;width:{cw}px;top:679px"></div>'
        bw = (cw-8)/2
        body += button('gold', 'RESUME', 'icon_play', cx, 686, bw, 56, 19, 28, 'RESUME (primary)')
        body += button('iron', 'SETTINGS', 'icon_gear', cx+bw+8, 688, bw, 52, 17, 26, 'SETTINGS')
        body += button('iron', 'RESTART', 'icon_restart', cx, 750, bw, 52, 17, 24, 'RESTART')
        body += button('iron', 'LEAVE', 'icon_door', cx+bw+8, 750, bw, 52, 17, 27, 'LEAVE')
    else:
        W, H = 852, 393; safe = dict(top=0, bottom=21, left=59, right=59)
        px, py, pw, ph = 100, 20, 637, 352; fscale = 26/76
        body = nine('pause_box', W-59-48, 8, 48, 48, inner=img('pause_glyph', 24), cls='hud', m='Pause box')
        body += nine('panel_frame', px, py, pw, ph, scale=fscale, repeat='round', cls='panel')
        cs = fscale; body += f'<img class="abs" src="parts/crest.png" style="left:{px+pw/2-552*cs/2}px;top:{py-50*cs}px;width:{552*cs}px">'
        body += f'<div class="abs title goldtx" data-t="title" style="left:{px}px;width:{pw}px;top:55px;font-size:32px;line-height:26px">PAUSED</div>'
        lx, lw = px + 16, 252; rx = lx + lw + 14; rw = px + pw - 16 - rx
        body += stats(lx, 92, lw, 56, 12, 17)
        body += button('gold', 'RESUME', 'icon_play', lx, 160, lw, 52, 18, 26, 'RESUME (primary)')
        body += button('iron', 'SETTINGS', 'icon_gear', lx, 222, lw, 52, 17, 25, 'SETTINGS')
        bw = (lw-8)/2
        body += button('iron', 'RESTART', 'icon_restart', lx, 284, bw, 52, 16, 22, 'RESTART')
        body += button('iron', 'LEAVE', 'icon_door', lx+bw+8, 284, bw, 52, 16, 25, 'LEAVE')
        tw = (rw-8)/2
        body += tab(True, 'BUILD', rx, 92, tw, 52, 18, 'tab BUILD') + tab(False, 'STATS', rx+tw+8, 92, tw, 52, 18, 'tab STATS')
        for i in range(4): body += row(i, rx, 152 + i*52, rw, 46, 15, 12, True)
    css = f"""
@font-face {{ font-family: DK; src: url('file://{FONT}'); font-weight: 400 900; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{ width:{W}px; height:{H}px; overflow:hidden; background:#000 url(out/bg_{shape}.jpg) 0 0/100% 100%; font-family: DK, serif;
       font-feature-settings: 'lnum','tnum'; -webkit-font-smoothing: antialiased; }}
.n, .abs {{ position:absolute; }} .rel {{ position:absolute; }}
.skin {{ position:absolute; inset:0; border-style:solid; border-color:transparent; }}
.in {{ position:absolute; inset:0; display:flex; align-items:center; justify-content:center; gap:8px; white-space:nowrap; }}
.btn .skin, .tab .skin, .stats .skin {{ filter: drop-shadow(0 1.5px 1.5px rgba(0,0,0,.75)); }}
.btn.gold .skin {{ filter: brightness(1.12) saturate(1.15) drop-shadow(0 0 1.2px rgba(255,214,120,.95)) drop-shadow(0 0 5px rgba(255,160,30,.8)); }}
.tab.sel .skin {{ filter: drop-shadow(0 0 1.2px rgba(255,214,120,.95)) drop-shadow(0 0 4px rgba(255,160,30,.7)); }}
.panel .skin {{ filter: drop-shadow(0 3px 6px rgba(0,0,0,.8)); }}
.hud {{ filter: brightness(.5) saturate(.8); }}
.title {{ text-align:center; font-weight:900; letter-spacing:.5px; }}
.goldtx {{ font-weight:800; background: linear-gradient(180deg,#fff3b0 8%,#ffd65e 30%,#f6ab22 52%,#d27d0c 74%,#8f4f08 96%); -webkit-background-clip:text; background-clip:text;
          color:transparent; -webkit-text-stroke:.35px rgba(110,62,6,.75); filter: drop-shadow(0 .7px 0 #6a3b05) drop-shadow(0 1.3px 0 #2c1702) drop-shadow(0 2px 1.5px rgba(0,0,0,.9)); }}
.title.goldtx {{ font-weight:900; }}
.ondark {{ font-weight:900; color:#1c1307; letter-spacing:.4px; text-shadow: 0 .8px 0 rgba(255,232,160,.6), 0 -.4px 0 rgba(90,45,0,.5); }}
.cream {{ font-weight:800; letter-spacing:.4px; background: linear-gradient(180deg,#fbf3dc 15%,#e9d9b4 55%,#c9b182 95%); -webkit-background-clip:text; background-clip:text; color:transparent;
         filter: drop-shadow(0 1px 0 #17120c) drop-shadow(0 0 1.2px #000); }}
.grey {{ font-weight:800; letter-spacing:.4px; background: linear-gradient(180deg,#d9d4c8 15%,#aaa497 60%,#857f72 95%); -webkit-background-clip:text; background-clip:text; color:transparent;
        filter: drop-shadow(0 1px 0 #17120c) drop-shadow(0 0 1.2px #000); }}
.stats .in {{ gap:0; padding:0 8%; }} .cell {{ flex:1; text-align:center; line-height:1.12; }}
.cream2 {{ color:#eadfc6; font-weight:600; text-shadow:0 1px 1px #000; }}
.val {{ color:#f4ecd8; font-weight:700; text-shadow:0 1px 1px #000; display:flex; align-items:center; justify-content:center; }}
.vr {{ width:1px; height:58%; background:linear-gradient(#0000,#b58a2e,#0000); }}
.rowp .in {{ display:block; }} .rowp .n .in {{ display:flex; }}
.rule {{ position:absolute; top:14%; bottom:14%; width:1px; background:linear-gradient(#0000,#9a7526,#0000); }}
.rtext {{ position:absolute; top:0; bottom:0; right:6px; display:flex; flex-direction:column; justify-content:center; line-height:1.18; }}
.sub {{ color:#efe7d6; font-weight:500; text-shadow:0 1px 1px #000; display:flex; align-items:center; }} .dim {{ color:#d9d0bd; }}
.hr {{ height:1px; background:linear-gradient(90deg,#0000,#8b6a25 15%,#8b6a25 85%,#0000); }}
"""
    return W, H, safe, f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{body}</body></html>'

JS = """() => { const r = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(v => Math.round(v*100)/100) };
  return { controls: [...document.querySelectorAll('[data-m]')].map(e => ({name: e.dataset.m, box: r(e)})),
           texts: [...document.querySelectorAll('[data-t]')].map(e => ({name: e.dataset.t, pt: parseFloat(getComputedStyle(e).fontSize), box: r(e), family: getComputedStyle(e).fontFamily})),
           fontsLoaded: [...document.fonts].map(f => f.family + ' ' + f.status) } }"""

if __name__ == '__main__':
    os.makedirs(f'{HERE}/out', exist_ok=True)
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path=CHROME, args=['--allow-file-access-from-files'])
        for shape in ['sideways', 'upright']:
            background(shape); W, H, safe, html = page(shape)
            open(f'{HERE}/pause_{shape}.html', 'w').write(html)
            pg = br.new_page(viewport=dict(width=W, height=H), device_scale_factor=3)
            pg.goto(f'file://{HERE}/pause_{shape}.html'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400)
            pg.screenshot(path=f'{HERE}/out/pause_{shape}.png')
            meas = pg.evaluate(JS); meas.update(shape=shape, pt=[W, H], safe=safe, px=list(Image.open(f'{HERE}/out/pause_{shape}.png').size))
            # second pass: metal only on flat magenta, to measure the drawn plates on the pixels
            pg.add_style_tag(content="body{background:#f0f!important} .panel,.abs,.in{visibility:hidden!important} .skin{filter:none!important} .hud{filter:none!important}")
            pg.wait_for_timeout(150); pg.screenshot(path=f'{HERE}/out/_metal_{shape}.png')
            json.dump(meas, open(f'{HERE}/out/measure_{shape}.json', 'w'), indent=1); pg.close()
            print(shape, meas['px'], meas['fontsLoaded'])
        br.close()
