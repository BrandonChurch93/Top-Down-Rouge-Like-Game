import json, collections, os, sys, re
J = json.load(open('c6.json')); R = J['rows']; n = J['n']; C = collections.Counter; now = sys.argv[1]
SZ = ('100%', '125%', '150%'); S = [r for r in R if r[5] == 'sentence']; B = [r for r in R if r[5] == 'one word']
iv = lambda r: r[8] in ('whole', 'part'); bs = lambda rows: ' | '.join(str(sum(1 for r in rows if r[3] == s)) for s in SZ)
N = lambda k: ' | '.join('{:,}'.format(n.get('%s|%d' % (k, s), 0)) for s in (100, 125, 150)); T = lambda k: '{:,}'.format(sum(n.get('%s|%d' % (k, s), 0) for s in (100, 125, 150)))
t = collections.defaultdict(C)
for r in R:
    t[(r[9], r[0])][r[5]] += 1
    if iv(r): t[(r[9], r[0])][r[5] + ' in view'] += 1
    if r[7] != 'drawn' and r[5] == 'sentence': t[(r[9], r[0])]['lo'] += 1
    if 'more than' in r[13]: t[(r[9], r[0])]['more'] += 1
NFA = [r for r in R if r[5] == 'name first']; NFS = [r for r in NFA if r[14].endswith('before its figure')]; NF = [r for r in NFA if r not in NFS]; CH = json.load(open('changed817.json')); J7 = json.load(open('j7.json')); NH = J['nohold']
tab = ['| Screen | Module | `sentence` | of them in view | of them longest values alone | a line more than the element has | `name first` | of them in view | `icon beside` |', '|---|---|---|---|---|---|---|---|---|']
for k in sorted(t): v = t[k]; tab.append('| %s | `%s` | %d | %d | %d | %d | %d | %d | %d |' % (k[0], k[1], v['sentence'], v['sentence in view'], v['lo'], v['more'], v['name first'], v['name first in view'], v['icon beside']))
IB = [r for r in R if r[5] == 'icon beside']
tab.append('| All | | %d | %d | %d | %d | %d | %d | %d |' % (len(S), sum(map(iv, S)), sum(1 for r in S if r[7] != 'drawn'), sum(1 for r in S if 'more than' in r[13]), len(NFA), sum(map(iv, NFA)), len(IB)))
def q(key=None, mods=None, kind='sentence'): return [r for r in R if r[5] == kind and (key is None or r[4] == key) and (mods is None or r[0] in mods)]
rb = q('menu.upgrades.refund_body'); rs = q('menu.upgrades.refund_saved'); sn = q('menu.upgrades.single_note', ['upgrades']); st = q('menu.stable.trigger_3'); nr = q('menu.settings.not_in_run'); oa = q('menu.settings.offscreen_arrows.help', ['settings'])
sp = [r for r in q(mods=['store']) if r[4] != 'menu.store.achievement_task']; sa = q('menu.store.achievement_task', ['store']); bc = q(mods=['buy_confirm']); of = q(mods=['outfitter']); le = q(mods=['land_rules', 'teach_captions', 'found_banner'])
sv = q(mods=['import_save']); sno = q(mods=['save_notices']); sd = q(mods=['delete_save'])
pl = lambda rows: ', '.join('`%s/%s_%s` at %s' % (r[0], r[1], r[2], r[3]) for r in rows)
kc = lambda rows: ', '.join('`%s` %d' % kv for kv in sorted(C(r[4] for r in rows).items()))
dot = [r for r in S if 'separator dot' in r[14]]
V = dict(now=now, nS=len(S), nB=len(B), bsS=bs(S), bsB=bs(B), tab='\n'.join(tab), ivS=sum(map(iv, S)), ivB=sum(map(iv, B)), loS=sum(1 for r in S if r[7] != 'drawn'), loB=sum(1 for r in B if r[7] != 'drawn'),
         noS=sum(1 for r in S if r[8] == 'no'), noB=sum(1 for r in B if r[8] == 'no'), dot=len(dot), dotiv=sum(map(iv, dot)), ins=sum(1 for r in S if r[13].startswith('inside')), more=sum(1 for r in S if 'more than' in r[13]),
         layS=len({(r[0], r[1], r[2], r[3]) for r in S}), layB=len({(r[0], r[1], r[2], r[3]) for r in B}), strS=len({r[6].replace(' / ', ' ') for r in S}), strB=len({r[6] for r in B}),
         t23=T('two or three sentences on two lines or more'), n23=N('two or three sentences on two lines or more'), t1=T('one word alone on a line of two'), n1=N('one word alone on a line of two'), t2=T('two words'), n2=N('two words'),
         tw=T('the word alone is a whole sentence'), nw=N('the word alone is a whole sentence'), tl=T('a more even break ends a line on a little word'), nl=N('a more even break ends a line on a little word'), tn=T('no more even break holds the width'), nn=N('no more even break holds the width'),
         t3=T('three words'), n3=N('three words'), t3e=T('three words, a more even break holds the width and the line rule allows it'), n3e=N('three words, a more even break holds the width and the line rule allows it'), t3l=T('three words, the one more even break ends a line on a little word'),
         tlo=T('lore of two or three sentences in which a sentence starts inside a line'), nlo=N('lore of two or three sentences in which a sentence starts inside a line'), tlo2=T('lore of two sentences or more on two lines or more'), one=sum(1 for r in S if r[13].startswith('1 more')), twomore=sum(1 for r in S if r[13].startswith('2 more')),
         rb=len(rb), rbd=sum(1 for r in rb if r[7] == 'drawn'), rbp=len({(r[1], r[2], r[3]) for r in rb if r[7] == 'drawn'}), rbl=sum(1 for r in rb if r[7] != 'drawn'), rs=len(rs), rsp=pl(rs), sn=len(sn), snp=pl(sn), snpart=pl([r for r in sn if r[8] == 'part']),
         st=len(st), stiv=pl([r for r in st if iv(r)]), stno=sum(1 for r in st if r[8] == 'no'), nr=len(nr), nriv=sum(map(iv, nr)), nrno=pl([r for r in nr if r[8] == 'no']), nrivp=pl([r for r in nr if iv(r)]), oa=len(oa), oaiv=sum(map(iv, oa)),
         sp=len(sp), spiv=sum(map(iv, sp)), spk=kc(sp), sa=len(sa), saiv=sum(map(iv, sa)), bc=len(bc), bciv=sum(map(iv, bc)), bck=kc(bc), bcup=sum(1 for r in bc if r[2] == 'upright_phone' and r[3] in ('125%', '150%')), bcother=pl([r for r in bc if not (r[2] == 'upright_phone' and r[3] in ('125%', '150%'))]),
         bce=', '.join('`%s` %d' % kv for kv in sorted(C(r[15].split(' > ')[-1] for r in bc).items())), bcb=sum(1 for r in bc if r[15].split(' > ')[-1].startswith('buy prompt line')), bcbp=pl([r for r in bc if r[15].split(' > ')[-1].startswith('buy prompt line')]), bcg=sum(1 for r in bc if not r[15].split(' > ')[-1].startswith('buy prompt line')),
         of=len(of), ofiv=pl([r for r in of if iv(r)]), ofn=sum(map(iv, of)), oflo=sum(1 for r in of if r[7] != 'drawn'), le=len(le), lek=len({r[4] for r in le}), lekeys=kc(le), lep=len({(r[0], r[1], r[2], r[3]) for r in le}), leiv=sum(map(iv, le)),
         sv=len(sv), svk=kc(sv), sno=len(sno), snok=kc(sno), sd=len(sd), sdk=kc(sd))
