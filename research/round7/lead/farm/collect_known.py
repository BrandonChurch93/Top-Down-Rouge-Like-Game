#!/usr/bin/env python3
"""collect_known.py <worktree> [--dry] [--repo-look] : the one list of known items, research/round7/compose/KNOWN-ITEMS.md.
With --repo-look the RULES.md files are read from <worktree>/research/round7/compose/look/<module>/ (the repo's copies, after the
quote pass), so that the list's words are the repo's; without it from the writers' own files.
Reads the head `## Known items` of every dk_compose/out/<module>/look/RULES.md (lines `- KNOWN | <picture> | <place> | <what is wrong> |
<the cure in words> | <ruling or none>`, or the one line `None.`) and the lead's own lines in lead/farm/r4/KNOWN-SHARED.md (same form,
under `## <part>` heads). Lays the pictures of 125% and 150% that an item names under research/round7/compose/known/ (hard links to the
farm's pictures). Fails loudly and writes nothing with --dry; without it writes the list, the pictures and KNOWN.tsv, and prints the count."""
import sys, os, re, hashlib
OUT = '/home/user/workspace/dk_compose/out'
HERE = os.path.dirname(os.path.abspath(__file__))
SCREENS = [  # row, the screen's name, its modules (ENDGAME.md's table; LR517 by P2C-185)
 ('LR492', 'HUD', ['hud']), ('LR493', 'Level up', ['level_up', 'banish_confirm']), ('LR494', 'Chest', ['chest']),
 ('LR495', 'Evolve', ['evolve_fuse_choice', 'evolution', 'fusion']), ('LR496', 'Boss', ['boss_bar', 'boss_warning']),
 ('LR497', 'Lessons', ['found_banner', 'teach_captions', 'land_rules']),
 ('LR498', 'Pause', ['pause', 'leave_prompt', 'end_run_confirm', 'restart_confirm', 'controller_lost']),
 ('LR499', 'Results', ['victory', 'defeat', 'revive_prompt', 'post_revive']),
 ('LR500', 'Title', ['title', 'main_menu', 'resume_panel', 'abandon_confirm']), ('LR501', 'World map', ['world_map']),
 ('LR502', 'Land view', ['land_view']), ('LR503', 'Loadout', ['loadout', 'outfitter']), ('LR504', 'Stable', ['stable', 'mount_won']),
 ('LR505', 'Upgrades', ['upgrades', 'refund_confirm']), ('LR506', 'Store', ['store', 'buy_confirm']),
 ('LR507', 'Codex', ['codex_achievements', 'codex_armoury', 'codex_bestiary']), ('LR508', 'Settings', ['settings']),
 ('LR509', 'Saves', ['delete_save', 'import_save', 'save_notices', 'remap_keys']),
 ('LR510', 'Ending', ['campaign_ending', 'credits', 'app_icon', 'kit_swatch']), ('LR517', 'Packs', ['packs', 'pack_page']),
]
PIC = re.compile(r'^research/round7/compose/(gallery|known)/([a-z0-9_]+)/([A-Za-z0-9_.\-]+?)(_t125|_t150)?\.webp$')
def items_of(path, problems, where):
    s = open(path, encoding='utf-8').read()
    heads = [(m.start(), m.group(1)) for m in re.finditer(r'^## (.+)$', s, flags=re.M)]
    at = [i for i, (_, h) in enumerate(heads) if h.strip() == 'Known items']
    if not at: problems.append(f'{where}: no head `## Known items`'); return None
    i = at[-1]
    if i != len(heads) - 1: problems.append(f'{where}: `## Known items` is not the last head (after it: {heads[i+1][1]})')
    body = s[heads[i][0]:(heads[i+1][0] if i + 1 < len(heads) else len(s))].split('\n')[1:]
    lines = [l.rstrip() for l in body if l.strip()]
    if lines == ['None.']: return []
    out = []
    for l in lines:
        if not l.startswith('- KNOWN | '): problems.append(f'{where}: a line under the head that is no item: {l[:70]}'); continue
        f = [x.strip() for x in l[len('- KNOWN | '):].split(' | ')]
        if len(f) != 5: problems.append(f'{where}: {len(f)} fields after `- KNOWN`, not 5 (picture, place, what is wrong, cure, ruling): {l[:70]}'); continue
        f[0] = f[0].strip('`')
        if any(not x for x in f): problems.append(f'{where}: an empty field: {l[:70]}'); continue
        out.append(f)
    if not out and lines != ['None.']: problems.append(f'{where}: the head holds no item and not the line `None.`')
    return out
