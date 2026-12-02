# plan_side.py <build folder>: the plan against the list, from the plan's side.
# Reads the checker's own list of plan things (plan_things.py, plan_things_hand.py) and looks each one up in
# the build's coverage.tsv and cues.tsv. Writes plan_side.tsv and plan_side_summary.txt into this folder
# (or into the folder given as a second argument).
import sys, re, os, collections
from lib import tsv, write_tsv, norm, build, HERE
import plan_things as P
try:
    import plan_things_hand as H
    P.T.extend(H.T)
    ALIAS = H.ALIAS; NOEVENT = H.NOEVENT
except ImportError:
    ALIAS = {}; NOEVENT = {}

B = build(sys.argv)
OUT = sys.argv[2] if len(sys.argv) > 2 else HERE
KITNAME = {m.group(1): m.group(2).strip() for _, m in P.KIT_LINES}
ROLE = {'B': 'breaker', 'M': 'marksman', 'Bo': 'bombardier', 'S': 'skylord', 'W': 'warlord', 'R': 'runner'}
cov = tsv(B + '/coverage.tsv')
music = tsv(B + '/music.tsv')
cues = {r['id']: r for r in tsv(B + '/cues.tsv')}
for r in cov:
    r['_t'] = norm(r['thing']); r['_p'] = norm(r['plan_ref']); r['_ids'] = [x.strip() for x in r['cue_ids'].split(';') if x.strip()]
    n = r['note']
    r['_st'] = 'rule of play' if n.startswith('no sound file') else ('reason for no sound' if n.startswith('left out') else ('sound' if r['_ids'] else 'NO CUE'))

EVT = {r['reader_row']: r['thing'] for r in cov if r['kind'] == 'event' and r['reader_row']}
def by_map(short, kit, an0, kind):
    """Second way (added 12:25 PM, Dec 2, for the build with kit family rows): a row of coverage.tsv whose thing
    names the card, on a reader row that names the kit code or the attack. The cue may be a family cue whose own
    plays_when names another kit, so the map's column `thing` is read, not the cue."""
    out = []; rule = False
    for r in cov:
        th = r['thing']
        if short.lower() not in th.lower(): continue
        eff = (th + ' || ' + (EVT.get(r['reader_row'], '') if r['kind'] == 'member' else '')).lower()
        named = re.search(r'\b%s\b' % re.escape(kit.lower()), eff) or (an0 and an0 in eff)
        dread = kit[-1] == '4' and re.search(r'\bdread form\b|stronger form', th.lower())
        if not (named or dread): continue
        tellw = re.search(r'\btells?\b|wind-up|warning', eff); strikew = re.search(r'\bstrikes?\b|landing|release|\bhit\b|impact|travel', eff)
        role_ok = (kind == 'tell' and (tellw or not strikew)) or (kind == 'strike' and (strikew or not tellw))
        if dread and not named: role_ok = kind == 'tell'
        if not role_ok: continue
        if r['_st'] == 'rule of play' and not r['_ids']: rule = True
        out += [i for i in r['_ids'] if i not in out]
    return out, rule

def rows_for(needles, ctx):
    out = []
    for r in cov:
        hay = r['_t'] + '|' + r['_p']
        if ctx and not all(c in hay for c in ctx): continue
        if any(n in r['_t'] or n in r['_p'] for n in needles): out.append(r)
    return out

def card_cues(short):
    n = norm(short); ids = []
    for r in cov:
        if n in r['_t'] or n in r['_p']:
            ids += r['_ids']
    seen = []; [seen.append(x) for x in ids if x not in seen]
    return seen

