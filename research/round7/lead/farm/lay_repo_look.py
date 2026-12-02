#!/usr/bin/env python3
"""lay_repo_look.py <worktree> [--dry] [--list] : the composed screens' closing files, laid in the repo
(Project Planner, Dec 2, 2026).

Reads   /home/user/workspace/dk_compose/out/<module>/look/                 (49 modules; the writers' folders, never written)
        /home/user/workspace/dk_compose/list/STAND-INS.md                  (the collator's list)
Writes  <worktree>/research/round7/compose/look/<module>/RULES.md, DIFF.md, OPEN.md   (each where the writer wrote one)
        <worktree>/research/round7/compose/look/<module>/<file>            every other file of the folder that one of the
                                                                           three names by its file name
        <worktree>/research/round7/compose/look/LOOK.tsv                   a line a file laid
        <worktree>/research/round7/compose/look/README.md
        <worktree>/research/round7/compose/STAND-INS.md

A file that ends in .md, .txt, .tsv, .json, .py or .log is laid as a copy (the quote pass may change the copy and must
not reach the writer's file); any other file as a hard link of the writer's file. A file or a folder of a look folder
that none of the three names stays on the planning machine and is counted in README.md.

--dry   writes nothing and prints the counts.
--list  lays nothing: writes LOOK.tsv and README.md again from what stands (after the quote pass, so that LOOK.tsv
        gives each file's md5 as the writer left it and as it stands in the repo).
"""
import os, sys, re, hashlib, shutil, collections

