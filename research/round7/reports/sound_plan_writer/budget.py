#!/usr/bin/env python3
"""Computes the proposed ElevenLabs credit budget from cues.tsv, music.tsv and rates.json and
writes BUDGET.txt, budget.json and ORDER.tsv. Nothing in the budget is typed by hand: every
number comes from a row of cues.tsv or a value of rates.json. No call is made. ASCII only."""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *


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
    music_ids = set(r['id'] for r in read_tsv(os.path.join(HERE, 'music.tsv')))

    rule = P.get('billed_seconds_rule', 'exact')

    def billed(sec):
        if rule == 'ceil_whole_second':
            return float(math.ceil(sec - 1e-9))
        if rule == 'min_one_second':
            return max(1.0, sec)
        return sec

    sfx = []
    mus = []
    for c in cues:
        L = float(c['length_s'])
        takes = int(c['takes'])
        d = dict(c)
        d['L'] = L
        d['takes_n'] = takes
        if c['id'] in music_ids:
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

    out = []
    w = out.append
    w('BUDGET.txt: the proposed ElevenLabs credit budget of Dusk Knight. Made by budget.py from')
    w('cues.tsv, music.tsv and rates.json. Every number below is arithmetic on published rates')
    w('(MEASURED: computed), not a charge measured on Brandon\'s account (UNKNOWN until the first')
    w('authorized call). No call was made and no credit was spent to make this file.')
    w('')
    w('rates.json status: ' + rates.get('status', ''))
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
        n = len(rows)
        takes = sum(r['takes_n'] for r in rows)
        sec_first = sum(r['gen_s'] for r in rows)
        sec_all = sum(r['gen_s'] * r['takes_n'] for r in rows)
        first = sum(r['one'] for r in rows)
        var = sum(r['one'] * (r['takes_n'] - 1) for r in rows)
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
    w('   first takes = one take of every cue; more takes = the second and third different takes')
    w('   of the sounds heard most often (the takes column of cues.tsv).')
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
    rs = P['reserve_share']
    w('4. The reserve for second tries (PROPOSAL)')
    w('   share of the sound-effect credits held back: %s' % rs)
    w('   reason: ' + P['reserve_reason'])
    w('')
    w('5. Music (its own line, so that it can be struck)')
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
        w('   generated with ElevenLabs: %d credits, and a reserve of %s on top: %d' % (
            cr(mcred), P['music_reserve_share'], cr(mcred * P['music_reserve_share'])))
        w('   reason of the music reserve: ' + P.get('music_reserve_reason', ''))
    w('   supplied by Brandon: 0 credits')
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
        return base, reserve, mc, len(rows), sum(r['takes_n'] for r in rows), len(mrows)

    up = P['round_up_to']

    def rnd(x):
        return int(math.ceil((x - 1e-9) / up) * up)

    w('6. The totals (credits)')
    w('   %-18s %6s %6s %10s %9s %12s %14s | %8s %14s %16s' % (
        'what is made', 'cues', 'takes', 'effects', 'reserve', 'effects+res', 'rounded up', 'tracks', 'music+reserve', 'all, rounded up'))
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
    w('   The music columns are added only if the music is generated; supplied music adds 0.')
    w('')
    full = summary['all three tiers']
    w('7. The proposed number (PROPOSAL of Project Planner; the number is Brandon\'s to set)')
    w('   sound effects, all three tiers, with the reserve: %d credits' % full['effects_rounded'])
    if full['all_rounded'] is not None:
        w('   the same with the music generated too:            %d credits' % full['all_rounded'])
    w('   must alone:                                        %d credits' % summary['must']['effects_rounded'])
    w('   must and should:                                   %d credits' % summary['must and should']['effects_rounded'])
    w('')
    # comparison at auto length
    w('8. For comparison only: the same calls with the length left to the generator')
    w('   (%s credits a call whatever the length; the length is then not ours to set)' % auto)
    for name, tiers in scopes:
        rows = [r for r in sfx if r['tier'] in tiers]
        calls = sum(r['takes_n'] for r in rows)
        w('   %-18s %6d calls x %s = %d credits before the reserve' % (name, calls, auto, calls * auto))
    longer = [r for r in sfx if r['one'] > auto]
    w('   cues whose set-length take costs more than one open-length call: %d of %d' % (len(longer), len(sfx)))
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
    if mus:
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
    for t in TIERS:
        nm = 'first take, %s' % t
        stage_names.append(nm)
        for r in beds_first([r for r in sfx if r['tier'] == t]):
            add(nm, r, 1)
    for k in (2, 3):
        for t in TIERS:
            nm = 'take %d of the frequent sounds, %s' % (k, t)
            stage_names.append(nm)
            for r in beds_first([r for r in sfx if r['tier'] == t and r['takes_n'] >= k]):
                add(nm, r, k)
    run = 0
    for i, o in enumerate(order, 1):
        run += o['credits']
        o['call'] = i
        o['running_total'] = run
    write_tsv(os.path.join(HERE, 'ORDER.tsv'), ['call', 'stage', 'id', 'name', 'tier', 'take', 'seconds', 'billed_seconds', 'credits', 'running_total'], order)
    w('9. The order of spending (sound effects; the whole list call by call is ORDER.tsv)')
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
    w('   Inside every stage the ambience beds come first, then the groups in the order of the list.')
    w('   A cap below the proposed number stops the list where the running total meets it.')
    w('')
    w('10. What stays UNKNOWN until the first authorized call is measured')
    w('   The real charge of a call on Brandon\'s account, plan and tool; whether a set length is')
    w('   charged by the second or rounded; whether one request returns more than one sound and how')
    w('   that is charged. PROPOSAL: the first paid call is measured, rates.json is corrected and')
    w('   this script is run again before the second call.')
    with open(os.path.join(HERE, 'BUDGET.txt'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(out) + '\n')
    bygroup = []
    for g in GROUP_ORDER:
        rows = [r for r in sfx if r['group'] == g]
        if rows:
            bygroup.append({'group': g, 'name': GROUP_NAME[g], 'cues': len(rows), 'takes': sum(r['takes_n'] for r in rows),
                            'seconds': round(sum(r['gen_s'] * r['takes_n'] for r in rows), 2),
                            'credits': cr(sum(r['one'] * r['takes_n'] for r in rows))})
    js = {'summary': summary, 'beside': beside, 'by_group': bygroup,
          'music_by_tier': {t: {'tracks': len([r for r in mus if r['tier'] == t]),
                                'seconds': sum(r['L'] for r in mus if r['tier'] == t),
                                'credits': None if m_per_min is None else cr(sum(r['one'] * r['takes_n'] for r in mus if r['tier'] == t))} for t in TIERS},
          'music_reserve_share': P['music_reserve_share'], 'round_up_to': up,
          'sfx_first_takes': cr(sum(r['one'] for r in sfx)), 'sfx_more_takes': cr(sum(r['one'] * (r['takes_n'] - 1) for r in sfx)),
          'sfx_all': cr(sum(r['one'] * r['takes_n'] for r in sfx)),
          'short_cues_under_min': len([r for r in sfx if r['L'] < lim['sfx_min_s']]), 'sfx_billed_seconds_all_takes': sum(r['bill_s'] * r['takes_n'] for r in sfx),
          'music_minutes': round(msec / 60.0, 2), 'sfx_cues': len(sfx), 'sfx_takes': sum(r['takes_n'] for r in sfx),
          'sfx_seconds_all_takes': round(sum(r['gen_s'] * r['takes_n'] for r in sfx), 2),
          'music_tracks': len(mus), 'music_seconds': round(msec, 2),
          'music_credits': None if mcred is None else cr(mcred),
          'calls_in_order': len(order), 'rate_per_s': per_s, 'auto': auto, 'reserve_share': rs,
          'stages': [{'stage': nm, 'calls': len([o for o in order if o['stage'] == nm]),
                      'credits': sum(o['credits'] for o in order if o['stage'] == nm)} for nm in stage_names]}
    with open(os.path.join(HERE, 'budget.json'), 'w', encoding='utf-8') as f:
        json.dump(js, f, indent=1)
    print('\n'.join(out[:0]))
    print('BUDGET.txt written: %d sound-effect cues, %d takes, %d music tracks' % (len(sfx), js['sfx_takes'], len(mus)))


if __name__ == '__main__':
    main()