assert all(r[2] == 'upright_phone' and r[3] in ('125%', '150%') for r in bc if r[15].split(' > ')[-1].startswith('buy prompt line')) and V['bcb'] == 7 and V['nB'] == 0 and V['tl'] == '0' and V['tn'] == '0' and int(V['t1'].replace(',', '')) == int(V['t2'].replace(',', '')) + int(V['t3']) + int(V['tw']), V
fa = {}
for x in 'bj':
    mt = re.search(r'(\d+) keys checked .*?miss at 100% / 125% / 150%: (\d+ \| \d+ \| \d+); one line more: (\d+ \| \d+ \| \d+)', open('/tmp/text_tools_builder/out/fit_%s.txt' % x).read()); fa[x] = mt.groups()
sz = lambda k: ' | '.join('{:,}'.format(J7['sizes'][str(z)].get(k, 0)) for z in (100, 125, 150))
LEAD7 = ['Attack / speed +100%', 'Mount / speed +10.5%', 'Chest / luck bonus', 'First / clear bonus', 'FIRST / CLEAR REWARD', 'Touch / stick placement', 'Touch / stick sensitivity']
nfs = C(r[6] for r in NF); assert all(x in nfs for x in LEAD7) and fa['b'][0] == fa['j'][0] == '864' and len(NH) == 9 and J7['unbound'] == [] and len(J7['missdiff']) == 9
frow = [l for l in open('/tmp/text_tools_builder/out/text_fit_j.md', encoding='utf-8').read().split('\n') if l.startswith('| `menu.upgrades.up_attack_speed` |')]; assert len(frow) == 1 and frow[0].count('miss') == 1, frow
fm = re.search(r'\*\*miss\*\*: a word ([\d.]+) pt wide, room ([\d.]+) \|$', frow[0]); V.update(fw=fm.group(1), fr=fm.group(2))
nhp = C((r[4], r[5], r[6], r[3], r[2], r[7], r[8][0]) for r in NH)
V.update(nF=len(NF), bsF=bs(NF), layF=len({(r[0], r[1], r[2], r[3]) for r in NF}), strF=len(nfs), ivF=sum(map(iv, NF)), noF=sum(1 for r in NF if r[8] == 'no'), loF=sum(1 for r in NF if r[7] != 'drawn'),
         f7=sum(nfs[x] for x in LEAD7), fmore=', '.join('`%s` over `%s` %d' % (tuple(x.split(' / ')) + (c,)) for x, c in sorted(nfs.items()) if x not in LEAD7), fmoren=sum(c for x, c in nfs.items() if x not in LEAD7), fmorestr=len(nfs) - 7,
         fstr=', '.join('`%s` over `%s` %d' % (tuple(x.split(' / ')) + (c,)) for x, c in sorted(nfs.items(), key=lambda kv: kv[0].lower())), fkeys=kc(NF),
         nparted=N('a break parts one of the five names'), tparted=T('a break parts one of the five names'), nnh=N('a break parts one of the five names and the break after the name does not hold the width'), tnh=len(NH),
         nhp='; '.join('`%s`, `%s` as it stands, bound `%s` at %.1f pt in a room of %.1f pt, %s, %s, %d: %s' % (k[0], k[1].replace(' / ', '` over `'), k[2].replace(' / ', '` over `'), k[6], k[5], k[3], k[4].replace('_', ' '), c, pl([r[:4] for r in NH if r[4] == k[0]])) for k, c in sorted(nhp.items())),
         jhold=sz('texts that hold a name'), jsame=sz('the same lines, word for word'), jml=sz('misses, names loose'), jmb=sz('misses, names bound'), fab=fa['b'][1], faj=fa['j'][1], fabo=fa['b'][2], fajo=fa['j'][2],
         jkeys=', '.join('`%s` %d' % kv for kv in sorted(J7['keys'].items())))
