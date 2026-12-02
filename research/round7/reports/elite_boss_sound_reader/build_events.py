#!/usr/bin/env python3
# Builds events.tsv from src/*.txt and the plan's boss cards. No network, no ElevenLabs call.
import json, re, glob, os, csv, sys
HERE = os.path.dirname(os.path.abspath(__file__))
CARDS = '/tmp/lead_cite/tree/game-plan/boss-cards/'
LORD = '/home/user/workspace/dk_decisions/round7/lord_sound_reader/boss_cards_sounds_needed.tsv'
COLS = ['row','group','event','plan_ref','when','how_often','plan_says_sound','sounds_like','length_s','loop','variants','tier','shares_cue_with','members','old_cue','note']
# kind: (when text, how_often, loop, variants, tier)
KIND = {
 'T': ('warning (tell) of {s}', 'per minute', 'one-shot', 1, 'must'),
 'I': ('landing or hit of {s}', 'per minute', 'one-shot', 1, 'must'),
 'P': ('release or travel of {s}', 'per minute', 'one-shot', 2, 'must'),
 'M': ('while the body moves or rests ({s})', 'per second', 'loop', 2, 'should'),
 'S': ('signature or counter moment: {s}', 'per run', 'one-shot', 1, 'must'),
 'F': ('each time the body flinches (0.18 s flinch)', 'per second', 'one-shot', 2, 'should'),
 'D': ('the body dies, after the shared 0.12 s hitstop', 'per run', 'one-shot', 1, 'must'),
 'E': ('entry through the ring wall (1.0 s; giants 0.75 s)', 'per run', 'one-shot', 1, 'should'),
 'O': ('opening, the body is winded or stuck ({s})', 'per minute', 'one-shot', 1, 'should'),
 'H': ('helpers are called ({s})', 'per minute', 'one-shot', 1, 'must'),
 'X': ('Dread (stronger) form only: added attack {s}', 'per minute', 'one-shot', 1, 'must'),
 'C': ('Runner coins, gate or escape ({s})', 'per run', 'one-shot', 1, 'should'),
 'L': ('ground effect that stays ({s})', 'per minute', 'loop', 1, 'could'),
}
VOICE = re.compile(r'\b(snort|grunt|groan|yelp|cry|cries|snarl|growl|squeal|roar|shriek|yip|laugh|cough|sniff|breath|breaths|pant|panting|bark|barks|howl|bellow|chant|cackle|cackles|whinny|whinnies|croak|croaks|screech|trumpets|gasp|sigh|sneeze|wheeze|scream|screams|squeak|squeaks|throat|huffs|war cry|moan|whine|chokes|squawk)\b', re.I)
MAT = [('wood', r'wood|timber|log |club|root|bark|pine|plank|board|pole|lance|glaive'),
       ('metal', r'iron|steel|bronze|brass|blade|cleaver|sword|gauntlet|mace|sickle|khopesh'),
       ('stone', r'stone|marble|basalt|sandstone|masonry|column|slab|monolith'),
       ('ice', r'\bice|snow|frost|glass|crystal'),
       ('wet', r'mud|wet|water|marsh|acid'),
       ('sand', r'sand'),
       ('earth', r'turf|earth|soil|fist|moss|dirt')]
def material(d):
    for m, pat in MAT:
        if re.search(pat, d, re.I): return m
    return None
KIT = re.compile(r'^(B[1-4]|M[1-4]|Bo[1-4]|S[1-4]|W[1-4]|R[1-4]|G[1-4]|Hook|Shield Shove|Cut-in|Ram)$')
def auto_family(k, slot, desc, land, voice, giant):
    if voice: return None
    m = material(desc)
    if k == 'M' and slot in ('walk', 'run'): return 'steps_' + land
    if k == 'E': return 'entry_' + land
    if k == 'F': return 'flinch_hard'
    if k == 'P':
        if slot == 'R2': return 'thrown_small_blade'
        if slot in ('M1', 'M2') and re.search(r'string|bow|bolt|arrow', desc, re.I): return 'bow_release'
        if slot in ('Bo1', 'S2') and re.search(r'fall|whistle', desc, re.I): return 'falling_whistle'
        if slot == 'S1': return 'dive_pass'
        if slot == 'Bo2': return 'roll_loop'
    if k == 'T' and slot == 'R2': return 'small_blade_draw'
    if k == 'I':
        if slot in ('B2', 'B3', 'G3', 'G4') and m: return 'slam_' + m
        if slot == 'S2' and m: return 'drop_land_' + m
        if slot in ('Hook', 'Shield Shove', 'W3') and m: return 'swing_' + m
        if slot == 'G2': return 'pounce_land'
    return None
FAM = json.load(open(os.path.join(HERE, 'src', 'families.json')))
RESLOT = json.load(open(os.path.join(HERE, 'src', 'reslot.json')))
NOHIT = json.load(open(os.path.join(HERE, 'src', 'nohit.json')))
OVR = json.load(open(os.path.join(HERE, 'src', 'overrides.json')))
RULE = json.load(open(os.path.join(HERE, 'src', 'rule_notes.json')))
FMAT = json.load(open(os.path.join(HERE, 'src', 'flinch_material.json')))
BOSSES = '/tmp/lead_cite/tree/game-plan/ENEMIES-bosses.md'
KITTELL = {}   # kit move -> (seconds, line of the Wind-up bullet), read from the plan
_cur = None
for _i, _l in enumerate(open(BOSSES).read().split('\n'), 1):
    _m = re.match(r'\*\*Card ([A-Za-z]+[0-9]): ', _l)
    if _m: _cur = _m.group(1)
    _m = re.match(r'- Wind-up[^0-9]*([0-9.]+) s', _l)
    if _m and _cur and _cur not in KITTELL: KITTELL[_cur] = (_m.group(1), _i)
def clean(s):
    s = s.replace('\t', ' ').replace('"', "'")
    assert all(ord(c) < 128 for c in s), s
    assert '\n' not in s
    return s.strip()
def leave_out(d):
    return ' No words, no music.' if VOICE.search(d) else ' No voice, no music.'

rows = []   # dicts with 'pool'
SUBS = {}
def add(**r):
    rows.append(r)
def hand(fn, group):
    for ln, line in enumerate(open(os.path.join(HERE, 'src', fn)), 1):
        line = line.rstrip('\n')
        if not line or line.startswith('#'): continue
        f = line.split('|')
        assert len(f) == 14, (fn, ln, len(f))
        ev, ref, when, often, plan, like, ln_s, loop, var, tier, pool, members, old, note = [x.strip() for x in f]
        plan = 'no' if plan in ('', 'no') else 'yes ' + plan
        for k, v in SUBS.items(): members = members.replace(k, v); note = note.replace(k, v)
        add(group=group, event=ev, plan_ref=ref, when=when, how_often=often, plan_says_sound=plan,
            sounds_like=like + leave_out(like), length_s=ln_s, loop=loop, variants=var, tier=tier,
            pool=pool, members=members, old_cue=old, note=note)
def elites():
    for line in open(os.path.join(HERE, 'src', 'elite_moves.txt')):
        line = line.rstrip('\n')
        if not line or line.startswith('#'): continue
        f = line.split('|'); assert len(f) == 11, line[:50]
        name, land, key, move, tl, words, tlike, tlen, slike, slen, extra = [x.strip() for x in f]
        who = '%s (%s, %s)' % (name, land, key)
        add(group='L', event='%s: %s, tell' % (who, move), plan_ref='ENEMIES-elites.md line %s, card %s, move %s, Tell' % (tl, name, move),
            when='the tell of %s starts' % move, how_often='per minute', plan_says_sound='yes `%s`' % words,
            sounds_like=tlike + leave_out(tlike), length_s=tlen, loop='one-shot', variants='1', tier='must', pool='', members='', old_cue='',
            note='kind own: an elite signature tell. LR50 (line 23): the tell is identical in every land, so one take, never varied. ' + extra)
        add(group='L', event='%s: %s, strike' % (who, move), plan_ref='ENEMIES-elites.md line %d, card %s, move %s, Strike' % (int(tl) + 2, name, move),
            when='the strike of %s lands or releases' % move, how_often='per minute', plan_says_sound='no',
            sounds_like=slike + leave_out(slike), length_s=slen, loop='one-shot', variants='2', tier='must', pool='', members='', old_cue='',
            note='kind own. The plan names a sound on the Tell line only; PROPOSAL from the move name and its Strike line. ' + extra)
