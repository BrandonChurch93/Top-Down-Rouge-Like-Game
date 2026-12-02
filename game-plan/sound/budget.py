#!/usr/bin/env python3
"""Computes the proposed ElevenLabs credit budget from cues.tsv, music.tsv and rates.json and
writes BUDGET.txt, budget.json and ORDER.tsv. Nothing in the budget is typed by hand: every
number comes from a row of cues.tsv or a value of rates.json. No call is made. ASCII only."""
import json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *


def read_lines(name):
    out = []
    p = os.path.join(HERE, 'src', name)
    for i, l in enumerate(open(p, encoding='utf-8'), 1):
        l = l.strip()
        if l and not l.startswith('#'):
            out.append(('%s line %d' % (name, i), l))
    return out


def fact(rates, key):
    for f in rates['facts']:
        if f['key'] == key:
            return f
    return None


def cr(x):
    """Credits as a whole number, rounded up."""
    return int(math.ceil(x - 1e-9))


def main():
    rates = load_rates()
    P = rates['proposals']
    lim = rates['limits']
    per_s = fact(rates, 'sfx_credits_per_second_set_length')['value']
    auto = fact(rates, 'sfx_credits_per_generation_auto_length')['value']
    mfact = fact(rates, 'music_credits_per_minute')
    m_per_min = mfact['value'] if mfact else None
    cues = read_tsv(os.path.join(HERE, 'cues.tsv'))
    mtsv = read_tsv(os.path.join(HERE, 'music.tsv'))
    music_ids = set(r['id'] for r in mtsv if r['kind'] != 'stinger')
    sting_ids = set(r['id'] for r in mtsv if r['kind'] == 'stinger')
    set_ids = set(r['id'] for r in read_tsv(os.path.join(HERE, 'SETS.tsv')))

    rule = P.get('billed_seconds_rule', 'exact')

    def billed(sec):
        if rule == 'ceil_whole_second':
            return float(math.ceil(sec - 1e-9))
        if rule == 'min_one_second':
            return max(1.0, sec)
        return sec

    sfx = []
    mus = []
    sting = []
    for c in cues:
        L = float(c['length_s'])
        takes = int(c['takes'])
        d = dict(c)
        d['L'] = L
        d['takes_n'] = takes
        if c['id'] in sting_ids:
            # a stinger is music (Project Planner, 12:40 PM); generated music is 3 s or longer
            d['gen_s'] = max(L, lim['music_min_s'])
            d['one'] = None if m_per_min is None else d['gen_s'] / 60.0 * m_per_min
            sting.append(d)
        elif c['id'] in music_ids:
            d['gen_s'] = L
            d['one'] = None if m_per_min is None else L / 60.0 * m_per_min
            mus.append(d)
        else:
            d['gen_s'] = max(L, lim['sfx_min_s'])
            d['bill_s'] = billed(d['gen_s'])
            d['one'] = d['bill_s'] * per_s           # one generation with the length set
            d['one_exact'] = d['gen_s'] * per_s      # the same with no rounding of the second
            d['one_auto'] = float(auto)              # one generation with the length left open
            sfx.append(d)
            # lead, 11:21 AM: takes four and five of a must cue are bought in tier should
            cap = P.get('must_takes_cap', 3)
            # a row that is a set of surfaces (SETS.tsv) is not capped: each take is another sound, not a variation
            if d['tier'] == 'must' and takes > cap and c['id'] not in set_ids:
                e = dict(d)
                e['extra'] = True
                e['tier'] = 'should'
                e['takes_n'] = takes - cap
                e['take0'] = cap
                d['takes_n'] = cap
                sfx.append(e)

    def ncue(rows):
        return sum(1 for r in rows if not r.get('extra'))

    out = []
    w = out.append
    w('BUDGET.txt: the proposed ElevenLabs credit budget of Dusk Knight. Made by budget.py from')
    w('cues.tsv, music.tsv and rates.json. Every number below is arithmetic on published rates')
    w('(MEASURED: computed), not a charge measured on Brandon\'s account (UNKNOWN until the first')
    w('authorized call). No call was made and no credit was spent to make this file.')
    w('')
    w('rates.json status: ' + rates.get('status', ''))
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
    w('')
    w('1. Rate facts used (STATED, each with its page and the day it was read)')
    for f in rates['facts']:
        w('   %-42s %-8s %s  (%s, read %s)' % (f['key'], f['value'], f['label'], f['page'], f['read']))
    w('   shortest generated sound effect: %s s; longest: %s s (%s)' % (lim['sfx_min_s'], lim['sfx_max_s'], lim.get('limits_source', '')))
    w('')
    w('   How one call is priced here: ' + P['billing_basis_reason'])
    w('   credits of one take = billed seconds x %s. A cue shorter than %s s is generated at %s s' % (per_s, lim['sfx_min_s'], lim['sfx_min_s']))
    w('   and trimmed on the machine at no cost. Every take is counted as one paid call.')
    w('   Billed seconds (rule %s): %s' % (rule, P.get('billed_seconds_reason', '')))
    w('')

    def block(rows):
        n = ncue(rows)
        takes = sum(r['takes_n'] for r in rows)
        sec_first = sum(r['gen_s'] for r in rows if not r.get('extra'))
        sec_all = sum(r['gen_s'] * r['takes_n'] for r in rows)
        first = sum(r['one'] for r in rows if not r.get('extra'))
        var = sum(r['one'] * (r['takes_n'] - (0 if r.get('extra') else 1)) for r in rows)
        return n, takes, sec_first, sec_all, first, var

    w('2. Sound effects by tier (set length, %s credits a second)' % per_s)
    w('   %-8s %6s %6s %10s %12s %12s %12s' % ('tier', 'cues', 'takes', 'seconds', 'first takes', 'more takes', 'credits'))
    tier_tot = {}
    for t in TIERS:
        rows = [r for r in sfx if r['tier'] == t]
        n, takes, s1, sa, first, var = block(rows)
        tier_tot[t] = (n, takes, sa, first, var)
        w('   %-8s %6d %6d %10s %12d %12d %12d' % (t, n, takes, fmt_s(sa), cr(first), cr(var), cr(first + var)))
    n, takes, s1, sa, first, var = block(sfx)
    w('   %-8s %6d %6d %10s %12d %12d %12d' % ('all', n, takes, fmt_s(sa), cr(first), cr(var), cr(first + var)))
    w('   first takes = one take of every cue; more takes = every further take, from the second to the last,')
    w('   of the sounds heard most often (the takes column of cues.tsv).')
    w('   Takes are counted here in the tier in which a take is bought: takes 4 and up of a must cue are bought')
    w('   in should. Not so a set of surfaces (the rows of SETS.tsv: B001, seven walls; M010, six grounds): it is')
    w('   bought whole in the tier of its row. Each take is the only take of its surface, so it is a first take and')
    w('   not a further take (rulings of Project Planner, Dec 2, 12:52 PM and 1:07 PM). In the order of part 9 every')
    w('   take of a set stands with the first takes of its tier, straight after its first one. A set is never')
    w('   bought in part. COUNTS.txt table 1 counts every take in the tier of its cue. Both are right.')
    w('')
    w('3. Sound effects by group')
    w('   %-3s %-50s %6s %6s %10s %10s' % ('', 'group', 'cues', 'takes', 'seconds', 'credits'))
    for g in GROUP_ORDER:
        rows = [r for r in sfx if r['group'] == g]
        if not rows:
            continue
        n, takes, s1, sa, first, var = block(rows)
        w('   %-3s %-50s %6d %6d %10s %10d' % (g, GROUP_NAME[g], n, takes, fmt_s(sa), cr(first + var)))
    w('')
    # group B under the ruling of 11:12 AM, beside 545 sounds of their own
    SFXID = {r['id']: r for r in sfx}
    COVIDS = {r['reader_row']: [x.strip() for x in r['cue_ids'].split(';') if x.strip()]
              for r in read_tsv(os.path.join(HERE, 'coverage.tsv')) if r['kind'] == 'event'}
    cuerow = {}
    for r in sfx:
        if not r.get('extra'):
            for k in r.get('from_rows', '').split(';'):
                cuerow[k.strip()] = r
    full_takes = {}
    for r in sfx:
        full_takes[r['id']] = full_takes.get(r['id'], 0) + r['takes_n']
    # the items of the boss and giant cards: group_b_items.tsv, written by the build from the elite and boss
    # reader's sheet; nothing outside this folder is read
    elb = read_tsv(os.path.join(HERE, 'group_b_items.tsv'))
    items = 0
    own_items = 0
    shared_items = 0
    cost545 = 0
    takes545 = 0
    nocue = 0
    used_cues = set()
    for e in elb:
        c = cuerow.get(e['reader_row'])
        n_items = int(e['items'])
        if e['kind'] == 'own':
            own_items += n_items
        else:
            shared_items += n_items
        if not n_items:
            continue
        items += n_items
        if c is None:
            nocue += n_items
            continue
        # an item row can use more than one cue (coverage.tsv, cue_ids): every one of them is counted
        for cc in [c] + [SFXID[i] for i in COVIDS.get(e['reader_row'], []) if i != c['id'] and i in SFXID]:
            used_cues.add(cc['id'])
            cost545 += n_items * cc['one'] * full_takes[cc['id']]
            takes545 += n_items * full_takes[cc['id']]
    brows = [r for r in sfx if r['group'] == 'B']
    bcred = cr(sum(r['one'] * r['takes_n'] for r in brows))
    ucred = cr(sum(r['one'] * r['takes_n'] for r in sfx if r['id'] in used_cues))
    utakes = sum(r['takes_n'] for r in sfx if r['id'] in used_cues)
    groupb = {'items': items, 'own_items': own_items, 'shared_items': shared_items, 'items_no_cue': nocue,
              'cues_used_by_items': len(used_cues), 'takes_used_by_items': utakes, 'credits_used_by_items': ucred,
              'group_cues': ncue(brows), 'group_takes': sum(r['takes_n'] for r in brows), 'group_credits': bcred,
              'takes_if_545_own': takes545, 'credits_if_545_own': cr(cost545)}
    # the second cut of the elite and boss reader: priced here, not applied
    giants = set(g['card'] for g in read_tsv(os.path.join(HERE, 'giant_cards.tsv')))
    cutg, cutd, dread_seen = set(), set(), {}
    for e in elb:
        if e['kind'] != 'own':
            continue
        c = cuerow.get(e['reader_row'])
        if c is None:
            continue
        card = e['card']
        if e['dread_only'] == 'yes':
            dread_seen[card] = dread_seen.get(card, 0) + 1
            if dread_seen[card] > 1:
                cutd.add(c['id'])
        elif card in giants and e['giant_only_move'] != 'yes':
            cutg.add(c['id'])
    cutall = cutg | cutd
    cutrows = [r for r in sfx if r['id'] in cutall]
    second_cut = {'giant_cards': len(giants), 'giant_cues': len(cutg), 'dread_cues': len(cutd),
                  'cues': len(cutall), 'takes': sum(r['takes_n'] for r in cutrows),
                  'credits': cr(sum(r['one'] * r['takes_n'] for r in cutrows)),
                  'credits_must': cr(sum(r['one'] * r['takes_n'] for r in cutrows if r['tier'] == 'must'))}
    groupb['second_cut'] = second_cut
    write_tsv(os.path.join(HERE, 'SECOND-CUT.tsv'), ['id', 'name', 'tier', 'takes', 'credits', 'why'],
              [{'id': r['id'], 'name': r['name'], 'tier': r['tier'], 'takes': r['takes_n'], 'credits': cr(r['one'] * r['takes_n']),
                'why': 'a Dread form sound beyond the first' if r['id'] in cutd else 'a giant sound outside its giant-only move'} for r in cutrows])
    w('3b. Group B beside its other reading (ruling of Project Planner, 11:12 AM; a PROPOSAL until Brandon reads it)')
    w('   The 72 boss and giant cards name %d items on their `Sounds needed` lines (MEASURED by this script' % items)
    w('   on the sheet of elite_boss_sound_reader): %d have a sound of their own, %d share a family sound, %d have no cue.' % (own_items, shared_items, nocue))
    w('   %-58s %6s %6s %10s' % ('', 'cues', 'takes', 'credits'))
    w('   %-58s %6d %6d %10d' % ('the card items under the ruling (own where one body makes it)', len(used_cues), utakes, ucred))
    w('   %-58s %6d %6d %10d' % ('the same %d items if each had a sound of its own' % items, items, takes545, cr(cost545)))
    w('   %-58s %6d %6d %10d' % ('all of group B (with the deaths added and the fight frame)', ncue(brows), sum(r['takes_n'] for r in brows), bcred))
    w('   Same rate, same lengths, same takes in both lines; before the reserve.')
    w('')
    w('3c. The first thing to drop if the number must be smaller than the list (named, not applied; the cues are listed in SECOND-CUT.tsv:')
    w('   ruling of Project Planner, 11:33 AM, no cut of giants or Dread forms is made in the list)')
    w('   The second cut of the elite and boss reader (its NOTES.md, section 9, question 3): a giant uses the')
    w('   family sounds of the regular enemy it is made from, lower in code, and keeps a sound of its own only for')
    w('   its giant-only move; a Dread form adds one sound only.')
    w('   MEASURED by this script: %d giant cards; %d cues of giants outside their giant-only move, %d cues of' % (
        second_cut['giant_cards'], second_cut['giant_cues'], second_cut['dread_cues']))
    w('   Dread forms beyond the first: %d cues, %d takes, %d credits before the reserve (%d of them in tier must).' % (
        second_cut['cues'], second_cut['takes'], second_cut['credits'], second_cut['credits_must']))
    w('')
    rs = P['reserve_share']
    w('4. The reserve for second tries (PROPOSAL)')
    w('   share of the sound-effect credits held back: %s' % rs)
    w('   reason: ' + P['reserve_reason'])
    w('')
    w('5. Music (decided by Brandon on Dec 2, 2026: supplied, 0 credits, no music is generated; what follows is a record of the line he did not choose)')
    mn = len(mus)
    msec = sum(r['L'] for r in mus)
    if m_per_min is None:
        mcred = None
        w('   tracks: %d, %s s together. The rate of generated music is not in rates.json yet (UNKNOWN).' % (mn, fmt_s(msec)))
    else:
        mcred = sum(r['one'] * r['takes_n'] for r in mus)
        w('   tracks: %d, %s s together (%s minutes), at %s credits a minute' % (mn, fmt_s(msec), fmt_s(msec / 60.0), m_per_min))
        w('   %-8s %6s %10s %10s' % ('tier', 'tracks', 'seconds', 'credits'))
        for t in TIERS:
            rows = [r for r in mus if r['tier'] == t]
            w('   %-8s %6d %10s %10d' % (t, len(rows), fmt_s(sum(r['L'] for r in rows)), cr(sum(r['one'] * r['takes_n'] for r in rows))))
        w('   %-8s %6d %10s %10d' % ('all', mn, fmt_s(msec), cr(mcred)))
        w('   a. supplied by Brandon (decided by him on Dec 2, 2026): 0 credits; a supplied track is used at its own length')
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
        ssec = sum(r['L'] for r in sting)
        scred = sum(r['one'] * r['takes_n'] for r in sting)
        w('   The stingers (music, not effects; Project Planner, Dec 2): %d, %s s together: %s' % (len(sting), fmt_s(ssec), ', '.join(r['id'] for r in sting)))
        w('      supplied with the tracks, or cut on the machine from the head or the end of a track: 0 credits')
        w('      not chosen, a record: generated with the music, one take each: %d credits; two takes: %d (not in the track figures above)' % (cr(scred), cr(2 * scred)))
        w('      generated music is %s s or longer (STATED, https://elevenlabs.io/docs/api-reference/music/compose , read 2026-12-02):' % fmt_s(lim['music_min_s']))
        w('      a shorter stinger is generated at that length and cut: %s' % (', '.join(r['id'] for r in sting if r['L'] < lim['music_min_s']) or 'none'))
    w('')

    # totals by scope
    def scope_total(tiers):
        rows = [r for r in sfx if r['tier'] in tiers]
        base = sum(r['one'] * r['takes_n'] for r in rows)
        reserve = base * rs
        mrows = [r for r in mus if r['tier'] in tiers]
        if m_per_min is None:
            mc = None
        else:
            mb = sum(r['one'] * r['takes_n'] for r in mrows)
            mc = mb * (1 + P['music_reserve_share'])
        return base, reserve, mc, ncue(rows), sum(r['takes_n'] for r in rows), len(mrows)

    up = P['round_up_to']

    def rnd(x):
        return int(math.ceil((x - 1e-9) / up) * up)

    w('6. The totals (credits)')
    w('   %-18s %6s %6s %10s %9s %12s %14s | %8s %14s %16s' % (
        'what is made', 'cues', 'takes', 'effects', 'reserve', 'effects+res', 'rounded up', 'tracks', 'music, 1 take', 'all, rounded up'))
    scopes = [('must', ['must']), ('must and should', ['must', 'should']), ('all three tiers', TIERS)]
    summary = {}
    for name, tiers in scopes:
        base, reserve, mc, n, tk, mn_ = scope_total(tiers)
        tot = base + reserve
        if mc is None:
            w('   %-18s %6d %6d %10d %9d %12d %14d | %8d %14s %16s' % (name, n, tk, cr(base), cr(reserve), cr(tot), rnd(tot), mn_, 'UNKNOWN', 'UNKNOWN'))
        else:
            w('   %-18s %6d %6d %10d %9d %12d %14d | %8d %14d %16d' % (name, n, tk, cr(base), cr(reserve), cr(tot), rnd(tot), mn_, cr(mc), rnd(tot + mc)))
        summary[name] = {'cues': n, 'takes': tk, 'effects': cr(base), 'reserve': cr(reserve),
                         'effects_with_reserve': cr(tot), 'effects_rounded': rnd(tot), 'tracks': mn_,
                         'music_with_reserve': None if mc is None else cr(mc),
                         'all_rounded': None if mc is None else rnd(tot + mc)}
    w('   rounded up = to the next %d. %s' % (up, P['round_reason']))
    w('   The music columns are a record: the music is supplied (decided by Brandon on Dec 2, 2026) and adds 0.')
    w('')
    full = summary['all three tiers']
    w('7. The proposed numbers (PROPOSAL of Project Planner; the number of line 1 is Brandon\'s to set; line 2 is decided by him)')
    w('   Line 1, effects and ambience (every cue that is not a music track or a stinger), with the reserve:')
    w('      must alone:        %7d credits' % summary['must']['effects_rounded'])
    w('      must and should:   %7d credits' % summary['must and should']['effects_rounded'])
    w('      all three tiers:   %7d credits' % full['effects_rounded'])
    w('   Line 2, music:')
    w('      supplied by Brandon (decided by him on Dec 2, 2026): 0 credits; the two lines below are a record')
    if mcred is not None:
        w('      generated, one take of every track: %7d credits' % rnd(mcred))
        w('      generated, two takes of every track: %6d credits' % rnd(2 * mcred))
    w('')
    # comparison at auto length
    w('8. For comparison only: the same calls with the length left to the generator')
    w('   (%s credits a call whatever the length; the length is then not ours to set)' % auto)
    for name, tiers in scopes:
        rows = [r for r in sfx if r['tier'] in tiers]
        calls = sum(r['takes_n'] for r in rows)
        w('   %-18s %6d calls x %s = %d credits before the reserve' % (name, calls, auto, calls * auto))
    longer = [r for r in sfx if r['one'] > auto]
    w('   cues whose set-length take costs more than one open-length call: %d of %d' % (ncue(longer), ncue(sfx)))
    w('')
    rep = fact(rates, 'sfx_reported_api_credits_per_second')
    beside = {}
    w('8b. Beside the budget, not the budget: the same list under other readings of the charge')
    w('   %-18s %16s %22s %26s' % ('what is made', 'the budget rule', 'no rounding, %s a s' % per_s, 'reported API rate, %s a s' % (rep['value'] if rep else '?')))
    for name, tiers in scopes:
        rows = [r for r in sfx if r['tier'] in tiers]
        a = sum(r['one'] * r['takes_n'] for r in rows)
        b = sum(r['one_exact'] * r['takes_n'] for r in rows)
        c = sum(r['gen_s'] * r['takes_n'] for r in rows) * (rep['value'] if rep else 0)
        beside[name] = {'budget_rule': cr(a), 'no_rounding': cr(b), 'reported_rate': cr(c)}
        w('   %-18s %16d %22d %26d' % (name, cr(a), cr(b), cr(c)))
    w('   All three columns are before the reserve. The reported rate is one test on another account')
    w('   (%s); it is shown so that the size of what is UNKNOWN can be seen.' % (rep['page'] if rep else ''))
    w('')
    mm = rates.get('music_monthly_generation_minutes', {})
    if False:
        w('8c. Music minutes against the monthly generation limit of each plan (STATED, %s)' % mm.get('page', ''))
        mins = msec / 60.0
        w('   tracks, one take each: %s minutes; with the music reserve: %s minutes' % (fmt_s(mins), fmt_s(mins * (1 + P['music_reserve_share']))))
        for plan in ('Starter', 'Creator', 'Pro'):
            if plan in mm:
                w('   %-8s %5s minutes a month: %s' % (plan, mm[plan], 'fits in one month' if mins * (1 + P['music_reserve_share']) <= mm[plan] else 'does not fit in one month'))
        w('')

    # spending order
    order = []
    def add(stage, r, take):
        order.append({'stage': stage, 'id': r['id'], 'name': r['name'], 'tier': r['tier'], 'take': take,
                      'seconds': fmt_s(r['gen_s']), 'billed_seconds': fmt_s(r['bill_s']), 'credits': cr(r['one'])})
    gi = {g: i for i, g in enumerate(GROUP_ORDER)}
    def beds_first(rows):
        return sorted(rows, key=lambda r: (0 if (r['group'] == 'A' and r['loop'] == 'loop') else 1, gi[r['group']], r['id']))
    stage_names = []
    # the first batch: every sound of the first minute of a run in land 1, and one sound of
    # each group that has none among them (lead, 11:42 AM). Rows named in src/first_batch.txt.
    fb_ids, fb_why = [], {}
    for where, line in read_lines('first_batch.txt'):
        k, _, why = line.partition('|')
        c = cuerow.get(k.strip())
        if c is None:
            raise SystemExit('first_batch.txt: no cue for ' + k)
        if c['id'] not in fb_ids:
            fb_ids.append(c['id'])
            fb_why[c['id']] = why.strip()
    firsts = [r for r in sfx if not r.get('extra')]
    have = set(r['group'] for r in firsts if r['id'] in fb_ids)
    for g in GROUP_ORDER:
        if g in have:
            continue
        cand = [r for r in firsts if r['group'] == g]
        if not cand:
            continue
        cand.sort(key=lambda r: (TIERS.index(r['tier']), 0 if 'LA1' in r['name'] else 1, r['id']))
        fb_ids.append(cand[0]['id'])
        fb_why[cand[0]['id']] = 'one sound of group %s, which has none in the first minute' % g
    nm0 = 'first batch: the first minute of play in land 1'
    stage_names.append(nm0)
    for r in beds_first([r for r in firsts if r['id'] in fb_ids]):
        add(nm0, r, 1)
    first_batch = {'calls': len(fb_ids), 'credits': cr(sum(r['one'] for r in firsts if r['id'] in fb_ids)),
                   'ids': fb_ids, 'why': fb_why,
                   'by_tier': {t: len([r for r in firsts if r['id'] in fb_ids and r['tier'] == t]) for t in TIERS}}
    for t in TIERS:
        nm = 'first take, %s' % t
        stage_names.append(nm)
        # a set of surfaces (SETS.tsv) whose first take stands in the first batch: the rest of it leads the stage
        for r in beds_first([r for r in firsts if r['tier'] == t and r['id'] in fb_ids and r['id'] in set_ids]):
            for k in range(2, r['takes_n'] + 1):
                add(nm, r, k)
        for r in beds_first([r for r in firsts if r['tier'] == t and r['id'] not in fb_ids]):
            add(nm, r, 1)
            # each take of a set is the only take of its surface, so it is a first take: straight after the first
            if r['id'] in set_ids:
                for k in range(2, r['takes_n'] + 1):
                    add(nm, r, k)
    max_takes = max(r.get('take0', 0) + r['takes_n'] for r in sfx if r['id'] not in set_ids)
    for k in range(2, max_takes + 1):
        for t in TIERS:
            nm = 'take %d, %s' % (k, t)
            stage_names.append(nm)
            for r in beds_first([r for r in sfx if r['tier'] == t and r['id'] not in set_ids and r.get('take0', 0) < k <= r.get('take0', 0) + r['takes_n'] and not (k == 1)]):
                add(nm, r, k)
    run = 0
    for i, o in enumerate(order, 1):
        run += o['credits']
        o['call'] = i
        o['running_total'] = run
    write_tsv(os.path.join(HERE, 'ORDER.tsv'), ['call', 'stage', 'id', 'name', 'tier', 'take', 'seconds', 'billed_seconds', 'credits', 'running_total'], order)
    w('9. The order of spending (sound effects; the whole list call by call is ORDER.tsv)')
    w('   A stated number is spent like this: the list is first cut to the tiers the number pays for, and inside that')
    w('   cut every sound gets its first take before any sound gets a further take.')
    w('   %-44s %6s %10s %14s' % ('stage', 'calls', 'credits', 'running total'))
    run = 0
    for nm in stage_names:
        rows = [o for o in order if o['stage'] == nm]
        if not rows:
            continue
        c = sum(o['credits'] for o in rows)
        run += c
        w('   %-44s %6d %10d %14d' % (nm, len(rows), c, run))
    w('   %-44s %6s %10d %14d' % ('reserve: second tries of failed sounds, last', '', cr(run * rs), cr(run * (1 + rs))))
    w('   The first batch is %d calls and %d credits: every sound of the first minute of a run in land 1 and one' % (first_batch['calls'], first_batch['credits']))
    w('   sound of each group that has none among them. Nothing else is made until Brandon has said that the character is right.')
    w('   Inside every stage the ambience beds come first, then the groups in the order of the list.')
    w('   A number below the whole list is not spent by running down ORDER.tsv until it is used up. The list is')
    w('   first cut to the tiers that the number pays for (part 6): the calls whose tier column is in those tiers, in')
    w('   the same order, with their reserve. Where a tier is paid whole the first batch is made whole; its calls')
    w('   outside the tiers paid for come out of the reserve.')
    w('   %-22s %6s %10s %9s %12s | %s' % ('the number pays for', 'calls', 'credits', 'reserve', 'rounded up', 'first-batch calls outside these tiers'))
    scopes = []
    for nm, ts in (('must', ['must']), ('must and should', ['must', 'should']), ('all three tiers', TIERS)):
        inn = [o for o in order if o['tier'] in ts]
        outb = [o for o in order if o['tier'] not in ts and o['stage'] == nm0]
        cin = sum(o['credits'] for o in inn)
        sc = {'name': nm, 'calls': len(inn), 'credits': cr(cin), 'reserve': cr(cin * rs), 'rounded': rnd(cin * (1 + rs)),
              'batch_calls_outside': len(outb), 'batch_credits_outside': cr(sum(o['credits'] for o in outb))}
        scopes.append(sc)
        w('   %-22s %6d %10d %9d %12d | %d calls, %d credits' % (nm, sc['calls'], sc['credits'], sc['reserve'], sc['rounded'], sc['batch_calls_outside'], sc['batch_credits_outside']))
    first_batch['scopes'] = scopes
    w('   A number between two tiers: what is left after the whole tiers buys first takes of the next tier in the')
    w('   order of the list, with their reserve at the same share. cut.py computes the cut from a stated number; the')
    w('   generating script prints it before the first call. Further takes are bought after Brandon has heard first takes.')
    w('   A number that pays for no tier whole buys the first batch first, out of the number itself (%d calls, %d credits);' % (first_batch['calls'], first_batch['credits']))
    w('   what is left buys first takes of must in the order of the list, with their reserve at the same share. A number')
    w('   under the credits of the first batch buys nothing, and the generating script makes no call (PROPOSAL of Project')
    w('   Planner, ruling of Dec 2, 1:51 PM).')
    import cut as cutmod
    ex_n = (scopes[0]['rounded'] + scopes[1]['rounded']) // 2 // 5000 * 5000
    ex = cutmod.cut([dict(o, credits=str(o['credits'])) for o in order], ex_n, rs)
    w('   An example only, not a proposed number: ' + cutmod.words(ex) + '.')
    w('   The first batch is a stage of its own, the listening gate.')
    first_batch['number'] = rnd(first_batch['credits'])
    w('   PROPOSAL of Project Planner: a first number for the first batch alone, %d credits (its %d credits rounded up),' % (first_batch['number'], first_batch['credits']))
    w('   so that the character is heard and the real charge is measured before the number for the rest is set.')
    w('')
    w('10. What stays UNKNOWN until the first authorized call is measured')
    w('   The real charge of a call on Brandon\'s account, plan and tool; whether a set length is')
    w('   charged by the second or rounded; whether one request returns more than one sound and how')
    w('   that is charged. PROPOSAL: the first two paid calls are measured (one must sound of one second and one')
    w('   ambience bed), rates.json is corrected and this script is run again before the third call.')
    with open(os.path.join(HERE, 'BUDGET.txt'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(out) + '\n')
    bygroup = []
    for g in GROUP_ORDER:
        rows = [r for r in sfx if r['group'] == g]
        if rows:
            bygroup.append({'group': g, 'name': GROUP_NAME[g], 'cues': ncue(rows), 'takes': sum(r['takes_n'] for r in rows),
                            'seconds': round(sum(r['gen_s'] * r['takes_n'] for r in rows), 2),
                            'credits': cr(sum(r['one'] * r['takes_n'] for r in rows))})
    js = {'cut_example': dict(ex, words=cutmod.words(ex)),
          'stingers': {'n': len(sting), 'ids': [r['id'] for r in sting], 'seconds': sum(r['L'] for r in sting),
                       'gen_seconds': sum(r['gen_s'] for r in sting), 'short': [r['id'] for r in sting if r['L'] < lim['music_min_s']],
                       'credits': None if m_per_min is None else cr(sum(r['one'] * r['takes_n'] for r in sting)),
                       'sfx_credits_were': cr(sum(max(r['L'], lim['sfx_min_s']) * per_s * r['takes_n'] for r in sting))},
          'group_b': groupb, 'music_one_take_rounded': None if mcred is None else rnd(mcred), 'music_two_takes_rounded': None if mcred is None else rnd(2 * mcred), 'summary': summary, 'beside': beside, 'by_group': bygroup,
          'music_by_tier': {t: {'tracks': len([r for r in mus if r['tier'] == t]),
                                'seconds': sum(r['L'] for r in mus if r['tier'] == t),
                                'credits': None if m_per_min is None else cr(sum(r['one'] * r['takes_n'] for r in mus if r['tier'] == t))} for t in TIERS},
          'music_reserve_share': P['music_reserve_share'], 'round_up_to': up,
          'sfx_first_takes': cr(block(sfx)[4]), 'sfx_more_takes': cr(block(sfx)[5]), 'max_takes': max_takes, 'first_batch': first_batch,
          'sfx_all': cr(sum(r['one'] * r['takes_n'] for r in sfx)),
          'short_cues_under_min': len([r for r in sfx if r['L'] < lim['sfx_min_s']]), 'sfx_billed_seconds_all_takes': sum(r['bill_s'] * r['takes_n'] for r in sfx),
          'music_minutes': round(msec / 60.0, 2), 'sfx_cues': ncue(sfx), 'sfx_takes': sum(r['takes_n'] for r in sfx),
          'sfx_seconds_all_takes': round(sum(r['gen_s'] * r['takes_n'] for r in sfx), 2),
          'music_tracks': len(mus), 'music_seconds': round(msec, 2),
          'music_credits': None if mcred is None else cr(mcred),
          'calls_in_order': len(order), 'rate_per_s': per_s, 'auto': auto, 'reserve_share': rs,
          'stages': [{'stage': nm, 'calls': len([o for o in order if o['stage'] == nm]),
                      'credits': sum(o['credits'] for o in order if o['stage'] == nm)} for nm in stage_names]}
    with open(os.path.join(HERE, 'budget.json'), 'w', encoding='utf-8') as f:
        json.dump(js, f, indent=1)
    print('\n'.join(out[:0]))
    print('BUDGET.txt written: %d sound-effect cues, %d takes, %d music tracks' % (ncue(sfx), js['sfx_takes'], len(mus)))


if __name__ == '__main__':
    main()
