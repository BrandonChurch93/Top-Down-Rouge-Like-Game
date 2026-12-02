#!/usr/bin/env python3
"""Writes src/60_packs.txt, the source of row LR516 (the pack pages), from the lead's rulings P2C-184 and P2C-185,
with P2C-187 (a) to (c) and one sentence for P2C-186 (i) laid in (the lead's mail of 5:16 PM MT),
and P2C-189 (c), (d), (f), (g) laid in with a pointer to its (b) (the lead's mail of 5:30 PM MT, lay_in/lead_mail_1730.txt).

Every letter is cut out of rulings_out/P2C-184.md and P2C-185.md, his message out of the lead's file of his words,
and every page's words, name and address out of the two claims files, so that none of them is typed again.
What is reworded is the lead's first person and three short names of plan files; each such change must find
its place exactly once, or the script stops and writes nothing.
Standard library only. Usage: python3 lay_in/lay_in_packs.py
"""
import csv, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CLOSE = os.path.dirname(HERE)
R7 = '/home/user/workspace/dk_decisions/round7/'
P184 = R7 + 'lead/integrate3/rulings_out/P2C-184.md'
P185 = R7 + 'lead/integrate3/rulings_out/P2C-185.md'
P187 = R7 + 'lead/integrate3/rulings_out/P2C-187.md'   # the lead's mail of 5:16 PM MT (lay_in/lead_mail_1716.txt): (a), (b), (c) laid in
P186 = R7 + 'lead/integrate3/rulings_out/P2C-186.md'   # the same mail: its (i), the rows' count, in one sentence
P189 = R7 + 'lead/integrate3/rulings_out/P2C-189.md'   # the lead's mail of 5:30 PM MT: (c), (d), (f), (g) laid in; (b) and (e) stand in LR513's mark; (a) is LR500's
HIS = R7 + 'lead/integrate3/BRANDON-WORDS-DEC1-PACK-PAGES.md'
CLAIMS = (R7 + 'ads_and_purchases_researcher/packs/claims.tsv', R7 + 'menu_practice_reader/packs/claims.tsv')
OUT = os.path.join(CLOSE, 'src', '60_packs.txt')
REPO = 'research/round7/'
RULES = '`' + REPO + 'reports/ads_and_purchases_researcher/packs/PACKS-STORE-RULES.md`'
COMP = '`' + REPO + 'reports/menu_practice_reader/packs/PACKS-COMPETITORS.md`'

def read(p):
    return open(p, encoding='utf-8').read()

def letter(src, x):
    for l in src.split('\n'):
        if l.startswith('- (%s) ' % x):
            return l[len('- (%s) ' % x):].strip()
    sys.exit('no letter (%s)' % x)

def once(s, old, new):
    if s.count(old) != 1:
        sys.exit('stands %d times, not once: %r' % (s.count(old), old[:70]))
    return s.replace(old, new)

s184, s185, s187, s189 = read(P184), read(P185), read(P187), read(P189)
I186 = letter(read(P186), 'i')
for words in ('The rows run LR478 to LR517.', 'P2C-144 was laid when they ended at LR515', 'LR516 (the pack pages, P2C-184) and LR517 (their layouts, P2C-185)'):
    if words not in I186:
        sys.exit('P2C-186 (i) is not as it was read: ' + words)

# ---- his message 54, whole, out of the lead's file
m = re.search(r'## Message 54[^\n]*\n\n"([^"]+)"\n', read(HIS))
if not m:
    sys.exit('message 54 not found in the file of his words')
MESSAGE = m.group(1)
if '\n' in MESSAGE or not MESSAGE.startswith('All right sounds good to me.') or not MESSAGE.endswith('adding that content'):
    sys.exit('message 54 is not as it was read')

