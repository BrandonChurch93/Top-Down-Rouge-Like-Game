"""One-time patch of 11:30 AM to budget.py: conditions at the head, group B beside 545 own sounds,
the music block with one take and two, the two yes-lines, take 6 stage. Kept for the record."""
import json
p = 'budget.py'
s = open(p).read()


def sub(old, new):
    global s
    assert old in s, old[:60]
    s = s.replace(old, new, 1)


# 1 conditions at the head
sub("""    w('rates.json status: ' + rates.get('status', ''))
""", """    w('rates.json status: ' + rates.get('status', ''))
    w('')
    w('0. Conditions for every sound of the list, before any credit is spent')
    w('   a. House rule 17 (STATED, studio-workflow/HOUSE-RULES.md): `No ElevenLabs credits are spent on a project')
    w('      until Brandon has given that project a direct budget.` This file is a PROPOSAL. It is not a budget.')
    w('   b. Three rules of the store plan (STATED, STORES.md section 7 Rights, Sound (S16), lines 308 to 312):')
    w('      1. every sound is made on a paid plan of the account that publishes the game;')
    w('      2. no sound is made with a beta service or model;')
    w('      3. every sound is named in a ledger (STORES.md section 4), with the account, the plan and the day.')
    w('   c. OPEN, his to say: whose ElevenLabs account makes the sound and on which plan')
    w('      (UNKNOWN, STORES.md line 313). No call is made before he has said it.')
""")

# 2 group B beside 545 own sounds
sub("""    rs = P['reserve_share']
    w('4. The reserve for second tries (PROPOSAL)')""", """    # group B under the ruling of 11:12 AM, beside 545 sounds of their own
    cuerow = {}
    for r in sfx:
        if not r.get('extra'):
            for k in r.get('from_rows', '').split(';'):
                cuerow[k.strip()] = r
    full_takes = {}
    for r in sfx:
        full_takes[r['id']] = full_takes.get(r['id'], 0) + r['takes_n']
    elb = read_tsv(os.path.join(HERE, '..', 'elite_boss_sound_reader', 'events.tsv'))
    items = 0
    own_items = 0
    shared_items = 0
    cost545 = 0
    takes545 = 0
    nocue = 0
    used_cues = set()
    for e in elb:
        if e['group'] != 'B' or not e['plan_says_sound'].startswith('yes'):
            continue
        c = cuerow.get('ELB:' + e['row'])
        if e['note'].startswith('kind own'):
            n_items = 1
            own_items += 1
        elif e['note'].startswith('kind shared'):
            n_items = len([m for m in e['members'].split(';') if m.strip()])
            shared_items += n_items
        else:
            continue
        items += n_items
        if c is None:
            nocue += n_items
            continue
        used_cues.add(c['id'])
        cost545 += n_items * c['one'] * full_takes[c['id']]
        takes545 += n_items * full_takes[c['id']]
    brows = [r for r in sfx if r['group'] == 'B']
    bcred = cr(sum(r['one'] * r['takes_n'] for r in brows))
    ucred = cr(sum(r['one'] * r['takes_n'] for r in sfx if r['id'] in used_cues))
    utakes = sum(r['takes_n'] for r in sfx if r['id'] in used_cues)
    groupb = {'items': items, 'own_items': own_items, 'shared_items': shared_items, 'items_no_cue': nocue,
              'cues_used_by_items': len(used_cues), 'takes_used_by_items': utakes, 'credits_used_by_items': ucred,
              'group_cues': ncue(brows), 'group_takes': sum(r['takes_n'] for r in brows), 'group_credits': bcred,
              'takes_if_545_own': takes545, 'credits_if_545_own': cr(cost545)}
    w('3b. Group B beside its other reading (ruling of Project Planner, 11:12 AM; a PROPOSAL until Brandon reads it)')
    w('   The 72 boss and giant cards name %d items on their `Sounds needed` lines (MEASURED by this script' % items)
    w('   on the sheet of elite_boss_sound_reader): %d have a sound of their own, %d share a family sound, %d have no cue.' % (own_items, shared_items, nocue))
    w('   %-58s %6s %6s %10s' % ('', 'cues', 'takes', 'credits'))
    w('   %-58s %6d %6d %10d' % ('the card items under the ruling (own where one body makes it)', len(used_cues), utakes, ucred))
    w('   %-58s %6d %6d %10d' % ('the same %d items if each had a sound of its own' % items, items, takes545, cr(cost545)))
    w('   %-58s %6d %6d %10d' % ('all of group B (with the deaths added and the fight frame)', ncue(brows), sum(r['takes_n'] for r in brows), bcred))
    w('   Same rate, same lengths, same takes in both lines; before the reserve.')
    w('')
    rs = P['reserve_share']
    w('4. The reserve for second tries (PROPOSAL)')""")

