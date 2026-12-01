#!/usr/bin/env python3
"""PAB42 clamp model: font-metric line breaking of the Round 5 tile note (.tile .ln, 12px, 3-line clamp).
NOT a browser test. Widths: 1280 wide -> 5 columns, (1280-15 scrollbar-28 pad-4*14 gap)/5 - 2 border - 20 margin;
390 wide -> 2 columns, (390-28-12)/2 - 2 - 20. Fonts: Liberation Sans (same widths as Arial, the stack's Arial),
Roboto, DejaVu Sans (widest). Words wrap greedily; a word wider than the line breaks anywhere (overflow-wrap: anywhere)."""
import json, sys
from PIL import ImageFont
sys.path.insert(0, '/dev/shm/pab42')
from load import load
HEAD = 'Ground mark being removed (Brandon, Nov 30).'
FONTS = {'Liberation Sans (Arial metrics)': ('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'),
         'Roboto': ('/usr/share/fonts/truetype/roboto/unhinted/RobotoTTF/Roboto-Regular.ttf', '/usr/share/fonts/truetype/roboto/unhinted/RobotoTTF/Roboto-Bold.ttf'),
         'DejaVu Sans': ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')}
W = {'1280': (1280 - 15 - 28 - 4 * 14) / 5 - 2 - 20, '390': (390 - 28 - 12) / 2 - 2 - 20}

def lines(text, reg, bold, width, prefix='Note: '):
    # tokens: (string, font); prefix is bold
    words = [(w, bold) for w in prefix.split(' ') if w] + [(w, reg) for w in text.split(' ')]
    sp = reg.getlength(' ')
    out, cur, cw = [], '', 0.0
    for w, f in words:
        wl = f.getlength(w)
        add = wl if not cur else sp + wl
        if cw + add <= width:
            cur, cw = (cur + ' ' + w) if cur else w, cw + add
            continue
        if cur:
            out.append(cur); cur, cw = '', 0.0
        while f.getlength(w) > width:  # break anywhere
            k = len(w)
            while f.getlength(w[:k]) > width: k -= 1
            out.append(w[:k]); w = w[k:]
        cur, cw = w, f.getlength(w)
    if cur: out.append(cur)
    return out

_, d5, _ = load('/dev/shm/pab42/data5.d5.proposed.js')
res, worst = [], {}
def tiles(d):
    for g in d['groups']:
        for sh in g['sheets']:
            for r in sh.get('rows', []):
                for t in r.get('tiles', []): yield t
for t in tiles(d5):
    for field, prefix, key in (('note', 'Note: ', HEAD), ('marksWho', '', 'These are the shapes of the marks.')):
        n = t.get(field)
        if not n or not n.startswith(key): continue
        for fn, (rp, bp) in FONTS.items():
            reg, bold = ImageFont.truetype(rp, 12), ImageFont.truetype(bp, 12)
            for wk, w in W.items():
                ls = lines(n, reg, bold, w, prefix)
                head_end = len(lines(key, reg, bold, w, prefix))
                shown = ' '.join(ls[:3])
                ok = (prefix + key).replace('  ', ' ') in shown or shown.startswith(prefix.strip() + ' ' + key)
                res.append({'tile': t['id'], 'field': field, 'font': fn, 'width': wk, 'px': round(w, 1), 'lines_total': len(ls),
                            'head_lines': head_end, 'head_survives': ok, 'shown': ls[:3]})
json.dump(res, open('/home/user/workspace/r6/kit/out/pab42/PAB42-clamp-model.json', 'w'), indent=1)
bad = [r for r in res if not r['head_survives']]
print('cases', len(res), 'fail', len(bad), 'max head lines', max(r['head_lines'] for r in res))
for r in res:
    if r['tile'] in ('UI54-1', 'FX8-4', 'AT22-5') and r['font'] in ('Liberation Sans (Arial metrics)', 'DejaVu Sans'):
        print(r['tile'], r['field'], r['font'], r['width'], r['px'], r['shown'])