def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]; dry = '--dry' in sys.argv
    repo_look = '--repo-look' in sys.argv
    wt = args[0]; comp = os.path.join(wt, 'research/round7/compose')
    problems, rows, lay = [], [], {}
    def take(part, row, module_hint, its):
        for f in its:
            m = PIC.match(f[0])
            if not m: problems.append(f'{part}: the picture is no repo path of the form: {f[0]}'); continue
            kind, mod, stem, size = m.group(1), m.group(2), m.group(3), m.group(4) or ''
            if kind == 'gallery' and size: problems.append(f'{part}: a picture of {size[2:]}% named in the gallery (the gallery holds 100% only): {f[0]}'); continue
            if kind == 'known' and not size: problems.append(f'{part}: a picture of 100% named under known/ (it stands in the gallery): {f[0]}'); continue
            src = os.path.join(OUT, mod, stem + size + '.webp')
            if not os.path.isfile(src): problems.append(f'{part}: the farm drew no such picture: {mod}/{stem}{size}.webp'); continue
            if module_hint and mod not in module_hint: problems.append(f'{part}: names a picture of another screen ({mod}); it stands, check it')
            if kind == 'known': lay[f[0]] = src
            rows.append((part, row, mod, f))
    shared = os.path.join(HERE, 'r4', 'KNOWN-SHARED.md')
    shared_parts = []
    if os.path.isfile(shared):
        s = open(shared, encoding='utf-8').read()
        for m in re.finditer(r'^## (.+)\n((?:(?!^## ).*\n?)*)', s, flags=re.M):
            name = m.group(1).strip(); its = []
            for l in m.group(2).split('\n'):
                if not l.strip(): continue
                if not l.startswith('- KNOWN | '): problems.append(f'KNOWN-SHARED.md, {name}: no item: {l[:70]}'); continue
                f = [x.strip() for x in l[len('- KNOWN | '):].split(' | ')]
                if len(f) != 5: problems.append(f'KNOWN-SHARED.md, {name}: {len(f)} fields after `- KNOWN`, not 5: {l[:70]}'); continue
                f[0] = f[0].strip('`'); its.append(f)
            shared_parts.append(name); take(name, 'LR511', None, its)
    else: problems.append('no lead/farm/r4/KNOWN-SHARED.md (the lead writes it)')
    none_mods, missing = [], []
    for row, name, mods in SCREENS:
        for mod in mods:
            p = os.path.join(OUT, mod, 'look', 'RULES.md')
            if repo_look: p = os.path.join(comp, 'look', mod, 'RULES.md')   # the repo's copy, after the quote pass
            if not os.path.isfile(p): missing.append(mod); continue
            its = items_of(p, problems, f'{mod}/look/RULES.md')
            if its is None: continue
            if not its: none_mods.append(mod)
            take(name, row, mods, its)
    if missing: problems.append('no RULES.md: ' + ', '.join(missing))
    n = len(rows)
    print(f'{n} known items; {len(lay)} pictures of 125% and 150% to lay; {len(none_mods)} modules with `None.`; {len(problems)} problems')
    for p in problems: print('PROBLEM', p)
    if dry: return 1 if problems else 0
    if any(not p.endswith('check it') for p in problems): print('STOP: nothing written'); return 1
    for rel, src in sorted(lay.items()):
        dst = os.path.join(wt, rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
        if os.path.lexists(dst): os.remove(dst)
        try: os.link(src, dst)
        except OSError:
            import shutil; shutil.copy2(src, dst)
    md = ['# Known items: what the last drawing of the screens still shows as a fault', '',
          'A known item is a fault that a picture of the fourth and last drawing (round 4, Dec 2, 2026) still shows and that the composed layouts do not cure. '
          'The build chat cures it while it builds the screen, from the cure in words. It is not a stand-in: what is not yet painted stands in `STAND-INS.md`. '
          'Every line is a PROPOSAL of Project Planner or of the helper that composed the screen, and Brandon\'s to change; none is a limit of his. The rule is P2C-194 (ab).', '',
          f'{n} items: {sum(1 for r in rows if r[0] in shared_parts)} that several screens share, {sum(1 for r in rows if r[0] not in shared_parts)} by screen. '
          'A picture of Text size 100% stands in `gallery/`; a picture of 125% or 150% stands in `known/`. The same lines stand by screen under the head `## Known items` of `look/<module>/RULES.md`, '
          'and as a table for a script in `KNOWN.tsv`.', '']
    def table(sel):
        t = ['| Picture | Place | What is wrong | The cure in words | Ruling |', '|---|---|---|---|---|']
        for part, row, mod, f in sel:
            rel = f[0][len('research/round7/compose/'):]
            t.append(f'| [`{rel}`]({rel}) | {f[1]} | {f[2]} | {f[3]} | {f[4]} |')
        return t
    for name in shared_parts:
        sel = [r for r in rows if r[0] == name]
        md += [f'## {name}', ''] + (table(sel) if sel else ['None.']) + ['']
    for row, name, mods in SCREENS:
        sel = [r for r in rows if r[0] == name]
        md += [f'## {name} ({row}; ' + ', '.join(f'`{m}`' for m in mods) + ')', ''] + (table(sel) if sel else ['None.']) + ['']
    open(os.path.join(comp, 'KNOWN-ITEMS.md'), 'w', encoding='utf-8').write('\n'.join(md))
    with open(os.path.join(comp, 'KNOWN.tsv'), 'w', encoding='utf-8') as f:
        f.write('part\trow\tmodule\tpicture\tplace\twhat is wrong\tcure\truling\n')
        for part, row, mod, x in rows: f.write('\t'.join([part, row, mod] + x[:5]) + '\n')
    print('written:', os.path.join(comp, 'KNOWN-ITEMS.md'), n, 'items;', len(lay), 'pictures under known/')
    return 0
if __name__ == '__main__': sys.exit(main())