# 3 music block
sub("""        w('   generated with ElevenLabs: %d credits, and a reserve of %s on top: %d' % (
            cr(mcred), P['music_reserve_share'], cr(mcred * P['music_reserve_share'])))
        w('   reason of the music reserve: ' + P.get('music_reserve_reason', ''))
    w('   supplied by Brandon: 0 credits')
    w('')
""", """        w('   %-8s %6d %10s %10d' % ('all', mn, fmt_s(msec), cr(mcred)))
        w('   a. supplied by Brandon (the recommendation, a PROPOSAL): 0 credits; a supplied track is used at its own length')
        w('   b. generated with ElevenLabs, one take of every track: %d credits' % cr(mcred))
        w('   c. generated with ElevenLabs, two takes of every track: %d credits' % cr(2 * mcred))
        w('      ' + P.get('music_reserve_reason', ''))
        mm0 = rates.get('music_monthly_generation_minutes', {})
        w('   Two limits on generated music that are not credits (STATED, %s, read %s):' % (mm0.get('page', ''), mm0.get('read', '')))
        w('   1. music minutes a month by plan (takes thrown away count): the tracks are %s minutes in one take, %s in two' % (fmt_s(msec / 60.0), fmt_s(2 * msec / 60.0)))
        for plan in ('Starter', 'Creator', 'Pro'):
            if plan in mm0:
                def fits(m):
                    return 'fits' if m <= mm0[plan] else 'does not fit'
                w('      %-8s %5s minutes a month: one take %s, two takes %s in one month' % (plan, mm0[plan], fits(msec / 60.0), fits(2 * msec / 60.0)))
        w('   2. the licence: ' + rates.get('music_licence_line', ''))
    w('')
""")
sub("""    if mus:
        w('8c. Music minutes against""", """    if False:
        w('8c. Music minutes against""")

# 4 the proposed numbers: two lines he can say yes to apart
sub("""    w('7. The proposed number (PROPOSAL of Project Planner; the number is Brandon\\'s to set)')
    w('   sound effects, all three tiers, with the reserve: %d credits' % full['effects_rounded'])
    if full['all_rounded'] is not None:
        w('   the same with the music generated too:            %d credits' % full['all_rounded'])
    w('   must alone:                                        %d credits' % summary['must']['effects_rounded'])
    w('   must and should:                                   %d credits' % summary['must and should']['effects_rounded'])
""", """    w('7. The proposed numbers (PROPOSAL of Project Planner; each number is Brandon\\'s to set, and he can say yes to one line without the other)')
    w('   Line 1, effects and ambience (every cue that is not a music track), with the reserve:')
    w('      must alone:        %7d credits' % summary['must']['effects_rounded'])
    w('      must and should:   %7d credits' % summary['must and should']['effects_rounded'])
    w('      all three tiers:   %7d credits' % full['effects_rounded'])
    w('   Line 2, music:')
    w('      supplied by Brandon (recommended):       0 credits')
    if mcred is not None:
        w('      generated, one take of every track: %7d credits' % rnd(mcred))
        w('      generated, two takes of every track: %6d credits' % rnd(2 * mcred))
""")
sub("    for k in (2, 3, 4, 5):", "    for k in (2, 3, 4, 5, 6):")
sub("    js = {'summary': summary,", "    js = {'group_b': groupb, 'music_one_take_rounded': None if mcred is None else rnd(mcred), 'music_two_takes_rounded': None if mcred is None else rnd(2 * mcred), 'summary': summary,")
open(p, 'w').write(s)

r = json.load(open('rates.json'))
P = r['proposals']
P['reserve_reason'] = ("PROPOSAL: no failure rate has been measured on this project (UNKNOWN). One second try for one take in four is held back. "
                       "A failed take is paid: `Credits are charged per generation and not per download` (STATED, https://elevenlabs.io/pricing) and `All sales are final` "
                       "(STATED, https://elevenlabs.io/terms-of-use). The share is corrected from the first batch Brandon hears.")
P['music_reserve_share'] = 0
P['music_reserve_reason'] = ("PROPOSAL: music has no share held back; the second take is the reserve, and it is priced whole on its own line "
                             "(ruling of Project Planner, 11:21 AM: one take and two).")
r['music_licence_line'] = ("the Indie Game line: a game that has earned under 500,000 dollars since release, by a publisher under 1,000,000 dollars a year "
                           "(STATED, https://elevenlabs.io/music-terms, read 2026-12-02; PRACTICE.md 1.5). Above the line the music of these plans may not stay in the game. "
                           "The music plans Free to Pro are for individual use only (STATED, same page; STORES.md line 310).")
json.dump(r, open('rates.json', 'w'), indent=2)
print('ok')
