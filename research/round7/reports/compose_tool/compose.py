#!/usr/bin/env python3
"""Compose a game screen by code from painted blank kit parts, a real typeface and painted art, then check it.

  python3 compose.py layouts/pause_upright_phone.json [more layouts ...] [--out out] [--touch] [--keep-html]

Input   one layout file per screen and shape (see README.md), parts/parts.json + the part pictures,
        styles.json (typeface files, named text styles, lettering treatments), rules.json (shapes and sizes).
Output  <out>/<layout name>.png            the screen at the shape's exact pixels
        <out>/<layout name>_metal.png      the plates of the controls alone on flat magenta (what is measured)
        <out>/<layout name>_measures.json  every measure and every check
        <out>/<layout name>_measures.md    the same as tables
        <out>/<layout name>_touch.png      with --touch: the touch rectangles drawn over the screen
Exit    0 every check passed, 1 at least one miss, 2 the input could not be read.
1 CSS px = 1 pt. The page is drawn by headless Chromium at the shape's px per pt."""
import argparse, glob, html, json, os, sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.abspath(__file__))
CONTROL_ROLES = ('primary', 'secondary', 'tab', 'row', 'pause', 'icon')


class LayoutError(Exception):
    pass


def jload(path):
    try:
        return json.load(open(path, encoding='utf-8'))
    except Exception as e:
        raise LayoutError(f'cannot read {path}: {e}')


