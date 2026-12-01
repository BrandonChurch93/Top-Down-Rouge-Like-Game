"""A tab key's room comes from the layout that draws the tab (STATED dk_decisions/round7/lead/g2/RULINGS-G2.md
line 376 (f)): the proof of measure.tab_room(), measure.tab_uses() and the rows of --fit-all.

    python3 -B -m dk.tests.test_tab_room          (no Chromium; exit 1 on a miss)

1. Made layouts: the upright phone's box before the iPad's; of the upright boxes the one with the least width to
   spare; the iPad's where no upright phone draws the key; the side room never under the shape's least; an icon
   beside the word takes its width and gap.
2. The room is the lint's: a word 0.3 pt narrower than tab_room() passes --fit-layout, 0.3 pt wider misses.
3. The real layouts: every tab key a layout draws is judged by --fit-all in that layout's room, style and file.
"""
import json, os, sys, tempfile
from dk import measure as m, strings

K = ['menu.store.tab_weapons', 'menu.store.tab_card_frames', 'menu.store.tab_dyes']


def tab(key, w, size, h=52, style='tab_selected', **kw):
    return dict(name='tab ' + key, role='tab', part='tab', style=style, size=size, scales=False, text_key=key, box=[0, 0, w, h], lines=1, **kw)


def lay(shape, *els):
    return dict(shape=shape, elements=[dict(name='tabs', box=[0, 0, 2000, 60], children=list(els))])


def main():
    bad = []; n = 0
    def want(what, got, exp):
        nonlocal n; n += 1
        if got != exp: bad.append(f'{what}: got {got}, want {exp}')
    RJ = m._rules(); labels = {k: strings.longest(k) for k in K}
    ins_p = m._tab_rule(RJ, 'upright_phone')[2]; ins_i = m._tab_rule(RJ, 'ipad')[2]
    wd = lambda k, sz: m.width(labels[k], 'tab_selected', sz)
    # 1. made layouts
    L = [('a_upright_phone.json', lay('upright_phone', tab(K[0], 120, 15), tab(K[1], 140, 15))),
         ('b_upright_phone.json', lay('upright_phone', tab(K[0], 130, 18), tab(K[1], 200, 18))),          # K[0]: wider plate, larger word
         ('c_ipad.json', lay('ipad', tab(K[0], 90, 26), tab(K[2], 150, 26, icon='icon.none', icon_h=20, gap=6))),
         ('d_computer.json', lay('computer', tab(K[0], 60, 38)))]
    u = m.tab_uses(labels, L)
    sp = {f: 120 - 2 * ins_p - wd(K[0], 15) if f[0] == 'a' else 130 - 2 * ins_p - wd(K[0], 18) for f in ('a_upright_phone.json', 'b_upright_phone.json')}
    hard = min(sp, key=sp.get)
    want('the upright phone before the iPad, the least to spare', (u[K[0]]['file'], u[K[0]]['shape']), (hard, 'upright_phone'))
    want('its room', u[K[0]]['room'], (round((120 if hard[0] == 'a' else 130) - 2 * ins_p, 2), 15 if hard[0] == 'a' else 18, 1))
    want('boxes and uses counted on that shape only', (u[K[0]]['boxes'], u[K[0]]['uses']), (2, 2))
    want('to spare', round(u[K[0]]['spare'], 2), round(sp[hard], 2))
    want('the wider plate at the larger size is not the hardest by width alone', u[K[1]]['file'],
         min((('a_upright_phone.json', 140 - 2 * ins_p - wd(K[1], 15)), ('b_upright_phone.json', 200 - 2 * ins_p - wd(K[1], 18))), key=lambda x: x[1])[0])
    want('a key only the iPad draws takes the iPad\'s box', (u[K[2]]['file'], u[K[2]]['shape']), ('c_ipad.json', 'ipad'))
    want('an icon beside the word takes its width and its gap', u[K[2]]['room'], (round(150 - 2 * ins_i - m._icon_w('icon.none', 20)[0] - 6, 2), 26, 1))
    want('the computer is not read', sorted(u), sorted(K))
    want('a pad under the least side room gives the least', m.tab_room(tab(K[0], 100, 15, pad=2), 'upright_phone', RJ)[0], round(100 - 2 * ins_p, 2))
    want('a pad over it stands', m.tab_room(tab(K[0], 100, 15, pad=ins_p + 4), 'upright_phone', RJ)[0], round(100 - 2 * (ins_p + 4), 2))
    want('a pad of two sides', m.tab_room(tab(K[0], 100, 15, pad=[ins_p + 4, 1]), 'upright_phone', RJ)[0], round(100 - (ins_p + 4) - ins_p, 2))
    want('a key no layout draws is not in the answer', m.tab_uses({'menu.store.tab_dyes': 'DYES'}, L[:2]), {})
    # 2. the room is the lint's
    for shape in ('upright_phone', 'ipad'):
        top, floor, ins, _ = m._tab_rule(RJ, shape)
        for d, miss in ((-0.3, 0), (0.3, 1)):
            e = tab(K[1], 0, top); e['box'][2] = round(wd(K[1], top) + 2 * ins - d, 2)       # the room is the word less d
            with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False) as f: json.dump(lay(shape, e), f)
            try: r = m.fit_layout(f.name, text_scales=[1], quiet=True)
            finally: os.remove(f.name)
            room = m.tab_room(e, shape, RJ)[0]
            want(f'{shape}: word {wd(K[1], top):.2f} pt in a room of {room:.2f} by tab_room(): the lint\'s misses', len(r['misses']), miss)
            want(f'{shape}: tab_room() says the same', (wd(K[1], top) > room + m.EPS), bool(miss))
    # 3. the real layouts and --fit-all
    with tempfile.NamedTemporaryFile('w', suffix='.md', delete=False) as f: tmp = f.name
    try: res = m.fit_all(tmp, quiet=True)
    finally: os.remove(tmp)
    rows = {d['key']: d for d in res['rows']}; tabs = res['tabs']; tk = [k for k in rows if m.is_tab_key(k)]
    for k in tk:
        d = rows[k]
        if k in tabs:
            t = tabs[k]
            want(f'{k}: the row\'s room is the layout\'s', (tuple(d['room']), d['layout'], d['style']), (tuple(t['room']), t['file'], t['el']['style']))
            want(f'{k}: fits at 100% as its to spare says', d['fits'], t['spare'] >= -m.EPS and d['n'][1] <= t['room'][2])
            want(f'{k}: the word is the key\'s longest', t['label'], strings.longest(k))
        else:
            want(f'{k}: no layout draws it, the room is not a layout\'s', d['layout'], None)
    drawn = [k for k in tk if k in tabs]
    print(f'{n} checks; {len(tk)} tab keys, {len(drawn)} with the room of a layout ({len([k for k in drawn if tabs[k]["shape"] == "upright_phone"])} upright phone, '
          f'{len([k for k in drawn if tabs[k]["shape"] == "ipad"])} iPad); least to spare {min(tabs[k]["spare"] for k in drawn):.2f} pt (`{min(drawn, key=lambda k: tabs[k]["spare"])}`): '
          + ('PASS' if not bad else f'{len(bad)} MISSES'))
    for b in bad[:12]: print('   MISS', b[:400])
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
