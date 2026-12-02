import json, sys, os, collections
now = sys.argv[1]; F = '/home/user/workspace/dk_decisions/round7/text_tools_builder/'
V = json.load(open('v6.json')); CH = json.load(open('changed817.json'))
rd = lambda p: [l.rstrip('\n').split('\t') for l in open(p, encoding='utf-8')]
N = rd('SENTENCES-r4.tsv'); O = [r for r in rd('old_47ac.tsv') if r[5] != 'icon beside']; S = [r for r in N[1:] if r[5] == 'sentence']
cost = collections.Counter(r[13] for r in S); assert (cost["inside the element's lines"], cost["1 more than the element's lines"], cost["2 more than the element's lines"]) == (280, 126, 1) and len(S) == 407
assert CH['cost_changed'] == 0 and sum(1 for i in range(1, 408) if len(N[i][12].split(' / ')) != len(O[i][12].split(' / '))) == 0
q = lambda x: '`' + x.replace(' / ', '` / `') + '`'
def case(lay, size, key):
    rr = [r for r in S if r[0] + '/' + r[1] + '_' + r[2] == lay and r[3] == size and r[4] == key]; assert len(rr) == 1, (lay, len(rr)); r = rr[0]
    return '`%s` at %s, `%s`: %s stands today; the rule gives %s, %s (the element\'s lines: %s)' % (lay, size, key, q(r[6]), q(r[12]), r[13], r[11])
three = 'Three cases, as the table has them since the lead\'s mail of 8:17 AM MT. ' + '. '.join(case(*c) for c in [('settings/packs_from_pause_upright_phone', '150%', 'menu.settings.not_in_run'), ('level_up/hand_held_card_ipad', '100%', 'run.card.help_banish'), ('outfitter/grid_scrolled_upright_phone', '150%', 'menu.store.achievement_task')]) + '. No line of the three ends on a little word.'
s = open(F + 'NO-BREAK.md', encoding='utf-8').read(); a = s.index('### 0.8'); b = s.index('## 1. What `fit-all 0 | 5 | 14` counts'); p = s[a:b]
def rep(x, y):
    global p; assert p.count(x) == 1, x[:70]; p = p.replace(x, y)
rep('7:50 and 8:05 AM MT, Dec 2, 2026: the sentence rule', '7:50, 8:05 and 8:17 AM MT, Dec 2, 2026: the sentence rule')
rep('Text tools builder, 8:11 AM MT, Dec 2, 2026 (clock read).', 'Text tools builder, %s (clock read).' % now.split(', ')[0] + ', Dec 2, 2026' if False else 'Text tools builder, %s, Dec 2, 2026 (clock read).' % now.split(',')[0])
rep("(the breaker's lines with the last two words kept together; the line rule's turn is not asked)", "(the breaker whole, as the lead asked at 8:17 AM MT: the even break, else the turn with no little word at a line's end and no name parted where a way holds, the trials in their order, else the breaker's lines; the last two words together; the turn ran from 8:17:58 to 8:19:14 AM MT)")
x = 'Left out as lore:'; rep(x, "Against the table of 8:11 AM MT, %d of the 407 rows changed their lines and %d changed what the rule costs. A line that ends on a little word and is no sentence's end stood in %d of the 407 rows; it stands in %d now (%s), where `carry on` is bound by the joiner of the text file and no way holds in the others. " % (CH['changed'], CH['cost_changed'], CH['little_before'], CH['little_now'], V['lns']) + x)
i = p.index('Three cases.'); j = p.index('\n', i); assert 'the build\'s breaker turns by the line rule' in p[i:j]; p = p[:i] + three + p[j:]
i = p.index('    - A break does not part a name of two words where another break holds the width'); j = p.index('\n', i)
p = p[:j] + '''
    - A sentence of three words inside a longer text is laid as a text of three words (the lead, 8:17 AM MT, point 3 (a)): the pairing governs, and `Take` over `ranks instead.` stands in `run.chest.not_now_helper`.
    - A stat's name of two words before its figure is such a name: `Couched damage` is bound as `Attack speed` is. PROPOSAL, mine, on the doubt in the lead's mail of 8:17 AM MT, point 3 (b): the rule above binds it by its own words, and evenness is no part of the rule. The five names came from the 25 strings in which the other break is more even; that alone kept `Couched damage` out. Count 3 has the rows.''' + p[j:]
i = p.index('Count 3, a break parts a name of two words that stands first.'); j = p.index('\n', i)
p = p[:j] + " The stat names, added after the lead's mail of 8:17 AM MT (point 17, my PROPOSAL), read from the rows `card.stat.` and `card.relic.` of the text file: %(statn)s. A break parts one in %(tsp)s texts (%(nsp)s). In %(nFS)d the break after the name holds the width: %(nFS)d more rows of the kind `name first` (%(bsFS)s; %(fsn)s; %(fslo)d are longest values alone, %(fsiv)d in view). In %(tsn)d it does not: %(nh2)s. A stat's name of three words (`Damage per pool`, `Extra shot damage`) is not counted: the rule speaks of two." % V + p[j:]
for bad in ('\u2014', '!', '/home/', '/tmp/', 'scrape', 'crawl', '"', '\u201c', '*', '%%', '%('): assert bad not in p or bad == '!' and p.count('!') == 0, bad
open(F + 'NO-BREAK.md.new', 'w', encoding='utf-8').write(s[:a] + p + s[b:]); os.replace(F + 'NO-BREAK.md.new', F + 'NO-BREAK.md')
k = open(F + 'KNOWN-WORDS.md', encoding='utf-8').read()
def repk(x, y):
    global k; assert k.count(x) == 1, x[:70]; k = k.replace(x, y)
repk('- `Take` over `ranks instead.` (`run.chest.not_now_helper`): 5 texts,', '- `Take` over `ranks instead.` (`run.chest.not_now_helper`): no known item since the lead\'s mail of 8:17 AM MT, point 3 (a): a sentence of three words inside a longer text is laid as a text of three words, the pairing governs and the lines stand. 5 texts,')
repk('- `Take` over `ranks instead.`: `research/round7/compose/out/evolve_fuse_choice/look/RULES.md` line 161, the same five pictures and the lead\'s cure.', '- `Take` over `ranks instead.`: held no more. The Evolve writer struck his known line on it at 8:12 AM MT, STATED by the lead\'s mail of 8:17 AM MT; the pairing governs and the lines stand. It stood in `research/round7/compose/out/evolve_fuse_choice/look/RULES.md`, line 161.')
open(F + 'KNOWN-WORDS.md.new', 'w', encoding='utf-8').write(k); os.replace(F + 'KNOWN-WORDS.md.new', F + 'KNOWN-WORDS.md')
print(three)
