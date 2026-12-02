import json, sys, os, collections
now = sys.argv[1]; F = '/home/user/workspace/dk_decisions/round7/text_tools_builder/'
V = json.load(open('v6.json'))
rd = lambda p: [l.rstrip('\n').split('\t') for l in open(p, encoding='utf-8')]
N = rd('SENTENCES-r4.tsv'); S = [r for r in N[1:] if r[5] == 'sentence']
cost = collections.Counter(r[13] for r in S); assert (cost["inside the element's lines"], cost["1 more than the element's lines"], cost["2 more than the element's lines"]) == (280, 126, 1) and len(S) == 407 and len(N) == 667
q = lambda x: '`' + x.replace(' / ', '` / `') + '`'
def case(lay, size, key):
    rr = [r for r in S if r[0] + '/' + r[1] + '_' + r[2] == lay and r[3] == size and r[4] == key]; assert len(rr) == 1, (lay, len(rr)); r = rr[0]
    return '`%s` at %s, `%s`: %s stands today; the rule gives %s, %s (the element\'s lines: %s)' % (lay, size, key, q(r[6]), q(r[12]), r[13], r[11])
three = 'Three cases, as the table has them since the lead\'s mail of 8:30 AM MT. ' + '. '.join(case(*c) for c in [('settings/packs_from_pause_upright_phone', '150%', 'menu.settings.not_in_run'), ('level_up/hand_held_card_ipad', '100%', 'run.card.help_banish'), ('outfitter/grid_scrolled_upright_phone', '150%', 'menu.store.achievement_task')]) + '. No line of the three ends on a little word or on a figure before its word.'
s = open(F + 'NO-BREAK.md', encoding='utf-8').read(); a = s.index('### 0.8'); b = s.index('## 1. What `fit-all 0 | 5 | 14` counts'); p = s[a:b]
def rep(x, y):
    global p; assert p.count(x) == 1, x[:70]; p = p.replace(x, y)
rep('7:50, 8:05 and 8:17 AM MT, Dec 2, 2026: the sentence rule', '7:50, 8:05, 8:17 and 8:30 AM MT, Dec 2, 2026: the sentence rule')
i = p.index('Text tools builder, '); j = p.index(' (clock read).', i); assert j - i < 60; p = p[:i] + 'Text tools builder, %s, Dec 2, 2026' % now.split(',')[0] + p[j:]
rep("PROPOSAL, mine, on the doubt in the lead's mail of 8:17 AM MT, point 3 (b): the rule above", "Proposed by me on the doubt in the lead's mail of 8:17 AM MT, point 3 (b), and taken by the lead at 8:30 AM MT: the rule above")
i = p.index("    - A stat's name of two words before its figure is such a name"); j = p.index('\n', i)
p = p[:j] + "\n    - A stat's name of three words before its figure is bound the same way, where the break after the name holds the width and costs no line (PROPOSAL of Project Planner, 8:30 AM MT, point 1). Why, in the lead's words: the aim is the name whole before its figure; the count of its words is no part of that. The names: %(n3)s." % V + p[j:]
i = p.index("18. The studs' air."); j = p.index('\n', i)
p = p[:j] + '''
19. A figure before the word it counts. PROPOSAL of Project Planner for P2C-194 (e) (34), his mail of 8:30 AM MT, point 2: such a figure at a line's end is the fault of a little word at a line's end. Why, in the lead's words: the thirteen are short words that lead into the next word, and a figure before its noun hangs at a line's end as they do. The test, by the letters alone: the word is a figure (digits, with or without a sign, a comma, a point or a percent sign); no mark stands after it; the next word is not one of the thirteen. So `8 lords`, `9 mounts` and `+18 XP` are bound; `stage 3 in`, `Stage 3:`, `1 of 1` and a figure that ends a sentence are not touched. In the order of the trials it is one fault with the little words. Where no way without it holds the width at the same count of lines, the lines stand. The pair does not know this rule: it is closed, and the count lays it beside (`round4/count6.py`).
20. The thirteen stay thirteen. Ruled by the lead, 8:30 AM MT, point 3. MEASURED by the lead on the table of 8:23 AM MT, STATED in his mail: 37 `sentence` rows in 11 strings end a line, at no mark, on `from`, `that`, `until`, `while`, `without`, `when` or `with`. They stand: the rule is one of short words, and a longer word holds a line's end.''' + p[j:]
x = 'Left out as lore:'; rep(x, "After the lead's mail of 8:30 AM MT (point 19; the turn ran again from 8:31:39 to 8:32:52 AM MT): %(fgn)d of the 407 rows ended a line on a figure before the word it counts. %(fgt)d are turned (%(c8s)s; %(c8m)s): %(fgl)s. What the rule costs changed in 0. %(fgs)d stand: %(fgk)s, a little word at a line's end: %(fgw)s. As the pair lays the texts today, %(fpt)s texts on two lines or more end a line on such a figure (%(fpn)s). " % V + x)
i = p.index('Three cases'); j = p.index('\n', i); assert 'since the lead\'s mail of 8:17 AM MT' in p[i:j]; p = p[:i] + three + p[j:]
rep("(point 17, my PROPOSAL)", "(point 17; proposed by me, taken by the lead at 8:30 AM MT)")
rep(" A stat's name of three words (`Damage per pool`, `Extra shot damage`) is not counted: the rule speaks of two.", " A stat's name of three words (%(n3)s; PROPOSAL of Project Planner, 8:30 AM MT): no layout of round 4 lays a text with either name, 0 of the %(rec)s texts the turn lays in the three sizes, drawn or longest. So no row, and no text where the name does not hold. UNKNOWN how they break: nothing lays them." % V)
for bad in ('\u2014', '!', '/home/', '/tmp/', 'scrape', 'crawl', '"', '\u201c', '*', '%%', '%('): assert bad not in p, bad
open(F + 'NO-BREAK.md.new', 'w', encoding='utf-8').write(s[:a] + p + s[b:]); os.replace(F + 'NO-BREAK.md.new', F + 'NO-BREAK.md')
k = open(F + 'KNOWN-WORDS.md', encoding='utf-8').read(); i = k.index('- `Take` over `ranks instead.` (`run.chest.not_now_helper`): no known item'); j = k.index('\n', i); assert 'A figure before the word it counts' not in k
k = k[:j] + "\n- A figure before the word it counts at a line's end (PROPOSAL of Project Planner for P2C-194 (e) (34), his mail of 8:30 AM MT: one fault with the little words): %(fpt)s texts on two lines or more (%(fpn)s), as the pair lays them today. In the list of sentences %(fgn)d rows; the rule turns %(fgt)d and %(fgs)d stand, since the breaker's other lines end on a little word. The pair is closed and does not know the rule." % V + k[j:]
open(F + 'KNOWN-WORDS.md.new', 'w', encoding='utf-8').write(k); os.replace(F + 'KNOWN-WORDS.md.new', F + 'KNOWN-WORDS.md')
print(three[three.index('`outfitter'):])