# ---- the letters of P2C-184, each under its own letter; the lead's first person and three short names reworded
L = {x: letter(s184, x) for x in 'abcdefghijklmno'}
L['c'] = once(L['c'], 'MEASURED by me in the composed pictures', 'MEASURED by the lead in the composed pictures')
L['c'] = once(L['c'], "is the Title writer's count and my look.", "is the Title writer's count and the lead's look.")
L['c'] = once(L['c'], 'not a sale tag: `SCREENS-menus.md`)', 'not a sale tag: `game-plan/SCREENS-menus.md`)')
L['k'] = once(L['k'], 'The researcher recommends the other order; mine stands for these reasons:',
              "The researcher recommends the other order; the lead's stands for these reasons:")
L['o'] = once(L['o'], 'rewrites section 13 of `STORES.md` to hold', 'rewrites section 13 of `game-plan/STORES.md` to hold')

# ---- the letters of P2C-185 that this row takes, each laid in at the end of the letter it completes
K = {x: letter(s185, x) for x in 'abdef'}
K['d'] = once(K['d'], "Newest first is my pick and not the baseline's:", "Newest first is the lead's pick and not the baseline's:")
K['d'] = once(K['d'], 'Mine differs for one reason:', "The lead's differs for one reason:")
K['f'] = once(K['f'], '(MEASURED by me in the captures)', '(MEASURED by the lead in the captures)')
L['d'] += (' By P2C-185 (a), of what a pack\'s picture is: ' + K['a'] +
           ' By P2C-185 (d), of the words `the newest first`: ' + K['d'] +
           ' By P2C-185 (f), of the wallet: ' + K['f'])
L['m'] += (' By P2C-185 (b), of the sample packs: ' + K['b'] +
           ' By P2C-185 (e), of the door\'s icon: ' + K['e'])

# ---- P2C-187 (a), (b), (c), of 5:16 PM MT: (a) changes one value of the keys of (l) and is said there, where the key stands;
# (c) follows it under (l); (b) under (d); a pointer at (g), which names the Settings row
K7 = {x: letter(s187, x) for x in 'abc'}
K7['b'] = once(K7['b'], 'and I rule on it there.', 'and the lead rules on it there.')
for x in K7:
    if re.search(r'\b(me|my|My|I|mine|Mine)\b', K7[x]):
        sys.exit('the first person in P2C-187 (%s)' % x)
if not K7['a'].startswith('`menu.settings.restore` reads `RESTORE PURCHASES`. This changes one value of P2C-184 (l), which gave `Restore purchases`.'):
    sys.exit('P2C-187 (a) is not as it was read')
L['l'] = once(L['l'], '`menu.settings.restore` `Restore purchases`;',
              '`menu.settings.restore` `RESTORE PURCHASES` (so by P2C-187 (a), which changes this one value: P2C-184 (l) gave `Restore purchases`);')
L['l'] += ' By P2C-187 (a): ' + K7['a'] + ' By P2C-187 (c): ' + K7['c']
L['d'] += ' By P2C-187 (b): ' + K7['b']
L['g'] = once(L['g'], 'both drawn only with the setting on.',
              'both drawn only with the setting on. (By P2C-187 (a) the row in Settings reads `RESTORE PURCHASES`, as the button at the foot of the list does; see (l).)')

# ---- P2C-189, of 5:30 PM MT, the lead's answers on the row as closed at 5:24 PM MT: (d) at the end of (c), (c) at the end of (f),
# (g) at the end of (g), (f) at the end of (l) after P2C-187 (c), which it corrects. (b) and (e) stand in LR513's mark after S22;
# (g) of this row gets a pointer to (b), in the ruling's own words. (a) is LR500's and (h) is said in the Why.
K9 = {x: letter(s189, x) for x in 'bcdfg'}
for x in 'cdfg':
    if re.search(r'\b(me|my|My|I|mine|Mine)\b', K9[x]):
        sys.exit('the first person in P2C-189 (%s)' % x)
for x, opens in (('c', 'A run in flight and what is owned (LR516; completes P2C-184 (f)).'), ('d', 'The read-only second tab (LR410).'),
                 ('f', 'P2C-187 (c) is corrected.'), ('g', 'Which answer of a restore shows when, as the store plan writer read it:')):
    if not K9[x].startswith(opens):
        sys.exit('P2C-189 (%s) is not as it was read' % x)
