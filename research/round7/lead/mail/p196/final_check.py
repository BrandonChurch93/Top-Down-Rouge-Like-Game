#!/usr/bin/env python3
"""final_check.py <writer> : checks the FINAL line saved as finals/<writer>.txt against the disk.
Every md5 the line gives must be the md5 of one of the writer's files as it stands now; every file owed
(each RULES.md, close/row.md, close/edits.json, close/READING.md) must be among them. Runs check_edits.py.
Appends one line a file to finals/FINALS.tsv (writer, file, md5, time MT). Standard library only."""
import sys, re, os, hashlib, subprocess
W = {
 'hud':['hud'], 'level_up':['level_up','banish_confirm'], 'chest':['chest'],
 'evolve':['evolution','evolve_fuse_choice','fusion'], 'boss':['boss_bar','boss_warning'],
 'lessons':['found_banner','land_rules','teach_captions'],
 'pause':['pause','leave_prompt','end_run_confirm','restart_confirm','controller_lost'],
 'results':['defeat','victory','post_revive','revive_prompt'],
 'title':['title','main_menu','resume_panel','abandon_confirm'], 'world_map':['world_map'],
 'land_view':['land_view'], 'loadout':['loadout','outfitter'], 'stable':['stable','mount_won'],
 'upgrades':['upgrades','refund_confirm'], 'store':['store','buy_confirm'],
 'codex':['codex_achievements','codex_armoury','codex_bestiary'], 'settings':['settings'],
 'saves':['delete_save','import_save','save_notices','remap_keys'],
 'ending':['campaign_ending','credits','app_icon','kit_swatch'], 'packs':['packs','pack_page'],
}
OUT='/home/user/workspace/dk_compose/out'; R7='/home/user/workspace/dk_decisions/round7'
def md5(p): return hashlib.md5(open(p,'rb').read()).hexdigest()
def owed(w):
    fs=[(f'out/{m}/look/RULES.md', f'{OUT}/{m}/look/RULES.md') for m in W[w]]
    c=f'{R7}/{w}_layout_writer/close'
    fs+=[(f'close/{n}', f'{c}/{n}') for n in ('row.md','edits.json','READING.md')]
    return fs
def main():
    if sys.argv[1]=='--modules':
        allm=sorted(m for v in W.values() for m in v); print(len(allm)); print(' '.join(allm)); return
    w=sys.argv[1]; T=subprocess.check_output("TZ=America/Boise date '+%-I:%M %p'",shell=True,text=True).strip()
    txt=open(f'finals/{w}.txt').read(); given=set(re.findall(r'\b[0-9a-f]{32}\b',txt))
    bad=[]; rows=[]
    for name,p in owed(w):
        if not os.path.isfile(p): bad.append(f'no file {name}'); continue
        h=md5(p); rows.append((w,name,h,T))
        if h not in given: bad.append(f'{name} on disk {h} is not in the line')
    disk={h for _,_,h,_ in rows}
    extra=given-disk
    r=subprocess.run(['python3',f'{R7}/lead/integrate3/check_edits.py',f'{R7}/{w}_layout_writer/close/edits.json'],capture_output=True,text=True)
    last=(r.stdout.strip().split('\n') or [''])[-1][:160]
    print(f'{w} at {T}: {len(rows)} files owed, {len(bad)} not matched, {len(extra)} other md5s in the line; check_edits exit {r.returncode}: {last}')
    for b in bad: print('  BAD',b)
    if not bad and r.returncode==0:
        old=[l for l in open('finals/FINALS.tsv').read().split('\n') if l and not l.startswith(w+'\t')] if os.path.exists('finals/FINALS.tsv') else []
        open('finals/FINALS.tsv','w').write('\n'.join(old+['\t'.join(x) for x in rows])+'\n')
        print('  FINAL taken:',w)
main()
