"""READING (c): stale words inside game-plan/SCREENS-run.md and game-plan/SCREENS-menus.md of v0.
Run:  python3 find_stale.py <made.json of make_edits.py> <v0 root>   (prints Markdown; writes nothing)
A hit is the OLD words of a key this list changes or deletes, standing in code marks, or a deleted key's name,
or a clock with one digit of minutes (P2C-106 (a), P2C-111 (d)), or the spelling `Judgment` (P2C-61 (b)).
The script does not judge a hit: a word in code marks may belong to another key that still reads so."""
import json, re, sys, collections
made, root = sys.argv[1], sys.argv[2]
ops = json.load(open(made, encoding='utf-8'))['ops']
def cells(row): return [c.strip(' ') for c in row.strip().strip('|').split(' | ')]
want = {}   # old words -> list of (key, new words or None, why)
gone = {}   # deleted key -> why
for o in ops:
    old, new = o.get('old'), o.get('new')
    if not old or not old.startswith('| `') : continue
    co = cells(old); key = co[0].strip('`'); ow = co[1]
    if not (ow.startswith('`') and ow.endswith('`')): continue
    ow = ow[1:-1]
    if new is None or not new.startswith('| `'):
        gone[key] = o['why']; want.setdefault(ow, []).append((key, None, o['why'])); continue
    nw = cells(new)[1][1:-1]
    if nw != ow: want.setdefault(ow, []).append((key, nw, o['why']))
RUN = [(94, 'Screens 1 to 3 and the HUD comparison', 'hud_layout_writer'), (367, 'Screen 4', 'level_up_layout_writer'),
       (425, 'Screens 5 to 8', 'chest_layout_writer'), (589, 'Screens 9 to 11', 'evolve_layout_writer'),
       (707, 'Screen 12', 'pause_layout_writer'), (753, 'Screens 13 and 14', 'results_layout_writer'),
       (851, 'head of Screens 15 to 26', 'UNKNOWN'), (855, 'Screens 15 and 16', 'lessons_layout_writer'),
       (905, 'Screens 17 and 18', 'boss_layout_writer'), (968, 'Screen 19', 'lessons_layout_writer'),
       (991, 'Screen 20', 'level_up_layout_writer'), (1022, 'Screen 21', 'evolve_layout_writer'),
       (1049, 'Screen 22', 'pause_layout_writer'), (1077, 'Screen 23', 'results_layout_writer'),
       (1107, 'Screen 24', 'pause_layout_writer'), (1137, 'Screens 25 and 26', 'UNKNOWN'),
       (1185, 'Summary table and Device-shape coverage', 'UNKNOWN (not a screen section)'),
       (1236, 'Painter redraw briefs', 'UNKNOWN (not a screen section)'),
       (1334, 'Remaining questions', 'UNKNOWN (not a screen section)'),
       (1343, 'Rulings LR334 to LR377', 'UNKNOWN (not a screen section)'),
       (1396, 'Decision records', 'UNKNOWN (not a screen section)')]
RUN0 = [(1, 'Redraw list, device sizes, Shared kit', 'UNKNOWN (not a screen section)')]
MEN = [(1, 'Redraw list and Source key', 'UNKNOWN (not a screen section)'), (68, 'Main menu', 'title_layout_writer'),
       (130, 'Permanent upgrades', 'upgrades_layout_writer'), (147, 'World map, UI12-1', 'world_map_layout_writer'),
       (169, 'World map, UI12-2 and the found-weapon proofs (the Level Panel)', 'land_view_layout_writer'),
       (204, 'Codex and Achievements', 'codex_layout_writer'), (297, 'Loadout, UI6-2', 'loadout_layout_writer'),
       (316, 'Stable, UI8-1', 'stable_layout_writer'), (332, 'Outfitter, UI8-2', 'loadout_layout_writer'),
       (358, 'Store, UI16-1 and UI16-2', 'store_layout_writer'), (387, 'Kit, UI17-1', 'UNKNOWN'),
       (408, 'App icon, UI9-4', 'ending_layout_writer'), (423, 'Verdicts for all pictures', 'UNKNOWN (not a screen section)'),
       (446, 'Brief for the painter', 'UNKNOWN (not a screen section)'),
       (570, 'Views not yet shown', 'UNKNOWN (not a screen section)'), (596, 'Questions', 'UNKNOWN (not a screen section)'),
       (607, 'Rulings LR378 to LR457', 'UNKNOWN (not a screen section)'), (696, 'Decision records', 'UNKNOWN (not a screen section)')]
def sec(tab, n):
    cur = tab[0]
    for t in tab:
        if t[0] <= n: cur = t
    return cur
clock = re.compile(r'(?<![\d:.,])\d:[0-5]\d(?![\d:])(?!(?: (?:to|and) \d:\d\d)? [AP]M)')   # not a time of day
out = collections.OrderedDict(); total = 0
for f, tab in (('game-plan/SCREENS-run.md', RUN0 + RUN), ('game-plan/SCREENS-menus.md', MEN)):
    L = open(root + '/' + f, encoding='utf-8').read().split('\n')
    for n, l in enumerate(L, 1):
        hits = []
        for ow, uses in want.items():
            if '`%s`' % ow in l:
                nws = sorted(set(nw for key, nw, why in uses if nw))
                hits.append(('`%s`' % ow, ' or '.join('`%s`' % x for x in nws) if nws else 'gone', '`, `'.join(key for key, nw, why in uses)))
        for k in gone:
            if '`%s`' % k in l: hits.append(('key `%s`' % k, 'gone', k))
        cl = sorted(set(clock.findall(l)))
        if cl: hits.append(('clock ' + ', '.join('`%s`' % c for c in cl), 'two digits of minutes', '{clock}'))
        if 'Judgment' in l: hits.append(('`Judgment`', '`Judgement`', '{attack}'))
        if 'Total gold' in l and not any(h[0] == '`Total gold`' for h in hits): hits.append(('Total gold (no code marks)', 'gone', 'run.result.total'))
        for h in hits:
            s = sec(tab, n); out.setdefault((f, s[1], s[2]), collections.OrderedDict()).setdefault(h, []).append(n); total += 1
print('%d hits in %d lines (a line counts once for each stale word on it).' % (total, len(set((f, n) for (f, s_, w), hs in out.items() for ns in hs.values() for n in ns)))); print()
for (f, s, w), hs in out.items():
    print('`%s`, %s. Writer: %s' % (f, s, w if w.startswith('UNKNOWN') else '`%s`' % w)); print()
    for (ow, nw, key), ns in hs.items():
        print('- %s, now %s (`%s`): line%s %s' % (ow, nw, key, 's' if len(ns) > 1 else '', ', '.join(map(str, ns))))
    print()
