#!/usr/bin/env python3
"""Builds table_rows.json for apply.py: one row per ruling M1 to M80 (LR378 to LR457).

The question is copied by this script from the draft's column `Question in short`
(nothing is retyped). The view's name is the name SCREENS-menus.md writes in its
`Redraw list for the reference chat`, with the picture codes of that list.
Stdlib only. Usage:
  python3 make_table.py --base /tmp/menu_screens_integrator/base
"""
import argparse, hashlib, json, os, re, sys

DRAFT = '/home/user/workspace/dk_compose/list/answers_menus_draft.md'
HERE = os.path.dirname(os.path.abspath(__file__))

# draft's screen id -> the name the plan file writes in its Redraw list
NAMES = {
    'title': 'Title',
    'main_menu': 'Main menu B',
    'resume_panel': 'Resume panel',
    'abandon_confirm': 'Abandon confirmation',
    'settings': 'Settings',
    'remap_keys': 'Remap keys',          # no row in the Redraw list; the file writes the name as a Settings row
    'import_save': 'Import save preview',
    'delete_save': 'Delete-save confirmations',
    'save_notices': 'Storage and extra-tab notices',
    'world_map': 'World map',
    'land_view': 'Land view and level panel',
    'loadout': 'Loadout',
    'outfitter': 'Owned-looks Outfitter',
    'store': 'B Store',
    'buy_confirm': 'Buy and Refund confirmations',
    'refund_confirm': 'Buy and Refund confirmations',
    'upgrades': 'Upgrades and refund',
    'stable': 'Stable',
    'codex_armoury': 'Armoury',
    'codex_bestiary': 'Bestiary grid and entry',
    'codex_achievements': 'Achievements',
    'mount_won': 'Mount won',
    'campaign_ending': 'Campaign ending',
    'credits': 'Credits',
}
NOT_IN_REDRAW_LIST = {'Remap keys'}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', required=True, help='an unedited copy of the repo')
    ap.add_argument('--draft', default=DRAFT)
    a = ap.parse_args()
    menus = open(os.path.join(a.base, 'game-plan/SCREENS-menus.md'), encoding='utf-8').read()
    lines = menus.split('\n')
    start = lines.index('## Redraw list for the reference chat')
    codes = {}
    for ln in lines[start:]:
        if ln.startswith('## ') and ln != lines[start]:
            break
        if not ln.startswith('| ') or ln.startswith('| Screen') or ln.startswith('|---'):
            continue
        cells = [c.strip() for c in ln.strip().strip('|').split('|')]
        name, code = cells[0], cells[-1]
        got = re.findall(r'UI\d+-\d+', code) if not code.startswith('None') else []
        codes.setdefault(name, [])
        for c in got:
            if c not in codes[name]:
                codes[name].append(c)
    for name in set(NAMES.values()):
        if name in NOT_IN_REDRAW_LIST:
            if '`%s`' % name not in menus:
                sys.exit('name not written by the file: ' + name)
        elif name not in codes:
            sys.exit('name not in the Redraw list: ' + name)
    raw = open(a.draft, encoding='utf-8').read()
    rows = []
    for ln in raw.split('\n'):
        m = re.match(r'^\| (\d+) \| `([a-z_]+)` \| (.*?) \| (PLAN|LAYOUT|FIXTURE|PRACTICE|LEAD|BRANDON) \| ', ln)
        if not m:
            continue
        n, sid, q = int(m.group(1)), m.group(2), m.group(3).strip()
        name = NAMES[sid]
        view = name + (' (' + ', '.join(codes[name]) + ')' if codes.get(name) else '')
        if '|' in q:
            sys.exit('a bar inside question %d' % n)
        rows.append({'m': n, 'lr': 'LR%d' % (377 + n), 'screen_id': sid, 'view': view, 'question': q})
    if [r['m'] for r in rows] != list(range(1, 81)):
        sys.exit('the draft did not give rows 1 to 80 in order')
    out = {'draft': a.draft, 'draft_sha256': hashlib.sha256(raw.encode('utf-8')).hexdigest(),
           'made_by': 'make_table.py', 'rows': rows}
    json.dump(out, open(os.path.join(HERE, 'table_rows.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print('table_rows.json: %d rows, draft sha256 %s' % (len(rows), out['draft_sha256'][:12]))


if __name__ == '__main__':
    main()