assert all(r[14].startswith('3 words') for r in NF) and len(R) == len(S) + len(NFA) + len(IB) and all(r[5] == 'sentence' for r in R[:len(S)]) and R[len(S):len(S) + len(NF)] == NF and R[-len(IB):] == IB and len(S) + len(NF) + 1 == 478
plain = lambda r: r[14].split('the picture shows the plain lines: ')[1].split('; the tool')[0].split(' / ')
RI = [r for r in IB if r[4] == 'menu.resume.incompatible']; RA = [r for r in RI if ' ' not in plain(r)[-1]]; assert all(plain(r)[-1] == 'resumed.' and len(plain(r)) == 4 and r[6].endswith(' / be resumed.') for r in RA)
ss = lambda rows: ', '.join('%s at %s %d' % (k[0].replace('_', ' ').replace('ipad', 'iPad'), k[1], c) for k, c in sorted(C((r[2], r[3]) for r in rows).items(), key=lambda x: (x[0][1], x[0][0])))
see = [r for r in RA if r[:4] == ['main_menu', 'saved_unreadable', 'upright_phone', '150%']]; assert len(see) == 1
both = [r for r in IB if any(x[:5] == r[:5] and x[15] == r[15] and x[7] == r[7] for x in NFA)]; assert all(' ' in plain(r)[0] for r in both)
nh2 = C((r[4], r[5]) for r in J['nohold2']); nm_ = lambda r: r[14].split('`')[1]
tk = lambda r: [x for x in r[12].split(' / ') if x.split(' ')[0] == 'Take'] if r[4] == 'run.chest.not_now_helper' else []
TK = [r for r in S if r[4] == 'run.chest.not_now_helper']; assert TK and all(tk(r) in (['Take', ], ['Take ranks instead.']) for r in TK), [tk(r) for r in TK][:3]
V.update(nFA=len(NFA), nFS=len(NFS), bsFS=bs(NFS), fsn=', '.join('`%s` %d' % kv for kv in sorted(C(nm_(r) for r in NFS).items())), fsk=kc(NFS), fslo=sum(1 for r in NFS if r[7] != 'drawn'), fsiv=sum(map(iv, NFS)),
         tsp=T("a break parts a stat's name of two words before its figure"), nsp=N("a break parts a stat's name of two words before its figure"), tsn=len(J['nohold2']), nh2=', '.join('`%s` over `%s` (`%s`) %d' % (tuple(k[1].split(' / ')) + (k[0], c)) for k, c in sorted(nh2.items())),
         statn=', '.join('`%s`' % (x[0].upper() + x[1:]) for x in J['names'][5:]), chn=CH['changed'], chm=', '.join('`%s` %d' % tuple(x) for x in CH['by_module']), chc=CH['cost_changed'], lb=CH['little_before'], ln=CH['little_now'],
         lns='; '.join('`%s` %d' % (x[0].replace(' / ', '` / `'), x[1]) for x in CH['little_now_strings']), il=CH['icon_little'], ils='; '.join('`%s` %d' % (x[0].replace(' / ', '` / `'), x[1]) for x in CH['icon_little_strings']),
         l1=len(S) + 1, l2=len(S) + len(NF) + 1, l3=len(S) + len(NFA) + 1, l4=len(R) + 1, ntk=len(TK), ntk1=sum(1 for r in TK if tk(r) == ['Take']))
