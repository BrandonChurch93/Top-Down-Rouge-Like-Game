#!/usr/bin/env python3
"""proposals.py <build> [outdir]: check 5, second half. The PROPOSAL rules of SOUND.md section 5 tried against
the plan and against the list itself. Each test prints its count; writes proposals.tsv (test, count, ids, basis)."""
import sys, os, re
from collections import Counter
from lib import tsv, write_tsv, GP
b = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else b.rstrip('/') + '_out'
cues = tsv(os.path.join(b, 'cues.tsv')); byid = {r['id']: r for r in cues}
S = open(os.path.join(b, 'SOUND.md'), encoding='utf-8').read().split('\n')
s5 = next(i for i, l in enumerate(S) if l.startswith('## 5.')); s6 = next(i for i, l in enumerate(S) if l.startswith('## 6.'))
sec5 = S[s5:s6]
rows = []
def add(test, ids, basis): rows.append([test, len(ids), '; '.join(ids[:40]), basis]); print('%4d  %s' % (len(ids), test))
# 1. 5.9 and systems 13: the cues that carry meaning are the same every time -> one take
MEAN = [i for i in byid if re.match(r'S0(09|1[0-7])$', i)] + ['M011', 'M012', 'U018', 'R022']
add('5.9 cue that carries meaning (boss warning, hurt, save failed, Collect) with more than one take', [i for i in MEAN if i in byid and byid[i]['takes'] != '1'],
    'STATED GAME-PLAN-systems.md line 608 `are the same every time`')
add('5.9 cue that carries meaning and is not `must`', [i for i in MEAN if i in byid and byid[i]['tier'] != 'must'], 'the same line; 5.9')
# 2. 5.2: the take counts stated in the text against cues.tsv
sec5txt = ' '.join(sec5)
m = re.search(r'MEASURED: (\d[\d,]*) sounds have 1 take, (\d+) have 2, (\d+) have 3, (\d+) have 5, (\d+) has 6 and (\d+) has 7', sec5txt)
if m:   # the older wording: every row of cues.tsv
    said = dict(zip('123567', [x.replace(',', '') for x in m.groups()])); tk = Counter(r['takes'] for r in cues)
else:   # the wording of the last build: `914 with 1 take; 297 with 2 takes; ...` among the sound effects, music tracks left out
    mus = set(r.get('id', '') for r in tsv(os.path.join(b, 'music.tsv')))
    tk = Counter(r['takes'] for r in cues if r['id'] not in mus)
    i0 = sec5txt.find('MEASURED among the'); seg = sec5txt[i0:i0 + 400] if i0 >= 0 else ''
    said = {k: v.replace(',', '') for v, k in re.findall(r'(\d[\d,]*) with (\d+) takes?', seg)}
    tot = re.search(r'MEASURED among the ([\d,]+) sound effects', seg)
    if tot and int(tot.group(1).replace(',', '')) != sum(tk.values()): said['all'] = tot.group(1).replace(',', ''); tk['all'] = sum(tk.values())
