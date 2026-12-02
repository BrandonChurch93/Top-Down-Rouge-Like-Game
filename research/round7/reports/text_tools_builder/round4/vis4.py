"""Is a known text inside what its picture shows (inside every clipping parent, after that parent's scroll)? No render."""
import json, collections
LAY = '/home/user/workspace/dk_decisions/round7/lead/farm/r4/layouts/'
K = json.load(open('k4.json')); out = []
for o in K:
    d = json.load(open(LAY + 't%d/%s/%s.json' % (o['s'], o['mod'], o['stem']))); names = o['who'].split(' > '); res = []
    def walk(e, ox, oy, chain, clips):
        b = e.get('box') or [0, 0, 0, 0]; ax, ay = ox + b[0], oy + b[1]
        if e.get('name') == names[-1] and (len(names) < 2 or (chain and chain[-1] == names[-2])): res.append(([ax, ay, b[2], b[3]], clips))
        cl = clips; nx, ny = ax, ay
        if e.get('clip'):
            cl = clips + [(e['clip'], [ax, ay, b[2], b[3]])]; ny = ay - float(e.get('scroll', 0)); nx = ax - float(e.get('scroll_x', 0))
        for c in e.get('children', []): walk(c, nx, ny, chain + [e.get('name')], cl)
    for e in d['elements']: walk(e, 0, 0, [], [])
    assert len(res) == 1, (o['stem'], o['who'], len(res))
    (x, y, w, h), clips = res[0]; vis = 'whole'
    for ax_, (cx, cy, cw, ch) in clips:
        if ax_ in ('y', True, 'both', 'xy'):
            if y + h <= cy or y >= cy + ch: vis = 'no'
            elif (y < cy - 0.5 or y + h > cy + ch + 0.5) and vis != 'no': vis = 'part'
        if ax_ in ('x', True, 'both', 'xy'):
            if x + w <= cx or x >= cx + cw: vis = 'no'
            elif (x < cx - 0.5 or x + w > cx + cw + 0.5) and vis != 'no': vis = 'part'
    o['vis'] = vis if o['drawn'] else 'longest only'; o['abs'] = [round(x, 1), round(y, 1), w, h]; o['clipax'] = [c[0] for c in clips]; out.append(o)
json.dump(out, open('k4.json', 'w'), ensure_ascii=False)
c = collections.Counter((o['tag'], o['key'] or o['mod'], o['s'], o['vis']) for o in out)
for k in sorted(c, key=str): print(k, c[k])
for o in out:
    if o['vis'] in ('whole', 'part'): print(o['s'], o['tag'], o['mod'] + '/' + o['stem'], o['vis'], o['abs'], ' / '.join(o['lines'])[:50])
print({str(a) for o in out for a in o['clipax']})
