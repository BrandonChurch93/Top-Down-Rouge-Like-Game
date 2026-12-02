#!/usr/bin/env python3
"""calc.py: the checker's own arithmetic. Written by sound_numbers_checker, not copied from
the writer. Reads cues.tsv, music.tsv, coverage.tsv and ORDER.tsv of the folder given and
returns every count and credit figure as a dict. Rule of the budget (CHECK-TASK.md, checker
one, point 1): a sound shorter than 0.5 s is generated at 0.5 s; the length of a take is
counted up to the next whole second; 40 credits a second; every take is one call; the fourth
and later takes of a must sound are bought in tier should; reserve one quarter; the total
rounded up to the next 500; music at 1,000 credits a minute."""
import os
import csv, sys, os, math, json, collections
from decimal import Decimal, ROUND_CEILING, ROUND_HALF_UP
from fractions import Fraction

RATE = 40            # credits a second, set length
OPEN = 200           # credits a call, length left open
REPORTED = 10        # credits a second, the outside report
MUSIC_PER_MIN = 1000
MUSIC_MIN_S = 3        # shortest piece the music generator makes (STATED by a page; see pages.tsv)
RESERVE = Fraction(1, 4)
ROUND_TO = 500
MIN_GEN = Decimal('0.5')
TIERS = ['must', 'should', 'could']
GROUPS = ['M', 'W', 'X', 'E', 'L', 'B', 'D', 'P', 'U', 'R', 'A', 'S']

def read_tsv(path):
    with open(path, encoding='utf-8', newline='') as fh:
        rd = csv.reader(fh, delimiter='\t', quoting=csv.QUOTE_NONE)
        rows = list(rd)
    head = rows[0]
    out = []
    for i, r in enumerate(rows[1:], start=2):
        d = dict(zip(head, r))
        d['_line'] = i
        d['_width'] = len(r)
        out.append(d)
    return head, out

def ceil500(x):
    return int(math.ceil(Fraction(x) / ROUND_TO) * ROUND_TO)

def gen_len(length):
    return max(Decimal(length), MIN_GEN)

def billed(length):
    return int(gen_len(length).to_integral_value(rounding=ROUND_CEILING))

def buy_tier(tier, take):
    """the tier in which a take is bought"""
    if tier == 'must' and take >= 4:
        return 'should'
    return tier

# Ruling SND-17 point 1 of Project Planner (STATED, its mail of Dec 2, 2026, 1:07 PM MT): a row that is a set of
# surfaces (B001, seven walls; M010, six grounds) is bought whole in the tier of its row; each take is the only take
# of its surface, so it is a first take, and the rule of the fourth and later takes does not reach it.
# The two rows are named here from the ruling, not read from the writer's SETS.tsv (check_snd17.py holds SETS.tsv
# against them). DK_RULE=written switches the exception off (the rule as CHECK-TASK.md wrote it), for comparing only.
SETS = ('B001', 'M010')
SET_WHOLE = set() if os.environ.get('DK_RULE') == 'written' else set(SETS)
SET_WHOLE |= set(x for x in os.environ.get('DK_SET_WHOLE', '').split(',') if x)
def is_set(cid):
    return cid in SET_WHOLE
def buy_of(c, take):
    if c['id'] in SET_WHOLE:
        return c['tier']
    return buy_tier(c['tier'], take)
def is_first(cid, take):
    """a first take: take 1 of a sound, or any take of a set"""
    return int(take) == 1 or cid in SET_WHOLE