def openings(lord_by_card):
    n = 0
    for line in open(os.path.join(HERE, 'src', 'gap_openings.txt')):
        land, card, oline, like = line.rstrip('\n').split('|')
        info = lord_by_card[(land, card)]
        pl = open(CARDS + info['file']).read().split('\n')[int(oline) - 1]
        assert re.search('opening', pl, re.I), (card, oline)
        add(group='B', event='%s (%s): opening, its own winded sound (added row)' % (card, land),
            plan_ref='boss-cards/%s line %s, card %s, Opening pose' % (info['file'], oline, card),
            when='opening, over the shared opening cue (the body is winded)', how_often='per minute', plan_says_sound='no',
            sounds_like=like + (' No words, no music.' if (VOICE.search(like) or re.search(r'pants|snorts|chuffs', like)) else ' No voice, no music.'), length_s='1.5', loop='one-shot', variants='1', tier='should', pool='', members='', old_cue='',
            note='kind own: its own winded sound, played over the shared opening cue (lead ruling 3 of 11:33 AM). Added row: the Sounds needed line of this card (%s) names no opening sound. PROPOSAL written from the opening pose words on line %s of the card.' % (info['sounds_needed_place'], oline))
        n += 1
    return n
def gaps(lord_by_card):
    for line in open(os.path.join(HERE, 'src', 'gap_deaths.txt')):
        land, card, like = line.rstrip('\n').split('|')
        info = lord_by_card[(land, card)]
        add(group='B', event='%s (%s): death (added row)' % (card, land),
            plan_ref='boss-cards/%s %s, card %s, Death key poses' % (info['file'], info['card_heading_place'], card),
            when='the body dies, after the shared 0.12 s hitstop', how_often='per run', plan_says_sound='no',
            sounds_like=like + leave_out(like), length_s='1.0', loop='one-shot', variants='1', tier='must', pool='', members='', old_cue='',
            note='kind own: the body death (floor). Added row: the Sounds needed line of this card (%s) names no death sound. PROPOSAL written from the body and its other cues; the Death poses on the card were not read line by line.' % info['sounds_needed_place'])
    add(group='B', event='Hollowmoon Owl (LA2): Bare-Wing Volley, the quills fly (added row)',
        plan_ref='boss-cards/LA2-blackwood-weald.md line 114, card Hollowmoon Owl, Signature, Happens',
        when='signature hit: six quills streak down their lines in 0.3 s', how_often='per minute', plan_says_sound='no',
        sounds_like='Six stiff quills shot from two wings at once, a sharp dry snap of wings and a tight spray of thin whistles to both sides. No voice, no music.',
        length_s='0.5', loop='one-shot', variants='1', tier='must', pool='', members='', old_cue='',
        note='kind own: the signature hit (floor). Added row: the Sounds needed line names the tell (quill rattle) but no release.')
# ---- the 72 body cards ----
_keep = rows; rows = []
cues = json.load(open(os.path.join(HERE, 'card_cues.json')))
lord = {}
for r in csv.DictReader(open(LORD), delimiter='\t'):
    lord[(r['file'], int(r['sounds_needed_place'].split()[-1]))] = r
sigs = {}
for fn in sorted(glob.glob(CARDS + '*.md')):
    L = open(fn).read().split('\n')
    for i, l in enumerate(L, 1):
        m = re.match(r'- Signature: ([^(.]+)', l)
        if m: sigs.setdefault(os.path.basename(fn), []).append((i, m.group(1).strip()))
src = {}
for fn in sorted(glob.glob(os.path.join(HERE, 'src', 'bodies_LA*.txt'))):
    cur = None
    for line in open(fn):
        line = line.rstrip('\n')
        if not line: continue
        if line.startswith('@'):
            cur = line[1:]; src[cur] = []
        else:
            src[cur].append(line)
items_total = 0; items_done = 0
fams = {}   # family -> list of (item, card, ref, kind, desc, len)
body_rows = []
coverage = []
for b in cues:
    land = b['file'][:3]; key = '%s:%s' % (land, b['line'])
    info = lord[(b['file'], b['line'])]
    card = info['card_name']; giant = info['boss_or_giant'] == 'giant'
    pic = info['picture_code_on_card']
    pic = pic if re.match(r'^EN', pic) else 'no EN code on the Picture line'
    hl = int(info['card_heading_place'].split()[-1])
    sig = None
    for i, name in sigs.get(b['file'], []):
        if hl < i < b['line']: sig = name
    items = b['base'] + b['dread']
    lines = src[key]
    assert len(items) == len(lines), (key, len(items), len(lines))
    items_total += len(items)
    has = {'sigtell': False, 'sighit': False, 'death': False, 'entry': False, 'flinch': False}
    for n, (it, line) in enumerate(zip(items, lines)):
        head, pool, desc, ln_s = line.split('|')
        k, slot = head.split(':', 1)
        if it in RESLOT: k, slot = RESLOT[it].split(':', 1)
        pool = OVR.get(it, pool)
        dread = n >= len(b['base']) or k == 'X'
        voice = bool(VOICE.search(desc))
        is_sig = (sig and slot.lower() == sig.lower()) or (giant and re.match(r'^G[1-4]$', slot))
        ref = 'boss-cards/%s line %d, card %s, Sounds needed' % (b['file'], b['line'], card)
        if k == 'D': has['death'] = True
        if k == 'E': has['entry'] = True
        if k == 'F': has['flinch'] = True
        if is_sig and k in ('T', 'S', 'H', 'O'): has['sigtell'] = True
        if is_sig and k in ('I', 'P', 'S'): has['sighit'] = True
        fam = None
        if k == 'D' or pool == 'own': fam = None
        elif pool not in ('-', ''): fam = pool
        elif not is_sig: fam = auto_family(k, slot, desc, land, voice, giant)
        rec = dict(item=it, card=card, ref=ref, k=k, slot=slot, desc=desc, len=ln_s, land=land, giant=giant,
                   sig=sig, is_sig=is_sig, voice=voice, pic=pic, dread=dread, pool=pool)
        if fam: fams.setdefault(fam, []).append(rec)
        else: body_rows.append(rec)
    coverage.append((land, card, giant, sig, has))
# land 4 names flinch knocks: they join the three flinch rows by material (lead ruling 6 of 11:33 AM)
if 'S4' not in KITTELL: KITTELL['S4'] = (KITTELL['S1'][0], 466)   # line 466: Wind-up: as S1
FL_ITEMS = {'S': fams.pop('flinch_hard', []), 'M': fams.pop('flinch_stone', []), 'F': []}
REC = {}
for _r in body_rows: REC[(_r['card'], _r['item'])] = _r
for _f in fams.values():
    for _r in _f: REC[(_r['card'], _r['item'])] = _r
for _v in FL_ITEMS.values():
    for _r in _v: REC[(_r['card'], _r['item'])] = _r
# a family with one member is not a family
for f in list(fams):
    if len(fams[f]) < 2:
        body_rows.extend(fams.pop(f))
