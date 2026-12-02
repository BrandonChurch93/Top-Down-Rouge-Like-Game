#!/usr/bin/env python3
"""check_desc.py <folder> <outdir>: checker one, point 7. The descriptions of cues.tsv, all of them, by script.
Rules (CHECK-TASK.md): no description over 450 characters; none names a game, a film, a brand or a living
maker; none asks for spoken words or for music inside a sound effect; every length 0.1 to 30 s; every loop
marked loop and at least 4 s; every sound that carries meaning under section 5.9 has one take.
Writes desc_check.tsv (one row a test) and desc_faults.tsv (one row a sound that breaks a rule).
Checker's own script."""
import sys, os, re, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calc
folder, outdir = sys.argv[1], sys.argv[2]
L = calc.load(folder)
mset = set(m['id'] for m in L['music'])
sfx = [c for c in L['cues'] if c['id'] not in mset]
trk = [c for c in L['cues'] if c['id'] in mset]
tests = []; faults = []
def test(name, found, expected, note=''):
    tests.append((name, str(found), str(expected), 'agree' if str(found) == str(expected) else 'differ', note))
def fault(rule, c, stands, right, weight='fault'):
    faults.append((rule, c['id'], c['group'], c['tier'], c['takes'], c['length_s'], c['loop'], str(stands), str(right), weight))

MAXLEN = 450
# 1 length of the text
lens = [len(c['sounds_like']) for c in sfx]
over = [c for c in sfx if len(c['sounds_like']) > MAXLEN]
test('descriptions over %d characters' % MAXLEN, len(over), 0, 'longest %d, shortest %d' % (max(lens), min(lens)))
for c in over:
    fault('over 450 characters', c, len(c['sounds_like']), 'at most 450')
empty = [c for c in sfx if len(c['sounds_like'].strip()) < 20]
test('descriptions that are empty or under 20 characters', len(empty), 0)
for c in empty:
    fault('no description', c, c['sounds_like'], 'a description')
nonascii = [c for c in sfx if any(ord(ch) > 126 or ord(ch) < 32 for ch in c['sounds_like'])]
test('descriptions with a character outside plain ASCII', len(nonascii), 0, '; '.join(c['id'] for c in nonascii)[:200])
for c in nonascii:
    fault('a character outside plain ASCII in the text given to the generator', c, ''.join(sorted(set(ch for ch in c['sounds_like'] if ord(ch) > 126 or ord(ch) < 32)))[:40], 'plain ASCII', 'note')

# 2 names of games, films, brands, living makers
NAMES = ['Vampire Survivors', 'Brotato', 'Minutes Till Dawn', 'Halls of Torment', 'Survivor.io', 'Survivorio', 'Magic Survival', 'Archero', 'Soulstone',
         'Death Must Die', 'Deep Rock', 'Diablo', 'Zelda', 'Mario', 'Dark Souls', 'Elden Ring', 'Hades', 'Warcraft', 'Skyrim', 'Witcher', 'Minecraft', 'Fortnite',
         'Pokemon', 'Final Fantasy', 'Doom', 'Castlevania', 'Monster Hunter', 'God of War', 'Clash', 'Dusk Knight', 'HoloCure', 'Nova Drift', 'Risk of Rain',
         'Star Wars', 'Lord of the Rings', 'Game of Thrones', 'Jurassic', 'Marvel', 'Disney', 'Pixar', 'Godzilla', 'Harry Potter', 'Hobbit', 'Braveheart',
         'Gladiator', 'Conan', 'Wilhelm', 'Tolkien', 'Mad Max', 'Skywalker', 'Lightsaber', 'Nazgul', 'Balrog', 'Indiana Jones', 'Matrix', 'Transformers',
         'Nintendo', 'Sony', 'PlayStation', 'Xbox', 'Apple', 'iPhone', 'Android', 'Google', 'Roland', 'Moog', 'Yamaha', 'Fender', 'Gibson', 'Steinway',
         'Korg', 'Casio', 'Zildjian', 'Harley', 'Dolby', 'THX', 'ElevenLabs', 'Eleven Labs', 'Foley', 'Hammond', 'Marshall', 'Stradivari', 'Taiko no',
         'Zimmer', 'John Williams', 'Howard Shore', 'Morricone', 'Ben Burtt', 'Uematsu', 'Koji Kondo', 'Jeremy Soule', 'Danny Elfman', 'Skrillex', 'Vangelis',
         'in the style of', 'like the one in', 'from the game', 'from the film', 'from the movie', 'soundtrack of', 'TM)', '(R)', 'trademark']
def find_names(t):
    out = []
    for nm in NAMES:
        if re.search(r'(?<![A-Za-z])' + re.escape(nm) + r'(?![a-z])', t, re.I if ' ' in nm or nm.islower() else 0):
            out.append(nm)
    return out
