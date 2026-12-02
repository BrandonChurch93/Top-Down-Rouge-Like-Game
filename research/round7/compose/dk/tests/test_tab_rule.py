"""The lint's check of a set of tabs (python3 -m dk.measure --fit-layout), as G2R-13 correction 13 rules it.

    python3 -B -m dk.tests.test_tab_rule          (no Chromium; exit 1 on a miss)

Small layouts are made in memory from the Store's six tab keys and given to measure.fit_layout(). What a set must
show to pass: one size in the whole set; the size not under the shape's floor; each label on one line inside its
plate with the least side room at each side; two lines only at the floor. Over the kind's size, or under it where
the kind's size would hold in the same rows, is a line to look at, not a miss.
"""
import json, os, sys, tempfile
from dk import measure as m, strings

KEYS = [f'menu.store.tab_{t}' for t in ('weapons', 'armour', 'dyes', 'banners', 'card_frames', 'horse_cloth')]


def layout(shape, size, per_row, h, sizes=None, lines=None, side=None, widths=None, pad=None):
    top, floor, ins, _ = m._tab_rule(m._rules(), shape); side = ins if side is None else side; els = []; y = 0
    for r in range(0, len(KEYS), per_row):
        x = 0
        for i, k in enumerate(KEYS[r:r + per_row]):
            n = r + i; sz = (sizes or {}).get(n, size)
            w = (widths or {}).get(n) or m.width(strings.fill(k), 'tab_selected', sz) + 2 * side + 0.5
            if per_row < len(KEYS) and not widths: w = max(m.width(strings.fill(q), 'tab_selected', size) for q in KEYS[i::per_row]) + 2 * side + 0.5      # a grid: columns
            els.append(dict(name=f'tab {n}', role='tab', part='tab', style='tab_selected', size=sz, scales=False, text_key=k, box=[x, y, round(w, 2), h], lines=(lines or {}).get(n, 1), **({'pad': pad} if pad is not None else {})))
            x += round(w, 2) + 8
        y += h + 8
    return dict(shape=shape, elements=[dict(name='tabs', box=[0, 0, 2000, y], children=els)])


def main():
    bad = []; n = 0
    def case(what, L, want_miss, want_look=()):
        nonlocal n; n += 1
        with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False) as f: json.dump(L, f)
        try: r = m.fit_layout(f.name, text_scales=[1], quiet=True)
        finally: os.remove(f.name)
        ms = [x['why'] for x in r['misses']]; ls = [x['why'] for x in r['warns'] if 'correction 13' in x['why']]
        for w in want_miss:
            if not any(w in x for x in ms): bad.append(f'{what}: no MISS with "{w}"; got {ms}')
        if len(ms) != len(want_miss): bad.append(f'{what}: {len(ms)} misses, want {len(want_miss)}: {ms}')
        for w in want_look:
            if not any(w in x for x in ls): bad.append(f'{what}: no LOOK with "{w}"; got {ls}')
        if len(ls) != len(want_look): bad.append(f'{what}: {len(ls)} lines to look at, want {len(want_look)}: {ls}')
    for shape, h in (('upright_phone', 52), ('sideways_phone', 52), ('ipad', 64), ('computer', 75)):
        top, floor, ins, _ = m._tab_rule(m._rules(), shape)
        case(f'{shape}: one row at the kind\'s size', layout(shape, top, 6, h), [])
        case(f'{shape}: two rows of three at the floor, columns lined up, too narrow for the kind\'s size', layout(shape, floor, 3, h), [])
        case(f'{shape}: one row at the floor in room that holds the kind\'s size', layout(shape, floor, 6, h, widths={i: 600 for i in range(6)}), [], ['under the kind'])
        case(f'{shape}: one tab a size apart', layout(shape, top, 6, h, sizes={2: floor}), ['wears one size'])
        case(f'{shape}: under the floor', layout(shape, floor - 1, 6, h), ['never under the floor'])
        case(f'{shape}: over the kind\'s size', layout(shape, top + 2, 6, h), [], ['or lower'])
        case(f'{shape}: side room 2 under the least', layout(shape, top, 6, h, side=ins - 2), ['the room is'] * 6)
        case(f'{shape}: two lines above the floor', layout(shape, top, 6, h, lines={4: 2}), ['two lines only at the floor'])
        case(f'{shape}: two lines at the floor', layout(shape, floor, 3, h, lines={4: 2}), [])
        # the lead's mail of 12:54 AM MT, Dec 2, 2026: the line to look at counts the tab's own "pad" where it is more than the rule's least
        big = ins + 10; at_top = lambda k, side_: m.width(strings.fill(k), 'tab_selected', top) + 2 * side_
        case(f'{shape}: at the floor, each plate holds the kind\'s size with the least side room, no "pad"', layout(shape, floor, 6, h, widths={i: at_top(k, ins) + 1 for i, k in enumerate(KEYS)}), [], ['under the kind'])
        case(f'{shape}: the same plates, each tab with a "pad" of {big:g}: the kind\'s size does not hold beside it', layout(shape, floor, 6, h, widths={i: max(at_top(k, ins), m.width(strings.fill(k), 'tab_selected', floor) + 2 * big) + 1 for i, k in enumerate(KEYS)}, pad=big), [])
        case(f'{shape}: plates that hold the kind\'s size with the "pad" of {big:g} beside it', layout(shape, floor, 6, h, widths={i: at_top(k, big) + 1 for i, k in enumerate(KEYS)}, pad=big), [], ['under the kind'])
        case(f'{shape}: a "pad" under the rule\'s least counts as the least', layout(shape, floor, 6, h, widths={i: at_top(k, ins) + 1 for i, k in enumerate(KEYS)}, pad=[ins - 2, ins]), ['the room is'] * 0, ['under the kind'])
    new = {'shapes': {'computer': {'scale': 1.4, 'tab_label': {'size': 38, 'min': 26}, 'tab_label_inset': 11}, 'ipad': {'scale': 1, 'tab_label': {'size': 26, 'min': 18}}}, 'tab_label_inset_pt': 8}
    if m._tab_rule(new, 'computer')[:3] != (38.0, 26.0, 11.0): bad.append(f'rules.json keys, computer: {m._tab_rule(new, "computer")}')
    if m._tab_rule(new, 'ipad')[:3] != (26.0, 18.0, 8.0): bad.append(f'rules.json keys, ipad: {m._tab_rule(new, "ipad")}')
    if m._tab_rule({'tab_label_inset_pt': 16, 'tab_label_sizes_pt': [15, 14, 13], 'shapes': {'computer': {'scale': 1.4}}}, 'computer')[:3] != (38.0, 26.0, 11.0): bad.append('old rules.json: the table of dk/measure.py is not used')
    print(f'{n} sets of tabs on 4 shapes, the numbers from {m._tab_rule(m._rules(), "upright_phone")[3]}: ' + ('PASS' if not bad else f'{len(bad)} MISSES'))
    for b in bad[:12]: print('   MISS', b[:400])
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