def special(t):
    # boss card parts and attacks: look at the cues tied to the card, by what `plays_when` and `name` say
    nd = t['needles'][0]
    if ':' not in nd: return ['NOEVENT']
    kind, rest = nd[1:].split(':', 1)
    if kind == 'music':
        key, la = rest.split('|')
        hit = [r['id'] for r in music if key.lower() in r['where'].lower() and (not la or la in ' '.join(r.values()))]
        return hit
    if kind == 'kit':
        kit, an = rest.split('|')
        return [i for i, c in cues.items() if c['group'] == 'B' and (re.search(r'\b%s\b' % re.escape(kit), c['plays_when']) or an.lower() in c['plays_when'].lower())]
    if kind == 'cardtell':
        ids = [i for i in card_cues(rest) if i in cues and i[0] == 'B' and re.search(r'^warning|^tell\b|^helpers are called', cues[i]['plays_when'].lower()) and rest.lower() in cues[i]['name'].lower()]
        return ids
    short = t['thing'].split(' (LA')[0]
    ids = [i for i in card_cues(short) if i in cues]
    def txt(i): return (cues[i]['plays_when'] + ' | ' + cues[i]['name']).lower()
    hit = []
    if kind == 'part':
        part, extra = rest.split('|')
        pats = {'Entry': r'\bentry\b|\benters?\b|\bentrance\b', 'Death': r'\bdies\b|\bdeath\b', 'Flinch': r'flinch',
                'Opening pose': r'\bopening\b|winded|stuck', 'Signature': r'signature', 'Stronger form': r'dread|stronger',
                'Attacks inherited': r'inherited|\bhook\b|cut-in|shield shove|\bram\b|pounce|strike of', 'Giant-only move': r'\bg\d\b|giant-only|warcry|rally'}[part]
        for i in ids:
            x = txt(i)
            if re.search(pats, x) or (extra and len(extra) > 2 and extra.lower() in x) or (extra and re.search(r'\b%s\b' % re.escape(extra.lower()), x)):
                hit.append(i)
    else:
        kit, an = rest.split('|')
        an0 = re.sub(r'\s*\(.*?\)', '', an).strip().lower()
        names = [an0] + ([KITNAME[kit].lower()] if kit in KITNAME else [])
        for i in ids:
            x = txt(i)
            named = re.search(r'\b%s\b' % re.escape(kit.lower()), x) or any(n and n in x for n in names)
            if not named: continue
            pw = cues[i]['plays_when'].lower()
            is_tell = re.search(r'^warning|^tell\b|wind-up|^helpers are called|\b(second|first|the) tell of\b|^dread[^;]{0,25}\btell\b', pw)
            is_strike = re.search(r'^landing|^release|^travel|^strike|\bhit of\b|impact|band travels|reaches the ring wall|thrown and lands|between the throw|^ground effect|\b(strike|landing|release|travel|hit|impact) (and travel )?of\b|into its strike|^dread[^;]{0,25}\b(landing|strike|release)\b', pw)
            is_added = re.search(r'added attack', pw)
            if kind == 'tell' and (is_tell or is_added): hit.append(i)
            if kind == 'strike' and (is_strike or is_added): hit.append(i)
    if not hit and kind in ('tell', 'strike'):
        ids2, rule = by_map(short, kit, an0, kind)
        if ids2: return ['MAP'] + ids2
        if rule: return ['RULE']
    if not hit and kind in ('tell', 'strike'):
        fam = []
        for i, c in cues.items():
            if c['group'] != 'B' or not c['name'].startswith('family'): continue
            x = (c['plays_when'] + ' | ' + c['name']).lower(); pw = c['plays_when'].lower()
            role = ROLE.get(re.match(r'[A-Za-z]+', kit).group(0), '~')
            whole_role = re.search(r'^tell of a %s\b' % role, pw) and not re.search(r'\b(bo|b|m|s|w|r|g)\d\b', pw)
            if not (re.search(r'\b%s\b' % re.escape(kit.lower()), x) or (kit in KITNAME and KITNAME[kit].lower() in x) or whole_role): continue
            is_tell = re.search(r'^warning|^tell\b|wind-up|^helpers are called|\b(second|first|the) tell of\b|^dread[^;]{0,25}\btell\b', pw)
            is_strike = re.search(r'^landing|^release|^travel|^strike|\bhit of\b|impact|band travels|reaches the ring wall|thrown and lands|between the throw|\b(strike|landing|release|travel|hit|impact) (and travel )?of\b|into its strike|^dread[^;]{0,25}\b(landing|strike|release)\b', pw)
            if (kind == 'tell' and is_tell) or (kind == 'strike' and is_strike): fam.append(i)
        if fam: return ['FAMILY'] + fam
    return hit