OUT = '/home/user/workspace/dk_compose/out'
STAND = '/home/user/workspace/dk_compose/list/STAND-INS.md'
CORE = ('RULES.md', 'DIFF.md', 'OPEN.md')
TEXT = ('.md', '.txt', '.tsv', '.json', '.py', '.log')
SCREENS = [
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


def md5f(p):
    return hashlib.md5(open(p, 'rb').read()).hexdigest()


def tree_bytes(p):
    if os.path.isfile(p):
        return 1, os.path.getsize(p)
    n = b = 0
    for r, _, fs in os.walk(p):
        for x in fs:
            n += 1
            b += os.path.getsize(os.path.join(r, x))
    return n, b


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    wt = args[0]
    dry = '--dry' in sys.argv
    only_list = '--list' in sys.argv
    comp = os.path.join(wt, 'research/round7/compose')
    dst_root = os.path.join(comp, 'look')
    on_disk = sorted(d for d in os.listdir(OUT) if os.path.isdir(os.path.join(OUT, d, 'look')))
    in_table = [m for _, _, ms in SCREENS for m in ms]
    problems = []
    if sorted(in_table) != on_disk:
        problems.append('the modules with a look folder are not the table\'s: only on disk %s; only in the table %s' % (
            sorted(set(on_disk) - set(in_table)), sorted(set(in_table) - set(on_disk))))
    plan = []          # (module, file, kind, src)
    left = {}          # module -> (entries, files, bytes)
    for row, name, mods in SCREENS:
        for m in mods:
            L = os.path.join(OUT, m, 'look')
            if not os.path.isdir(L):
                continue
            files = sorted(os.listdir(L))
            if 'RULES.md' not in files:
                problems.append(f'{m}: no RULES.md')
            text = {}
            for c in CORE:
                if c in files:
                    text[c] = open(os.path.join(L, c), encoding='utf-8').read()
                    plan.append((m, c, {'RULES.md': 'rules', 'DIFF.md': 'diff', 'OPEN.md': 'open'}[c], os.path.join(L, c)))
            ne = nf = nb = 0
            for f in files:
                if f in CORE:
                    continue
                p = os.path.join(L, f)
                by = [c for c in CORE if c in text and f in text[c]]
                if by and os.path.isfile(p):
                    plan.append((m, f, 'named in ' + ', '.join(by), p))
                elif os.path.isdir(p) and any(('look/' + f + '/') in text[c] for c in text):
                    by = [c for c in CORE if c in text and ('look/' + f + '/') in text[c]]
                    for x in sorted(os.listdir(p)):
                        if os.path.isfile(os.path.join(p, x)):
                            plan.append((m, f + '/' + x, 'named, in the folder ' + f + '/ that ' + ', '.join(by) + ' names', os.path.join(p, x)))
                        else:
                            problems.append(f'{m}: a folder inside the named folder {f}/')
                else:
                    a, b = tree_bytes(p)
                    ne += 1
                    nf += a
                    nb += b
            left[m] = (ne, nf, nb)
    n_core = sum(1 for p in plan if p[2] in ('rules', 'diff', 'open'))
    n_named = len(plan) - n_core
    b_named = sum(os.path.getsize(p[3]) for p in plan if p[2].startswith('named'))
    print(f'{len(on_disk)} modules; {n_core} of the three files; {n_named} other files named ({b_named/1e6:.1f} MB); '
          f'{sum(v[1] for v in left.values())} files stay on the planning machine ({sum(v[2] for v in left.values())/1e6:.1f} MB); '
          f'{len(problems)} problems')
    for p in problems:
        print('PROBLEM', p)
    if dry:
        return 1 if problems else 0
    if problems:
        print('STOP: nothing written')
        return 1
    if not only_list:
        if os.path.isdir(dst_root):
            shutil.rmtree(dst_root)
        for m, f, kind, src in plan:
            dst = os.path.join(dst_root, m, f)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if f.endswith(TEXT):
                shutil.copy2(src, dst)
            else:
                try:
                    os.link(src, dst)
                except OSError:
                    shutil.copy2(src, dst)
        shutil.copy2(STAND, os.path.join(comp, 'STAND-INS.md'))
    # the list and the README, from what stands
    rows = []
    changed = 0
    for m, f, kind, src in plan:
        dst = os.path.join(dst_root, m, f)
        if not os.path.isfile(dst):
            print('STOP: not laid:', dst)
            return 1
        a, b = md5f(src), md5f(dst)
        changed += a != b
        rows.append((m, f, kind, str(os.path.getsize(dst)), a, b, 'as the writer left it' if a == b else 'changed by the quote pass'))
    with open(os.path.join(dst_root, 'LOOK.tsv'), 'w', encoding='utf-8') as fh:
        fh.write('module\tfile\tkind\tbytes here\tmd5 as the writer left it\tmd5 here\tstate\n')
        for r in rows:
            fh.write('\t'.join(r) + '\n')
    per = collections.defaultdict(lambda: collections.Counter())
    for m, f, kind, src in plan:
        per[m]['named' if kind.startswith('named') else kind] += 1
    n_diff = sum(1 for m in per if per[m]['diff'])
    n_open = sum(1 for m in per if per[m]['open'])
    md = []
    md += ['# The composed screens\' closing files', '']
    md += [f'One folder a module, {len(per)} of them. A folder holds what the helper who composed the screen wrote, as it stood at the close of the '
           'fourth and last drawing of the screens (Dec 2, 2026). The row of the screen in `game-plan/LEAD-RULINGS.md` names it.', '']
    md += [f'- `RULES.md` (all {len(per)} modules): the screen\'s rules in words. Every one holds these eight heads: `What the screen is`, `Arrangement`, '
           '`Rulings that hold`, `Moments and counts`, `Stand-ins`, `Open`, `Plan facts replaced` and, last, `Known items`.',
           f'- `DIFF.md` ({n_diff} modules): the look, the reference picture against the composed screen, written as the work went. '
           'It is the working record behind `RULES.md`.',
           f'- `OPEN.md` ({n_open} modules): the questions the writer put while he worked. What stands open at the close is under the head `Open` of `RULES.md`.',
           f'- {n_named} other files ({b_named/1e6:.1f} MB): the sheets, crops and tables of a look folder that one of the three files names by its file name, '
           'and the files of a folder that one of them names.',
           '']
    md += ['`LOOK.tsv` lists every file laid here with its bytes and two md5s: as the writer left it on the planning machine and as it stands here. '
           + (f'{changed} files differ: the quote pass changed them (`QUOTE-PASS.tsv` beside this file lists every string it turned; '
              'quotation marks hold Brandon\'s words alone, P2C-174).' if changed else 'No file differs.'), '']
    md += ['The one list of what is still a stand-in is `research/round7/compose/STAND-INS.md`; the one list of known items is '
           '`research/round7/compose/KNOWN-ITEMS.md`. Both are collected from the `RULES.md` files here.', '']
    md += ['## What a path in these files means', '',
           'The files were written on the planning machine and name its paths. In the repo:', '',
           '| In a file here | In the repo |', '|---|---|',
           '| `out/<module>/look/<file>`, `look/<file>`, or a sheet named by its file name alone | `research/round7/compose/look/<module>/<file>` where `LOOK.tsv` lists it; else the file stayed on the planning machine (the table below counts them) and is no part of the plan |',
           '| `out/<module>/<moment>_<shape>.webp`, or a picture named by its file name alone | `research/round7/compose/gallery/<module>/<moment>_<shape>.webp` |',
           '| a picture whose name ends in `_t125.webp` or `_t150.webp` | `research/round7/compose/known/<module>/` where a known item names it; else it is not in the repo, and its layout is `research/round7/compose/layouts/<module>/<moment>_<shape>_t125.json` (or `_t150.json`) |',
           '| `layouts/<module>/<file>` | `research/round7/compose/layouts/<module>/<file>`; a layout of 125% or 150% has `_t125` or `_t150` before `.json` |',
           '| `screens/<module>.py`, `dk/widgets.py`, `compose.py`, `rules.json`, `list/<file>` | the same path under `research/round7/compose/` |',
           '| `lead/<file>`, or `/home/user/workspace/dk_decisions/round7/lead/<file>` | `research/round7/lead/<file>` |',
           '| `<helper>/<file>` for a helper\'s folder, or `/home/user/workspace/dk_decisions/round7/<helper>/<file>` | `research/round7/reports/<helper>/<file>` |',
           '| a path that begins `/tmp/` | the writer\'s scratch on the planning machine; not in the repo |',
           '']
    md += ['## The modules', '',
           '| Screen | Row | Module | `RULES.md` | `DIFF.md` | `OPEN.md` | Other files laid | Stayed on the planning machine |', '|---|---|---|---|---|---|---|---|']
    for row, name, mods in SCREENS:
        for m in mods:
            c = per[m]
            ne, nf, nb = left[m]
            md.append(f'| {name} | {row} | [`{m}`]({m}/RULES.md) | {"yes" if c["rules"] else "no"} | {"yes" if c["diff"] else "no"} | '
                      f'{"yes" if c["open"] else "no"} | {c["named"]} | {str(nf) + " files, " + format(nb/1e6, ".1f") + " MB" if nf else "none"} |')
    md += ['', f'In all: {len(rows)} files laid ({n_core} of the three, {n_named} others); {sum(v[1] for v in left.values())} files '
               f'({sum(v[2] for v in left.values())/1e6:.1f} MB) of working sheets stayed on the planning machine.', '']
    open(os.path.join(dst_root, 'README.md'), 'w', encoding='utf-8').write('\n'.join(md))
    print(f'written: {len(rows)} files under {dst_root}; {changed} differ from the writers\' files; STAND-INS.md '
          f'{md5f(os.path.join(comp, "STAND-INS.md"))}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
