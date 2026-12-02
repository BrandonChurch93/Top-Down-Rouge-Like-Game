#!/usr/bin/env python3
"""searches.py of /root/menu_screens_integrator: the search made under each ruling, as a record.

For every ruling LR378 to LR457 it searches the two plan files (unedited) for the ruling's subject
words and prints the lines that hold them. Case is ignored. Stdlib only.
  python3 searches.py [--repo <unedited copy>] > searches.txt
"""
import argparse, os, re, sys

FILES = [('M', 'game-plan/SCREENS-menus.md'), ('S', 'game-plan/GAME-PLAN-settings.md')]
T = {
 378: ['DUSK KNIGHT', 'header lettering', 'menu.title.logo', 'stand-in'],
 379: ['build strip', 'rows of three', 'row of six', 'LR305'],
 380: ['first launch', 'banner', 'Progress cannot be saved'],
 381: ['Main menu', 'coin balance'],
 382: ['NEW mark', '`NEW`', 'equipped rider', 'title art'],
 383: ['Back arrow', 'LR124', 'drawn Back'],
 384: ['second equipped', 'equipped look', 'Tourney Champion'],
 385: ['Run abandoned', 'receipt'],
 386: ['Resume panel', 'RESUME RUN'],
 387: ['`BACK`', 'closed by the X'],
 388: ['over the dimmed', 'dimmed Main'],
 389: ['boss-restart', 'restarts at its', 'Boss checkpoint'],
 390: ['incompatible', 'cannot read', 'H9', 'DISCARD', 'valid'],
 391: ['Abandon and ride', 'ABANDON AND', 'Abandon confirmation'],
 392: ['destructive', '#CC2C16', 'button.warn', '`CONFIRM`'],
 393: ['Settings', 'settings list'],
 394: ['Hidden on', 'touch-only', 'attached'],
 395: ['Card input delay', 'dead zone', 'stepper', 'slider'],
 396: ['Saved in this browser', 'Save version', 'Reduce Motion\\)', 'device-scope', 'disabled from Pause', 'helper note'],
 397: ['125%', '150%', 'Text size'],
 398: ['from Pause', 'Pause'],
 399: ['Hold click to steer', 'mouse_steer_hold_required'],
 400: ['Remap', 'Rebinding', 'Press any key', 'Reset to defaults'],
 401: ['17 ', 'action name', 'remappable'],
 402: ['key cap', 'button cap', 'legend', 'glyph', 'active device'],
 403: ['Sub-panel', 'remap dialog', 'controller'],
 404: ['Import', 'paste box', 'DK1'],
 405: ['entry view', 'Paste', 'CONTINUE'],
 406: ['import_invalid', 'import_newer', 'import_unknown', 'wrong version', 'unknown ID'],
 407: ['Delete', 'DELETE SAVE'],
 408: ['banner', 'another tab', 'Retry save'],
 409: ['incompatible', 'recovery', 'Play without saving', 'Export code'],
 410: ['read-only', 'second tab', 'duplicate tab', 'Take over'],
 411: ['World Map', 'World map, realm'],
 412: ['knight marker'],
 413: ['lord flags', 'emblem'],
 414: ['land tip', 'lock tip', 'pinned tip', 'plaque'],
 415: ['wallet', 'coin pill', 'coin balance'],
 416: ['Land view', 'Level Panel', 'level panel'],
 417: ['lock line', 'tooltip'],
 418: ['found_hint', 'found-weapon', 'dark shape', 'Found here'],
 419: ['Start stays fixed', '`START`', 'details can scroll'],
 420: ['FEATURED EVENT', 'land rule', 'event_rule'],
 421: ['Loadout'],
 422: ['picker', 'LR315'],
 423: ['detail area', 'RIDE OUT', 'locked mount'],
 424: ['wallet', 'Loadout'],
 425: ['Outfitter', 'wallet', 'LR127'],
 426: ['five cosmetic tab', 'tabs scroll', 'row of tabs', 'tab_armour'],
 427: ['get_in_store', 'Beat \\{lord\\}', 'land armour', 'ACHIEVEMENT'],
 428: ['Store', 'UI16-2'],
 429: ['115 . 48', '52 pt', 'LR244'],
 430: ['`NEW`', 'NEW mark', 'clears'],
 431: ['short-gold', 'short of gold', 'not enough gold', 'cannot afford'],
 432: ['take room from', 'Larger text', 'preview or stock'],
 433: ['default focus', 'buy_final', 'focus on'],
 434: ['buy_title', 'buy_final', 'upgrades.buy'],
 435: ['Buy and Refund', 'confirmation'],
 436: ['saved-run line', 'saved run', 'Refund'],
 437: ['Upgrades'],
 438: ['UI11-3', 'Upgrades and refund'],
 439: ['LR-K6', 'locked'],
 440: ['Stable'],
 441: ['Stable opens', 'horse cloth', 'owned cosmetic choice', 'EQUIP'],
 442: ['pin selected mount name', 'locked mount', 'Level 10'],
 443: ['mutation name', 'confirmed before final art', 'line_stage'],
 444: ['Codex', 'two by two', '12 pt tabs', 'tab'],
 445: ['UI7-1', 'Armoury'],
 446: ['Bestiary', 'entry'],
 447: ['UI15-1', 'UI15-2', 'Bestiary'],
 448: ['bestiary_count', 'jump row', 'filter_all'],
 449: ['granted', 'finished', 'Achievements'],
 450: ['five rows', 'nine', 'D43', 'claim'],
 451: ['Mount reveal', 'Mount won', 'pending reveal'],
 452: ['Giant Boar', 'longest mount name', 'reveal'],
 453: ['Campaign ending', 'ending', 'LR103'],
 454: ['Campaign ending', 'Round 5'],
 455: ['Credits', 'credits'],
 456: ['WORLD MAP', 'later viewing', 'Continue/World Map'],
 457: ['Settings or Main', 'Credits'],
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--repo', default='/home/user/workspace/tdr_r6')
    a = ap.parse_args()
    texts = {k: open(os.path.join(a.repo, f), encoding='utf-8').read().split('\n') for k, f in FILES}
    print('Search record. M = game-plan/SCREENS-menus.md, S = game-plan/GAME-PLAN-settings.md, lines of the unedited files. Case ignored.')
    for n in sorted(T):
        print('LR%d' % n)
        for term in T[n]:
            rx = re.compile(term, re.I)
            hits = []
            for k, _ in FILES:
                got = [i + 1 for i, ln in enumerate(texts[k]) if rx.search(ln)]
                if got:
                    shown = ', '.join(map(str, got[:14])) + (' and %d more' % (len(got) - 14) if len(got) > 14 else '')
                    hits.append('%s %s' % (k, shown))
            print('  %s: %s' % (term.replace('\\', ''), '; '.join(hits) if hits else 'nothing'))


if __name__ == '__main__':
    sys.exit(main())
