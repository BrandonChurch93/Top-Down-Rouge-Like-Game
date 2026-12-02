#!/usr/bin/env python3
"""packs_check.py <build> [outdir]
The things of game-plan/PACKS.md sections 3 to 8 (a hand list, each with its line and
words that must stand on that line of the plan copy) against coverage.tsv of the build.
Writes <outdir>/packs.tsv. My own script; nothing of the writer's is run."""
import sys, os, re, collections
from lib import tsv, PLAN
build = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else 'out_' + os.path.basename(build.rstrip('/'))
L = open(os.path.join(PLAN, 'game-plan', 'PACKS.md'), encoding='utf-8').read().split('\n')
cov = tsv(os.path.join(build, 'coverage.tsv'))
PK = [r for r in cov if 'PACKS.md' in r['plan_ref']]
SC = [r for r in cov if r['reader_row'] in ('MNU:10', 'RUN:9')]
# section, line, words on that line, thing, what, scope, needle on the map's thing, my reading when no row
M, LBL, BAN = 'a moment a player could hear', 'a label or a layout', 'a ban or a rule of the pages'
T = [
 (3, 90, 'One fixed door, on Main', 'the door `PACKS` pressed', M, 'pk', r'^PACKS door pressed|^menu\.main\.packs$', ''),
 (3, 92, 'fourth `dock` door', 'focus steps on the door', M, 'any', r'^every screen outside a run$', ''),
 (3, 93, 'wears no `NEW` mark', 'the door wears no mark', LBL, '', '', ''),
 (3, 94, 'Nothing about packs opens unasked', 'nothing opens unasked', BAN, '', '', ''),
 (3, 97, 'read-only second tab the door is shown disabled', 'the door pressed in the read-only second tab', M, 'pk', r'menu\.main\.packs in the read-only second tab', ''),
 (3, 98, 'With `packs` off the door is not drawn', '`packs` off: no door', BAN, '', '', ''),
 (4, 102, 'The page is titled `PACKS`', 'the list opens', M, 'pk', r'menu\.packs\.title', ''),
 (4, 104, 'header bar with Back', 'focus on Back', M, 'pk', r'^Back in the header bar$', ''),
 (4, 104, 'header bar with Back', 'Back pressed on the list', M, 'pk', r"^Back on the packs' list$", ''),
 (4, 105, 'One card for each pack', 'focus on a card', M, 'pk', r'^pack card on the list$', ''),
 (4, 109, 'A card opens the pack', 'a card pressed, the page of the pack opens', M, 'pk', r'^pack card \(opens', ''),
 (4, 110, 'foot stands `RESTORE PURCHASES`', 'focus on the foot button', M, 'pk', r'^menu\.packs\.restore \(button', ''),
 (4, 110, 'foot stands `RESTORE PURCHASES`', 'the foot button pressed', M, 'pk', r'^menu\.packs\.restore$', ''),
 (4, 106, 'The newest pack is first', 'the list of cards scrolls (line 251: `a list that scrolls`)', M, 'sc', r'(?i)pack', 'the scroll rows MNU:10 and RUN:9 name no pack list'),
 (5, 128, 'Under `IN THIS PACK`', 'the heading `IN THIS PACK` (`menu.packs.contents`)', LBL, '', '', ''),
 (5, 128, 'six keys of its own', 'focus on a tile of one of the six kinds', M, 'pk', r'^menu\.packs\.kind_', ''),
 (5, 128, 'every thing the pack gives', 'the tiles of a page scroll (line 251: twelve things)', M, 'sc', r'(?i)pack', 'the scroll rows MNU:10 and RUN:9 name no pack page'),
 (5, 129, "shown by the Store's own preview", 'the preview of the thing in focus', LBL, '', '', ''),
 (5, 130, 'gold `main` button that carries the price string', 'focus on the price button', M, 'pk', r'^price button$', ''),
 (5, 130, 'gold `main` button that carries the price string', 'the price button pressed', M, 'pk', r'^Price button pressed', ''),
 (5, 131, "first focus on a pack's page stands on the pack's frame", 'first focus on the frame', M, 'pk', r"^the pack's frame", ''),
 (5, 132, "The press opens the store's own sheet", "the store's own sheet lies over the game", M, 'pk', r"^The store's own sheet", ''),
 (5, 133, 'Owned: the action place reads `Owned`', 'Back pressed on a page', M, 'pk', r"^Back on a pack's page$", ''),
 (6, 150, '| 1. The price is not yet read', 'state 1: press on the waiting mark', M, 'pk', r'state 1', ''),
 (6, 151, '| 2. The store cannot be reached', 'state 2: `Cannot reach the store.` in answer to a press', M, 'pk', r'menu\.packs\.unreachable', ''),
 (6, 151, '| 2. The store cannot be reached', 'state 2: `Cannot reach the store.` shows when a page opens, with no press', M, 'pk', r'state 2.*(open|no press|by itself)|Cannot reach the store.*no press', 'the one row names it `in answer to a press`'),
 (6, 151, '| 2. The store cannot be reached', 'state 2: `TRY AGAIN` in focus and pressed', M, 'pk', r'^menu\.packs\.try_again$', ''),
 (6, 152, '| 3. Purchases are not allowed', 'state 3: press on the dimmed button', M, 'pk', r'state 3', ''),
 (6, 153, '| 4. Pressed', 'state 4: the button waits under the sheet', M, 'pk', r'state 4', ''),
 (6, 154, '| 5. Bought', 'state 5: bought, `{pack} added.`, `Owned`', M, 'pk', r'^Pack bought$|^menu\.packs\.added$|^menu\.packs\.owned', ''),
 (6, 155, '| 6. Cancelled', 'state 6: cancelled, no message', M, 'pk', r'^state 6', ''),
 (6, 156, '| 7. Failed', 'state 7: `Purchase not completed.`', M, 'pk', r'menu\.packs\.failed', ''),
 (6, 157, '| 8. Waiting for approval', 'state 8: the notice of waiting', M, 'pk', r'menu\.packs\.waiting', ''),
 (6, 157, '| 8. Waiting for approval', 'state 8: press on `Pending`', M, 'pk', r'menu\.packs\.pending', ''),
 (6, 157, '| 8. Waiting for approval', 'state 8: approved later, the pack arrives', M, 'pk', r'^state 8 approved later$', ''),
 (6, 158, '| 9. Already owned by the account', 'state 9: `Owned` read with no press', M, 'pk', r'state 9|[Aa]lready owned', 'no row names it; a silent read by my reading, the map does not say so'),
 (6, 159, '| 10. Refunded or revoked', 'state 10: the notice `{pack} is no longer owned and was removed.`', M, 'pk', r'menu\.packs\.removed', ''),
 (6, 159, 'What was worn falls back to the base thing', 'state 10: the things leave, what was worn falls back', M, 'pk', r'falls? back|things leave', 'only the notice is answered'),
 (6, 160, '| 11. A new phone or a reinstall', 'state 11: as state 9', M, 'pk', r'state 11|reinstall|new phone', 'no row names it; a silent read by my reading, the map does not say so'),
 (6, 161, '| 12. No network', 'state 12: the last read still shows `Owned`', M, 'pk', r'state 12|[Nn]o network', 'no row names it; a silent read by my reading, the map does not say so'),
 (6, 166, 'State 8, a request that is declined', 'state 8 declined: the store sends nothing', BAN, '', '', ''),
 (6, 169, 'A run in flight keeps what it began with', 'a grant during a run shows after the run', M, 'pk', r'held until the run ends', ''),
 (6, 170, 'stand on the first menu screen after the run', 'the notices of states 8 and 10 wait for the first menu screen', M, 'pk', r'held until the run ends|menu\.packs\.(waiting|removed)', ''),
 (7, 178, 'the row `RESTORE PURCHASES` in Settings', 'the Settings row pressed', M, 'pk', r'^menu\.settings\.restore$', ''),
 (7, 180, 'Its three answers', '`Purchases restored.` on the list and in the Settings tooltip', M, 'pk', r'^menu\.packs\.restored ', ''),
 (7, 180, 'Its three answers', '`Nothing to restore.`', M, 'pk', r'menu\.packs\.restore_none', ''),
 (7, 180, 'Its three answers', '`Could not restore. Try again.`', M, 'pk', r'menu\.packs\.restore_failed', ''),
 (7, 184, 'While a restore runs, the row is dimmed', 'press on the row while a restore runs', M, 'pk', r'while a restore runs', ''),
 (7, 185, 'When Settings is opened from Pause', 'press on the row when Settings is opened from Pause', M, 'pk', r'opened from Pause', ''),
 (7, 185, "a store's sign-in over a paused run", "the store's sign-in sheet that a restore may raise", M, 'pk', r'sign-in', "the rule row of the store's sheet names states 4 and 6 only"),
 (7, 186, 'read-only second tab the row is dimmed', 'press on the row in the read-only second tab', M, 'pk', r'^restore in the read-only second tab$', ''),
 (7, 187, 'never needed for states 9 and 11', 'no restore for states 9 and 11', BAN, '', '', ''),
 (8, 195, 'Not owned: a pack', 'not owned: the things show on the pack pages only', BAN, '', '', ''),
 (8, 196, 'Owned: each thing stands with its kind', 'an owned pack thing is worn or chosen where its kind stands (Outfitter, Loadout, Stable)', M, 's8', r'.', 'no row cites section 8; the sound of its kind would be U024, U025 or U026; a pack `WEAPON` has no sounds of its own on the list (no pack is designed yet)'),
 (8, 197, 'No count, total, achievement or lock', 'no count or achievement counts a pack thing', BAN, '', '', ''),
 (8, 198, 'The Store never sells a pack thing for gold', 'the Store never sells a pack thing', BAN, '', '', ''),
]
rows = []; bad_line = 0
for sec, ln, words, thing, what, scope, needle, reading in T:
    stands = 'yes' if ln <= len(L) and words in L[ln - 1] else 'NO'
    bad_line += stands == 'NO'
    hit = []
    if what == M:
        pool = {'pk': PK, 'any': cov, 'sc': SC, 's8': [r for r in PK if re.search(r'section 8|sections? [0-9, and]*\b8\b', r['plan_ref'])]}[scope]
        hit = [r for r in pool if re.search(needle, r['thing'])]
    ids = sorted({i for r in hit for i in r['cue_ids'].split('; ') if i})
    rule = [r for r in hit if not r['cue_ids'] and 'rule of play' in r['note']]
    if what != M: ans = 'no moment to hear (my reading)'
    elif not hit: ans = 'nothing'
    elif ids and rule: ans = 'sound and rule of play'
    elif ids: ans = 'sound' if scope != 'any' else 'sound, by a general row'
    elif rule: ans = 'rule of play'
    else: ans = 'row without an answer'
    rows.append([str(sec), str(ln), stands, thing, what, ans, '; '.join(ids), str(len(hit)), (hit[0]['thing'] if hit else ''), (hit[0]['reader_row'] if hit else ''), reading])