order = {(c['file'][:3], lord[(c['file'], c['line'])]['card_name']): i for i, c in enumerate(cues)}
body_rows.sort(key=lambda r: order[(r['land'], r['card'])])
for r in body_rows:
    when, often, loop, var, tier = KIND[r['k']]
    why = []
    if r['k'] == 'D': why.append('the body death (floor)')
    if r['is_sig']: why.append('part of its signature' if not r['giant'] else 'part of its giant-only move')
    if r['voice']: why.append('its voice')
    if not why: why.append('its own prop or attack')
    if r['is_sig'] or r['k'] == 'D': tier = 'must'
    elif r['k'] in ('I', 'P', 'X'): tier = 'should'
    if r['k'] == 'O': tier = 'should'
    note = 'kind own: ' + ', '.join(why) + '. '
    if r['dread']: note += 'Dread form only. '
    if r['is_sig'] and r['card'] in NOHIT: note += NOHIT[r['card']] + ' '
    if r['k'] == 'O': note += 'Its own winded sound, played over the shared opening cue (lead ruling 3 of 11:33 AM). '
    if r['k'] in ('T', 'H'):
        note += 'Tell rule (lead ruling 5 of 11:33 AM, PROPOSAL): where the prop allows it the tell builds and ends on its strongest sound, and the whole tell lasts the tell time'
        if r['slot'] in KITTELL: note += ': kit %s winds up for %s s (ENEMIES-bosses.md line %d); the parts of one tell fill that time together. ' % (r['slot'], KITTELL[r['slot']][0], KITTELL[r['slot']][1])
        else: note += ' on the card. '
    if r['item'] in RULE: note += RULE[r['item']] + ' '
    note += 'PROPOSAL: the slot (' + r['slot'] + ') is my reading of the cue name. Picture: ' + r['pic'] + '.'
    if r['pool'] not in ('-', '', 'own') and r['k'] == 'D':
        note += ' A base layer can be shared with other deaths of the same material (' + r['pool'] + '); the top layer stays its own.'
    add(group='B', event='%s (%s): %s' % (r['card'], r['land'], r['item']), plan_ref=r['ref'],
        when=when.format(s=r['slot']), how_often=often, plan_says_sound='yes `%s`' % r['item'],
        sounds_like=r['desc'] + leave_out(r['desc']), length_s=r['len'], loop=loop, variants=str(var), tier=tier,
        pool='', members='', old_cue='', note=note)
    items_done += 1
for f in sorted(fams):
    recs = fams[f]
    base = re.sub(r'_(LA\d|wood|metal|stone|ice|wet|sand|earth)$', '', f)
    fd = FAM.get(f) or FAM.get(base)
    assert fd, 'no family text for ' + f
    mat = f[len(base) + 1:] if f != base else ''
    like = fd['like'].replace('{m}', mat)
    cards = sorted(set(r['card'] for r in recs))
    add(group='B', event='family %s: %s' % (f, fd['event'].replace('{m}', mat)),
        plan_ref='boss-cards/*.md, the Sounds needed line of each card named in members (%d cards)' % len(cards),
        when=fd['when'], how_often=fd['often'], plan_says_sound='yes ' + '; '.join('`%s`' % r['item'] for r in recs[:3]) + (' and the rest in members' if len(recs) > 3 else ''),
        sounds_like=like + leave_out(like), length_s=fd['len'], loop=fd['loop'], variants=fd['var'], tier=fd['tier'],
        pool='', members='; '.join('%s (%s, %s)' % (r['item'], r['card'], r['land']) for r in recs), old_cue=fd.get('old', ''),
        note='kind shared, family row: ' + fd['why'] + ' Pitch and loudness varied in code. PROPOSAL: members sorted by script rule from my reading of each cue name; the lead can move one out.')
    items_done += len(recs)
items_done += sum(len(v) for v in FL_ITEMS.values())

body_part = rows; rows = []
lord_by_card = {(r['land'], r['card_name']): r for r in lord.values()}
ELITES = ['Ironclad Captain (LA1, EN3-1)', 'Houndmaster (LA1, EN3-2)', 'Alpha Dire Wolf (LA2, EN22-1)', 'Elder Briar Witch (LA2, EN22-2)', 'Bile-Belly Troll (LA3, EN23-1)', 'Coven Mire-Witch (LA3, EN23-2)', 'Obsidian Scarab-Guard (LA4, EN24-1)', 'Sun-Priestess (LA4, EN24-2)', 'Frost Giant Jarl (LA5, EN25-1)', 'Blizzard Caller (LA5, EN25-2)', 'Dread Champion (LA6, EN26-1)', 'Brimstone Warlock (LA6, EN26-2)', 'Huntsman of the Glade (LA7, to be drawn)', 'Armillary Countess (LA7, to be drawn)', 'Judicator of the Gate (LA8, to be drawn)', 'Chime Caller (LA8, to be drawn)']
SUBS['{ELITES}'] = '; '.join(ELITES)
SUBS['{ADDS}'] = 'Gargoyle Hounds; Briar Thralls; Bog Drowned; Frost Draugr; Ash Thralls; Redcap Cutthroats'
SUBS['{RALLY}'] = 'Shield-Wall Rally (Ironclad Captain); Drowned Toll (Coven Mire-Witch); Solar Standard (Sun-Priestess); Harmonic Cadence (Chime Caller)'
SUBS['{LANDS}'] = 'LA1 Borderland Keep; LA2 Blackwood Weald; LA3 Blighted Mire; LA4 Scorched Wastes; LA5 Frostpeak Pass; LA6 Ashen Citadel; LA7 Gloaming Glade; LA8 Highdawn Terrace'
SUBS['{WALLS}'] = 'LA1 sharpened stakes and torn banners; LA2 black thorn hedge; LA3 rotten pilings in mist; LA4 whirling sand; LA5 ice shards; LA6 iron spikes with embers; LA7 toadstools and bluebells; LA8 gold inlay ring of light'
land_of = {c: l for l, c, g, s, h in coverage}
CARDTXT = {}; CARDRANGE = {}
_byfile = {}
for _r in lord.values(): _byfile.setdefault(_r['file'], []).append(_r)
for _f, _rs in _byfile.items():
    _L = open(CARDS + _f).read().split('\n'); CARDTXT[_f] = _L
    _rs.sort(key=lambda r: int(r['card_heading_place'].split()[-1]))
    for _k, _r in enumerate(_rs):
        _a = int(_r['card_heading_place'].split()[-1]); _b = int(_rs[_k + 1]['card_heading_place'].split()[-1]) if _k + 1 < len(_rs) else len(_L) + 1
        CARDRANGE[_r['card_name']] = (_f, _a, _b)
def card_line(card, pat):
    f, a, b = CARDRANGE[card]
    for i in range(a, b):
        if re.search(pat, CARDTXT[f][i - 1]): return i, CARDTXT[f][i - 1]
    raise AssertionError((card, pat))
ECLASS = {}
for line in open(os.path.join(HERE, 'src', 'entry_class.txt')):
    land, card, cls, words = line.rstrip('\n').split('|')
    i, t = card_line(card, r'^\s*-\s*\**Entry')
    assert words in t and land_of[card] == land and cls in ('wall', 'above', 'ground', 'own'), (card, words)
    ECLASS[card] = (cls, i, words)
assert set(ECLASS) == set(land_of)
# attack names of each card's pose table -> kit code (lands whose cards have the table)
ANAME = {}
for card, (f, a, b) in CARDRANGE.items():
    for i in range(a, b):
        m = re.match(r'\|\s*([^|]+?)\s*\|\s*(Bo[1-4]|[BMSWRG][1-4])\s*\|', CARDTXT[f][i - 1])
        if m: ANAME.setdefault(card, {}).setdefault(m.group(2), []).append(re.sub(r'\s*\(.*?\)\s*$', '', m.group(1)).strip())