C8 = json.load(open('changed830.json')); FR = J['figrows']; fq = lambda x: '`' + x.replace(' / ', '` / `') + '`'; assert not any('three words before' in r[14] for r in R) and not J['nohold3']
V.update(n3=', '.join('`%s`' % (x[0].upper() + x[1:]) for x in J['names3']), rec='{:,}'.format(C8['records']), t3t=C8['three_texts'], fgn=len(FR), fgt=sum(1 for r in FR if r[7]), fgs=sum(1 for r in FR if not r[7]),
         fgl='; '.join('%s to %s %d' % (fq(k[0]), fq(k[1]), c) for k, c in sorted(C((r[5], r[6]) for r in FR if r[7]).items())), fgk='; '.join('%s %d (the breaker\'s lines without the figure at a line\'s end, at that count of lines, are %s)' % (fq(k[0]), c, fq(k[1])) for k, c in sorted(C((r[5], r[6]) for r in FR if not r[7]).items())),
         fgw=', '.join('`%s/%s_%s` at %s' % tuple(r[:4]) for r in FR if not r[7]), c8n=C8['changed'], c8m=', '.join('`%s` %d' % tuple(x) for x in C8['by_module']), c8s=' | '.join(map(str, C8['by_size'])),
         fpt=T('a figure before its word ends a line, as the pair lays the text'), fpn=N('a figure before its word ends a line, as the pair lays the text'))
assert V['c8n'] == V['fgt'] and len(S) + len(NFA) + len(IB) + 1 == 667
V.update(nboth=len(both), kboth=kc(both), nI=len(IB), bsI=bs(IB), layI=len({(r[0], r[1], r[2], r[3]) for r in IB}), kI=kc(IB), nkI=len({r[4] for r in IB}), ivI=sum(map(iv, IB)), agy=T("icon beside: the tool's measures of the picture agree with the plain lines: yes"), agn=T("icon beside: the tool's measures of the picture agree with the plain lines: no"),
         agnp=pl([r for r in IB if r[14].endswith('agree: no')]), agnm=T("icon beside: the tool's measures of the picture agree with the plain lines: no measures"), nicon=N('drawn texts on two lines or more with an icon beside the words'), ticon=T('drawn texts on two lines or more with an icon beside the words'),
         nRI=len(RI), bsRI=bs(RI), nRA=len(RA), ssRA=ss(RA), seeL=see[0][6].replace(' / ', '` / `'), seeP='` / `'.join(plain(see[0])), modRI=', '.join('`%s` %d' % kv for kv in sorted(C(r[0] for r in RI).items())),
         exo='; '.join('`%s`: `%s` in the picture, `%s` by the breaker' % (k, '` / `'.join(plain(r)), r[6].replace(' / ', '` / `')) for k in sorted({r[4] for r in IB} - {'menu.resume.incompatible'}) for r in [next(x for x in IB if x[4] == k and x[14].endswith('agree: yes'))]))