diff = ['%s takes: text %s, cues.tsv %d' % (k, said.get(k, 'none'), tk.get(k, 0)) for k in sorted(set(said) | set(tk)) if str(tk.get(k, 0)) != said.get(k, '')]
add('5.2 take counts in the text that differ from cues.tsv', diff, 'MEASURED on cues.tsv of the same build')
add('5.2 cue with more takes than 5 (the rule: up to 5)', [r['id'] + ' (' + r['takes'] + ')' for r in cues if int(r['takes']) > 5], 'SOUND.md 5.2; BRIEF.md line 56 decision 4 has `up to 3`')
# 3. 5.4: no sound for a tick of damage
add('5.4 `no sound for a tick of damage`: cue whose name or moment is a tick of damage', [r['id'] for r in cues if re.search(r'\btick of (the )?(smoke|damage|fire|burn|poison|rot)|each tick|every tick|per tick', r['name'] + ' ' + r['plays_when'], re.I) and not re.search(r'no(ne)? (play |sound )?for each tick', r['plays_when'], re.I)], 'SOUND.md 5.4')
# 4. 5.6: no music track holds a horn; before a lord there is no horn
add('5.6 `no music track holds a horn`: music or stinger row of group S that names a horn', [r['id'] for r in cues if r['group'] == 'S' and not re.search(r'war horn of the land', r['name']) and re.search(r'\bhorns?\b', r['sounds_like'], re.I) and not re.search(r'no horns?\b', r['sounds_like'], re.I)], 'SOUND.md 5.6')
add('5.6 `before a lord there is no horn`: war horn row whose moment says it plays before the lord', [r['id'] for r in cues if re.search(r'war horn of the land', r['name']) and re.search(r'before the lord', r['plays_when'])], 'SOUND.md 5.6 against its own rows')
# 5. 5.7: this file adds no setting -> every setting key named in section 5 stands in GAME-PLAN-settings.md
st = open(GP + '/GAME-PLAN-settings.md', encoding='utf-8').read()
a57 = next(i for i, l in enumerate(sec5) if l.startswith('### 5.7')); a58 = next(i for i, l in enumerate(sec5) if l.startswith('### 5.8'))
keys = sorted(set(k for l in sec5[a57:a58] + [x for x in sec5 if 'default' in x or 'setting `' in x] for k in re.findall(r'`([a-z]+(?:_[a-z0-9]+)+)`', l) if not k.startswith('eleven_')))
add('5.7 setting key named in section 5 that is not in GAME-PLAN-settings.md', [k for k in keys if k not in st], 'keys looked for: ' + ', '.join(keys))
# 6. 5.7 stingers follow Music volume: rows of group S that are not music and that a player needs
add('5.7 `Stingers follow Music volume`: `must` rows of group S that are one-shots under 6 s (heard or lost with the Music slider)', [r['id'] for r in cues if r['group'] == 'S' and r['loop'] != 'loop' and float(r['length_s']) < 6 and r['tier'] == 'must' and 'Stingers follow Music volume' in sec5txt], 'counted only while section 5 holds the words `Stingers follow Music volume`; STATED players of Survivor.io keep `Background music off, sound effects on.` (PRACTICE.md line 207)')
# 6b. 4.1 rule 6: the table of bells, and the words `No other sound of the list is a bell`
sm = open(os.path.join(b, 'SOUND.md'), encoding='utf-8').read().split('\n')
t0 = next((i for i, l in enumerate(sm) if l.startswith('| Land | Body |')), None)
bodies = []; alltab = ''
if t0 is not None:
    for l in sm[t0 + 2:]:
        if not l.startswith('|'): break
        cells = [x.strip() for x in l.strip('|').split('|')]; alltab += ' ' + cells[1]
        bodies.append(re.sub(r'\s*\(.*?\)', '', cells[1]).strip())
KNIGHT = {'U028': 'new-thing', 'R006': 'can evolve', 'W034': 'Thunder Bell', 'W035': 'Thunder Bell', 'W036': 'Doom Bell', 'R024': 'evolution', 'X024': 'evolution'}
def is_bell(r): return re.search(r'\bbells?\b', r['sounds_like'], re.I) and not re.search(r'\bno bells?\b', r['sounds_like'], re.I) and not re.search(r'like [a-z ]{0,30}\bbells?\b|bell-like', r['sounds_like'], re.I)
_cov = tsv(os.path.join(b, 'coverage.tsv')); _ref = {}
for x in _cov:
    for i in x['cue_ids'].split('; '): _ref[i] = _ref.get(i, '') + ' ' + x['thing'] + ' ' + x.get('plan_ref', '')