def between(order, cues, number, by='column', sets=True, snd23=True):
    """A stated number spent by the rule of 10.2: whole tiers with a quarter of reserve while they fit; what is left
    buys first takes of the next tier in the order of ORDER.tsv (first-batch lines set aside), each with a quarter of
    reserve, until the next one does not fit. by='column': the tier column of ORDER.tsv; by='rule': the tier in which
    the rule buys the take. sets=True (ruling SND-17): a set is never bought in part: all its takes are bought at the
    place of its first take or the cut falls before that take. sets=False: the takes of a set are walked one by one
    (for comparing only)."""
    def tier_of(o):
        return o['tier'] if by == 'column' else buy_of(cues[o['id']], int(o['take']))
    paid = []; spent = 0; calls = 0
    for t in TIERS:
        c = sum(int(o['credits']) for o in order if tier_of(o) == t)
        if (spent + c) * 5 <= number * 4:
            paid.append(t); spent += c; calls += sum(1 for o in order if tier_of(o) == t)
        else:
            break
    res = spent / 4
    left = number - spent - res
    nxt = TIERS[len(paid)] if len(paid) < 3 else None
    k = 0; c2 = 0; calls2 = 0; stopped = ''; in_set = ''
    # ruling SND-23 (Project Planner, Dec 2, 2026, 1:51 PM MT, a PROPOSAL): a number that pays for no tier whole buys the
    # first batch first, out of the number itself (no reserve on it); a number under its credits buys nothing
    fb_all = [o for o in order if o['stage'].startswith('first batch')]
    fb_first = 0; nothing = False
    if not paid and snd23:
        fbc = sum(int(o['credits']) for o in fb_all)
        if number < fbc:
            nothing = True
        else:
            fb_first = fbc; left -= fbc
    if nxt and not nothing:
        walk = [o for o in order if tier_of(o) == nxt and not o['stage'].startswith('first batch')]
        for o in walk:
            cid = o['id']
            if is_set(cid) and sets:
                if int(o['take']) != 1:
                    continue
                grp = [x for x in walk if x['id'] == cid]
            elif is_set(cid) or int(o['take']) == 1:
                grp = [o]
            else:
                continue
            x = sum(int(g['credits']) for g in grp)
            if (c2 + x) * 5 <= left * 4:
                c2 += x; calls2 += len(grp); k += 1 if (int(o['take']) == 1) else 0
            else:
                stopped = 'before call %s (%s take %s)' % (o['call'], cid, o['take'])
                in_set = cid if is_set(cid) else ''
                break
    fbo = [] if (not paid and snd23) else [o for o in fb_all if tier_of(o) not in paid]
    return dict(nothing=nothing, batch_first_calls=len(fb_all) if fb_first else 0, batch_first_credits=fb_first, paid=paid, calls=calls, credits=spent, reserve=res, left=left, next=nxt, sounds=k, calls2=calls2, credits2=c2, reserve2=c2 / 4,
                unspent=left - c2 - c2 / 4, fb_calls=len(fbo), fb_credits=sum(int(o['credits']) for o in fbo), stopped=stopped, stopped_at_set=in_set)

def load(folder):
    hc, cues = read_tsv(os.path.join(folder, 'cues.tsv'))
    hm, music = read_tsv(os.path.join(folder, 'music.tsv'))
    hv, cov = read_tsv(os.path.join(folder, 'coverage.tsv'))
    ho, order = read_tsv(os.path.join(folder, 'ORDER.tsv'))
    return dict(cues=cues, music=music, cov=cov, order=order,
                heads=dict(cues=hc, music=hm, cov=hv, order=ho))