for words in ('`RESTORE PURCHASES` stands in the Save group after `DELETE SAVE` and before `CREDITS`, not after `CREDITS` as S22 placed it.',
              'Its answer stands in the tooltip over the button, as `Save code copied.` does over `EXPORT SAVE CODE`: that is P2C-184 (g)\'s notice on this screen.',
              '(LR508; changes S22 for this one row)'):
    if words not in K9['b']:
        sys.exit('P2C-189 (b) is not as it was read: ' + words[:50])
L['c'] += ' By P2C-189 (d): ' + K9['d']
L['f'] += ' By P2C-189 (c): ' + K9['c']
L['g'] += (' By P2C-189 (g): ' + K9['g'] +
           ' By P2C-189 (b), which changes S22 of row LR513 for this one row, is marked there and stands whole in row LR508: in Settings the row stands in the Save group '
           'after `DELETE SAVE` and before `CREDITS`, and its answer stands in the tooltip over the button, as `Save code copied.` does over `EXPORT SAVE CODE`; '
           "that is this letter's notice on that screen.")
L['l'] += ' By P2C-189 (f): ' + K9['f']

# ---- the pages: every line out of the claims files
C = {}
for path in CLAIMS:
    for r in list(csv.reader(open(path, encoding='utf-8', newline=''), delimiter='\t', quoting=csv.QUOTE_NONE))[1:]:
        if r[0] in C:
            sys.exit('a claim stands twice: ' + r[0])
        C[r[0]] = [c.strip() for c in r]

def page(cid, words=None, whole=False):
    """`the page's words` (LABEL, [the page's name](its address), the claim's number): all of it out of the claims file.
    words: a part of the file's line, unbroken (it must stand in the ruling too, in code marks); whole: the file's whole line."""
    _, _, label, name, url, w, _ = C[cid]
    tail = '(%s, [%s](%s), %s)' % (label, name, url, cid)
    if whole:
        words = w
    if words is None:
        return tail
    if words not in w or '`' in words:
        sys.exit('not the words of the claims file: %s %r' % (cid, words[:60]))
    return '`%s` %s' % (words, tail)

def ruled(words):
    """Words that the ruling gives in code marks; they must stand there once."""
    if (s184 + s185).count('`' + words + '`') != 1:
        sys.exit('not once in code marks in the rulings: %r' % words[:60])
    return words

Q = {  # the eight lines of pages that P2C-184 gives in code marks, by the claim that holds each
    'B1-01': ruled('Don’t include any hidden, dormant, or undocumented features in your app'),
    'V7.2': ruled('There are no pop-ups.'),
    'B2-13': ruled('The localized string representation of the product price, suitable for display.'),
    'B4-14': ruled('In-app pricing must match the pricing displayed in the user-facing Play billing interface.'),
    'B1-10': ruled('Don’t modify or replicate this sheet.'),
    'B1-12': ruled('consider hiding your store or displaying UI that explains why the store isnʼt available.'),
    'B2-20': ruled('Call this function only in response to an explicit user action, like tapping or clicking a button.'),
    'B3-12': ruled("once you turn on Family Sharing for an In-App Purchases in App Store Connect, you can't turn it off."),
}
q = lambda cid: page(cid, Q[cid])

POINT = ('The pack pages: where a player buys a pack, built with the game and switched off in the showcase (Dec 1, 2026; '
         'changes LR513 at point 7 of S2, at P2C-142 (g) and, for the place of the restore row, at S22; read with LR513 S7, S17, S22 and S24, and with LR500, LR508 and LR517)')

