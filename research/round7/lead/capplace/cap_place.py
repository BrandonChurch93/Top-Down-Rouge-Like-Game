# Where does the tool's browser stand a capital in its line? Read on the browser, against three placings.
# Project Planner, Dec 1, 2026. Structure of a text as compose.py draws it: .el (absolute box) > .in (flex, centred) > span.tx (line-height 1.2).
import sys, os, glob, math, json, io
import numpy as np
from PIL import Image
from fontTools.ttLib import TTFont
from playwright.sync_api import sync_playwright
DK = '/home/user/workspace/dk_compose'
FACES = {'display': ('fonts/Vollkorn-wght.ttf', 700), 'text': ('fonts/NotoSans-var.ttf', 400), 'text600': ('fonts/NotoSans-var.ttf', 600)}
S = json.load(open(DK + '/styles.json'))
feat = S.get('features', 'normal')
def face(fam):
    t = TTFont(os.path.join(DK, FACES[fam][0])); u = t['head'].unitsPerEm; hh = t['hhea']; o = t['OS/2']
    return dict(asc=hh.ascent / u, desc=-hh.descent / u, cap=o.sCapHeight / u, gap=hh.lineGap / u, typo=(o.sTypoAscender / u, -o.sTypoDescender / u, o.sTypoLineGap / u), win=(o.usWinAscent / u, o.usWinDescent / u), use_typo=bool(o.fsSelection & 128))
F = {k: face(k) for k in FACES}
for k, v in F.items(): print(k, {a: (round(b, 4) if isinstance(b, float) else b) for a, b in v.items()})
SIZES = [9 + i * 0.25 for i in range(0, 133)]          # 9 .. 42
CW, RH = 44, 70
def r05u(x): return math.ceil(x * 2 - 1e-9) / 2
def cases(fam):
    out = []
    for ci, s in enumerate(SIZES):
        lh = 1.2 * s
        for ri, (H, yf) in enumerate([(r05u(lh), 0), (r05u(lh), 0.5), (r05u(lh) + 0.5, 0), (44 if lh <= 44 else 60, 0), (33.5 if lh <= 33.5 else 55.5, 0.5), (lh, 0)]):
            out.append(dict(fam=fam, size=s, H=H, x=ci * CW, y=ri * RH + 8 + yf, n=1))
    return out
def page(fam, cs):
    f, wt = FACES[fam]
    css = f"@font-face {{ font-family: F_x; src: url('file://{os.path.join(DK, f)}'); font-weight: 100 900; }}\n"
    css += f"* {{ box-sizing:border-box; margin:0; padding:0; }}\nbody {{ overflow:hidden; background:#000; font-feature-settings:{feat}; -webkit-font-smoothing:antialiased; }}\n"
    css += ".el { position:absolute; } .in { position:absolute; inset:0; display:flex; white-space:nowrap; } .tx { color:#fff; }\n"
    b = []
    for c in cs:
        b.append(f'<div class="el" style="left:{c["x"]:g}px;top:{c["y"]:g}px;width:{CW:g}px;height:{c["H"]:g}px"><div class="in" style="padding:0 0px 0 0px;justify-content:center;align-items:center;gap:8px">'
                 f'<span class="tx" style="font-family:F_x;font-weight:{wt};font-size:{c["size"]:g}px;letter-spacing:0em;line-height:1.2;">T</span></div></div>')
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{"".join(b)}</body></html>'
def read(img, c, k):
    x0 = int(round(c['x'] * k)); x1 = int(round((c['x'] + CW) * k)); y0 = int(math.floor((c['y'] - 6) * k)); y1 = int(math.ceil((c['y'] + c['H'] + 6) * k))
    a = img[max(0, y0):y1, x0:x1].astype(float) / 255.0
    col = a.sum(axis=0); j = int(np.argmax(col)); v = a[:, max(0, j - 0):j + 1].mean(axis=1)
    on = np.nonzero(v > 0.04)[0]
    if len(on) == 0: return None
    t, b = on[0], on[-1]
    top = t + (1 - v[t]) if v[t] < 0.96 else t
    foot = b + v[b] if v[b] < 0.96 else b + 1
    return max(0, y0) + top, max(0, y0) + foot           # device px from the page's top
def LU(x): return math.floor(x * 64 + 1e-9) / 64
def models(c, k):
    f = F[c['fam']]; s = c['size']; sd = s * k; Y = c['y'] * k; H = c['H'] * k
    lh = 1.2 * sd; yi = Y + (H - lh) / 2
    out = {}
    base = yi + lh / 2 + (f['asc'] - f['desc']) / 2 * sd; out['exact'] = base
    A = math.floor(f['asc'] * s + 0.5); D = math.floor(f['desc'] * s + 0.5)                       # whole CSS px
    out['css_px'] = (c['y'] + (c['H'] - 1.2 * s) / 2 + math.floor((1.2 * s - A - D) / 2) + A) * k
    A = math.floor(f['asc'] * sd + 0.5); D = math.floor(f['desc'] * sd + 0.5)                     # whole device px
    lhu = LU(lh); yiu = LU(Y) + (LU(H) - lhu) / 2
    out['dev_px'] = yiu + math.floor((lhu - A - D) / 2) + A
    out['dev_px_round'] = math.floor(yiu + math.floor((lhu - A - D) / 2) + 0.5) + A
    out['dev_px_floor'] = math.floor(yiu + math.floor((lhu - A - D) / 2)) + A
    return out
def main():
    exe = sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome')))[-1]
    rows = []
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path=exe, args=['--allow-file-access-from-files', '--disable-checker-imaging'])
        print('browser', br.version)
        for fam in FACES:
            cs = cases(fam); W = len(SIZES) * CW; Hh = 6 * RH + 20
            p = f'/tmp/lead_view/capplace/{fam}.html'; open(p, 'w').write(page(fam, cs))
            for k in (1, 2, 3):
                pg = br.new_page(viewport=dict(width=W, height=Hh), device_scale_factor=k)
                pg.goto('file://' + p); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(150)
                img = np.array(Image.open(io.BytesIO(pg.screenshot(type='png'))).convert('L')); pg.close()
                for c in cs:
                    r = read(img, c, k)
                    if r is None: continue
                    m = models(c, k); f = F[fam]
                    rows.append(dict(fam=fam, k=k, size=c['size'], H=c['H'], y=c['y'], top=r[0], foot=r[1], **m))
        br.close()
    import csv
    with open('/tmp/lead_view/capplace/cap_place.tsv', 'w') as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys()), delimiter='\t'); w.writeheader(); w.writerows(rows)
    print('rows', len(rows))
    for fam in FACES:
        for k in (1, 2, 3):
            rs = [r for r in rows if r['fam'] == fam and r['k'] == k]
            line = f'{fam} k={k} n={len(rs)}'
            for m in ('exact', 'css_px', 'dev_px', 'dev_px_round', 'dev_px_floor'):
                d = np.array([r['foot'] - r[m] for r in rs])          # the foot of T stands on the baseline
                line += f' | {m}: med {np.median(d):+.2f} min {d.min():+.2f} max {d.max():+.2f} in0.35 {int((np.abs(d) <= 0.35).sum())}'
            print(line)
            ch = np.array([(r['foot'] - r['top']) / (r['size'] * k) for r in rs]); print(f'   cap height read / size: med {np.median(ch):.4f} min {ch.min():.4f} max {ch.max():.4f}  (face {F[fam]["cap"]:.4f})')
main()