# Flinch lines that name a sound (lead ruling 5 of 11:51 AM)
FLAYER = {}; FNEW = []
for line in open(os.path.join(HERE, 'src', 'flinch_named.txt')):
    if line.startswith('#') or not line.strip(): continue
    land, card, words, what, like = line.rstrip('\n').split('|')
    i, t = card_line(card, r'\bFlinch\b')
    assert words in t and land_of[card] == land, (card, words)
    if what.startswith('layer:'): FLAYER[card] = (what[6:], i, words)
    else: FNEW.append((land, card, i, words, like))
allcards = set(land_of)
assert sorted(sum(FMAT.values(), [])) == sorted(allcards), set(sum(FMAT.values(), [])) ^ allcards
for m in 'FSM':
    SUBS['{FLINCH_%s}' % m] = '; '.join(['%s (%s, %s)' % (r['item'], r['card'], r['land']) for r in FL_ITEMS[m]] +
                                        ['%s (%s)%s' % (c, land_of[c], (' with %s layered (Flinch line %d)' % FLAYER[c][:2]) if c in FLAYER else '') for c in FMAT[m]])
# entry props (lead ruling 6): a prop on the Entry line that is already on the Sounds needed line
props = {}; props_left_out = []
# ---- the four checkers' slots.tsv files (they read the 72 cards whole) ----
CHECKERS = ['la1_la2_boss_sound_checker', 'la3_la4_boss_sound_checker', 'la5_la6_boss_sound_checker', 'la7_la8_boss_sound_checker']
SLOTS = []; slots_files = {}
for ck in CHECKERS:
    fn = '/home/user/workspace/dk_decisions/round7/%s/slots.tsv' % ck
    if not os.path.exists(fn): continue
    rr = list(csv.DictReader(open(fn), delimiter='\t', quoting=csv.QUOTE_NONE))
    slots_files[ck] = len(rr)
    for r in rr:
        r['checker'] = ck; SLOTS.append(r)
TELLISH = lambda w: bool(re.match(r'(the |both |each )?(tell|tells|warning)\b', w.strip().lower()))
SL_BY_EVENT = {r['event']: r for r in SLOTS if not r['event'].startswith(('GAP', 'family '))}
props_stated_at_entry = []; props_tell_in = []
NOT_TELL = set()   # (card, item) a checker moved off a tell: it goes back into the entry row
IS_TELL = set()    # (card, item) a checker moved onto a tell
for line in open(os.path.join(HERE, 'src', 'entry_props.txt')):
    land, card, eline, item, keyn, words = line.rstrip('\n').split('|')
    rec = REC[(card, item)]
    info = lord_by_card[(land, card)]
    pl = open(CARDS + info['file']).read().split('\n')[int(eline) - 1]
    assert 'ntry' in pl and words in pl, (card, words)
    tell = rec['k'] in ('T', 'H', 'S') or rec['is_sig']
    _was = tell
    _sl = SL_BY_EVENT.get('%s (%s): %s' % (card, land, item))
    if _sl and _sl['right_when'].strip():
        _w = re.sub(r'not (the|a|on the) [^;,.]*tell[^;,.]*', '', _sl['right_when'].lower())
        tell = TELLISH(_sl['right_when']) or 'signature' in _w or bool(re.search(r'\btells?\b', _w))
        if tell and 'entry key' in _w: props_stated_at_entry.append('%s (%s): %s' % (card, land, item))
    for _r in SLOTS:   # a member the checker took out of a family onto a tell
        if _r['event'].startswith('family ') and (re.search(r'[Mm]ember `%s`' % re.escape(item), _r['reason']) or (_r.get('member') or '').strip() == item) and _r['verdict'] != 'ok' and _r['card_file'].split('/')[-1][:3] == land and _r['right_when'].strip():
            tell = TELLISH(_r['right_when'])
    if tell: props_tell_in.append('%s (%s): %s' % (card, land, item))
    props.setdefault(card, []).append('%s at entry key %s (line %s)' % (item, keyn, eline))
def _flight(c):
    return [it for (cc, it), rec in REC.items() if cc == c and rec['k'] == 'M' and re.search(r'wing|drone', it.lower()) and not any(p.startswith(it + ' at entry') for p in props.get(c, []))]
def _ent(l, c, tag=''):
    extra = list(props.get(c, []))
    if ECLASS[c][0] == 'above': extra = ['its flight sound %s over the take' % it for it in _flight(c)] + extra
    if c in ENTRY_OWN: extra.append('an entry row of its own')
    return '%s (%s)%s%s' % (c, l, tag, (' with ' + ' and '.join(extra)) if extra else '')
_noent = [(l, c) for l, c, g, s, h in coverage if not h['entry']]
ENTRY_OWN = {
 'Hollow Sentinel': ('folded crown and rooted knees; hands peel out and spread; sockets lift as the cavity opens.',
   'the entry keys: the hands peel out and spread, and the cavity opens', 'A slow creak of old green wood as two great wooden hands peel out and spread, roots pulling free of soil under it, ending as a hollow in the trunk opens.', '1.0',
   'Length 1.0 s is the entry time of a boss (the when cell of the entry row).'),
 'Giant Snow Stalker': ('Drops into a wide four-paw braking crouch, snow spraying ahead',
   'entry key 2: it drops into a wide four-paw braking crouch and snow sprays ahead. Nothing plays on the bound of key 1', 'Four big paws brake hard in deep snow, one soft crunch and a short hiss of thrown snow. No growl.', '0.5',
   'Nothing plays on the bound: the card says `Bounds silently` (key 1), and the silence before the crouch is its character. No growl: the card names no voice at entry. Length is about half a second, as ruled.'),
}
for _c, _v in ENTRY_OWN.items():
    assert _v[0] in card_line(_c, r'^\s*-\s*\**Entry')[1] and ECLASS[_c][0] == 'own', _c
SUBS['{NOENTRY}'] = '; '.join([_ent(l, c) for l, c in _noent if ECLASS[c][0] == 'wall'] + [_ent(l, c, ' [its own]') for l, c in _noent if ECLASS[c][0] == 'own'])
SUBS['{ENTRY_ABOVE}'] = '; '.join(_ent(l, c) for l, c in _noent if ECLASS[c][0] == 'above')
SUBS['{ENTRY_GROUND}'] = '; '.join(_ent(l, c) for l, c in _noent if ECLASS[c][0] == 'ground' and l != 'LA3')
SUBS['{ENTRY_GROUND3}'] = '; '.join(_ent(l, c) for l, c in _noent if ECLASS[c][0] == 'ground' and l == 'LA3')
SUBS['{WALLTAKES}'] = str(len(set(l for l, c in _noent if ECLASS[c][0] == 'wall')))
entry_classes = {}
for l, c, g, s, h in coverage: entry_classes.setdefault(ECLASS[c][0], []).append('%s (%s)' % (c, l))
entry_own_silent = ['%s (%s)' % (c, l) for l, c in _noent if ECLASS[c][0] == 'own' and c not in props]
assert all(c in dict((cc, 1) for ll, cc in _noent) or land_of[c] == 'LA4' for c in props), 'a prop on a card with an entry item outside land 4'
hand('rows_L_shared.txt', 'L')
elites()
hand('rows_L_special.txt', 'L')
hand('rows_Bframe.txt', 'B')
rows.extend(body_part)
gaps(lord_by_card)
n_open = openings(lord_by_card)
for _c, (_words, _when, _like, _len, _extra) in ENTRY_OWN.items():
    _land = land_of[_c]; _info = lord_by_card[(_land, _c)]; _i = card_line(_c, r'^\s*-\s*\**Entry')[0]
    add(group='B', event='%s (%s): entry, its own sound (added row)' % (_c, _land),
        plan_ref='boss-cards/%s line %d, card %s, Entry' % (_info['file'], _i, _c),
        when=_when, how_often='per run', plan_says_sound='no',
        sounds_like=_like + leave_out(_like), length_s=_len, loop='one-shot', variants='1', tier='should', pool='', members='', old_cue='',
        note='kind own. Added row (lead ruling 4 of 12:08 PM, PROPOSAL until Brandon reads SOUND.md): the card steps into the ring by its own way, no shared take of the entry cue plays for it, and no item of its Sounds needed line (%s) is drawn on its Entry line, so its entry gets one row of its own, written from the Entry line: `%s`. %s Played once, at the level of a body sound. There is no hit on entry (ENEMIES-bosses.md line 60), so it must not sound like an attack.' % (_info['sounds_needed_place'], _words, _extra))