RULING = [
    'HIS, Dec 1, 2026, about 3:58 PM MT (message 54), whole: "%s". The row rests on these words; everything else in it is a PROPOSAL '
    'of Project Planner under them.' % MESSAGE,

    "The lead's ruling on them, P2C-184 (a) to (o), of 4:54 PM MT, Dec 1, 2026, stands whole below, a letter to a paragraph. "
    'What it left for the pictures, P2C-185, of 4:57 PM MT, is laid in under the letter it completes, each part named: '
    'P2C-185 (a), (d) and (f) under (d); P2C-185 (b) and (e) under (m). In both rulings S1 to S24 are the points of the stores ruling, '
    'row LR513; a letter without a number is a letter of P2C-184, which is the letter of this row; the researcher is the ads and purchases '
    'researcher and the reader is the menu practice reader, whose files are named in the Why cell.',

    "Two rulings that came after this row was first built are laid in too (the lead's mail of 5:16 PM MT, Dec 1, 2026). P2C-187, of 5:16 PM MT, "
    'on the words after the proof of the text tools: its (a) changes one value among the seventeen keys of (l) and is said there, where the key stands, '
    'with a pointer at (g); its (c) stands under (l) and its (b) under (d). In it the builder is the text tools builder. By P2C-186 (i), of 5:11 PM MT, '
    'the rows of this pass run LR478 to LR517: this row and LR517, the layouts of the pack pages (P2C-185), came after the count was laid at LR515.',

    "A third ruling answers this writer's points on the row as it was closed at 5:24 PM MT: P2C-189, of 5:30 PM MT, Dec 1, 2026 (the lead's mail of 5:30 PM MT). "
    'Its (d) stands under (c), its (c) under (f), its (g) under (g), and its (f), which corrects P2C-187 (c), under (l) after it. Its (b) and (e) are on S22 of row LR513 '
    'and stand in the mark there; (b) changes S22 for the one row `Restore purchases`, and a pointer to it stands at (g). Its (a) is on Main and is not laid in; '
    'its (h) is said in the Why cell.',

    "What this row changes in row LR513, each marked there where it stands (the lead's mail of 5:01 PM MT, Dec 1, 2026): point 7 of S2 "
    '(the pages and the machinery of a purchase are now planned and built with the game; what a pack holds, its name, picture and price '
    "still wait for his brainstorm); P2C-142 (g), which stands under S23 (its two open points are settled by (l)); S22's clause on "
    '`Restore purchases` holds and gains (g), but for the place of that row in Settings, which P2C-189 (b) changes. S7 stands.',
] + ['(%s) %s' % (x, L[x]) for x in 'abcdefghijklmno']