def compute(folder):
    L = load(folder)
    cues, music = L['cues'], L['music']
    music_ids = [m['id'] for m in music]
    mset = set(music_ids)
    # from the build of the ruling SND-14 on, music.tsv has a column kind: track or stinger.
    # Both are music (not sound effects); the track figures count the tracks alone.
    stset = set(m['id'] for m in music if m.get('kind', 'track') == 'stinger')
    tset = mset - stset
    sfx = [c for c in cues if c['id'] not in mset]
    trk = [c for c in cues if c['id'] in tset]
    sting = [c for c in cues if c['id'] in stset]
    R = {}
    R['music_ids_not_in_cues'] = sorted(mset - set(c['id'] for c in cues))
    R['sfx_cues'] = len(sfx)
    R['sfx_takes'] = sum(int(c['takes']) for c in sfx)
    R['tracks'] = len(tset)
    R['music_rows'] = len(music)
    R['tracks_in_cues'] = len(trk)
    R['loops'] = sum(1 for c in sfx if c['loop'] == 'loop')
    R['oneshots'] = sum(1 for c in sfx if c['loop'] == 'one-shot')
    R['loop_other'] = sum(1 for c in sfx if c['loop'] not in ('loop', 'one-shot'))
    R['takes_hist'] = dict(sorted(collections.Counter(int(c['takes']) for c in sfx).items()))
    R['max_takes'] = max(int(c['takes']) for c in sfx)
    R['longest_desc'] = max(len(c['sounds_like']) for c in sfx)
    R['longest_desc_all'] = max(len(c['sounds_like']) for c in cues)
    R['longest_sfx_s'] = str(max(Decimal(c['length_s']) for c in sfx))
    R['shortest_sfx_s'] = str(min(Decimal(c['length_s']) for c in sfx))
    R['old_cue_cues'] = sum(1 for c in sfx if c['old_cue'].strip())
    R['old_cue_cues_all'] = sum(1 for c in cues if c['old_cue'].strip())
    R['no_reader_row'] = sum(1 for c in sfx if not c['from_rows'].strip())
    R['under_half_s'] = sum(1 for c in sfx if Decimal(c['length_s']) < MIN_GEN)
    R['under_one_s'] = sum(1 for c in sfx if Decimal(c['length_s']) < 1)
    R['over_open_call'] = sum(1 for c in sfx if billed(c['length_s']) * RATE > OPEN)

    # every take of every sfx cue
    takes = []
    for c in sfx:
        for t in range(1, int(c['takes']) + 1):
            takes.append(dict(id=c['id'], group=c['group'], tier=c['tier'], take=t,
                              buy=buy_of(c, t), gen=gen_len(c['length_s']),
                              billed=billed(c['length_s']), credits=billed(c['length_s']) * RATE,
                              loop=c['loop']))
    R['_takes'] = takes
    tot = lambda f, k='credits': sum(x[k] for x in takes if f(x))
    cnt = lambda f: sum(1 for x in takes if f(x))

    # by tier, as bought (fourth and later takes of must in should) and as listed
    bt = {}
    for t in TIERS + ['all']:
        ft = (lambda x: True) if t == 'all' else (lambda x, t=t: x['buy'] == t)
        fl = (lambda x: True) if t == 'all' else (lambda x, t=t: x['tier'] == t)
        d = {}
        d['cues'] = len(sfx) if t == 'all' else sum(1 for c in sfx if c['tier'] == t)
        d['takes_bought'] = cnt(ft)
        d['takes_listed'] = cnt(fl)
        d['seconds_bought'] = str(sum((x['gen'] for x in takes if ft(x)), Decimal(0)).normalize())
        d['seconds_listed'] = str(sum((x['gen'] for x in takes if fl(x)), Decimal(0)).normalize())
        d['billed_seconds_bought'] = tot(ft, 'billed')
        d['first_credits'] = tot(lambda x: ft(x) and x['take'] == 1)
        d['more_credits'] = tot(lambda x: ft(x) and x['take'] > 1)
        d['credits_bought'] = tot(ft)
        d['credits_listed'] = tot(fl)
        d['noround_bought'] = float(sum((x['gen'] * RATE for x in takes if ft(x)), Decimal(0)))
        d['reported_bought'] = float(sum((x['gen'] * REPORTED for x in takes if ft(x)), Decimal(0)))
        d['open_calls_credits'] = cnt(ft) * OPEN
        bt[t] = d
    R['by_tier'] = bt
    R['first_takes_credits'] = tot(lambda x: x['take'] == 1)
    R['more_takes_credits'] = tot(lambda x: x['take'] > 1)
    R['takes_2_3_credits'] = tot(lambda x: x['take'] in (2, 3))
    R['takes_4plus_credits'] = tot(lambda x: x['take'] >= 4)
    R['billed_seconds'] = tot(lambda x: True, 'billed')
    R['gen_seconds'] = str(sum((x['gen'] for x in takes), Decimal(0)).normalize())
    R['raw_seconds'] = str(sum((Decimal(c['length_s']) * int(c['takes']) for c in sfx), Decimal(0)).normalize())

    # by group
    bg = {}
    for g in GROUPS:
        gc = [c for c in sfx if c['group'] == g]
        d = dict(cues=len(gc), takes=sum(int(c['takes']) for c in gc),
                 seconds=str(sum((x['gen'] for x in takes if x['group'] == g), Decimal(0)).normalize()),
                 credits=tot(lambda x: x['group'] == g))
        for t in TIERS:
            d[t + '_cues'] = sum(1 for c in gc if c['tier'] == t)
            d[t + '_takes_listed'] = sum(int(c['takes']) for c in gc if c['tier'] == t)
            d[t + '_takes_bought'] = cnt(lambda x: x['group'] == g and x['buy'] == t)
        bg[g] = d
    R['by_group'] = bg
    R['groups_other'] = sorted(set(c['group'] for c in sfx) - set(GROUPS))
    R['BD_cues'] = bg['B']['cues'] + bg['D']['cues']
    R['not_BD_cues'] = len(sfx) - R['BD_cues']

    # music
    mu = {}
    for t in TIERS + ['all']:
        tt = [c for c in trk if t == 'all' or c['tier'] == t]
        secs = sum((Decimal(c['length_s']) for c in tt), Decimal(0))
        mu[t] = dict(tracks=len(tt), seconds=str(secs.normalize() if secs else secs),
                     credits=float(secs * MUSIC_PER_MIN / 60))
    R['music'] = mu
    R['music_minutes'] = float(Decimal(mu['all']['seconds']) / 60)
    R['music_one_take'] = mu['all']['credits']
    R['music_two_takes'] = mu['all']['credits'] * 2
    R['music_loops'] = sum(1 for c in trk if c['loop'] == 'loop')
    # stingers on the music line: the listed seconds, and the seconds priced when the shortest
    # generated piece of music is MUSIC_MIN_S (a fact of a page, checked in pages.tsv, not of CHECK-TASK's rule)
    stg = {}
    for t in TIERS + ['all']:
        tt = [c for c in sting if t == 'all' or c['tier'] == t]
        listed = sum((Decimal(c['length_s']) for c in tt), Decimal(0))
        priced = sum((max(Decimal(c['length_s']), Decimal(MUSIC_MIN_S)) for c in tt), Decimal(0))
        stg[t] = dict(rows=len(tt), seconds=str(listed.normalize() if listed else listed), priced_seconds=str(priced.normalize() if priced else priced),
                      credits_listed=float(listed * MUSIC_PER_MIN / 60), credits=float(priced * MUSIC_PER_MIN / 60),
                      under_min=[c['id'] for c in tt if Decimal(c['length_s']) < MUSIC_MIN_S])
    R['stingers'] = stg
    R['_sting'] = sting

    # cumulative totals
    cum = {}
    names = [('must', ['must']), ('must and should', ['must', 'should']), ('all three tiers', TIERS)]
    for nm, ts in names:
        eff = sum(bt[t]['credits_bought'] for t in ts)
        res = Fraction(eff) * RESERVE
        mus = sum(Fraction(mu[t]['credits']).limit_denominator(1000) for t in ts)
        d = dict(cues=sum(bt[t]['cues'] for t in ts), takes=sum(bt[t]['takes_bought'] for t in ts),
                 effects=eff, reserve=float(res), together=float(eff + res),
                 rounded=ceil500(eff + res), tracks=sum(mu[t]['tracks'] for t in ts),
                 music=float(mus), everything=float(eff + res + mus),
                 everything_rounded=ceil500(eff + res + mus),
                 rounded_plus_music_rounded=ceil500(eff + res) + ceil500(mus),
                 open_calls=sum(bt[t]['takes_bought'] for t in ts) * OPEN,
                 noround=sum(bt[t]['noround_bought'] for t in ts),
                 reported=sum(bt[t]['reported_bought'] for t in ts))
        cum[nm] = d
    R['cum'] = cum

    # coverage
    cov = L['cov']
    cv = {}
    for g in GROUPS + ['all']:
        rr = [r for r in cov if g == 'all' or r['group'] == g]
        cv[g] = dict(things=len(rr), kinds=dict(collections.Counter(r['kind'] for r in rr)),
                     no_ids=sum(1 for r in rr if not r['cue_ids'].strip()))
    R['coverage'] = cv
    R['coverage_kinds'] = dict(collections.Counter(r['kind'] for r in cov))
    R['_L'] = L
    R['_sfx'] = sfx
    R['_trk'] = trk
    return R

if __name__ == '__main__':
    R = compute(sys.argv[1])
    out = {k: v for k, v in R.items() if not k.startswith('_')}
    print(json.dumps(out, indent=1)[:int(sys.argv[2]) if len(sys.argv) > 2 else 6000])