class Composer:
    def __init__(self, layout_path, args):
        self.path = os.path.abspath(layout_path); self.dir = os.path.dirname(self.path)
        self.name = os.path.splitext(os.path.basename(self.path))[0]
        self.L = jload(self.path)
        self.parts_dir = os.path.abspath(args.parts); self.P = jload(os.path.join(self.parts_dir, 'parts.json'))
        self.S = jload(os.path.abspath(args.styles)); self.styles_dir = os.path.dirname(os.path.abspath(args.styles))
        self.R = jload(os.path.abspath(args.rules))
        if self.L.get('shape') not in self.R['shapes']:
            raise LayoutError(f'{self.name}: "shape" must be one of {list(self.R["shapes"])}')
        self.shape = self.R['shapes'][self.L['shape']]; self.W, self.H = self.shape['pt']; self.k = self.shape['px_per_pt']
        self.safe = dict(self.shape['safe']); self.safe.update(self.L.get('safe', {}))
        self.flat = []          # every element, in drawing order: dict(id, name, el, parent, cd)
        self.caps = {}
        from fontTools.ttLib import TTFont
        for fam, f in self.S['fonts'].items():
            fp = os.path.join(self.styles_dir, f['file'])
            if not os.path.exists(fp): raise LayoutError(f'font file missing: {fp}')
            t = TTFont(fp); self.caps[fam] = t['OS/2'].sCapHeight / t['head'].unitsPerEm

    # ---------- look-ups
    def file(self, rel):
        for base in (self.dir, ROOT, os.getcwd()):
            p = os.path.join(base, rel)
            if os.path.exists(p): return os.path.abspath(p)
        raise LayoutError(f'{self.name}: picture file not found: {rel}')

    def part(self, name, state=None):
        """-> (part entry, css filter for a state made by code or '')"""
        if name not in self.P: raise LayoutError(f'{self.name}: part "{name}" is not in parts.json')
        p = self.P[name]; filt = ''
        if state and state != 'normal':
            if state in p.get('states', {}): p = self.P[p['states'][state]]
            elif state in self.S.get('states', {}): filt = self.S['states'][state]
            else: raise LayoutError(f'{self.name}: part "{name}" has no state "{state}" (parts.json states, or styles.json states)')
        if 'file' not in p: raise LayoutError(f'{self.name}: part "{name}" needs a state, one of {list(p.get("states", {}))}')
        return p, filt

    def part_img(self, name, h, extra=''):
        if name in self.P: src = os.path.join(self.parts_dir, self.part(name)[0]['file'])
        else: src = self.file(name)
        return f'<img class="ic" src="file://{src}" style="height:{h}px;{extra}">'

    # ---------- html
    def text_html(self, el, eid):
        st = self.S['styles'].get(el.get('style'))
        if st is None: raise LayoutError(f'{self.name}: element "{el.get("name", eid)}" has text but no known "style" (styles.json): {el.get("style")}')
        if 'size' not in el: raise LayoutError(f'{self.name}: element "{el.get("name", eid)}" has text but no "size" (pt)')
        tr = st['treatment']; t = self.S['treatments'][tr]; lines = el.get('lines', 1); txt = html.escape(str(el['text']))
        css = (f"font-family:F_{st['font']};font-weight:{st['weight']};font-size:{el['size']}px;letter-spacing:{st.get('tracking_em', 0)}em;"
               f"line-height:{el.get('line_height', 1.2)};")
        ml = ' ml' if lines > 1 else ''
        if lines > 1: css += f"text-align:{el.get('align', 'center')};"
        if 'fill' in t:
            return (f'<span class="fx t-{tr}{ml}" data-t="{eid}" style="{css}"><i class="b">{txt}</i><i class="e">{txt}</i><i class="f">{txt}</i></span>')
        return f'<span class="tx t-{tr}{ml}" data-t="{eid}" style="{css}">{txt}</span>'

    def el_html(self, el, eid, parent, cd):
        if 'box' not in el or len(el['box']) != 4: raise LayoutError(f'{self.name}: element "{el.get("name", eid)}" needs "box": [x, y, w, h] in pt')
        x, y, w, h = el['box']; role = el.get('role'); name = el.get('name', eid)
        if role not in CONTROL_ROLES + ('read', None): raise LayoutError(f'{self.name}: element "{name}": unknown role "{role}"')
        is_ctl = role in CONTROL_ROLES
        self.flat.append(dict(id=eid, name=name, el=el, parent=parent, cd=cd if is_ctl else None))
        style = f'left:{x}px;top:{y}px;width:{w}px;height:{h}px;'; inner = ''
        if 'fill' in el: style += f'background:{el["fill"]};'
        if 'opacity' in el: style += f'opacity:{el["opacity"]};'
        cdattr = f' data-cd="{cd}"' if is_ctl else ''
        if 'picture' in el:
            fit = {'stretch': 'fill'}.get(el.get('fit', 'cover'), el.get('fit', 'cover'))
            inner += f'<img class="pic" src="file://{self.file(el["picture"])}" style="object-fit:{fit}">'
            if el.get('dim'): inner += f'<div class="dimmer" style="background:rgba(0,0,0,{el["dim"]})"></div>'
        if 'part' in el:
            p, sfilt = self.part(el['part'], el.get('state')); src = os.path.join(self.parts_dir, p['file'])
            eff = self.S['effects'].get(p.get('effect')) or (self.S['effects']['plate_shadow'] if p.get('effect_shadow') else '')
            fcss = f'filter:{eff};' if eff else ''
            if sfilt: style += f'filter:{sfilt};'
            if p.get('slice'):
                s = p['slice']; top_pt = el.get('slice_pt', p.get('default_slice_pt')); sc = (top_pt / s['top']) if top_pt else h / p['size'][1]
                bw = ' '.join(f'{v*sc:.3f}px' for v in (s['top'], s['right'], s['bottom'], s['left']))
                rep = el.get('repeat', p.get('repeat', 'round stretch'))
                inner += (f'<div class="skin"{cdattr} style="border-image:url(file://{src}) {s["top"]} {s["right"]} {s["bottom"]} {s["left"]} fill / {bw} / 0 {rep};'
                          f'border-width:{bw};{fcss}"></div>')
            else:
                inner += f'<img class="skin piece"{cdattr} src="file://{src}" style="{fcss}">'
            if p.get('effect') == 'glow_gold' or p.get('effect') == 'glow_gold_soft': inner += '<div class="lit"></div>'
        if el.get('focus'): inner += '<div class="ring"></div>'
        if 'icon' in el or 'text' in el:
            pad = el.get('pad', self.R['label_inset_pt'] if role in ('primary', 'secondary', 'tab') else 0)
            jc = {'left': 'flex-start', 'right': 'flex-end', 'center': 'center'}[el.get('align', 'center')]
            ai = {'top': 'flex-start', 'bottom': 'flex-end', 'center': 'center'}[el.get('valign', 'center')]
            c = self.part_img(el['icon'], el.get('icon_h', h*0.5)) if 'icon' in el else ''
            if 'text' in el: c += self.text_html(el, eid)
            inner += f'<div class="in" data-pad="{pad}" style="padding:0 {pad}px;justify-content:{jc};align-items:{ai};gap:{el.get("gap", 8)}px">{c}</div>'
        for i, ch in enumerate(el.get('children', [])):
            inner += self.el_html(ch, f'{eid}.{i}', eid, cd + (1 if is_ctl else 0))
        return f'<div class="el" data-id="{eid}" style="{style}">{inner}</div>'

    def page(self):
        S = self.S; css = ''
        for fam, f in S['fonts'].items():
            css += f"@font-face {{ font-family: F_{fam}; src: url('file://{os.path.join(self.styles_dir, f['file'])}'); font-weight: {f.get('weights', '400')}; }}\n"
        css += f"""* {{ box-sizing:border-box; margin:0; padding:0; }}
body {{ width:{self.W}px; height:{self.H}px; overflow:hidden; background:#000; font-feature-settings:{S.get('features', 'normal')}; -webkit-font-smoothing:antialiased; }}
.el {{ position:absolute; }}
.skin {{ position:absolute; inset:0; border-style:solid; border-color:transparent; }} img.skin {{ width:100%; height:100%; object-fit:contain; border:0; }}
.pic {{ position:absolute; inset:0; width:100%; height:100%; }} .dimmer {{ position:absolute; inset:0; }}
.in {{ position:absolute; inset:0; display:flex; white-space:nowrap; }} .ic {{ flex:none; }}
.fx {{ display:inline-grid; isolation:isolate; }} .fx i {{ grid-area:1/1; font-style:normal; position:relative; }}
.fx .b {{ z-index:0; }} .fx .e {{ z-index:1; }} .fx .f {{ z-index:2; -webkit-background-clip:text; background-clip:text; color:transparent; }}
.ml {{ white-space:normal; flex:1 1 auto; min-width:0; }} .tx.ml {{ display:block; }} .fx.ml {{ display:grid; }}
.lit {{ position:absolute; inset:9% 5%; border-radius:40%; background:radial-gradient(ellipse at 50% 35%, rgba(255,236,160,.34), rgba(255,200,90,.10) 55%, transparent 75%); mix-blend-mode:screen; pointer-events:none; }}
.ring {{ position:absolute; inset:-4px; border:1.5px solid #ffe9a8; border-radius:7px; box-shadow:0 0 4px #ffc84a, inset 0 0 2px #ffc84a; pointer-events:none; }}
"""
        for n, t in S['treatments'].items():
            if 'fill' in t:
                b = f"color:{t['base']};transform:translateY({t.get('base_dy_em', 0)}em);"
                if t.get('base_stroke_em'): b += f"-webkit-text-stroke:{t['base_stroke_em']}em {t['base']};"
                if t.get('base_shadow'): b += f"filter:drop-shadow({t['base_shadow']});"
                css += f".t-{n} .b {{ {b} }} .t-{n} .e {{ color:{t['edge']};transform:translateY({t.get('edge_dy_em', 0)}em); }} .t-{n} .f {{ background-image:{t['fill']}; }}\n"
            else:
                css += f".t-{n} {{ color:{t['color']};" + (f"text-shadow:{t['shadow']};" if t.get('shadow') else '') + " }\n"
        body = ''.join(self.el_html(el, str(i), None, 0) for i, el in enumerate(self.L.get('elements', [])))
        return f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{body}</body></html>'

    JS = """() => { const r = b => [b.left, b.top, b.width, b.height].map(v => Math.round(v*1000)/1000);
      const els = {}; document.querySelectorAll('[data-id]').forEach(e => { els[e.dataset.id] = r(e.getBoundingClientRect()) });
      const texts = [...document.querySelectorAll('[data-t]')].map(e => { const room = e.closest('.in'), cs = getComputedStyle(e), pad = parseFloat(room.dataset.pad);
        const rb = room.getBoundingClientRect(); let l = 1e9, t = 1e9, rr = -1e9, bb = -1e9;
        for (const c of room.children) { const b = c.getBoundingClientRect(); l = Math.min(l, b.left); t = Math.min(t, b.top); rr = Math.max(rr, b.right); bb = Math.max(bb, b.bottom) }
        return { id: e.dataset.t, pt: parseFloat(cs.fontSize), family: cs.fontFamily, weight: cs.fontWeight, line_h: parseFloat(cs.lineHeight),
                 box: r(e.getBoundingClientRect()), room: [rb.left+pad, rb.top, rb.width-2*pad, rb.height].map(v => Math.round(v*1000)/1000),
                 content: [l, t, rr-l, bb-t].map(v => Math.round(v*1000)/1000), scroll_w: e.scrollWidth, client_w: e.clientWidth } });
      return { els, texts, fonts: [...document.fonts].map(f => [f.family, f.status]) } }"""

    METAL = """body{background:#f0f!important} *{filter:none!important;box-shadow:none!important;opacity:1!important}
      .el{background:none!important} .pic,.dimmer,.in,.lit,.ring,.skin{visibility:hidden!important} .skin[data-cd="%d"]{visibility:visible!important}"""

    # ---------- draw and measure
    def run(self, browser, out, args):
        os.makedirs(out, exist_ok=True); k = self.k
        hp = os.path.join(out, self.name + '.html'); open(hp, 'w', encoding='utf-8').write(self.page())
        png = os.path.join(out, self.name + '.png')
        pg = browser.new_page(viewport=dict(width=self.W, height=self.H), device_scale_factor=k)
        pg.goto('file://' + hp); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400)
        pg.screenshot(path=png); m = pg.evaluate(self.JS)
        ctl = [f for f in self.flat if f['cd'] is not None]
        for f in self.flat: f['box'] = m['els'][f['id']]
        for d in sorted({f['cd'] for f in ctl}):
            tag = pg.add_style_tag(content=self.METAL % d); pg.wait_for_timeout(120)
            mp = os.path.join(out, self.name + ('_metal.png' if d == 0 else f'_metal_d{d}.png')); pg.screenshot(path=mp)
            a = np.asarray(Image.open(mp).convert('RGB')).astype(int)
            notmag = ~((a[..., 0] > 200) & (a[..., 1] < 90) & (a[..., 2] > 200))
            for f in ctl:
                if f['cd'] != d: continue
                x, y, w, h = f['box']; mg = 3*k
                x0, y0 = max(0, int(round(x*k))-mg), max(0, int(round(y*k))-mg)
                ys, xs = np.nonzero(notmag[y0:int(round((y+h)*k))+mg, x0:int(round((x+w)*k))+mg])
                f['drawn'] = None if not len(xs) else [round((x0+xs.min())/k, 3), round((y0+ys.min())/k, 3), round((xs.max()-xs.min()+1)/k, 3), round((ys.max()-ys.min()+1)/k, 3)]
            tag.evaluate('e => e.remove()')
        if not ctl:   # still write the metal render, empty
            Image.new('RGB', (self.W*k, self.H*k), (255, 0, 255)).save(os.path.join(out, self.name + '_metal.png'))
        pg.close()
        if not args.keep_html: os.remove(hp)
        res = self.check(m, Image.open(png).size)
        if args.touch and self.shape['touch']:
            im = Image.open(png).convert('RGB'); d = ImageDraw.Draw(im)
            for c in res['controls']:
                x, y, w, h = c['touch']; d.rectangle([x*k, y*k, (x+w)*k-1, (y+h)*k-1], outline=(0, 255, 255), width=max(2, k))
            im.save(os.path.join(out, self.name + '_touch.png'))
        json.dump(res, open(os.path.join(out, self.name + '_measures.json'), 'w'), indent=1)
        open(os.path.join(out, self.name + '_measures.md'), 'w').write(self.report(res))
        return res

    # ---------- checks
    def check(self, m, px):
        R, k, W, H, sf = self.R, self.k, self.W, self.H, self.safe; tol = R['tolerance_px'] / k
        checks = []
        def add(what, where, measured, asked, ok): checks.append(dict(check=what, element=where, measured=measured, asked=asked, ok=bool(ok)))
        add('picture size, px', 'screen', list(px), [W*k, H*k], list(px) == [W*k, H*k])
        byid = {f['id']: f for f in self.flat}; texts = []
        for t in m['texts']:
            f = byid[t['id']]; el = f['el']; st = self.S['styles'][el['style']]; cap = self.caps[st['font']] * t['pt']
            lines = el.get('lines', 1); rx, ry, rw, rh = t['room']; cx, cy, cw_, ch_ = t['content']
            over_x = max(0, rx - cx, (cx + cw_) - (rx + rw)); over_y = 0
            if lines > 1:
                over_x = max(0, t['scroll_w'] - t['client_w']); used = round(t['box'][3] / t['line_h'])
                over_y = max(0, t['box'][3] - min(rh, lines * t['line_h']) - 0.5)
            else: used = 1
            # which control, if any, this text is the label of
            owner = f
            while owner and owner['cd'] is None: owner = byid.get(owner['parent'])
            texts.append(dict(id=t['id'], name=f['name'], text=str(el['text']), style=el['style'], pt=t['pt'], font=os.path.basename(self.S['fonts'][st['font']]['file']),
                              weight=t['weight'], cap_pt=round(cap, 2), cap_px=round(cap*k, 1), box=t['box'], room_w=round(rw, 2), width=round(cw_, 2),
                              lines_used=used, lines_allowed=lines, over_x=round(over_x, 2), over_y=round(over_y, 2), label_of=owner['name'] if owner else None,
                              label_role=owner['el'].get('role') if owner else None))
        for t in texts:
            if t['pt'] < R['text_min_pt']: add('text size, pt', t['name'], t['pt'], f'>= {R["text_min_pt"]}', False)
            if t['cap_pt'] < R['cap_min_pt']: add('capital height', t['name'], f'{t["cap_pt"]} pt = {t["cap_px"]} px', f'>= {R["cap_min_pt"]} pt = {R["cap_min_pt"]*k:g} px', False)
            if t['over_x'] > 0.05 or t['over_y'] > 0.05:
                add('text inside its box', t['name'], f'"{t["text"]}" is {t["width"]} pt wide in {t["room_w"]} pt of room; over by {t["over_x"]} pt sideways, {t["over_y"]} pt down ({t["lines_used"]} lines, {t["lines_allowed"]} allowed)', 'no overflow', False)
            if t['label_role'] in ('primary', 'secondary') and t['pt'] < R['button_label_min_pt']:
                add('button label size, pt', t['name'], t['pt'], f'>= {R["button_label_min_pt"]}', False)
        sm = min(texts, key=lambda t: (t['pt'], t['cap_pt'])) if texts else None
        if sm: add('smallest text', sm['name'], f'{sm["pt"]:g} pt, capitals {sm["cap_pt"]} pt = {sm["cap_px"]} px ({sm["font"]})', f'>= {R["text_min_pt"]} pt and capitals >= {R["cap_min_pt"]} pt',
                   sm['pt'] >= R['text_min_pt'] and sm['cap_pt'] >= R['cap_min_pt'])
        fonts = dict((a, b) for a, b in m['fonts'])
        used_f = {'F_' + self.S['styles'][f['el']['style']]['font'] for f in self.flat if 'text' in f['el']}
        for fam in sorted(used_f): add('typeface loaded', fam, fonts.get(fam), 'loaded', fonts.get(fam) == 'loaded')
        # safe area
        sx0, sy0, sx1, sy1 = sf['left'], sf['top'], W - sf['right'], H - sf['bottom']
        out_safe = []
        for f in self.flat:
            if f['el'].get('bleed'): continue
            x, y, w, h = f['box']
            if x < sx0-0.01 or y < sy0-0.01 or x+w > sx1+0.01 or y+h > sy1+0.01: out_safe.append(f['name']); add('inside the safe area', f['name'], [round(v, 2) for v in f['box']], f'x {sx0} to {sx1}, y {sy0} to {sy1}', False)
        add('everything inside the safe area', 'screen', f'{len(out_safe)} element(s) outside', f'x {sx0} to {sx1}, y {sy0} to {sy1} pt', not out_safe)
        # controls
        controls = []
        for f in self.flat:
            if f['cd'] is None: continue
            el = f['el']; role = el['role']; x, y, w, h = f['box']; dr = f.get('drawn')
            dx, dy, dw, dh = dr if dr else (x, y, w, h)
            asked = {'primary': f'{self.shape["primary_h"]} high or more, {R["primary_min_w"]} wide or more', 'secondary': f'{R["secondary_h"]} high or more',
                     'tab': f'{R["tab_h"]} high or more, {R["tab_min_w"]} wide or more', 'row': f'{R["row_min_h"]} high or more',
                     'pause': f'{R["pause"][0]} by {R["pause"][1]} or more', 'icon': 'no drawn size; touch rectangle only'}[role]
            need_h = {'primary': self.shape['primary_h'], 'secondary': R['secondary_h'], 'tab': R['tab_h'], 'row': R['row_min_h'], 'pause': R['pause'][1], 'icon': 0}[role]
            need_w = {'primary': R['primary_min_w'], 'tab': R['tab_min_w'], 'pause': R['pause'][0]}.get(role, 0)
            ok = dh >= need_h - tol and dw >= need_w - tol
            tp = el.get('touch_pad', 0); tp = [tp]*4 if isinstance(tp, (int, float)) else tp   # left, top, right, bottom
            tx, ty, tw, th = x - tp[0], y - tp[1], w + tp[0] + tp[2], h + tp[1] + tp[3]
            if role == 'icon':
                gw, gh = max(0, R['touch_min'][0]-tw), max(0, R['touch_min'][1]-th); tx, ty, tw, th = tx-gw/2, ty-gh/2, tw+gw, th+gh
            c = dict(id=f['id'], name=f['name'], role=role, box=[round(v, 2) for v in f['box']], drawn=[round(v, 2) for v in (dw, dh)], drawn_from='pixels of the metal render' if dr else 'layout box (no plate to measure)',
                     asked=asked, touch=[round(v, 2) for v in (tx, ty, tw, th)])
            controls.append(c)
            add('drawn size, pt', f['name'], f'{dw:.2f} x {dh:.2f}' + ('' if dr else ' (layout box, no plate)'), f'{role}: {asked}', ok)
            if self.shape['touch']:
                add('touch rectangle, pt', f['name'], f'{tw:.2f} x {th:.2f}', f'>= {R["touch_min"][0]} x {R["touch_min"][1]}', tw >= R['touch_min'][0]-0.01 and th >= R['touch_min'][1]-0.01)
                if tx < -0.01 or ty < -0.01 or tx+tw > W+0.01 or ty+th > H+0.01: add('touch rectangle on the screen', f['name'], c['touch'], f'inside 0,0,{W},{H}', False)
        key = 'touch' if self.shape['touch'] else 'box'
        def sep(a, b):
            ax, ay, aw, ah = a; bx, by, bw, bh = b
            return max(max(bx-(ax+aw), ax-(bx+bw)), max(by-(ay+ah), ay-(by+bh)))
        for i, a in enumerate(controls):
            best = None
            for j, b in enumerate(controls):
                if i == j: continue
                g = round(sep(a[key], b[key]), 2)
                if best is None or g < best[1]: best = (b['name'], g)
                if j > i and g < R['gap_min'] - 0.01:
                    add('touch rectangles overlap' if g < 0 else ('gap between touch rectangles, pt' if key == 'touch' else 'gap between controls, pt'),
                        f'{a["name"]} / {b["name"]}', g, f'>= {R["gap_min"]}', False)
            a['nearest'] = list(best) if best else None
        if len(controls) > 1:
            gmin = min(c['nearest'][1] for c in controls)
            add('smallest gap between ' + ('touch rectangles' if key == 'touch' else 'controls') + ', pt', 'screen', gmin, f'>= {R["gap_min"]}', gmin >= R['gap_min'] - 0.01)
        misses = [c for c in checks if not c['ok']]
        return dict(layout=self.name, screen=self.L.get('screen'), shape=self.L['shape'], pt=[W, H], px=list(px), px_per_pt=k, safe=sf, touch_checked=self.shape['touch'],
                    result='PASS' if not misses else 'MISS', misses=len(misses), checks=checks, controls=controls, texts=texts)

    def report(self, r):
        o = [f'# {r["layout"]}: {r["result"]}' + (f' ({r["misses"]} miss(es))' if r['misses'] else ''), '',
             f'Screen `{r["screen"]}`, shape `{r["shape"]}`: {r["pt"][0]} x {r["pt"][1]} pt at {r["px_per_pt"]} px per pt; picture {r["px"][0]} x {r["px"][1]} px. '
             f'Safe area: left {r["safe"]["left"]}, top {r["safe"]["top"]}, right {r["safe"]["right"]}, bottom {r["safe"]["bottom"]} pt. Touch rectangles checked: {"yes" if r["touch_checked"] else "no (not a touch shape)"}.', '']
        if r['misses']:
            o += ['## Misses', '', '| check | element | measured | asked |', '|---|---|---|---|']
            o += [f'| {c["check"]} | {c["element"]} | {c["measured"]} | {c["asked"]} |' for c in r['checks'] if not c['ok']] + ['']
        o += ['## Controls', '', '| control | role | layout box x, y, w, h (pt) | drawn w x h (pt), measured on | asked | touch rectangle x, y, w, h (pt) | nearest control, gap (pt) |', '|---|---|---|---|---|---|---|']
        for c in r['controls']:
            o.append(f'| {c["name"]} | {c["role"]} | {", ".join(f"{v:g}" for v in c["box"])} | {c["drawn"][0]:.2f} x {c["drawn"][1]:.2f}, {c["drawn_from"]} | {c["asked"]} | '
                     f'{", ".join(f"{v:g}" for v in c["touch"]) if r["touch_checked"] else "not checked"} | {(c["nearest"][0] + ", " + str(c["nearest"][1])) if c["nearest"] else "-"} |')
        o += ['', '## Text', '', '| element | words | style | size (pt) | capital height (pt, px) | typeface file, weight | width used / room (pt) | lines | overflow (pt) |', '|---|---|---|---|---|---|---|---|---|']
        for t in r['texts']:
            o.append(f'| {t["name"]} | {t["text"]} | {t["style"]} | {t["pt"]:g} | {t["cap_pt"]}, {t["cap_px"]} | {t["font"]}, {t["weight"]} | {t["width"]} / {t["room_w"]} | {t["lines_used"]} of {t["lines_allowed"]} | '
                     f'{max(t["over_x"], t["over_y"]):g} |')
        o += ['', '## All checks', '', '| check | element | measured | asked | ok |', '|---|---|---|---|---|']
        o += [f'| {c["check"]} | {c["element"]} | {c["measured"]} | {c["asked"]} | {"yes" if c["ok"] else "NO"} |' for c in r['checks']]
        return '\n'.join(o) + '\n'