for land, card, i, words, like in FNEW:
    info = lord_by_card[(land, card)]
    add(group='B', event='%s (%s): flinch, the sound its Flinch pose names (added row)' % (card, land),
        plan_ref='boss-cards/%s line %d, card %s, Flinch' % (info['file'], i, card),
        when='a flinch of this body (0.18 s), over the shared flinch sound; not on every flinch', how_often='per second', plan_says_sound='yes `%s`' % words,
        sounds_like=like + leave_out(like), length_s='0.3', loop='one-shot', variants='2', tier='should', pool='', members='', old_cue='',
        note='kind own. Added row (lead ruling 5 of 11:51 AM, PROPOSAL until Brandon reads SOUND.md): the Flinch pose of the card names this sound and no item of its Sounds needed line (%s) is that prop. It plays over the shared flinch sound of its material and not on every flinch: the build sets the shortest gap between two of them and tunes it at the play stop. Length and takes as the flinch rows of land 4.' % info['sounds_needed_place'])
has_open = set(c for (c, it), r in REC.items() if r['k'] == 'O')
for line in open(os.path.join(HERE, 'src', 'gap_openings.txt')): has_open.add(line.split('|')[1])
assert has_open == allcards, allcards - has_open

# ---- number rows, fill shares_cue_with from pools ----
# ---- apply the checkers' findings ----
def cutreason(t, n=380):
    t = t.strip()
    if len(t) > n:
        t = t[:n].rsplit(' ', 1)[0]
        if t.count('`') % 2: t = t[:t.rindex('`')].rstrip()
        t = t.rstrip(' ,;:(') + ' (cut; whole text in the checker file)'
    return t
def flen(x):
    m = re.match(r'\s*([0-9]+(\.[0-9]+)?)', x or '')
    return m.group(1) if m else None
def with_tail(like):
    like = like.strip()
    return like if re.search(r'No (voice|words), no music\.$', like) else like + leave_out(like)
def gaptier(w):
    w2 = re.sub(r'not (the|a|on the) [^;,.]*tell[^;,.]*', '', w.lower())
    return 'must' if (re.search(r'\btells?\b|\bwarning\b', w2) or 'signature' in w2) else 'should'
def retier(old_tier, old_when, new_when, event):
    if 'death' in event: return 'must'
    if TELLISH(new_when) or 'signature' in new_when.lower(): return 'must'
    if old_when.startswith('warning (tell)'): return 'should'
    return old_tier
by_event = {r['event']: r for r in rows}
applied = {}
def bump(k): applied[k] = applied.get(k, 0) + 1
unmatched = []; gap_names = {}
for sl in SLOTS:
    ck = sl['checker']; ev = sl['event']; verdict = sl['verdict'].strip()
    land = sl['card_file'].split('/')[-1][:3]; fname = sl['card_file'].split('/')[-1]
    where = 'card lines %s of boss-cards/%s (KB and BH lines are the checker\'s marks for ENEMIES-bosses.md and ENEMIES-behaviours.md)' % (sl['card_line'], fname)
    rw = sl['right_when'].strip(); rl = sl['right_sounds_like'].strip(); rn = flen(sl['right_length_s'])
    if ev.startswith('GAP'):
        card = re.sub(r' \(LA\d\)$', '', ev.split(':', 1)[1].strip())
        if (land, card) not in lord_by_card: unmatched.append(ev + ' | ' + rw[:50]); continue
        short = re.split(r'[:;,(]', rw)[0].strip()[:70] or 'moment'
        name = '%s (%s): %s (added row, checker)' % (card, land, short)
        gap_names[name] = gap_names.get(name, 0) + 1
        if gap_names[name] > 1: name = name.replace(' (added row, checker)', ' %d (added row, checker)' % gap_names[name])
        loop = 'loop' if re.search(r'made to loop|\bloops?\b', rl + ' ' + rw) else 'one-shot'
        nonew = bool(re.match(r'PROPOSAL: no new sound', rl))
        if nonew: rl = 'No new sound is made for this moment: ' + re.sub(r'^PROPOSAL: no new sound[;,.]?\s*', '', rl)
        if not rl: rl = 'No new sound is made for this moment: the take of the family row named in the note is played.'; nonew = True
        add(group='B', event=name, plan_ref='boss-cards/%s line %s, card %s (found by %s)' % (fname, sl['card_line'], card, ck),
            when=rw, how_often='per second' if loop == 'loop' else 'per minute', plan_says_sound='no', sounds_like=with_tail(rl), length_s=rn or '1.0', loop=loop, variants='1',
            tier=gaptier(rw), pool='', members='', old_cue='',
            note='kind own. Added row: a moment of the card with no item on its Sounds needed line, found by %s reading the whole card (PROPOSAL). Tier by lead ruling 3 of 11:51 AM: a tell is must, a signature moment the card names is must, every other added moment is should. %s' % (ck, cutreason(sl['reason'])))
        fm = [f for f in re.findall(r'family ([A-Za-z0-9_]+)', sl['reason']) if any(e.startswith('family %s:' % f) for e in by_event)]
        fm2 = [f for f in re.findall(r'family (?:take of |row )?([A-Za-z0-9_]+)', sl['right_sounds_like'] + ' ' + sl['reason']) if any(e.startswith('family %s:' % f) for e in by_event)]
        if (fm and 'PROPOSAL' in sl['reason']) or (nonew and fm2):
            fam_name = (fm or fm2)[-1]
            rows[-1]['share_event'] = [e for e in by_event if e.startswith('family %s:' % fam_name)][0]
            rows[-1]['note'] += ' Reuses the take of family row %s (lead ruling 3 of 11:51 AM: a gap row that can reuse a family row reuses it): no new sound, no take counted (see shares_cue_with).' % fam_name
            rows[-1]['variants'] = '1'
            bump('gap rows that reuse a family row')
        elif nonew:
            rows[-1]['note'] += ' Reuses the take of another sound, as the checker says in sounds_like: no new sound, no take counted.'
            bump('gap rows that reuse another take (no new sound)')
        bump('gap rows added'); continue
    if ev.startswith('family '):
        r = by_event.get(ev)
        m = re.search(r'[Mm]ember `([^`]+)`', sl['reason'])
        item = (sl.get('member') or '').strip() or (m.group(1) if m else '')
        if not r and item:
            _hit = [x for x in rows if x['members'] and any(y.startswith(item + ' (') and y.endswith(', %s)' % land) for y in x['members'].split('; '))]
            if len(_hit) == 1: r = _hit[0]
        if not r or not item: unmatched.append(ev + ' | ' + sl['reason'][:50]); continue
        mem = [x for x in r['members'].split('; ') if x.startswith(item + ' (') and x.endswith(', %s)' % land)]
        if len(mem) != 1: unmatched.append(ev + ' | member ' + item); continue
        card = mem[0][len(item) + 2:].rsplit(', ', 1)[0]
        if verdict == 'ok':
            if rw: r['note'] += ' Checker %s on member %s (%s, verdict ok): %s' % (ck, item, card, cutreason(rw, 220))
            bump('family members ok'); continue
        if rl:   # the checker gives it words of its own: it leaves the family
            r['members'] = '; '.join(x for x in r['members'].split('; ') if x != mem[0])
            rec = REC[(card, item)]
            add(group='B', event='%s (%s): %s' % (card, land, item), plan_ref=rec['ref'], when=rw or r['when'], how_often=r['how_often'],
                plan_says_sound='yes `%s`' % item, sounds_like=with_tail(rl), length_s=rn or r['length_s'], loop=r['loop'], variants=r['variants'],
                tier=retier(r['tier'], '', rw or r['when'], ''), pool='', members='', old_cue='',
                note='kind own: taken out of family row %s after %s read the whole card (verdict %s; %s): the family words do not fit this body. %s' % (ev.split(':')[0], ck, verdict, where, cutreason(sl['reason'])))
            if rw and TELLISH(rw): IS_TELL.add((card, item))
            bump('family members moved to a row of their own')
        else:
            r['note'] += ' Checker %s on member %s (%s, verdict %s): %s' % (ck, item, card, verdict, cutreason((('plays at: ' + rw + '. ') if rw else '') + (('length ' + sl['right_length_s'].strip() + '. ') if sl['right_length_s'].strip() else '') + sl['reason'], 300))
            bump('family members kept with a checker note')
        continue
    r = by_event.get(ev)
    if not r: unmatched.append(ev); continue
    if verdict == 'ok':
        r['note'] = r['note'].replace('PROPOSAL: the slot (', 'Slot checked against the whole card by %s, verdict ok. First reading of the slot (' % ck).replace(') is my reading of the cue name.', ').')
        if 'Slot checked' not in r['note']: r['note'] += ' Checked against the whole card by %s, verdict ok.' % ck
        if rw: r['note'] += ' The checker adds: ' + cutreason(rw, 220)
        bump('own rows ok'); continue
    old_when = r['when']
    if rw: r['when'] = rw; r['tier'] = retier(r['tier'], old_when, rw, ev)
    _item = ev.split(': ', 1)[1] if ': ' in ev else ''
    _horn = RULE.get(_item, '').startswith('Horn rule')
    if rl and _horn:   # a sentence that says long and low together is cut from a small horn's description
        rl = ' '.join(x for x in re.split(r'(?<=[.])\s+', rl) if not (re.search(r'\blow\b', x) and re.search(r'\blong\b', x)))
    if rl and _horn and re.search(r'\blow\b', rl) and re.search(r'\blong\b', rl):
        r['note'] += ' The checker\'s rewording is not taken: it has the words long and low in one description, which the horn rule keeps for the war horn alone.'
        bump('own rows: rewording not taken (horn rule)')
    elif rl:
        r['sounds_like'] = with_tail(rl)
        if RULE.get(_item, '').startswith('Drum rule') and re.search(r'horn', rl):
            r['note'] = r['note'].replace(RULE[_item], RULE['herald_horn_call'] + ' The checker read the card: this cue is horn pulses, not a drum.')
    if rn: r['length_s'] = rn
    if re.search(r'made to loop', rl) or re.match(r'(a |the )?loop\b', rw.lower()): r['loop'] = 'loop'
    r['note'] = r['note'].replace('PROPOSAL: the slot (', 'First reading of the slot (').replace(') is my reading of the cue name.', '), now corrected.')
    r['note'] += ' Corrected after %s read the whole card (verdict %s; %s): %s' % (ck, verdict, where, cutreason(sl['reason']))
    for part in verdict.split('+'): bump('own rows: ' + part)
    bump('own rows changed')