def in_table(r): return any(x and (x in r['name'] or x in _ref.get(r['id'], '')) for x in bodies) or (r['id'] in KNIGHT and KNIGHT[r['id']] in alltab)   # the body by the cue's name, or by the plan place of the cue's rows in the map
if t0 is not None:
    add('4.1 rule 6: row whose description names a bell and whose body is not in the table of bells' + (' (the rule says `No other sound of the list is a bell`)' if any('No other sound of the list is a bell' in l for l in sm) else ''), [r['id'] for r in cues if is_bell(r) and not in_table(r)], 'MEASURED on sounds_like; a simile (`bell-like`, `like ... bells`) and `no bell` are not counted; bodies of the table: ' + '; '.join(bodies))
    plan_names = ' '.join(open(os.path.join(GP, f), encoding='utf-8').read() for f in os.listdir(GP) if f.endswith('.md'))
    names = set(re.findall(r"(?:the )?([A-Z][a-z]+(?: [A-Z][a-z]+)+)(?:'s)?", alltab))
    add('4.1 rule 6: name in the table of bells that stands nowhere in the plan files (game-plan/*.md, top folder)', sorted(x for x in names if x not in plan_names and not any(x in r['name'] for r in cues)), 'MEASURED: looked for in every .md of game-plan/ and in the names of cues.tsv')
# 6c. the map: a row classed as a rule of play with no cue id, whose own note says a family sound plays
cov = tsv(os.path.join(b, 'coverage.tsv'))
add('coverage.tsv: row with no cue id (classed `no sound file, a rule of play`) whose own note says a family row or take plays', [r['reader_row'] + ' ' + r['thing'].split(' (added')[0][:70] for r in cov if not r['cue_ids'].strip() and re.search(r'No new sound is made for this moment', r.get('note', '')) and re.search(r'family (row|take)', r.get('note', ''))], 'MEASURED on coverage.tsv, columns cue_ids and note')
# 7. 5.9: every sound doubles something drawn -> rows that play at random gaps
add('5.9 `Every sound in this file doubles something that is drawn`: row that plays `At random gaps`', [r['id'] for r in cues if re.search(r'random gaps', r['plays_when'], re.I)], 'SOUND.md 5.9')
add('5.9 rows whose picture the file itself says no run screen shows (11.2: lance couched, Bulwark block and recharge)', [r['id'] for r in cues if r['group'] == 'W' and re.search(r'couched and ready|Bulwark.*(recharg|ready|block)|shield blocks', r['name'], re.I)], 'SOUND.md 11.2 point 3')
# 8. systems 13 names another list
gl = open(GP + '/GAME-PLAN-systems.md', encoding='utf-8').read().split('\n')
add('plan line that names the older list as the sound list', ['GAME-PLAN-systems.md line %d' % (i + 1) for i, l in enumerate(gl) if 'research/round2/sound_asset_list.md' in l and 'SOUND.md' not in l], 'the plan, to be changed when SOUND.md is taken up')
# 9. 11.3 count of gaps against 11.2
g2 = next((i for i, l in enumerate(S) if l.startswith('### 11.2')), None); g3 = next((i for i, l in enumerate(S) if l.startswith('### 11.3')), None)
if g2 and g3:
    n2 = sum(1 for l in S[g2:g3] if re.match(r'\d+\. ', l))
    words = {'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10, 'eleven': 11, 'twelve': 12}
    m = re.search(r'The (\w+) gaps of 11\.2', ' '.join(S[g3:g3 + 30]))
    said = m.group(1) if m else 'not said'
    add('11.3 count of the gaps of 11.2 that differs from the list of 11.2', [] if words.get(said, said) in (n2, 'not said', str(n2)) else ['11.3 says %s, 11.2 lists %d' % (said, n2)], 'MEASURED on SOUND.md')
write_tsv(os.path.join(out, 'proposals.tsv'), ['test', 'count', 'ids', 'basis'], rows)
for r in rows:
    if r[1]: print('   ', r[0][:60], '->', r[2][:300])