os.makedirs(out, exist_ok=True)
hdr = ['section', 'line', 'words_stand_on_line', 'thing', 'what', 'answer', 'cue_ids', 'map_rows', 'first_map_row', 'reader_row', 'note']
with open(os.path.join(out, 'packs.tsv'), 'w', encoding='utf-8') as f:
    f.write('\t'.join(hdr) + '\n')
    for r in rows:
        assert not any('\t' in c or '\n' in c for c in r)
        f.write('\t'.join(r) + '\n')
print('PACKS.md sections 3 to 8: things on my hand list', len(rows), '; lines whose words do not stand', bad_line)
c = collections.Counter((r[0], r[5]) for r in rows)
for s in sorted({r[0] for r in rows}):
    print('  section', s, ' '.join('%s=%d' % (a, n) for (ss, a), n in sorted(c.items()) if ss == s))
c2 = collections.Counter(r[5] for r in rows)
for a, n in sorted(c2.items()): print('  %-34s %d' % (a, n))
used = {id(r) for _, _, _, _, what, scope, needle, _ in T if what == M and scope == 'pk' for r in PK if re.search(needle, r['thing'])}
ev = [r for r in PK if id(r) not in used]
print('rows of the map that cite PACKS.md:', len(PK), '; not met by a thing of my list:', len(ev))
for r in ev[:12]: print('    ', r['kind'], '|', r['thing'][:80], '|', r['cue_ids'])
for r in rows:
    if r[5] == 'nothing': print('  NOTHING section', r[0], 'line', r[1], '|', r[3][:110])