# ---- lead rulings of 11:59 AM on three points the la1_la2 checker left open ----
L1159 = json.load(open(os.path.join(HERE, 'src', 'lead_1159.json'))); lead_1159_applied = []
for ev, d in L1159.items():
    hit = [r for r in rows if r['event'] == ev]
    assert len(hit) == 1, ev
    for k in ('when', 'sounds_like', 'length_s', 'tier', 'variants'):
        if k in d: hit[0][k] = d[k]
    hit[0]['note'] += d['note']
    if 'drop' in d:
        n0 = len(rows); rows = [r for r in rows if r['event'] != d['drop']]
        assert len(rows) == n0 - 1, d['drop']
    lead_1159_applied.append(ev)
# ---- the checkers' own counts, land by land, from their slots.tsv (for the writer) ----
ck_land = {}; ck_total = {}
for sl in SLOTS:
    land = sl['card_file'].split('/')[-1][:3]
    d = ck_land.setdefault(land, {'checker': sl['checker'], 'slots rows': 0, 'reader rows checked': 0, 'ok': 0, 'not ok': 0, 'move': 0, 'reword': 0, 'length': 0, 'gap': 0})
    d['slots rows'] += 1
    v = sl['verdict'].strip()
    if sl['event'].startswith('GAP') or v == 'gap': d['gap'] += 1; continue
    d['reader rows checked'] += 1
    if v == 'ok': d['ok'] += 1
    else:
        d['not ok'] += 1
        for part in v.split('+'): d[part] = d.get(part, 0) + 1
for land, d in ck_land.items():
    for k, v in d.items():
        if k != 'checker': ck_total[k] = ck_total.get(k, 0) + v
ck_total['cards read whole'] = 72 if len(ck_land) == 8 else 9 * len(ck_land)
# ---- deaths: 1.0 s for all 72 (lead ruling 1 of 11:51 AM) ----
n_death_set = 0
for r in rows:
    if r['group'] == 'B' and r['note'].startswith('kind own') and (': death (added row)' in r['event'] or r['when'].lower().startswith('the body dies')):
        if float(r['length_s']) != 1.0:
            r['length_s'] = '1.0'; n_death_set += 1
            r['note'] += ' Length set to 1.0 s by lead ruling 1 of 11:51 AM (ENEMIES-bosses.md line 231: the fall and fade take 1.0 s); what rings on after it belongs to the one shared layer under every boss death.'
# ---- kit family rows (lead ruling 6 of 11:51 AM): an inherited attack sounds as the kit says where the card names no sound ----
ROLECODE = {'Breaker': 'B', 'Marksman': 'M', 'Bombardier': 'Bo', 'Skylord': 'S', 'Warlord': 'W', 'Runner': 'R'}
def kit_codes(card, land):
    role = lord_by_card[(land, card)]['role_or_behaviour']
    if role in ROLECODE: return [ROLECODE[role] + str(n) for n in (1, 2, 3, 4)]
    if 'Swarmer' in role: return ['G1', 'Hook']
    if 'Pack Flanker' in role: return ['G2', 'Cut-in']
    if 'Charger' in role: return ['G3', 'Ram']
    if 'Heavy' in role: return ['G4', 'Shield Shove']
    raise AssertionError(role)
INHPAT = {'Hook': r'\bHook\b', 'Cut-in': r'Cut-in', 'Ram': r'\bRam\b', 'Shield Shove': r'Shove'}
FAMCODE = {'crank': ['M1'], 'fuse_hiss': ['Bo1', 'Bo2', 'Bo3'], 'pant3': ['G2'], 'pounce_snarl3': ['G2'], 'small_blade_draw': ['R2']}
def says(w, card, code):
    if code in INHPAT: return bool(re.search(INHPAT[code], w))
    if re.search(r'\b%s\b' % code, w): return True
    return any(n and n in w for n in ANAME.get(card, {}).get(code, []))
def is_tellwhen(w):
    w2 = re.sub(r'not (the|a|on the) [^;,.]*tell[^;,.]*', '', w.lower())
    return bool(re.search(r'\btells?\b|\bwarning\b', w2))