named = [(c, find_names(c['sounds_like'])) for c in sfx]
named = [(c, n) for c, n in named if n]
test('descriptions that hold a name of the checker\'s list of games, films, brands and makers (%d names)' % len(NAMES), len(named), 0)
for c, n in named:
    fault('names a game, film, brand or maker', c, '; '.join(n), 'no such name')
# any word with a capital that does not open a sentence: every one is listed, since a proper name has a capital
capw = collections.Counter(); capc = {}
for c in sfx:
    for s in re.split(r'(?<=[.!?:;])\s+', c['sounds_like'].strip()):
        for w in s.split()[1:]:
            w2 = w.strip('(),;:.\'"`')
            if re.match(r'^[A-Z]', w2):
                capw[w2] += 1; capc.setdefault(w2, c)
test('words with a capital letter inside a sentence of a description (every proper name has one): different words', len(capw), 0, '; '.join('%s (%d)' % kv for kv in capw.most_common(30))[:300])
for w, c in capc.items():
    fault('a word with a capital inside a sentence (to be read: is it a name)', c, w, '', 'note')

# 3 spoken words and music
def positive_text(t):
    """the text without its sentences and clauses of what to leave out"""
    out = []
    for s in re.split(r'(?<=[.])\s+', t.strip()):
        if re.match(r'^(No|Not|Without|Never)\b', s):
            continue
        s = re.sub(r'\b(with no|no|not|without|never|nor)\b[^,;.]*', '', s, flags=re.I)
        out.append(s)
    return ' '.join(out)
def negative_text(t):
    out = []
    for s in re.split(r'(?<=[.])\s+', t.strip()):
        if re.match(r'^(No|Not|Without|Never)\b', s):
            out.append(s)
        out += re.findall(r'\b(?:with no|no|not|without|never|nor)\b[^,;.]*', s, flags=re.I)
    return ' '.join(out)
SPOKEN = re.compile(r'\b(says?|said|saying|speaks?|speaking|spoken|speech|talks?|talking|words?|shouts? (?:the|a|out)|yells? (?:the|a)|calls? out|announc\w*|narrat\w*|counts? (?:down|aloud)|lyrics?|sentence|dialogue|language|name is|the name)\b', re.I)
VOICE = re.compile(r'\b(voices?|sung|sings?|singing|chant\w*|choir|whisper\w*|hum(?:s|med|ming)?|vocal\w*|laugh\w*|cackle\w*)\b', re.I)
MUSIC = re.compile(r'\b(music\w*|melod\w*|tunes?|songs?|chords?|fanfare\w*|flourish\w*|phrase|motif|arpeggio\w*|orchestra\w*|strings|lute|harp|flute|violin|piano|organ|hymn|anthem|theme|jingle of bells)\b', re.I)
sp = []; mu = []; vo = []; contra = []
for c in sfx:
    t = c['sounds_like']; pos = positive_text(t); neg = negative_text(t)
    m = SPOKEN.search(pos)
    if m:
        sp.append((c, m.group(0), pos[max(0, m.start() - 60):m.end() + 40]))
    m = MUSIC.search(pos)
    if m:
        mu.append((c, sorted(set(x.group(0).lower() for x in MUSIC.finditer(pos)))))
    m = VOICE.search(pos)
    if m:
        vo.append((c, sorted(set(x.group(0).lower() for x in VOICE.finditer(pos)))))
        if re.search(r'\bno (?:\w+, no )*(voice|vocal|singing|choir)', neg, re.I) and re.search(r'\b(voices?|sung|sings?|chant\w*|choir|vocal\w*)\b', pos, re.I):
            contra.append(c)
test('descriptions that ask for spoken words (outside what they say to leave out)', len(sp), 0)
for c, w, ctx in sp:
    fault('asks for spoken words', c, '%s: ...%s...' % (w, ctx), 'no spoken words')
mu_s = [(c, w) for c, w in mu if c['group'] == 'S']; mu_o = [(c, w) for c, w in mu if c['group'] != 'S']
test('descriptions outside group S that ask for music (a chord, a melody, a tune, instruments playing a phrase)', len(mu_o), 0, '; '.join(c['id'] for c, w in mu_o)[:300])
for c, w in mu_o:
    fault('asks for music inside a sound effect', c, '; '.join(w), 'no music')
test('descriptions of group S (stingers) that ask for music', len(mu_s), 0,
     'the stingers are short musical marks by the file\'s own word (section 7, last line) and are bought as sound effects: the rule and the list do not meet; for the lead to rule. ' + '; '.join(c['id'] for c, w in mu_s)[:200])
for c, w in mu_s:
    fault('a stinger: asks for music inside a sound effect', c, '; '.join(w), 'for the lead to rule: a stinger is music by its nature', 'to rule')