def find_chrome(arg):
    if arg: return arg
    if os.environ.get('COMPOSE_CHROME'): return os.environ['COMPOSE_CHROME']
    c = sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome')))
    return c[-1] if c else None      # None: let Playwright use the browser it installed


def main():
    ap = argparse.ArgumentParser(description='Compose screens from kit parts, a typeface and painted art; check them against the size rules.')
    ap.add_argument('layouts', nargs='+'); ap.add_argument('--out', default=os.path.join(ROOT, 'out'))
    ap.add_argument('--parts', default=os.path.join(ROOT, 'parts')); ap.add_argument('--styles', default=os.path.join(ROOT, 'styles.json'))
    ap.add_argument('--rules', default=os.path.join(ROOT, 'rules.json')); ap.add_argument('--chrome', default=None)
    ap.add_argument('--touch', action='store_true', help='also write <name>_touch.png with the touch rectangles drawn')
    ap.add_argument('--keep-html', action='store_true', help='keep the page that was drawn, to open in a browser')
    args = ap.parse_args()
    try:
        comps = [Composer(p, args) for p in args.layouts]
        from playwright.sync_api import sync_playwright
        bad = 0
        with sync_playwright() as pw:
            exe = find_chrome(args.chrome)
            br = pw.chromium.launch(executable_path=exe, args=['--allow-file-access-from-files']) if exe else pw.chromium.launch(args=['--allow-file-access-from-files'])
            for c in comps:
                r = c.run(br, args.out, args)
                print(f'{r["result"]}  {r["layout"]}  {r["px"][0]}x{r["px"][1]} px  {len(r["controls"])} controls, {len(r["texts"])} texts, {len(r["checks"])} checks')
                for ch in r['checks']:
                    if not ch['ok']: print(f'   MISS  {ch["check"]}: {ch["element"]}: {ch["measured"]} (asked {ch["asked"]})')
                bad += r['misses']
            br.close()
    except LayoutError as e:
        print('ERROR', e, file=sys.stderr); return 2
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
