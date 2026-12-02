#!/usr/bin/env python3
"""desc_flags.py <build> [outdir]: reading aids over EVERY cue row (not a verdict; the verdicts are in read.tsv).
Each flag is a pattern a reader then judges. Writes flags.tsv (id, group, flag, the words found, name) and prints counts."""
import sys, os, re
from collections import Counter, defaultdict
from lib import tsv, write_tsv
b = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else b.rstrip('/') + '_out'
os.makedirs(out, exist_ok=True)
cues = tsv(os.path.join(b, 'cues.tsv'))
F = []
def flag(r, f, words): F.append([r['id'], r['group'], f, words[:160], r['name'][:90], r['tier'], r['length_s']])
def fnum(x):
    try: return float(x)
    except: return None
for r in cues:
    d = r['sounds_like']; pw = r['plays_when']; nm = r['name']; L = fnum(r['length_s']); loop = r['loop'].startswith('loop')
    low = d.lower()
    # 0 the form of the words: a doubled ending, a space before a comma, a doubled space
    m = re.search(r'(no voice, no music\.)\s*\1| ,|  |\.\.|,,', d, re.I)
    if m: flag(r, 'form of the words (doubled ending or stray space)', d[max(0, m.start() - 40):m.end() + 30])
    # 0b a count in the moment that differs from the count in the description
    NUM = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8}
    for w in ('coins', 'knives', 'bolts', 'arrows', 'tolls', 'strokes', 'lunges', 'barks'):
        a = re.search(r'\b(one|two|three|four|five|six|seven|eight|\d) ' + w, pw, re.I); b2 = re.search(r'\b(one|two|three|four|five|six|seven|eight|\d) ' + w, d, re.I)
        if a and b2:
            x = NUM.get(a.group(1).lower(), a.group(1)); y = NUM.get(b2.group(1).lower(), b2.group(1))
            if str(x) != str(y): flag(r, 'count in the moment differs from the count in the description', '%s in plays_when, %s in sounds_like' % (a.group(0), b2.group(0)))
    # 1 leans on another cue
    m = re.search(r'\bthan (a|an|the) [a-z -]{3,30}|\bthe same [a-z ]{3,20}|played backward|\bthe (arrival|on sound|button press|plain opening)[a-z ]*', low)
    if m: flag(r, 'leans on another sound', m.group(0))
    # 2 character 4.1
    m = re.search(r'(?<!not )(?<!no )\b(electronic|synth\w*|laser|beep\w*|digital|sci-fi|8-bit|robot\w*|arcade|chiptune)\b', low)
    if m: flag(r, 'word against 4.1 (electronic)', low[max(0, m.start()-30):m.end()+20])
    m = re.search(r'\b(shouts?|says|speaks|spoken|sings? the|chants? the|calls? out the|name of)\b', low)
    if m: flag(r, 'word against 4.1 (speech)', low[max(0, m.start()-30):m.end()+20])
    # 3 horn rule
    if 'war horn' in low and not re.match(r'S0(09|1[0-6])$', r['id']): flag(r, 'horn rule: says war horn', low[max(0, low.find('war horn')-40):low.find('war horn')+30])
    if r['group'] == 'S' and not re.match(r'S0(09|1[0-6])$', r['id']) and re.search(r'(?<!no )\bhorn\b', low):
        m = re.search(r'(?<!no )\bhorn\b', low); flag(r, 'horn in a music or stinger row (5.6: no music track holds a horn)', low[max(0, m.start()-40):m.end()+20])
    if r['group'] not in ('S',) and re.search(r'(?<!no )\bhorns?\b', low) and re.search(r'\b(long|low long|held)\b[^.]{0,40}\bnote\b', low) and L and L >= 2.0:
        flag(r, 'horn rule: a long horn note outside the warning', low[:120])
    # 4 drum rule
    if r['id'] != 'S017' and r['group'] != 'S' and re.search(r'(?<!no )\b(war drum|great drum|very large drum|deep drum|large drum|huge drum)\b', low):
        m = re.search(r'\b(war drum|great drum|very large drum|deep drum|large drum|huge drum)\b', low); flag(r, 'drum rule: a large low drum outside the warning', low[max(0, m.start()-50):m.end()+40])
    # 5 bells
    if re.search(r'(?<!no )(?<!hand )\bbells?\b', low) or re.search(r'\bhand bells?\b', low):
        if not re.search(r'no [a-z ,]{0,25}bell', low) or re.search(r'bell (struck|tolls?|note|call|tone)|struck bell|bells on', low):
            m = re.search(r'\b(hand )?bells?\b', low); flag(r, 'bell', low[max(0, m.start()-50):m.end()+30])
    # 6 loops
    if loop:
        m = re.search(r'now and then|\bstray\b|\boccasional\w*|\bone (light|small|soft|slow|single)\b|\ba single\b|\bonce\b|\btwice\b|\btick of\b', low)
        if m: flag(r, 'loop with a single event in it', low[max(0, m.start()-40):m.end()+40])
        if re.search(r'random gaps', pw): flag(r, 'loop whose moment is `At random gaps`', pw[:80])
        if L and L < 3 and r['group'] in ('M', 'A', 'X', 'W', 'E'): flag(r, 'loop under 3 s', '%s s; %s' % (r['length_s'], pw[:70]))
    # 7 tell length against the tell time written in plays_when
    if re.search(r'\btell\b|wind-up|warning', nm + ' ' + pw, re.I) and not re.search(r'strike|recovery|release', nm.split(':')[-1], re.I) and L:
        m = re.search(r'(?:for|shown for|\(|, )\s*(\d+\.\d+) s\b', pw)
        if m:
            t = float(m.group(1))
            if L > t + 0.1: flag(r, 'tell sound longer than the tell time', 'length %s s, tell %s s' % (r['length_s'], m.group(1)))
            elif L < 0.6 * t: flag(r, 'tell sound under 0.6 of the tell time', 'length %s s, tell %s s' % (r['length_s'], m.group(1)))
    # 8 press length
    if r['group'] in ('U', 'R') and re.search(r'\bpress(ed)?\b', nm + ' ' + pw) and L and L > 0.3: flag(r, 'press sound over 0.3 s', '%s s' % r['length_s'])
    # 9 form
    if len(d) > 450: flag(r, 'description over 450 characters', str(len(d)))
    if re.search(r'(No voice, no music\.)\s*\1', d): flag(r, 'ending written twice', 'No voice, no music. No voice, no music.')
    if not re.search(r'\bNo\b', d): flag(r, 'no leave-out sentence', d[-60:])
    if re.search(r'\bone or two\b|\btwo or three\b|\b(yelp|bark|cry|squawk) or (a |an )?(yelp|bark|cry|squawk|squeal)\b|\bthree or four\b|\ba few\b', low):
        m = re.search(r'\bone or two\b|\btwo or three\b|\b\w+ or (a |an )?(yelp|bark|cry|squawk|squeal)\b|\bthree or four\b|\ba few\b', low); flag(r, 'count or source left open', low[max(0, m.start()-30):m.end()+30])
    tk = fnum(r['takes'])
    if tk and tk > 5: flag(r, 'more than 5 takes under one description', '%s takes' % r['takes'])
    if r['group'] not in 'S' and not loop and L and L < 0.5: pass
write_tsv(os.path.join(out, 'flags.tsv'), ['id', 'group', 'flag', 'words', 'name', 'tier', 'length_s'], F)
c = Counter(f[2] for f in F)
print('cue rows read by script:', len(cues), ' flags:', len(F))
for k, v in sorted(c.items(), key=lambda kv: -kv[1]): print('  %4d  %s' % (v, k))
