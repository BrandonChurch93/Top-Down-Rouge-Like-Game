#!/usr/bin/env python3
"""mk_drawn.py "<farm sentence>" "<by hour>" : writes R4-DRAWN-A.txt (kind A batch, `round 4 drawn`) with each writer's picture counts
from lead/farm/r4/expect.json. Project Planner, Dec 2, 2026."""
import json, sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
exp = json.load(open(os.path.join(HERE, '../../farm/r4/expect.json')))
FARM, BY = sys.argv[1], sys.argv[2]
W = {
 'hud': ['hud'], 'level_up': ['level_up', 'banish_confirm'], 'chest': ['chest'], 'evolve': ['evolution', 'evolve_fuse_choice', 'fusion'],
 'boss': ['boss_bar', 'boss_warning'], 'lessons': ['found_banner', 'land_rules', 'teach_captions'],
 'pause': ['pause', 'leave_prompt', 'end_run_confirm', 'restart_confirm', 'controller_lost'], 'results': ['defeat', 'victory', 'post_revive', 'revive_prompt'],
 'title': ['title', 'main_menu', 'resume_panel', 'abandon_confirm'], 'world_map': ['world_map'], 'land_view': ['land_view'], 'loadout': ['loadout', 'outfitter'],
 'stable': ['stable', 'mount_won'], 'upgrades': ['upgrades', 'refund_confirm'], 'store': ['store', 'buy_confirm'],
 'codex': ['codex_achievements', 'codex_armoury', 'codex_bestiary'], 'settings': ['settings'], 'saves': ['delete_save', 'import_save', 'save_notices', 'remap_keys'],
 'ending': ['campaign_ending', 'credits', 'app_icon', 'kit_swatch'], 'packs': ['packs', 'pack_page']}
assert sorted(m for v in W.values() for m in v) == sorted(exp), set(exp) ^ set(m for v in W.values() for m in v)
OWN = json.load(open(os.path.join(HERE, 'drawn_own.json')))
SHARED = open(os.path.join(HERE, 'drawn_shared.txt')).read().replace('{FARM}', FARM).replace('{BY}', BY).rstrip('\n')
out = ['@@ SHARED', SHARED, 'Yours:']
tot = 0
for w, mods in W.items():
    n = {s: sum(sum(exp[m][s].values()) for m in mods) for s in ('t100', 't125', 't150')}
    tot += sum(n.values())
    line = f"{sum(n.values()):,} pictures: {n['t100']} at 100%, {n['t125']} at 125%, {n['t150']} at 150% ({', '.join('`%s`' % m for m in mods)})."
    own = OWN.get(w, '').strip()
    out += ['@@ ' + w, line + (' ' + own if own else '')]
assert tot == 3913, tot
open(os.path.join(HERE, 'R4-DRAWN-A.txt'), 'w').write('\n'.join(out) + '\n')
s = '\n'.join(out)
bad = [c for c in ('\u2014', '\u2013', ' - ') if c in s]
print('written', len(s), 'chars; writers', len(W), '; total', tot, '; dashes:', bad or 'none', '; double quotes:', s.count('"'), '; curled:', s.count('\u201c') + s.count('\u201d'))