def has_tell(card, land, code):
    key = '%s (%s): ' % (card, land)
    for r in rows:
        if r['event'].startswith(key) and is_tellwhen(r['when']) and says(r['when'], card, code): return True
        if r['event'].startswith('family ') and r['members']:
            fam_name = r['event'].split(':')[0][7:]
            if any(m.endswith('(%s, %s)' % (card, land)) for m in r['members'].split('; ')):
                if code in FAMCODE.get(fam_name, []) or (is_tellwhen(r['when']) and says(r['when'], card, code)): return True
    return False
kit_rows = {}; kit_members = {}; kit_layered = []; kit_own_base = {}
for line in open(os.path.join(HERE, 'src', 'kit_tells.txt')):
    if line.startswith('#') or not line.strip(): continue
    code, kname, kfile, kline, words, like, var, extra = line.rstrip('\n').split('|')
    assert words in open('/tmp/lead_cite/tree/game-plan/' + kfile).read().split('\n')[int(kline) - 1], code
    mem = []
    for l, c, g, sg, h in coverage:
        if code not in kit_codes(c, l): continue
        if code == 'W4' and any(r['event'].startswith('%s (%s): ' % (c, l)) and 'ENEMIES-bosses.md line 522' in r['note'] and 'UNKNOWN whether the march itself sounds' in r['note'] for r in rows):
            mem.append('%s (%s) under its own W4 row' % (c, l)); kit_layered.append('%s (%s)' % (c, l)); continue   # lead ruling 6: the march sounds with the drum
        if has_tell(c, l, code): continue
        if code in ('S4', 'B4') and has_tell(c, l, code[0] + '1'):   # lines 465 and 292: as S1, twice; as B1, then a second snort
            mem.append('%s (%s) with its own %s1 tell' % (c, l, code[0])); kit_own_base.setdefault(code, []).append(c); continue
        mem.append('%s (%s)' % (c, l))
    kit_members[code] = mem
    if not mem: continue
    secs = {'M2': '0.2', 'Hook': '0.9', 'Cut-in': '0.9', 'Shield Shove': '0.9', 'Ram': '1.0'}.get(code) or KITTELL[code][0]
    add(group='B', event='kit %s %s: the tell sounds as the kit says (family row)' % (code, kname),
        plan_ref='%s line %s, card %s, Tell' % (kfile, kline, kname),
        when=('tell of the inherited %s on every member card' % kname.replace(' (inherited)', '')) if code in INHPAT else
             ('tell of %s %s and strike of %s %s on every member card: as %s1, played once for each of the two lanes' % (code, kname, code, kname, code[0])) if code in ('S4', 'B4') else
             ('tell of %s %s on every member card, running into the release (strike of %s) that the kit line names with it' % (code, kname, code)) if code in ('S2', 'R1') else
             ('tell of %s %s on every member card' % (code, kname)), how_often='per minute',
        plan_says_sound='yes `%s`' % words, sounds_like=like + leave_out(like), length_s=secs, loop='one-shot', variants=var, tier='must',
        pool='', members='; '.join(mem), old_cue='',
        note='kind shared, family row (lead ruling 6 of 11:51 AM, PROPOSAL until Brandon reads SOUND.md): an attack that a card inherits from its kit sounds as the kit says where the card names no sound of its own, and one family row serves every card of that kit. Members by script: the cards of this kit with no row, own, family or checker-found, on the tell of this attack (a card with a tell of its own keeps it: lead ruling 5 of 11:33 AM). Tier must: a tell is the floor. Pitch and loudness varied in code for each body. ' + extra)
    kit_rows[code] = rows[-1]
for _c4 in ('S4', 'B4'):
    if _c4 not in kit_rows: continue
    _b = _c4[0] + '1'; _all_own = len(kit_own_base.get(_c4, [])) == len(kit_members[_c4])
    if _all_own or _b in kit_rows:
        if _b in kit_rows: kit_rows[_c4]['share_event'] = kit_rows[_b]['event']
        kit_rows[_c4]['note'] += ' The kit says as %s: each member plays the %s tell and run it already has (its own, named after it in members, or the kit %s row), once for each lane, the second time harder in code: no new sound, no take counted.' % (_b, _b, _b)
# ---- the key words the coverage checker matches on (mail of sound_plan_writer, 12:03 PM): `tell of` + kit code ----
tell_keyed = 0
for r in rows:
    if r['group'] != 'B': continue
    w = r['when']; w2 = re.sub(r'not (the|a|on the) [^;,.]*tell[^;,.]*', '', w)
    if not re.search(r'\btells?\b', w2, re.I) or re.search(r'warning|tell of|helpers are called', w2, re.I): continue
    if re.search(r'are the tell\)|before the [\d.]+ s tell ends|at the end of the [\d.]+ s tell|starts its full tell|Dread form look', w): continue
    codes = []
    for m in re.finditer(r'inherited Giant (Hook|Cut-in|Ram|Shield Shove)|\b(Bo[1-4]|[BMSWRG][1-4])\b', w2):
        c = ('the inherited Giant ' + m.group(1)) if m.group(1) else m.group(2)
        if c not in codes: codes.append(c)
    if not codes: continue
    r['when'] = w + '; in short: ' + ' and '.join('tell of ' + c for c in codes)
    tell_keyed += 1
# ---- shared strike rows by kind of blow (lead ruling 1 of 12:08 PM) ----
STRIKEW = re.compile(r'strike|landing|release|travel|hit of|ground effect', re.I)
def _serves(r, card, land, code, name):
    w = r['when']
    if not (re.search(r'\b%s\b' % re.escape(code), w) or (name and name in w)): return False
    if r['event'].startswith('%s (%s): ' % (card, land)): return True
    return any(m.endswith('(%s, %s)' % (card, land)) or m.startswith('%s (%s)' % (card, land)) for m in r['members'].split('; '))
ATT = []
for _a in csv.DictReader(open(os.path.join(HERE, 'src', 'boss_attacks_list.tsv')), delimiter='\t', quoting=csv.QUOTE_NONE):
    ATT.append(re.match(r'(.+) \((LA\d)\): attack (.+) \(kit (\w+)\)', _a['attack']).groups())
assert len(ATT) == 192 and all(land_of[c] == l for c, l, n, k in ATT)
no_strike = [(c, l, n, k) for c, l, n, k in ATT if not any(_serves(r, c, l, k, n) and STRIKEW.search(r['when']) for r in rows)]
KITNAME = {}; KINDS = []
for line in open(os.path.join(HERE, 'src', 'kit_strikes.txt')):
    if line.startswith('#') or not line.strip(): continue
    kind, codes, what, like, secs, why = line.rstrip('\n').split('|')
    cl = [x.split(':') for x in codes.split(',')]
    for code, ln, nm in cl: KITNAME[code] = nm
    KINDS.append((kind, cl, what, like, secs, why))
