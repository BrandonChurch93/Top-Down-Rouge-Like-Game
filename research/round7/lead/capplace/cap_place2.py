# Second reading: two lines (.tx.ml), the layered letters (.fx), a box inside boxes at half units, a list scrolled by a half unit (top:-sc inside a clip-path box).
import sys, os, glob, math, json, io
import numpy as np
from PIL import Image
from fontTools.ttLib import TTFont
from playwright.sync_api import sync_playwright
DK = '/home/user/workspace/dk_compose'
FACES = {'display': ('fonts/Vollkorn-wght.ttf', 700), 'text': ('fonts/NotoSans-var.ttf', 400)}
S = json.load(open(DK + '/styles.json')); feat = S.get('features', 'normal')
F = {}
for k_, (f, _) in FACES.items():
    t = TTFont(os.path.join(DK, f)); u = t['head'].unitsPerEm; F[k_] = (t['hhea'].ascent / u, -t['hhea'].descent / u)
SIZES = [9 + i * 0.25 for i in range(0, 101)]          # 9 .. 34
CW, RH = 44, 110
def r05u(x): return math.ceil(x * 2 - 1e-9) / 2
KINDS = ['two', 'two_top', 'fx', 'nest', 'scroll', 'three_bottom']
def cases(fam):
    out = []
    for ci, s in enumerate(SIZES):
        lh = 1.2 * s
        for ri, kind in enumerate(KINDS):
            n = 2 if kind in ('two', 'two_top', 'scroll', 'nest') else 3 if kind == 'three_bottom' else 1
            H = r05u(n * lh) + (0.5 if ci % 3 == 1 else 3 if ci % 3 == 2 else 0)
            out.append(dict(fam=fam, size=s, H=H, x=ci * CW, y=ri * RH + 8 + (0.5 if ci % 2 else 0), n=n, kind=kind))
    return out
def page(fam, cs):
    f, wt = FACES[fam]
    css = f"@font-face {{ font-family: F_x; src: url('file://{os.path.join(DK, f)}'); font-weight: 100 900; }}\n"
    css += f"* {{ box-sizing:border-box; margin:0; padding:0; }}\nbody {{ overflow:hidden; background:#000; font-feature-settings:{feat}; -webkit-font-smoothing:antialiased; }}\n"
    css += ".el { position:absolute; } .in { position:absolute; inset:0; display:flex; white-space:nowrap; } .tx { color:#fff; }\n"
    css += ".fx { display:inline-grid; isolation:isolate; } .fx i { grid-area:1/1; font-style:normal; position:relative; color:#fff }\n"
    css += ".ml { white-space:normal; flex:1 1 auto; min-width:0; } .tx.ml { display:block; } .fx.ml { display:grid; }\n"
    b = []
    for c in cs:
        st = f'font-family:F_x;font-weight:{wt};font-size:{c["size"]:g}px;letter-spacing:0em;line-height:1.2;'
        ai = 'flex-start' if c['kind'] == 'two_top' else 'flex-end' if c['kind'] == 'three_bottom' else 'center'
        if c['kind'] == 'fx': sp = f'<span class="fx" style="{st}"><i class="b">T</i><i class="e">T</i><i class="f">T</i></span>'
        else: sp = f'<span class="tx ml" style="{st}text-align:center;">' + '<br>'.join('T' * c['n']) + '</span>'
        inner = f'<div class="in" style="padding:0 0px 0 0px;justify-content:center;align-items:{ai};gap:8px">{sp}</div>'
        if c['kind'] == 'nest':        # the box at 3.5 and 0.5 inside two boxes: the same place on the page
            b.append(f'<div class="el" style="left:{c["x"]:g}px;top:{c["y"] - 4:g}px;width:{CW:g}px;height:{c["H"] + 8:g}px"><div class="el" style="left:0;top:3.5px;width:{CW:g}px;height:{c["H"] + 1:g}px">'
                     f'<div class="el" style="left:0;top:0.5px;width:{CW:g}px;height:{c["H"]:g}px">{inner}</div></div></div>')
        elif c['kind'] == 'scroll':    # a window whose content is scrolled by 37.5: the text's box stands 37.5 lower in the content
            b.append(f'<div class="el" style="left:{c["x"]:g}px;top:{c["y"]:g}px;width:{CW:g}px;height:{c["H"]:g}px"><div class="clipbox" data-clip="y" style="position:absolute;inset:0;clip-path:inset(0 -100000px)">'
                     f'<div style="position:absolute;left:0px;top:-37.5px;width:{CW:g}px;height:400px"><div class="el" style="left:0;top:37.5px;width:{CW:g}px;height:{c["H"]:g}px">{inner}</div></div></div></div>')
        else:
            b.append(f'<div class="el" style="left:{c["x"]:g}px;top:{c["y"]:g}px;width:{CW:g}px;height:{c["H"]:g}px">{inner}</div>')
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{"".join(b)}</body></html>'
def read(img, c, k):
    x0 = int(round(c['x'] * k)); x1 = int(round((c['x'] + CW) * k)); y0 = max(0, int(math.floor((c['y'] - 6) * k))); y1 = int(math.ceil((c['y'] + c['H'] + 6) * k))
    a = img[y0:y1, x0:x1].astype(float) / 255.0
    col = a.sum(axis=0); j = int(np.argmax(col)); v = a[:, j]
    on = v > 0.04; feet = []
    i = 0
    while i < len(v):
        if on[i]:
            e = i
            while e + 1 < len(v) and on[e + 1]: e += 1
            feet.append(y0 + (e + v[e] if v[e] < 0.96 else e + 1)); i = e + 1
        else: i += 1
    return feet
def LU(x): return math.floor(x * 64 + 1e-9) / 64
def rnd(x): return math.floor(x + 0.5)
def model(c, k):
    asc, desc = F[c['fam']]; s = c['size']; A = rnd(asc * s); D = rnd(desc * s); lh = LU(1.2 * s); n = c['n']
    top = c['y'] + (0 if c['kind'] == 'two_top' else c['H'] - n * lh if c['kind'] == 'three_bottom' else (c['H'] - n * lh) / 2)
    return [(rnd(top + i * lh + math.floor((lh - A - D) / 2)) + A) * k for i in range(n)]
def main():
    exe = sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome')))[-1]
    res = {}
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path=exe, args=['--allow-file-access-from-files', '--disable-checker-imaging'])
        for fam in FACES:
            cs = cases(fam); W = len(SIZES) * CW; Hh = len(KINDS) * RH + 20
            p = f'/tmp/lead_view/capplace/{fam}_2.html'; open(p, 'w').write(page(fam, cs))
            for k in (1, 2, 3):
                pg = br.new_page(viewport=dict(width=W, height=Hh), device_scale_factor=k)
                pg.goto('file://' + p); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(150)
                img = np.array(Image.open(io.BytesIO(pg.screenshot(type='png'))).convert('L')); pg.close()
                for c in cs:
                    feet = read(img, c, k); m = model(c, k); key = (fam, k, c['kind']); r = res.setdefault(key, dict(n=0, bad=0, ok=0, worst=0.0, miss=0))
                    if len(feet) != len(m): r['miss'] += 1; continue
                    for a, b_ in zip(feet, m):
                        d = a - b_; r['n'] += 1; r['ok'] += abs(d) <= 0.6; r['bad'] += abs(d) > 0.6; r['worst'] = max(r['worst'], abs(d))
                        if abs(d) > 0.6 and r['bad'] <= 3: print('  off', key, c['size'], c['H'], c['y'], round(d, 2))
        br.close()
    for key, r in sorted(res.items()): print(key, r)
main()