out = []; cnt = collections.Counter(); bycat = collections.defaultdict(collections.Counter)
for t in P.T:
    key = t['thing']
    alias = ALIAS.get(key)
    if t['needles'] and t['needles'][0].startswith('@') and not alias:
        ids = special(t)
        found = 'sound' if ids else 'nothing'
        match = 'cues tied to the card in coverage.tsv, by plays_when'
        if ids and ids[0] == 'NOEVENT':
            ids = []; found = 'no event for a player in the plan'; match = 'read by the checker: nothing happens here that a player would expect to hear'
        if ids and ids[0] == 'MAP':
            ids = ids[1:]; match = 'coverage.tsv names the card on a row of this attack (column thing); the cue is a shared or family cue'
        if ids and ids[0] == 'RULE':
            ids = []; found = 'rule of play'; match = 'coverage.tsv names the card under a rule row: no sound file'
        if ids and ids[0] == 'FAMILY':
            ids = ids[1:]; found = 'sound of the kit family only'; match = 'a family cue names the kit; coverage.tsv does not name this card under it'
        idtxt = '; '.join(ids)
        note = ''
    else:
        needles = t['needles']; ctx = t['ctx']
        if alias:
            needles = [norm(a) for a in alias[0]]; ctx = [norm(c) for c in alias[2]] if len(alias) > 2 else []
        rs = rows_for(needles, ctx)
        g = t['groups']
        ids = []; st = collections.Counter()
        for r in rs:
            st[r['_st']] += 1
            for i in r['_ids']:
                if i not in ids: ids.append(i)
        ing = [i for i in ids if not g or i[0] in g]
        if not rs: found = 'nothing'
        elif ing: found = 'sound'
        elif ids: found = 'sound, other group only'
        elif st['rule of play']: found = 'rule of play'
        elif st['reason for no sound']: found = 'reason for no sound'
        else: found = 'row with no cue'
        show = ing if ing else ids
        idtxt = '; '.join(show[:12]) + (' (+%d more)' % (len(show) - 12) if len(show) > 12 else '')
        match = '%d rows of coverage.tsv' % len(rs) + (' (by alias: %s)' % alias[1] if alias else '')
        note = ''
        if found in ('rule of play', 'reason for no sound'):
            note = rs[0]['note'][:160]
    if key in NOEVENT and found == 'nothing':
        found = 'no event for a player in the plan'; match = 'STATED: ' + NOEVENT[key]
    cnt[found] += 1; bycat[t['cat']][found] += 1
    out.append([t['cat'], t['thing'], t['file'], t['line'], t['how'], found, idtxt, match, note])

# ---- derived answers (second pass): a part of a card that the plan itself ties to another thing of the same card
shared_open = [r['id'] for r in cues.values() if re.search(r'opening begins', r['name'], re.I) and re.search(r'boss', r['name'], re.I)] 
byth = {o[1]: o for o in out}
for o in out:
    if o[5] != 'nothing': continue
    card = o[1].split('): ')[0] + '): '
    if o[1].endswith('Stronger form'):
        four = [x for x in out if x[1].startswith(card + 'attack ') and re.search(r'\(kit [A-Za-z]+4\), tell$', x[1]) and x[5] == 'sound']
        if four: o[5] = 'sound'; o[6] = four[0][6]; o[7] = 'derived: the stronger form adds the fourth attack of the card (and a look), and the tell of that attack has its sound'
    elif o[1].endswith('Opening pose') and shared_open:
        o[5] = 'sound'; o[6] = '; '.join(shared_open); o[7] = 'derived: the one shared cue of the opening (its name says bosses, giants and lords); the card has no winded sound of its own'
    elif o[1].endswith(', strike'):
        tell = byth.get(o[1][:-len('strike')] + 'tell')
        both = [i for i in (tell[6].split('; ') if tell else []) if i in cues and re.search(r'peaks as .*(released|release)|rising into .* strike|into its strike', cues[i]['plays_when'])]
        if both: o[5] = 'sound'; o[6] = '; '.join(both); o[7] = 'derived: the tell cue runs on into the release (its own plays_when)'
cnt = collections.Counter(o[5] for o in out); bycat = collections.defaultdict(collections.Counter)
for o in out: bycat[o[0]][o[5]] += 1
write_tsv(OUT + '/plan_side.tsv', ['category', 'thing', 'plan_file', 'plan_line', 'how_listed', 'found', 'cue_ids', 'matched_by', 'note'], out)
with open(OUT + '/plan_side_summary.txt', 'w') as f:
    f.write('plan_side.py on %s\nthings: %d\n' % (B, len(out)))
    for k, v in cnt.most_common(): f.write('  %-28s %d\n' % (k, v))
    f.write('\nby category (found: count)\n')
    for c in sorted(bycat):
        f.write('  %-22s %4d  %s\n' % (c, sum(bycat[c].values()), '; '.join('%s %d' % kv for kv in bycat[c].most_common())))
print(open(OUT + '/plan_side_summary.txt').read())