KITNAME.update({'B4': 'Twin Charge', 'S4': 'Cross Swoop', 'W1': 'Call to Arms', 'W4': 'Muster Line', 'S3': 'Rookery Call'})
strike_report = {'attack rows with no strike row before': len(no_strike), 'kinds named from the kit': len(KINDS), 'kind rows added': 0, 'served by a kind row': 0, 'served by the B1 or S1 strike (B4, S4)': 0, 'helper calls (W1, W4, S3)': 0, 'left': [], 'takes added': 0, 'seconds added': 0.0, 'kinds with no member (no row)': []}
_served = set()
for kind, cl, what, like, secs, why in KINDS:
    codes = [c for c, ln, nm in cl]
    mem = ['%s (%s) for %s %s' % (c, l, k, n) for c, l, n, k in no_strike if k in codes]
    if not mem: strike_report['kinds with no member (no row)'].append(kind); continue
    for x in no_strike:
        if x[3] in codes: _served.add(x)
    add(group='B', event='kit strike %s: %s (shared strike row)' % (kind, what),
        plan_ref='ENEMIES-bosses.md ' + ', '.join('line %s (card %s %s, Strike)' % (ln, c, nm) for c, ln, nm in cl),
        when=' and '.join('strike of %s %s' % (c, nm) for c, ln, nm in cl) + ' on every member card: ' + what, how_often='per minute', plan_says_sound='no',
        sounds_like=like + leave_out(like), length_s=secs, loop='one-shot', variants='2', tier='should', pool='', members='; '.join(mem), old_cue='',
        note='kind shared, family row (lead ruling 1 of 12:08 PM, PROPOSAL until Brandon reads SOUND.md): one shared strike row for each kind of blow the kit has, written from the Strike lines of the kit cards; the kit names no strike sound, so the words are mine. Members by script: each kit attack of a boss card with no strike, landing, release or travel row of its own (an attack with its own strike row keeps it and takes nothing from this row). Tier should, 2 takes. Length: ' + why + '. Pitch and loudness varied in code for each body.')
    strike_report['kind rows added'] += 1; strike_report['takes added'] += 2; strike_report['seconds added'] += 2 * float(secs)
for code, base in (('B4', 'B1'), ('S4', 'S1')):
    mem = ['%s (%s) for %s %s' % (c, l, k, n) for c, l, n, k in no_strike if k == code]
    if not mem: continue
    for x in no_strike:
        if x[3] == code: _served.add(x); strike_report['served by the B1 or S1 strike (B4, S4)'] += 1
    add(group='B', event='kit strike %s %s: the strike of %s, once for each lane (no new sound)' % (code, KITNAME[code], base),
        plan_ref='ENEMIES-bosses.md line %s (card %s %s, Strike)' % ({'B4': 294, 'S4': 467}[code], code, KITNAME[code]),
        when='strike of %s %s on every member card: the strike of %s that the member already has, played once for each of the two lanes' % (code, KITNAME[code], base), how_often='per minute', plan_says_sound='no',
        sounds_like='No new sound is made for this moment: the %s strike sound of the member (its own row, or the shared strike row of its kind) is played for each of the two runs.' % base + leave_out(''),
        length_s={'B4': '1.0', 'S4': '1.2'}[code], loop='one-shot', variants='1', tier='should', pool='', members='; '.join(mem), old_cue='',
        note='kind shared, family row (lead ruling 1 of 12:08 PM): %s takes the strike of %s as it takes its tell: no new sound, no take counted.' % (code, base))
_h = [(c, l, n, k) for c, l, n, k in no_strike if k in ('W1', 'W4', 'S3')]
if _h:
    for x in _h: _served.add(x)
    strike_report['helper calls (W1, W4, S3)'] = len(_h)
    add(group='B', event='kit strike W1, W4 and S3: an attack that calls helpers has no strike sound (no new sound)',
        plan_ref='ENEMIES-bosses.md line 492 (card W1 Call to Arms, Strike), line 524 (card W4 Muster Line, Strike), line 455 (card S3 Rookery Call, Strike)',
        when='strike of W1 Call to Arms, strike of W4 Muster Line and strike of S3 Rookery Call on every member card: no sound is played for the strike itself', how_often='per minute', plan_says_sound='no',
        sounds_like='No sound is made for this moment: the bodies that come make their own sounds.' + leave_out(''),
        length_s='1.0', loop='one-shot', variants='1', tier='should', pool='', members='; '.join('%s (%s) for %s %s' % (c, l, k, n) for c, l, n, k in _h), old_cue='',
        note='kind shared, family row (lead ruling 1 of 12:08 PM, PROPOSAL until Brandon reads SOUND.md): no strike row for an attack that only calls helpers (W1, W4 and the S3 calls); the bodies that come make their own sounds. This row is here so that these attacks are not counted as gaps: no new sound, no take counted. The tell of each has its row. STATED for the writer, ENEMIES-bosses.md: W1 line 492 is `No damage`; the W4 row of guards does hurt (line 524, Hit along the row) and its sound is the W4 tell of the card (its own row, or the marching drum of the kit W4 row); the S3 band gives a Graze (line 455) and its sound is the shriek of the S3 tell.')
strike_report['served by a kind row'] = len([x for x in _served if x[3] not in ('B4', 'S4', 'W1', 'W4', 'S3')])
strike_report['left'] = ['%s (%s): %s (kit %s)' % x for x in no_strike if x not in _served]
strike_report['seconds added'] = round(strike_report['seconds added'], 1)
rows = [r for r in rows if not (r['event'].startswith('family ') and not r['members'].strip())]
# an item the checkers put on the opening pose is that card's own opening sound: my added opening row for the card goes
open_dropped = []
OPENPAT = re.compile(r'Opening pose|opening pose|open holds|and the opening')
for r in list(rows):
    if ': opening, its own winded sound (added row)' in r['event']:
        cardkey = r['event'].split(': opening,')[0] + ': '
        other = [x for x in rows if x is not r and x['event'].startswith(cardkey) and x['plan_says_sound'] != 'no' and OPENPAT.search(x['when'])]
        if other:
            rows.remove(r); open_dropped.append('%s <- %s' % (r['event'].split(': opening,')[0], other[0]['event'].split(': ', 1)[1]))
            other[0]['note'] += ' This item is the card\'s own opening sound (it plays over the shared opening cue), so the opening row I had added for the card is removed.'

for i, r in enumerate(rows, 1): r['row'] = i
pools = {}
for r in rows:
    if r.get('pool'): pools.setdefault(r['pool'], []).append(r['row'])
out = []
for r in rows:
    p = r.get('pool')
    r['shares_cue_with'] = ' '.join(str(x) for x in pools.get(p, []) if x != r['row']) if p else ''
    if r.get('share_event'): r['shares_cue_with'] = str([x['row'] for x in rows if x['event'] == r['share_event']][0])
    out.append('\t'.join(clean(str(r[c])) for c in COLS))
open(os.path.join(HERE, 'events.tsv'), 'w').write('\t'.join(COLS) + '\n' + '\n'.join(out) + '\n')
json.dump({'items_total': items_total, 'items_done': items_done,
           'coverage': coverage, 'families': {f: len(v) for f, v in fams.items()},
           'flinch_items': {k: len(v) for k, v in FL_ITEMS.items()}, 'entry_props_used': sum(len(v) for v in props.values()), 'entry_props_matched': sum(1 for _ in open(os.path.join(HERE, 'src', 'entry_props.txt'))),
           'entry_props_that_are_also_tells': props_tell_in, 'entry_classes': entry_classes, 'entry_own_class_with_no_prop': entry_own_silent,
           'flinch_named': {'layered': {c: list(v) for c, v in FLAYER.items()}, 'new_rows': [x[1] for x in FNEW]}, 'kit_members': kit_members, 'kit_layered': kit_layered, 'strikes': strike_report, 'entry_own_rows': sorted(ENTRY_OWN), 'when_cells_given_tell_of_key': tell_keyed, 'deaths_set_to_1s': n_death_set, 'lead_1159_applied': lead_1159_applied, 'kit_rows': {c: r['event'] for c, r in kit_rows.items()}, 'checkers_by_land': ck_land, 'checkers_total': ck_total, 'kit_tell': KITTELL, 'opening_rows_added': n_open,
           'slots_files': slots_files, 'slots_applied': applied, 'slots_unmatched': unmatched, 'opening_rows_dropped': open_dropped},
          open(os.path.join(HERE, 'build_report.json'), 'w'), indent=0)
print('rows', len(rows), 'items', items_done, 'of', items_total, 'families', len(fams))
