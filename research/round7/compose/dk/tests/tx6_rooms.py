"""TX6 (RULINGS-7 Part A): the keys new by a ruling that have no room, each with the room of the layout that shows it.

It reads the layout files as they stand and changes nothing: the rooms go into strings.RULED_NEW when the lead says
the layout passes. PROPOSAL of the text tools builder for the rule of a room:
  - the layout is the key's home: layouts/settings for menu.settings.*, layouts/remap_keys for menu.remap.*;
  - the shape is the upright phone (the text file's own rule, line 12) where it draws the key, else the iPad
    (no phone draws the Remap view), at 100% text;
  - where the shape draws the key in more than one box, the box with the least width for its size.
Since RULINGS-G2 P2C-61 (e) the rooms are ruled and stand in strings.TX6_ROOMS; this script now reads the layouts for
those keys, prints where a box differs from the ruled room, and writes the list only with --write.
Run:  python3 -B -m dk.tests.tx6_rooms      (no browser)
"""
import collections, glob, json, os, subprocess, sys

from dk import measure, strings

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'list', 'tx6_rooms.md')
HOME = (('menu.settings.', 'settings'), ('menu.remap.', 'remap_keys'))
SHAPES = ('upright_phone', 'ipad')


def uses(keys):
    """-> {key: {(dir, shape): {(width, size, lines, style): files}}} at 100% text"""
    u = collections.defaultdict(lambda: collections.defaultdict(lambda: collections.defaultdict(int)))
    for f in sorted(glob.glob(os.path.join(ROOT, 'layouts', '*', '*.json'))):
        d = json.load(open(f, encoding='utf-8'))
        if d.get('text_scale', 1) != 1: continue
        def walk(o):
            if isinstance(o, dict):
                if o.get('text_key') in keys and 'box' in o and o.get(measure.OWN_WORDS) is not True:          # a box marked as sized to its own words (P2C-71) is not the key's room
                    u[o['text_key']][(os.path.basename(os.path.dirname(f)), d.get('shape'))][(round(float(measure.tab_room(o, d.get('shape'))[0] if o.get('role') == 'tab' and 'part' in o and 'size' in o else o['box'][2]), 1), float(o.get('size', 0)), int(o.get('lines', 1)), o.get('style'))] += 1          # a tab: the word's own room inside the plate
                for v in o.values(): walk(v)
            elif isinstance(o, list):
                for v in o: walk(v)
        walk(d)
    return u


def main():
    keys = list(strings.TX6_ROOMS)          # ruled in P2C-61 (e); before the ruling: the keys new by a ruling with no room
    u = uses(set(keys)); rows = []; none = []
    for k in keys:
        home = next((d for p, d in HOME if k.startswith(p)), None); pick = None
        for sh in SHAPES:
            c = u[k].get((home, sh))
            if c: pick = (sh, min(c, key=lambda b: (b[0] / b[1] if b[1] else 1e9, b[0]))); break
        other = sorted({d for (d, _s) in u[k] if d != home})
        if not pick: none.append(k); rows.append((k, None, other)); continue
        sh, (w, size, lines, style) = pick; t = strings.longest(k)
        got = measure.wrap(t, style, size, w); wide = max(measure.width(l, style, size) for l in got)
        rows.append((k, dict(shape=sh, w=w, size=size, lines=lines, style=style, text=t, used=len(got), wide=wide, tab=measure.is_tab_key(k), ok=len(got) <= lines and wide <= w + 0.05), other))
    now = subprocess.run(['date', '+%-I:%M %p MT, %a %b %-d, %Y'], env=dict(os.environ, TZ='America/Boise'), capture_output=True, text=True).stdout.strip()
    o = ['# TX6: rooms for the keys that have none, from the layouts as they stand', '',
         f'Written by `python3 -B -m dk.tests.tx6_rooms`, {now}. MEASURED by this script on the layout files of `layouts/settings` and `layouts/remap_keys` at 100% text (widths by `dk.measure`).', '',
         'STATED: `RULINGS-7.md` Part A, TX6: the keys without a room get one from the layout that shows them, once that layout passes; the text tools builder fills them in; until then the rows stay out of the text file.', '',
         'Nothing here is in `strings.RULED_NEW` yet. PROPOSAL (the text tools builder) for the rule of a room: the key\'s home layout (Settings for `menu.settings.`, Remap keys for `menu.remap.`); the upright phone where it draws the key (the text file\'s rule, line 12), else the iPad, since no phone draws the Remap view; the box with the least width for its size where there is more than one.', '',
         '| Key | Longest words | Room (width / size / lines) | Shape | Style | Longest is | Fits | Also drawn in |', '|---|---|---|---|---|---|---|---|']
    for k, r, other in rows:
        if not r: o.append(f'| `{k}` | `{strings.longest(k)}` | none: no layout of its home draws it | | | | | {", ".join(other)} |'); continue
        o.append(f'| `{k}` | `{r["text"]}` | {r["w"]:g}/{r["size"]:g}/{r["lines"]} | {r["shape"]} | `{r["style"]}` | {r["wide"]:.1f} pt, {r["used"]} line{"s" if r["used"] != 1 else ""} | {"yes" if r["ok"] else "NO"}{" (a tab: the tab rule sizes it)" if r["tab"] else ""} | {", ".join(other)} |')
    bad = [k for k, r, _ in rows if r and not r['ok']]
    o += ['', f'{len(keys)} keys without a room; {len(keys) - len(none)} drawn by their home layout; {len(none)} not drawn ({", ".join("`%s`" % k for k in none) or "none"}); {len(bad)} do not fit the box read ({", ".join("`%s`" % k for k in bad) or "none"}).', '']
    diff = [(k, r) for k, r, _ in rows if r and (r['w'], r['size'], r['lines']) != tuple(float(x) if i < 2 else x for i, x in enumerate(strings.TX6_ROOMS[k]))]
    print('the box read now is not the ruled room for %d keys: %s' % (len(diff), ', '.join('%s %g/%g/%d (ruled %d/%d/%d)' % ((k, r['w'], r['size'], r['lines']) + tuple(strings.TX6_ROOMS[k])) for k, r in diff) or 'none'))
    if '--write' not in sys.argv: print('list/tx6_rooms.md is the table of 2:56 AM MT, Dec 1, 2026, that P2C-61 (e) ruled on; not written again (give --write to write it)'); return
    open(OUT, 'w', encoding='utf-8').write('\n'.join(o))
    print(f'{len(keys)} keys without a room; {len(keys) - len(none)} drawn by their home layout; not drawn: {none}; do not fit: {bad}; wrote {OUT}')


if __name__ == '__main__': main()