test('for the record: descriptions that ask for a voice without words (a sung note, a chant, a whisper, a laugh)', len(vo), len(vo), '; '.join(c['id'] for c, w in vo)[:300])
for c, w in vo:
    fault('asks for a voice without words (for the record; not spoken words)', c, '; '.join(w), '', 'note')
test('descriptions that ask for a voice and say no voice in what to leave out', len(contra), 0, '; '.join(c['id'] for c in contra)[:300])
for c in contra:
    fault('asks for a voice and says no voice', c, c['sounds_like'][-120:], 'one of the two')
noend = [c for c in sfx if not negative_text(c['sounds_like']).strip()]
test('for the record: descriptions that do not say what to leave out', len(noend), len(noend),
     'section 5.1: each description ends with what to leave out; a rule of the file, not of point 7. ' + '; '.join(c['id'] for c in noend)[:200])
for c in noend:
    fault('does not say what to leave out (section 5.1 says each description ends with it)', c, c['sounds_like'][-100:], 'a last sentence of what to leave out', 'note')

# 4 lengths
def dec(x):
    try:
        return calc.Decimal(x)
    except Exception:
        return None
badlen = [c for c in sfx if dec(c['length_s']) is None or dec(c['length_s']) < calc.Decimal('0.1') or dec(c['length_s']) > 30]
test('sound effects with a length under 0.1 s or over 30 s (or no number)', len(badlen), 0, '; '.join('%s %s s' % (c['id'], c['length_s']) for c in badlen)[:300])
for c in badlen:
    fault('length outside 0.1 to 30 s', c, c['length_s'], '0.1 to 30')
ok = [dec(c['length_s']) for c in sfx if dec(c['length_s']) is not None]
under = [c for c in sfx if dec(c['length_s']) is not None and dec(c['length_s']) < calc.Decimal('0.5')]
test('for the record: sound effects under 0.5 s (generated at 0.5 s and cut): rows; shortest; longest of all', '%d; %s; %s' % (len(under), min(ok), max(ok)), '%d; %s; %s' % (len(under), min(ok), max(ok)))
badtakes = [c for c in sfx if not re.fullmatch(r'[1-9]\d*', c['takes'])]
test('sound effects whose takes are no whole number of 1 or more', len(badtakes), 0)
badtier = [c for c in L['cues'] if c['tier'] not in calc.TIERS]
test('rows whose tier is not must, should or could', len(badtier), 0)

# 5 loops
badloopval = [c for c in L['cues'] if c['loop'] not in ('loop', 'one-shot')]
test('rows whose loop column is neither loop nor one-shot', len(badloopval), 0, str(dict(collections.Counter(c['loop'] for c in L['cues']))))
loops = [c for c in sfx if c['loop'] == 'loop']
short = [c for c in loops if dec(c['length_s']) is not None and dec(c['length_s']) < 4]
test('loops shorter than 4 s (of %d loops)' % len(loops), len(short), 0, '; '.join('%s %s s' % (c['id'], c['length_s']) for c in short)[:400])
for c in short:
    fault('a loop shorter than 4 s', c, c['length_s'], 'at least 4')
now = sum(calc.billed(c['length_s']) * calc.RATE * int(c['takes']) for c in short)
then = sum(4 * calc.RATE * int(c['takes']) for c in short)
test('for the record: the loops under 4 s: takes; credits as listed; credits if each were 4 s; more', '%d; %d; %d; %d' % (sum(int(c['takes']) for c in short), now, then, then - now),
     '%d; %d; %d; %d' % (sum(int(c['takes']) for c in short), now, then, then - now), 'before the reserve; by tier of the sound: ' + str(dict(collections.Counter(c['tier'] for c in short))))
REP = re.compile(r'\b(so (?:that )?it can repeat|can repeat|repeats? without|made to repeat|loops?\b|looping|seamless\w*|even from start to end|steady and even|no start and no end|continuous\w*|unbroken|goes on without)', re.I)
unmarked = [c for c in sfx if c['loop'] != 'loop' and re.search(r'\b(so (?:that )?it can repeat|can repeat|made to repeat|seamless\w*|\bloops?\b|looping)\b', positive_text(c['sounds_like']), re.I)]
test('one-shots whose description says the sound repeats as a loop (a loop not marked loop)', len(unmarked), 0, '; '.join(c['id'] for c in unmarked)[:300])
for c in unmarked:
    fault('the description says it repeats, the row says one-shot', c, c['sounds_like'][:140], 'loop, or other words')
