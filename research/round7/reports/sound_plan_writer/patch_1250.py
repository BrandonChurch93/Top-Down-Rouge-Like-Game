#!/usr/bin/env python3
"""patch_1250.py: the one ruling of Project Planner, SND-14, 12:40 PM (tiers, the tell rule, the six stingers
on the music line, the order under a stated number, the first batch, his letters, five gaps).
Run once after patch_1245.py and patch_1245b.py; kept for the record. Scripts only: the frame is patch_1250f.py."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)
def add(p, text):
    open(p, 'a', encoding='utf-8').write(text)

# ---------------- lib.py
patch('lib.py', [
("MUSIC_COLS = ['id', 'where', 'mood', 'tempo_bpm', 'instruments']", "MUSIC_COLS = ['id', 'where', 'mood', 'tempo_bpm', 'instruments', 'kind', 'beside']"),
("('S', 'Music and stingers')", "('S', 'The boss warning: war horns and drum')"),
])

# ---------------- build.py: tier and added words by cue id; the stingers as rows of music.tsv
patch('build.py', [
("            fld = {'sl': 'sounds_like', 'when': 'plays_when', 'name': 'name'}[wf]\n            if wold == '*':\n                cue[fld] = wnew\n",
 "            fld = {'sl': 'sounds_like', 'when': 'plays_when', 'name': 'name', 'tier': 'tier'}[wf]\n            if wold == '*':\n                cue[fld] = wnew\n"
 "            elif wold == '+':\n                cue[fld] = cue[fld].rstrip() + ('' if wnew[:1] in ';.,' else ' ') + wnew\n"),
("            music.append({'id': cid, 'where': kv.get('where', cue['plays_when']),\n                          'mood': kv.get('mood', ''), 'tempo_bpm': kv.get('bpm', ''),\n                          'instruments': kv.get('inst', '')})\n",
 "            music.append({'id': cid, 'where': kv.get('where', cue['plays_when']),\n                          'mood': kv.get('mood', ''), 'tempo_bpm': kv.get('bpm', ''),\n                          'instruments': kv.get('inst', ''), 'kind': 'track', 'beside': ''})\n"),
("    write_tsv(os.path.join(HERE, 'music.tsv'), MUSIC_COLS, music)\n",
 "    # the stingers stand on the music line (Project Planner, 12:40 PM): src/stingers.txt, ID | the effect beside it\n"
 "    byid_ = {c['id']: c for c in cues}\n"
 "    mids_ = set(m['id'] for m in music)\n"
 "    for where, line in read_lines('stingers.txt'):\n"
 "        a = [x.strip() for x in line.split('|')]\n"
 "        if len(a) != 2 or a[0] not in byid_ or a[0] in mids_:\n"
 "            lint.append('STING   %s: bad line, or no such sound, or a track' % where)\n"
 "            continue\n"
 "        for x in re.findall(r'\\b[A-Z]\\d{3}\\b', a[1]):\n"
 "            if x not in byid_ or x in mids_ or byid_[x]['group'] == 'S':\n"
 "                lint.append('STING   %s: the effect beside it is not a sound effect of the list: %s' % (where, x))\n"
 "            elif TIER_RANK[byid_[x]['tier']] > TIER_RANK[byid_[a[0]]['tier']]:\n"
 "                lint.append('STING   %s: the effect %s has a lower tier than the stinger' % (where, x))\n"
 "        c = byid_[a[0]]\n"
 "        music.append({'id': a[0], 'where': c['plays_when'], 'mood': '', 'tempo_bpm': '', 'instruments': '', 'kind': 'stinger', 'beside': a[1]})\n"
 "    music.sort(key=lambda m: (0 if m['kind'] == 'track' else 1, m['id']))\n"
 "    write_tsv(os.path.join(HERE, 'music.tsv'), MUSIC_COLS, music)\n"),
])

# ---------------- counts.py
patch('counts.py', [
("    music_ids = set(r['id'] for r in read_tsv(os.path.join(HERE, 'music.tsv')))\n",
 "    mtsv = read_tsv(os.path.join(HERE, 'music.tsv'))\n    music_ids = set(r['id'] for r in mtsv)\n    sting_ids = set(r['id'] for r in mtsv if r['kind'] == 'stinger')\n"),
("    mrows = [c for c in cues if c['id'] in music_ids]\n",
 "    mrows = [c for c in cues if c['id'] in music_ids and c['id'] not in sting_ids]\n    srows = [c for c in cues if c['id'] in sting_ids]\n"),
("    js['music_tracks'] = len(mrows)\n",
 "    w('   %-3s %-50s %5d %5d | %-11s %-11s %-11s' % ('S', 'stingers (on the music line, in music.tsv)', len(srows), sum(int(c['takes']) for c in srows),\n"
 "                                                 *['%d' % len([c for c in srows if c['tier'] == t]) for t in TIERS]))\n"
 "    js['music_tracks'] = len(mrows)\n    js['stingers'] = len(srows)\n"
 "    js['tell_marks'] = len([c for c in cues if 'silent on purpose' in c['plays_when']])\n"),
])

# ---------------- render.py
patch('render.py', [
("    def music_table():\n        rows = [c for c in cues if c['id'] in music]\n",
 "    def stinger_table():\n"
 "        rows = [c for c in cues if c['id'] in music and music[c['id']]['kind'] == 'stinger']\n"
 "        out = ['| ID | Stinger | When it plays | What it is | Seconds | Tier | The sound effect at the same moment, on Effects volume |',\n"
 "               '|---|---|---|---|---:|---|---|']\n"
 "        for c in rows:\n"
 "            out.append('| %s | %s | %s | %s | %s | %s | %s |' % (c['id'], esc(c['name']), esc(c['plays_when']), esc(c['sounds_like']),\n"
 "                                                         c['length_s'], c['tier'], esc(music[c['id']]['beside'])))\n"
 "        return '\\n'.join(out)\n\n"
 "    def music_table():\n        rows = [c for c in cues if c['id'] in music and music[c['id']]['kind'] != 'stinger']\n"),
("'MUSIC_TABLE': music_table,", "'MUSIC_TABLE': music_table, 'STINGER_TABLE': stinger_table,"),
("    his = open(os.path.join(R7, 'lead', 'sound', 'BRIEF.md'), encoding='utf-8').read()\n    his += open('/tmp/lead_cite/tree/PLAN.md', encoding='utf-8').read()\n",
 "    his = open(os.path.join(R7, 'lead', 'sound', 'BRIEF.md'), encoding='utf-8').read()\n    planmd = open('/tmp/lead_cite/tree/PLAN.md', encoding='utf-8').read()\n    his += planmd\n"
 "    plan_straight = planmd.replace(chr(8217), \"'\")\n"),
("        if not is_ascii(line):\n            faults.append('line %d: not ASCII' % i)\n",
 "        # his words carry the letters of PLAN.md, a curly apostrophe too (Project Planner, 12:40 PM); all else is ASCII\n"
 "        if not is_ascii(re.sub(r'\"[^\"]*\"', '', line)):\n            faults.append('line %d: not ASCII outside his words' % i)\n"),
("            if q not in his:\n",
 "            if q not in planmd and q.replace(chr(8217), \"'\") in plan_straight:\n"
 "                faults.append('line %d: his words differ from PLAN.md in an apostrophe: %s' % (i, q[:50]))\n"
 "            if q not in his:\n"),
])

# ---------------- budget.py
patch('budget.py', [
("    music_ids = set(r['id'] for r in read_tsv(os.path.join(HERE, 'music.tsv')))\n",
 "    mtsv = read_tsv(os.path.join(HERE, 'music.tsv'))\n    music_ids = set(r['id'] for r in mtsv if r['kind'] != 'stinger')\n    sting_ids = set(r['id'] for r in mtsv if r['kind'] == 'stinger')\n"
 "    set_ids = set(r['id'] for r in read_tsv(os.path.join(HERE, 'SETS.tsv')))\n"),
("    sfx = []\n    mus = []\n", "    sfx = []\n    mus = []\n    sting = []\n"),
("        if c['id'] in music_ids:\n            d['gen_s'] = L\n",
 "        if c['id'] in sting_ids:\n"
 "            # a stinger is music (Project Planner, 12:40 PM); generated music is 3 s or longer\n"
 "            d['gen_s'] = max(L, lim['music_min_s'])\n"
 "            d['one'] = None if m_per_min is None else d['gen_s'] / 60.0 * m_per_min\n"
 "            sting.append(d)\n"
 "        elif c['id'] in music_ids:\n            d['gen_s'] = L\n"),
("            if d['tier'] == 'must' and takes > cap:\n",
 "            # a row that is a set of surfaces (SETS.tsv) is not capped: each take is another sound, not a variation\n"
 "            if d['tier'] == 'must' and takes > cap and c['id'] not in set_ids:\n"),
("        w('   2. the licence: ' + rates.get('music_licence_line', ''))\n",
 "        w('   2. the licence: ' + rates.get('music_licence_line', ''))\n"
 "        ssec = sum(r['L'] for r in sting)\n"
 "        scred = sum(r['one'] * r['takes_n'] for r in sting)\n"
 "        w('   The stingers (music, not effects; Project Planner, Dec 2): %d, %s s together: %s' % (len(sting), fmt_s(ssec), ', '.join(r['id'] for r in sting)))\n"
 "        w('      supplied with the tracks, or cut on the machine from the head or the end of a track: 0 credits')\n"
 "        w('      generated with the music, one take each: %d credits; two takes: %d (not in the track figures above)' % (cr(scred), cr(2 * scred)))\n"
 "        w('      generated music is %s s or longer (STATED, https://elevenlabs.io/docs/api-reference/music/compose , read 2026-12-02):' % fmt_s(lim['music_min_s']))\n"
 "        w('      a shorter stinger is generated at that length and cut: %s' % (', '.join(r['id'] for r in sting if r['L'] < lim['music_min_s']) or 'none'))\n"),
("    w('   Line 1, effects and ambience (every cue that is not a music track), with the reserve:')\n",
 "    w('   Line 1, effects and ambience (every cue that is not a music track or a stinger), with the reserve:')\n"),
("    w('9. The order of spending (sound effects; the whole list call by call is ORDER.tsv)')\n",
 "    w('9. The order of spending (sound effects; the whole list call by call is ORDER.tsv)')\n"
 "    w('   A stated number is spent like this: the list is first cut to the tiers the number pays for, and inside that')\n"
 "    w('   cut every sound gets its first take before any sound gets a further take.')\n"),
("    first_batch['scopes'] = scopes\n",
 "    first_batch['scopes'] = scopes\n"
 "    w('   A number between two tiers: what is left after the whole tiers buys first takes of the next tier in the')\n"
 "    w('   order of the list, with their reserve at the same share. cut.py computes the cut from a stated number; the')\n"
 "    w('   generating script prints it before the first call. Further takes are bought after Brandon has heard first takes.')\n"
 "    import cut as cutmod\n"
 "    ex_n = (scopes[0]['rounded'] + scopes[1]['rounded']) // 2 // 5000 * 5000\n"
 "    ex = cutmod.cut([dict(o, credits=str(o['credits'])) for o in order], ex_n, rs)\n"
 "    w('   An example only, not a proposed number: ' + cutmod.words(ex) + '.')\n"
 "    w('   The first batch is a stage of its own, the listening gate.')\n"),
("    js = {'group_b': groupb,",
 "    js = {'cut_example': dict(ex, words=cutmod.words(ex)),\n"
 "          'stingers': {'n': len(sting), 'ids': [r['id'] for r in sting], 'seconds': sum(r['L'] for r in sting),\n"
 "                       'gen_seconds': sum(r['gen_s'] for r in sting), 'short': [r['id'] for r in sting if r['L'] < lim['music_min_s']],\n"
 "                       'credits': None if m_per_min is None else cr(sum(r['one'] * r['takes_n'] for r in sting)),\n"
 "                       'sfx_credits_were': cr(sum(max(r['L'], lim['sfx_min_s']) * per_s * r['takes_n'] for r in sting))},\n"
 "          'group_b': groupb,"),
])

# ---------------- src
open('src/stingers.txt', 'w', encoding='utf-8').write(
 "# ID | the sound effect that plays at the same moment, on Effects volume (Project Planner, 12:40 PM, point 3)\n"
 "S019 | the ring wall of the land breaks (A032, A035, A038, A041, A044, A047, A050, A053) and the boss's own death sound over the shared layer B005\n"
 "S022 | D007, the final blow lands\n"
 "S023 | R029, the gems and coins fly in\n"
 "S025 | M013, the death moment, and U006, the Fallen prompt\n"
 "S030 | U033, the reveal view opens\n"
 "S031 | U034, the fog lifts off the next land\n")
T = "Project Planner, 12:40 PM, SND-14, point 1: tier must"
R2 = "Project Planner, 12:40 PM, SND-14, point 2: the tell rule of 5.4"
R3 = "Project Planner, 12:40 PM, SND-14, point 3: one note, not a chord; tuned to the lord track by the build"
lines = []
for i in 'M012 B001 U001 U002 R009 R021'.split():
    lines.append("%s | tier | * | must | %s (the coverage checker's six)" % (i, T))
lines.append("R029 | tier | * | must | %s: it is the sound on Effects volume at the moment of the Victory stinger" % T)
START = "; the sound marks the start of the tell and the rest of the tell is silent on purpose"
POSE = "; the sound marks that pose and the rest of the tell is silent on purpose"
for i, wds in [('B154', POSE), ('B538', POSE), ('B586', START), ('B609', START)]:
    lines.append("%s | when | + | %s | %s" % (i, wds, R2))
for i in 'D015 D022 D030 D032 D074 D137 D158'.split():
    lines.append("%s | when | + | . The sound marks the start of the tell; the rest of the tell is silent on purpose | %s" % (i, R2))
lines.append("B308 | when | + | ; the three plays fill the tell | %s" % R2)
lines.append("D076 | sl | then a low sustained chord like wind | then one low sustained tone like wind | %s" % R3)
lines.append("D142 | sl | * | Many wordless voices hold one low note in a marble hall, cut off sharply, leaving slow heavy stone footfalls coming down steps. No words, no chord, no instruments. | %s" % R3)
lines.append("D149 | sl | * | Many soft wordless voices, low and high, sing one note together and step it up four times, the same note each time higher, in a stone hall, stopping suddenly. No words, no chord, no instruments. | %s" % R3)
lines.append("D156 | sl | * | Many wordless voices hold one low note, a clear silence, then the same note one step higher. Large marble hall, solemn. No words, no chord, no instruments. | %s" % R3)
lines.append("D160 | sl | * | Many deep wordless bass voices on one short held note, then two hard heel clicks on marble. No words, no chord, no instruments. | %s" % R3)
add('src/words.txt', '\n'.join(lines) + '\n')
