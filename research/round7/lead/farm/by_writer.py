#!/usr/bin/env python3
# Per writer: what round <r> of the farm brought in, what was held, and the MISS, ERROR, OWED lines of the final logs.
import os, re, sys, glob, json, collections
R = sys.argv[1]
OUT = '/home/user/workspace/dk_compose/out'
W = collections.OrderedDict([
 ('hud', ['hud']), ('level_up', ['level_up','banish_confirm']), ('chest', ['chest']),
 ('evolve', ['evolve_fuse_choice','evolution','fusion']), ('boss', ['boss_bar','boss_warning']),
 ('lessons', ['found_banner','teach_captions','land_rules']),
 ('pause', ['pause','leave_prompt','end_run_confirm','restart_confirm','controller_lost']),
 ('results', ['victory','defeat','revive_prompt','post_revive']),
 ('title', ['title','main_menu','resume_panel','abandon_confirm']), ('world_map', ['world_map']),
 ('land_view', ['land_view']), ('loadout', ['loadout','outfitter']), ('stable', ['stable','mount_won']),
 ('upgrades', ['upgrades','refund_confirm']), ('store', ['store','buy_confirm']),
 ('codex', ['codex_achievements','codex_armoury','codex_bestiary']), ('settings', ['settings']),
 ('saves', ['delete_save','import_save','save_notices','remap_keys']),
 ('ending', ['campaign_ending','credits','app_icon']), ('packs', ['packs','pack_page']),
 ('library', ['kit_swatch'])])
logs = {}
for d in sorted(glob.glob(f'{R}/logs_*')):
    letter = d.rsplit('_',1)[1]
    for root, _, fs in os.walk(d):
        for f in sorted(fs):
            if not f.endswith('.log') or '.attempt' in f: continue
            m = re.match(r'(.+?)__(.+?)\.log$', f)
            if m: logs[(m.group(1), m.group(2))] = (letter, os.path.join(root, f))
res = {}
for w, mods in W.items():
    blk = []
    for mod in mods:
        heldd = f'{R}/held/{mod}'
        held = sorted(x for x in os.listdir(heldd) if x.endswith('.webp')) if os.path.isdir(heldd) else []
        letter = None; lines = []; drawn = 0; shapes = []
        for (m2, shape), (let, path) in sorted(logs.items()):
            if m2 != mod: continue
            letter = let
            txt = open(path, errors='replace').read().splitlines()
            got = [l for l in txt if re.match(r'\s*(MISS|ERROR|OWED)\b', l)]
            n = sum(1 for l in txt if re.match(r'(PASS|MISS)\s+\S+_t\d+\s', l))
            drawn += n
            if got: lines.append((shape, path, got))
        blk.append(dict(module=mod, letter=letter, drawn=drawn, held=held, lines=lines))
    res[w] = blk
json.dump(res, open(f'{R}/by_writer.json','w'), indent=1)
for w, blk in res.items():
    print(w, [(b['module'], b['letter'], b['drawn'], len(b['held']), sum(len(g) for _,_,g in b['lines'])) for b in blk])