unmarked2 = [c for c in sfx if c['loop'] != 'loop' and re.search(r'\b(loop|all the time|as long as|while .* (?:is|are|stays|lasts|holds|burns|stands)|for as long|until it stops|continuous\w*)\b', c['name'] + ' ' + c['plays_when'], re.I)]
test('for the record: one-shots whose name or moment reads like a lasting state (all the time, as long as, while it lasts)', len(unmarked2), len(unmarked2), 'to be read; ' + '; '.join(c['id'] for c in unmarked2)[:300])
for c in unmarked2:
    fault('a one-shot whose moment reads like a lasting state (to be read: should it be a loop)', c, (c['name'] + ' | ' + c['plays_when'])[:200], '', 'note')
nosay = [c for c in loops if not REP.search(c['sounds_like'])]
test('for the record: loops whose description does not say that the sound is even or repeats', len(nosay), len(nosay), '; '.join(c['id'] for c in nosay)[:300])
for c in nosay:
    fault('a loop whose description does not say it is even or repeats (a generator is not told to make a loop)', c, c['sounds_like'][:140], '', 'note')
loop_takes = [c for c in loops if c['takes'] != '1']
test('for the record: loops with more than one take', len(loop_takes), len(loop_takes), '; '.join('%s %s' % (c['id'], c['takes']) for c in loop_takes)[:200])

# 6 meaning (section 5.9): the plan's four (boss warning, hurt, a save that failed, Collect) and the three of
# WRITER-TASK.md line 75 beyond them (level up, a purchase)
MEAN = [('boss warning', re.compile(r'boss warning|war horn of the land|warning drum', re.I), 'plan'),
        ('hurt', re.compile(r'^the knight is hit|\bhurt\b', re.I), 'plan'),
        ('a save that failed', re.compile(r'save (that )?failed|failed save|save fail', re.I), 'plan'),
        ('Collect', re.compile(r'`?COLLECT`? pressed|\bCollect\b', re.I), 'plan'),
        ('level up', re.compile(r'level-up hand opens|^level up\b', re.I), 'WRITER-TASK.md line 75'),
        ('a purchase', re.compile(r'purchase|\bbought\b|\bbuy\b', re.I), 'WRITER-TASK.md line 75')]
found = collections.defaultdict(list)
for c in sfx:
    for lab, rx, src in MEAN:
        if rx.search(c['name']):
            found[lab].append(c)
for lab, rx, src in MEAN:
    cs = found[lab]
    bad = [c for c in cs if c['takes'] != '1']
    test('sounds that carry meaning, %s (named by %s): found by name; with more than one take' % (lab, 'GAME-PLAN-systems.md section 13, quoted in 5.9' if src == 'plan' else src),
         '%d; %d' % (len(cs), len(bad)), '%d; 0' % len(cs), '; '.join('%s %s takes' % (c['id'], c['takes']) for c in cs)[:300])
    if not cs:
        tests[-1] = (tests[-1][0], '0; 0', 'at least 1; 0', 'differ', 'no sound of this meaning was found by name')
    for c in bad:
        fault('carries meaning (%s) and has more than one take' % lab, c, c['takes'] + ' takes: ' + c['name'][:80], '1 take', 'fault' if src == 'plan' else 'to rule')

# 7 the same description under two IDs (the same sound bought twice)
bytext = collections.defaultdict(list)
for c in sfx:
    bytext[re.sub(r'\s+', ' ', c['sounds_like'].strip().lower())].append(c)
dups = [v for v in bytext.values() if len(v) > 1]
dcred = sum(calc.billed(c['length_s']) * calc.RATE * int(c['takes']) for v in dups for c in v[1:])
test('for the record: descriptions that stand word for word under more than one ID: texts; rows beyond the first; their credits', '%d; %d; %d' % (len(dups), sum(len(v) - 1 for v in dups), dcred),
     '%d; %d; %d' % (len(dups), sum(len(v) - 1 for v in dups), dcred), '; '.join('/'.join(c['id'] for c in v) for v in dups)[:300])
for v in dups:
    for c in v[1:]:
        fault('the same description word for word as %s (the same sound bought again)' % v[0]['id'], c, c['sounds_like'][:120], 'one sound, or words that differ', 'note')

os.makedirs(outdir, exist_ok=True)
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ').replace('\r', ' ')
with open(os.path.join(outdir, 'desc_check.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('test\tfound\texpected\tverdict\tnote\n')
    for t in tests:
        fh.write('\t'.join(cl(x) for x in t) + '\n')
with open(os.path.join(outdir, 'desc_faults.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('rule\tid\tgroup\ttier\ttakes\tlength_s\tloop\tstands\tright\tweight\n')
    for f in faults:
        fh.write('\t'.join(cl(x) for x in f) + '\n')
for t in tests:
    print(('%-7s| %s | found %s | expected %s | %s' % (t[3], t[0], t[1], t[2], t[4]))[:520])
print('rows of desc_faults.tsv:', len(faults), dict(collections.Counter(f[-1] for f in faults)))
