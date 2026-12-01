"""Helper for the tests: draw words in Chromium with the tool's own CSS and read back what the browser made.

The CSS is the tool's (compose.py): @font-face on the files of styles.json, font-feature-settings from styles.json
on the body, font-weight and letter-spacing from the style, white-space nowrap for one line and normal in a box of
the given width for more.
"""
import glob, html, json, os

from dk import measure

JS = """() => [...document.querySelectorAll('[data-i]')].map(e => {
  const out = {i: +e.dataset.i, w: e.getBoundingClientRect().width};
  if (e.dataset.ml) {
    const tn = e.firstChild, n = tn ? tn.length : 0, r = document.createRange(), lines = []; let top = null, cur = '', l = 1e9, rt = -1e9;
    const txt = tn ? tn.data : '';
    for (let k = 0; k < n; k++) { r.setStart(tn, k); r.setEnd(tn, k + 1); const rs = r.getClientRects(); if (!rs.length) { continue }
      const b = rs[rs.length - 1];
      if (top !== null && Math.abs(b.top - top) > 2) { lines.push([cur, rt - l]); cur = ''; l = 1e9; rt = -1e9 }
      top = b.top; cur += txt[k]; if (b.width > 0 || txt[k] !== ' ') { l = Math.min(l, b.left); rt = Math.max(rt, b.right) } }
    if (cur) lines.push([cur, rt - l]);
    out.lines = lines; out.h = e.getBoundingClientRect().height; out.sw = e.scrollWidth; out.cw = e.clientWidth }
  return out })"""


def find_chrome():
    c = os.environ.get('COMPOSE_CHROME')
    if c and os.path.exists(c): return c
    c = sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome')))
    return c[-1] if c else None


def page(cases):
    """cases: list of dicts text, style, size, and width (None: one line)."""
    S = json.load(open(measure.STYLES_FILE)); d = os.path.dirname(measure.STYLES_FILE); css = ''
    for fam, f in S['fonts'].items():
        css += f"@font-face {{ font-family: F_{fam}; src: url('file://{os.path.join(d, f['file'])}'); font-weight: {f.get('weights', '400')}; }}\n"
    css += f"body {{ margin:0; font-feature-settings:{S.get('features', 'normal')}; -webkit-font-smoothing:antialiased; }}\n"
    css += ".one { white-space:nowrap; } .one span { display:inline-block; } .ml { white-space:normal; display:block; line-height:1.2; }\n"
    body = ''
    for i, c in enumerate(cases):
        st = measure._style(c['style'], c.get('weight'), c.get('tracking_em'))
        s = f"font-family:F_{st['font']};font-weight:{st['weight']};font-size:{c['size']}px;letter-spacing:{st.get('tracking_em', 0)}em;"
        t = html.escape(str(c['text']))
        if c.get('width') is None: body += f'<div class="one"><span data-i="{i}" style="{s}">{t}</span></div>\n'
        else:          # a line feed in the words is a forced line end (measure.broken): drawn with white-space pre-line, which breaks as <br> does
            pre = 'white-space:pre-line;' if '\n' in str(c['text']) else ''
            body += f'<div class="ml" data-i="{i}" data-ml="1" style="{s}{pre}width:{c["width"]}px">{t}</div>\n'
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{body}</body></html>'


def draw(cases, px_per_pt=3, tmp='/tmp/dk_measure_check.html'):
    """-> (list of {'w': width in pt, 'lines': [[text, width], ...]} in the order given, Chromium version, fonts)"""
    from playwright.sync_api import sync_playwright
    open(tmp, 'w', encoding='utf-8').write(page(cases))
    with sync_playwright() as pw:
        exe = find_chrome(); a = ['--allow-file-access-from-files']
        br = pw.chromium.launch(executable_path=exe, args=a) if exe else pw.chromium.launch(args=a)
        pg = br.new_page(viewport=dict(width=1920, height=1080), device_scale_factor=px_per_pt)
        pg.goto('file://' + tmp); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
        res = pg.evaluate(JS); fonts = pg.evaluate('[...document.fonts].map(f => [f.family, f.status])'); ver = br.version
        br.close()
    os.remove(tmp)
    res.sort(key=lambda r: r['i'])
    return res, ver, fonts