json.dump(V, open('v6.json', 'w'), ensure_ascii=False)
md = '''# SENTENCES-r4: where round 4's layouts do not meet the sentence rule and the balance rule

Text tools builder, %(now)s (clock read). Asked by the lead at 7:28 AM MT; run again after the lead's five rulings of 7:41 AM MT and after his mails of 7:50, 8:05, 8:17 and 8:30 AM MT. MEASURED by me on round 4's layouts, `research/round7/lead/farm/r4/layouts/` (`t100`, `t125`, `t150`: 3,913 files), with the closed pair (`research/round7/compose/dk/measure.py` 934a860806393c29b8ac3b006636653d, `dk/strings.py` dc9c1034570dea68cb40622561c07cd8) and the plan's text of v0 with the 182 edits. No drawing: the lint lays each text at its room, and a spy keeps the lines (`round4/turn5.py` and `round4/count6.py`; the times of the run are in `NO-BREAK.md`, part 0.8). The rules are P2C-194 (e) (28), the lead's two sentences of 7:28 AM MT and the rulings of 7:41 AM MT, PROPOSALS of Project Planner.

The list is `SENTENCES-r4.tsv`, one line a text: module, moment, shape, Text size, the key (the element's name where it has no key), the kind, the lines as the breaker lays them at that room, parted by ` / `. Nine columns more: the words (`drawn`, or `longest only` where the element's longest values give the text and the drawn words do not), in view, the screen, the room in pt, the element's lines, the lines by the rule, what the rule costs, a note, and the element by its name in the layout, under its parents.

## The counts

- `sentence`: %(nS)d texts (%(bsS)s at 100%% | 125%% | 150%%) in %(layS)d layouts, %(strS)d different strings, of %(t23)s texts of two or three sentences on two lines or more (%(n23)s). A line holds a sentence's end with words after it. %(ivS)d are drawn and in view; %(noS)d are drawn and out of view; %(loS)d are longest values alone. By the rule %(ins)d hold the element's own count of lines, %(one)d need one line more and %(twomore)d needs two more.
- `one word`: %(nB)d texts; the list holds no line of the kind. Texts on two lines with one word alone on a line: %(t1)s (%(n1)s). Of them %(t2)s are texts of two words (%(n2)s) and %(t3)s are texts of three words (%(n3)s). In texts of four words or more a word stands alone on a line of two in %(tw)s texts (%(nw)s), and in each it is a whole sentence, which stands by the sentence rule; so the balance rule asks for another break in %(nB)d.
- `name first`: %(nFA)d texts. %(nFS)d are a stat's name before its figure, added at 8:17 AM MT (below). The other %(nF)d, the five names: %(nF)d texts (%(bsF)s) in %(layF)d layouts, %(strF)d different strings of %(fkeys)s. A break parts a name of two words that stands first (`Attack speed`, `Mount speed`, `Chest luck`, `First clear`, `Touch stick`), and the break after the name holds the width. %(ivF)d are drawn and in view; %(noF)d are drawn and out of view; %(loF)d are longest values alone. The lines by the rule are the lines the lint lays with the name bound by the joiner; none takes a line more.
- `icon beside`: %(nI)d texts (%(bsI)s) in %(layI)d layouts, of %(nkI)d keys: %(kI)s. The words stand beside an icon, and the picture shows other lines than the breaker lays: the browser's own, with no pairing, no turn and no sentence break. All are drawn; %(ivI)d are in view.

%(tab)s

## Ruled by the lead at 7:41 AM MT (PROPOSALS of Project Planner for P2C-194 (e) (28))

- A text of three words is no known item. The pairing of P2C-194 (e) (10) governs it: the last two words stay together and the first may stand alone. The balance rule begins at four words and asks nothing where every break leaves a word alone. The count that left the list: %(t3e)s texts of three words (%(n3e)s) in which the other break is more even, holds the width and ends its first line on no little word; in %(t3l)s more the one more even break ends a line on a little word. Amended at 7:50 AM MT: the %(nF)d texts of the kind `name first` are texts of three words and are in the list again, under that kind.
- Lore runs as prose, whatever its count of sentences. The lore lines left the list: %(tlo)s texts (%(nlo)s), the element `lore` of `codex_bestiary`. Lore is told by the element's name `lore` or a key with the part `lore`; %(tlo2)s lore texts of two sentences or more lie on two lines or more.
- A task with its count (`menu.store.achievement_task`): the rule means it. The count after the separator dot is laid as a sentence of its own, on a new line and without its dot, unless the whole text holds one line, where the dot stays. %(dot)d of the %(nS)d lines are of this kind (%(dotiv)d in view); their note says so, and their lines by the rule show the count without its dot.
- The Store's Buy prompt: the writer and this list do not part (opened by the lead). The list holds texts on the ground under a prompt too; the column `element` names the element, so the prompt's own body is told from the ground.

## Ruled by the lead at 7:50 AM MT (a PROPOSAL of Project Planner for P2C-194 (e) (28), amending ruling 1)

- The rule: a break does not part a name of two words where another break holds the width. The pairing keeps a name at a text's end; where the name stands first, its two words are bound with the joiner and the break falls after it (`Attack speed` over `+100%%`).
- The count. A break parts one of the five names in %(tparted)s texts (%(nparted)s). In %(nF)d the break after the name holds the width: they are the kind `name first`. %(f7)d of them are the lead's seven strings; %(fmoren)d more are %(fmorestr)d other strings of the same keys (%(fmore)s). All the strings: %(fstr)s.
- In %(tnh)d texts the bound name does not hold the width, and they are not in the list: %(nhp)s. `ATTACK SPEED` is a text of two words: it has no other break.
- The joiner in the text file: no edit is made, and the closing list stays at 182 edits. Counted without drawing, with the five names bound in the twelve keys that hold them (`menu.upgrades.up_attack_speed`, `card.stat.attack_speed_up`, `card.stat.attack_speed_down`, `card.relic.hourglass.attack_speed`, `card.relic.gilded_spurs.mount_speed`, `run.pause.stat_chest_luck`, `run.result.first_clear_bonus`, `menu.land.first_clear` and the four `menu.settings.touch_stick_` labels). The lint over the 3,913 layouts: %(jhold)s recorded texts hold a name (%(jkeys)s); %(jsame)s keep their lines word for word; the lint's misses go from %(jml)s to %(jmb)s, the nine places named above. The fit count of the keys in their own rooms (864 keys): misses %(fab)s become %(faj)s, one line more %(fabo)s becomes %(fajo)s; the new miss is `menu.upgrades.up_attack_speed` at 150%%, `ATTACK SPEED` as one word of %(fw)s pt in its room of %(fr)s pt. So the build binds the names where the width holds.
- Taken by the lead at 8:05 AM MT: no edit for the bound names. Ten of the twelve keys hold everywhere with the name bound; `menu.upgrades.up_attack_speed` and `menu.settings.touch_stick_size.label` do not. The rule stays the breaker's, the build binds the names where the width holds, and the text list keeps one form of `Touch stick` in its four labels. `ATTACK SPEED` on the computer at 125%% parts by the rule's own words, since no other break exists there. 182 edits stand.

## Asked by the lead at 8:05 AM MT: `menu.resume.incompatible`, and the kind `icon beside`

- Why no row held the key: it is one sentence, so the sentence rule does not count it; it lies on two to four lines, and the balance rule counts a word alone on a line of two; and the breaker's own lines, which the list reads, never leave `resumed.` alone: with the pairing of P2C-194 (e) (10) the last line is `be resumed.`.
- The picture does not show the breaker's lines. Seen by me at 8:08 AM MT in `main_menu/saved_unreadable_upright_phone` at 150%% (the picture beside the compose tool's measures): `%(seeP)s`. The breaker lays `%(seeL)s` in the same room. The cause is STATED in `research/round7/compose/compose.py`, `text_html`: `room_w=None if icon else w - pl - pr`. A text with an icon beside its words is given no room, so the tool hands it to no breaker and glues no pair, and the browser breaks it by itself. The lint lays the same text with the breaker, so the two do not agree there.
- The key's texts in the list: %(nRI)d (%(bsRI)s; %(modRI)s), every drawn text of the key on the card with the warning icon whose plain lines are not the breaker's. In %(nRA)d of them the picture's fourth line is `resumed.` alone: %(ssRA)s. The texts of the key on the reason plate of `resume_panel` have no icon: by that line of `compose.py` the tool hands them to the breaker.
- All texts of the kind: of %(ticon)s drawn texts on two lines or more with an icon beside the words (%(nicon)s), the plain lines are not the breaker's in %(nI)d. The lines by the rule are the breaker's; the note holds the picture's lines. %(nboth)d of them are rows of `name first` too (%(kboth)s): there the picture shows the name whole. One case of each other key: %(exo)s.
- How the picture's lines are known without drawing: they are the breaker's plain lines in the same room (no pairing, no turn, no sentence break), checked against the tool's own measures beside each picture, the count of lines and the width of the text's box. They agree in %(agy)s of the %(nI)d. In %(agn)s they do not, and what those pictures show is UNKNOWN to me: %(agnp)s.
- PROPOSAL, mine: nothing to rule for the breaker. In the build one breaker lays every text, with an icon or without. For the plan the %(nI)d are known items of the pictures, not of the words.

## Asked by the lead at 8:17 AM MT: the column is what the build lays

- `lines by the rule` of the %(nS)d `sentence` rows: each sentence is laid by the breaker whole in its room, as `measure.by_sentence` lays a part: the even break, else the turn (no little word at a line's end and no name parted where a way holds, the trials in their order), else the breaker's lines; the last two words together. %(chn)d rows changed their lines: %(chm)s. `what the rule costs` changed in %(chc)d.
- A line that ends on a little word and is no sentence's end: %(lb)d `sentence` rows before, %(ln)d now: %(lns)s. `carry on` is bound by the joiner in the text file (4 rows). The other 2 are the even break's own lines: its trials, in their order, hold a name whole before they turn a little word (`Long Winter`), or find no way without one (`Shoots the`).
- The %(il)d `icon beside` rows with such a line stay: their lines are the lint's own, laid by the breaker whole (`measure.broken` with `sentence` and the even break; the count checks the path for each): %(ils)s. The breaker's trials end on those lines; I did not try the ways by hand.
- The order. Lines 2 to %(l1)d are the `sentence` rows and the next lines to %(l2)d the `name first` rows of the five names, each on the line it had before 8:11 AM MT. Then the %(nFS)d new `name first` rows, to line %(l3)d. The %(nI)d `icon beside` rows close the table, to line %(l4)d.
- A sentence of three words inside a longer text is laid as a text of three words: the pairing governs, and `Take` over `ranks instead.` stands (`run.chest.not_now_helper`, %(ntk)d rows; in %(ntk1)d the rule's lines hold `Take` alone).
- `Couched damage` is bound as `Attack speed` is. Proposed by me and taken by the lead at 8:30 AM MT: the rule of 7:50 AM MT binds it by its own words (a break does not part a name of two words where another break holds the width), and a stat's name of two words before its figure is such a name. It was not in the table for one reason: the five names came from the 25 strings in which the other break is more even, and `Couched damage` over `+10%%` is less even than `Couched` over `damage +10%%`. Evenness is no part of the rule. The names, read from the rows `card.stat.` and `card.relic.` of the text file: %(statn)s. A break parts one in %(tsp)s texts (%(nsp)s). In %(nFS)d the break after the name holds the width: the new rows (%(bsFS)s; %(fsn)s; %(fslo)d are longest values alone, %(fsiv)d in view). In %(tsn)d it does not: %(nh2)s. A stat's name of three words: the next part.

## Asked by the lead at 8:30 AM MT: the names of three words, and a figure before the word it counts

- No line of the table changed its number: 667 lines, as at 8:23 AM MT. No row is new.
- A stat's name of three words before its figure (PROPOSAL of Project Planner: bound as a name of two words, where the break after the name holds the width and costs no line). The names, read from the same rows of the text file: %(n3)s. No layout of round 4 lays a text with either name: 0 of the %(rec)s texts the turn lays in the three sizes, drawn or longest. So no row, and no text where the name does not hold. UNKNOWN how they break: nothing lays them.
- A figure before the word it counts (PROPOSAL of Project Planner for P2C-194 (e) (34)): such a figure at a line's end is the fault of a little word at a line's end. The test, in the lead's words: the word is a figure (digits, with or without a sign, a comma, a point or a percent sign); no mark stands after it; the next word is not one of the thirteen. In the order of the trials it is one fault with the little words. Where no way without it holds the width at the same count of lines, the lines of 8:23 AM MT stand.
- The count: %(fgn)d `sentence` rows ended a line so. %(fgt)d are turned (%(c8s)s; %(c8m)s): %(fgl)s. `what the rule costs` changed in 0. %(fgs)d stand: %(fgk)s, a little word at a line's end: %(fgw)s.
- As the pair lays the texts today, in all texts on two lines or more: %(fpt)s end a line on such a figure (%(fpn)s). The pair is closed; this is a count, and no line is drawn.
- The thirteen stay thirteen (the lead, 8:30 AM MT, point 3). MEASURED by the lead on the table of 8:23 AM MT, STATED in his mail: 37 `sentence` rows in 11 strings end a line, at no mark, on `from`, `that`, `until`, `while`, `without`, `when` or `with`. They stand: the rule is one of short words, and a longer word holds a line's end.

## What I could not count, and why

- Whether the picture shows the text. `in view` is read from the layout's boxes: the element lies inside every clipping parent after that parent's scroll (`whole`, `part`, `no`). No picture is opened for it. It does not know the dim: a text on the ground under a prompt, dimmed, reads `whole`. So does a text under another element, or past the screen's own edge with no clipping parent.
- Whether the plate or the panel holds the lines the rule gives. That is a drawing, and none is made. The column says only what the element's own `lines` holds.
- Nothing is left out of the lines by the rule any more: since 8:17 AM MT each sentence is laid by the breaker whole. What it costs is still counted on the element's own `lines` alone.
- The kind, but for lore. Every other text of two or three sentences is counted, whatever it is.
- A text the lint fits on one line by its width alone is not in the records. It is in neither count by the rules.
- The 3,913 layouts are the farm's set, not the pictures: I did not count pictures.

## Against the writers' counts (STATED by the lead's mails of 7:28 and 7:41 AM MT)

- Upgrades, the Refund prompt's body, 16 of 24 pictures: the same. `menu.upgrades.refund_body`, %(rb)d texts: %(rbd)d drawn, in %(rbp)d layouts; %(rbl)d are longest values alone.
- Upgrades, its note, 2 of 12: the same. `menu.upgrades.refund_saved`, %(rs)d: %(rsp)s.
- Upgrades, the single's note in the card, 5 of 12: the same. `menu.upgrades.single_note` in `upgrades`, %(sn)d: %(snp)s. In view in part: %(snpart)s.
- The Stable, one picture: the same. `menu.stable.trigger_3`, %(st)d texts on the upright phone at 150%%; in view in one, %(stiv)s; out of view in %(stno)d.
- Settings, four pictures at 150%% on the phones: the same. `menu.settings.not_in_run`, %(nr)d texts, %(nriv)d in view (%(nrivp)s); out of view: %(nrno)s. The list holds %(oa)d more that no picture shows, `menu.settings.offscreen_arrows.help` (%(oaiv)d in view).
- The Store, the preview's words, 11 pictures: the same count. In `store`, %(sp)d texts, %(spiv)d in view: %(spk)s. The list holds %(sa)d more in `store`, the task with its count (`menu.store.achievement_task`, %(saiv)d in view).
- The Store, the Buy prompt's body, 7, all on the upright phone at 125%% and 150%%: both counts stand (the lead, 7:41 AM MT, who opened four of the pictures). The writer's seven are the prompt's own body. In `buy_confirm` the list holds %(bc)d texts: %(bck)s. By element: %(bce)s. The prompt's own body is the elements `buy prompt line 1` and `buy prompt line 2`: %(bcb)d texts, each on the upright phone at 125%% or 150%% (%(bcbp)s), the writer's count. The other %(bcg)d lie on the ground under the prompt, dimmed (STATED by the lead of the four he opened): the Store's preview and the Upgrades' card. The column `element` tells them apart.
- The Outfitter, the foot bar on three pictures: the same. `menu.store.achievement_task` in `outfitter`, %(of)d texts: %(ofn)d drawn and in view (%(ofiv)s), %(oflo)d longest values alone.
- Lessons, ten known lines: the list holds %(le)d texts of %(lek)d keys in %(lep)d layouts: %(lekeys)s. The writer's lines stay beside the list (the lead, 7:41 AM MT).
- Saves, Import's first line and the notices' second, no count given: `import_save` %(sv)d (%(svk)s); `save_notices` %(sno)d (%(snok)s); and `delete_save` %(sd)d (%(sdk)s), which the mail does not name.
''' % V
open('SENTENCES-r4.md', 'w', encoding='utf-8').write(md)
for w in ('\u2014', '!', '/home/', 'scrape', 'crawl', '"', '\u201c', '*', '/tmp/'): print(repr(w), md.count(w), end='; ')
print(len(md.split()))