WHY = [
    'STATED by Project Planner in the pack pages ruling, P2C-184, Dec 1, 2026, 4:54 PM MT (`' + REPO + 'lead/integrate3/rulings_out/P2C-184.md`, '
    "points (a) to (o)), on Brandon's message of about 3:58 PM MT the same day (`" + REPO + 'lead/integrate3/BRANDON-WORDS-DEC1-PACK-PAGES.md`, '
    'message 54), which stands whole at the head of the Ruling cell.',

    "What the lead read for it, by the ruling's head: read whole by Project Planner, " + COMP + ', ' + RULES + ', the stores ruling S1 to S24 '
    'with P2C-142 and P2C-146, and section 13 of `game-plan/STORES.md`; opened by Project Planner, Main and the Store as composed on the four '
    'shapes. Its head names the rows LR516, new, LR513, LR500 and LR508. It is a PROPOSAL of Project Planner, but the lines marked HIS. '
    "What it changes in LR513 is given in (a), (g) and (l) and listed in the lead's mail of 5:01 PM MT.",

    'What P2C-184 left for the pictures, P2C-185, 4:57 PM MT, Dec 1, 2026 (`' + REPO + 'lead/integrate3/rulings_out/P2C-185.md`, points (a) to (f)), '
    'is laid in at its places and named there: P2C-185 (a), (d) and (f) at (d) of the Ruling; P2C-185 (b) and (e) at (m). P2C-185 (c) is not '
    "laid in: it names the layouts' row, LR517, which is another writer's. For the ruling, by its head: read by Project Planner, section 2 of "
    "the reader's file; opened by Project Planner, five of the reader's captures, laid side by side. Its head names the rows LR517, new, LR516 "
    "and LR500. It is the lead's PROPOSAL too.",

    "The pack pages' words after the proof of the text tools, P2C-187, 5:16 PM MT, Dec 1, 2026 (`" + REPO + 'lead/integrate3/rulings_out/P2C-187.md`, '
    'points (a) to (d)), are laid in at their places: P2C-187 (a) and (c) at (l) of the Ruling, P2C-187 (b) at (d), and a pointer at (g). P2C-187 (d), on the proof '
    "in a browser, is not laid in: the lead's mail of 5:16 PM MT names (a), (b) and (c) for this row. For the ruling, by its head: read by Project Planner, "
    "the text tools builder's report of 5:14 PM MT and P2C-88 (c). Its head names the rows LR512, LR516, LR508 and LR517. It is the lead's PROPOSAL too. "
    'The count of the rows is P2C-186 (i), 5:11 PM MT, Dec 1, 2026 (`' + REPO + 'lead/integrate3/rulings_out/P2C-186.md`): P2C-144 was laid when the rows ended at LR515, '
    'two rows came after it, LR516 (the pack pages, P2C-184) and LR517 (their layouts, P2C-185), and the note that says so is at the end of LR514, which is not a row of this writer.',

    "The lead's answers on this row as it was closed at 5:24 PM MT, P2C-189, 5:30 PM MT, Dec 1, 2026 (`" + REPO + 'lead/integrate3/rulings_out/P2C-189.md`, '
    'points (a) to (h)), are laid in at their places: P2C-189 (d) at (c) of the Ruling, P2C-189 (c) at (f), P2C-189 (g) at (g), and P2C-189 (f) at (l), after P2C-187 (c), '
    'which it corrects. P2C-189 (b) and (e) are on S22 of row LR513 and stand in the mark after S22 there, with a pointer here at (g). P2C-189 (a), Main with four doors, '
    "is not laid in: it is LR500's, another writer's. By P2C-189 (h) the lead read against the ruling and the claims files the eighteen lines of pages below that "
    'this writer matched to sentences of P2C-184, those that the ruling does not itself give in code marks, and none is struck; the note on LR381 stands as written. '
    'For the ruling, by its head: opened by Project Planner, Main with a saved run on the upright and the sideways phone at 100% and 150%, each in two arrangements, '
    "eight pictures; read by Project Planner, `screens/settings.py` on the row's place, section 7 of the store plan writer's `game-plan/PACKS.md`, and the Why of LR516 "
    "against the claims. Its head names the rows LR500, LR508, LR516, LR513, LR512 and LR410. It is the lead's PROPOSAL too.",

    'The pages behind the lines in code marks, by letter. Each line stands here as the researcher holds it in ' + RULES + ' and the `claims.tsv` '
    'beside it, or as the reader holds it in ' + COMP + ' and its own `claims.tsv`; where the ruling gives fewer words than the file, they are a part '
    "of the file's line, unbroken. After each line stand the file's label, the page under the file's name for it, and the file's number for the "
    'claim. The researcher opened every page on Dec 1, 2026, between 4:07 and 4:21 PM MT; the reader read its pages between 4:07 and 4:17 PM MT. '
    'A letter that is not named below leans on no page.',

    '(b) Apple\'s guideline 2.5.19: ' + q('B1-01') + '.',

    '(c) The door in Vampire Survivors: ' + page('V1.1', whole=True) + '. The tab in Survivor.io, its word read off a picture by the reader: '
    + page('S1.1', 'Shop') + '. Nothing opens unasked: ' + q('V7.2') + '.',

    '(d) The price string: ' + q('B2-13') + ' and ' + q('B4-14') + '. By P2C-185 (d), the order in Vampire Survivors was read off three captures '
    'by the reader ' + page('V2.3') + '.',

    "(e) The store's own sheet: " + q('B1-10') + '. What Survivor.io shows of a pack before the purchase was read off a picture by the reader '
    + page('S3.1') + ". In Vampire Survivors the reader found no page of a pack's own; a press on a row goes to the phone store's sheet: "
    + page('V3.1', whole=True) + '.',

    '(f) State 3: ' + q('B1-12') + '. State 5, finished and acknowledged: ' + page('B2-03', whole=True) + ' and ' + page('B4-09', whole=True)
    + '; the restart: ' + page('V4.1', whole=True) + '.',

    '(g) The restore call: ' + q('B2-20') + ". By P2C-189 (b), on the row's place in Settings: where Vampire Survivors holds its own row, by the reader: "
    + page('V5.1', whole=True) + ', in the Account part of its Options, under `Restore Backup`.',

    "(h) Dead Cells: the reader's wording of a player's post, which the reader does not vouch for word for word " + page('X2') + '.',

    '(j) The lengths: ' + page('B3-05', whole=True) + ', ' + page('B3-06', whole=True) + ' and ' + page('B4-16', whole=True)
    + '. Bought once and kept: ' + page('B4-01', whole=True) + '.',

    '(k) The plugin that names Capacitor 9: ' + page('B6-23', whole=True) + '. RevenueCat on Android: ' + page('B6-11', whole=True)
    + '; that it acknowledges by itself: ' + page('B6-35', whole=True) + ". The UNKNOWN on Capacitor 9 and on a refund at Google are the researcher's "
    'B6-32 and B4-26.',

    "(l) California's AB 2426: " + page('B7-01', whole=True) + '; what it leaves out: ' + page('B7-03', whole=True) + '.',

    '(n) Family Sharing: ' + q('B3-12') + '.',

    'Vampire Survivors and Survivor.io are the two baselines; what the ruling says of each stands in (c), (d), (e), (f) and (h) of the Ruling. '
    '{END}',
]

SUMMARY = [
    'A summary; it rules nothing by itself. HIS, Dec 1, 2026, about 3:58 PM MT: "' + MESSAGE[MESSAGE.index("Let's go ahead"):MESSAGE.index(" We won't")]
    + '" P2C-185 (a), (b), (d), (e), (f) are laid in at (d) and (m), and P2C-187 (a), (b), (c) at (d), (g) and (l); P2C-189 (c), (d), (f), (g) at (c), (f), (g) and (l). By P2C-186 (i) the rows run LR478 to LR517. (a) His words and what they change: the pages and the machinery of a purchase are '
    'planned now and built with the game; what a pack holds waits for his brainstorm. This changes LR513 at point 7 of S2 and at P2C-142 (g). '
    '(b) Built, and switched off: one build setting, `packs`, off in the showcase build. (c) The door: one fixed door on Main, `PACKS`; nothing about '
    "packs opens unasked. (d) The list: a card for each pack, with the store's own price string or `Owned`. (e) A pack's page: what the pack gives, and "
    'one gold button that carries the price alone. (f) The states, 1 to 12. (g) Restore, on the player\'s press only. (h) Pack things elsewhere: not '
    'owned, seen on the pack pages only. (i) Saves: what is owned is never in the save. (j) The seam, `PurchaseService`, and the pack list. (k) The '
    'plugin, decided in stage 2 by a proof. (l) Words: neither `BUY` nor `PURCHASE` on a button of the pack pages; the seventeen keys. (m) Pictures first. '
    '(n) For his list. (o) Who writes what.',
]

SUMMARY_WHY = [
    once(WHY[0], 'which stands whole at the head of the Ruling cell.', 'which stands whole in the file, at the head of its Ruling.'),
    'What P2C-184 left for the pictures, P2C-185, 4:57 PM MT, is laid in, and so are P2C-187 (a) to (c), 5:16 PM MT, P2C-189 (c), (d), (f) and (g), 5:30 PM MT, and the count of P2C-186 (i). The pages of Apple and Google and the pages on Vampire Survivors and '
    "Survivor.io behind the lines in code marks, each as a link under the name the researcher's or the reader's file gives it, are in the file. {END}",
]

for cell in (RULING, WHY, SUMMARY, SUMMARY_WHY):
    for p in cell:
        if '\n' in p or '|' in p or '  ' in p:
            sys.exit('a line end, a bar or a double space in: %r' % p[:80])

out = ['@@ LR516', '@P', POINT, '@R'] + RULING + ['@W'] + WHY + ['@S'] + SUMMARY + ['@SW'] + SUMMARY_WHY
open(OUT, 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('src/60_packs.txt written: %d lines; the Ruling %d paragraphs, the Why %d' % (len(out), len(RULING), len(WHY)))
