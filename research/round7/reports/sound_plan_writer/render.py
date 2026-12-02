#!/usr/bin/env python3
"""Renders SOUND.md from SOUND.frame.md, cues.tsv, music.tsv, coverage.tsv, counts.json,
budget.json and rates.json, so that no count, table or credit figure in SOUND.md is typed by
hand. Then checks the result (ASCII, dashes, quotation marks). ASCII only.

In the frame:
  {{= python expression }}   with C (counts.json), B (budget.json), R (rates.json), F (rate facts
                             by key), n() for a number with commas, s() for seconds
  {{TABLE:X}}                the list of one group
  {{MUSIC_TABLE}} {{GROUP_COUNTS}} {{FAMILIES}} {{RATE_FACTS}} {{BUDGET_TOTALS}}
  {{BUDGET_BESIDE}} {{ORDER_STAGES}} {{BUDGET_BY_GROUP}} {{LEFT_OUT}}
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from lib_readers import *


def n(x):
    return '{:,}'.format(int(x))


def esc(t):
    return t.replace('|', '/')


def main():
    C = json.load(open(os.path.join(HERE, 'counts.json')))
    B = json.load(open(os.path.join(HERE, 'budget.json')))
    R = load_rates()
    F = {f['key']: f for f in R['facts']}
    cues = read_tsv(os.path.join(HERE, 'cues.tsv'))
    music = {r['id']: r for r in read_tsv(os.path.join(HERE, 'music.tsv'))}
    cov = read_tsv(os.path.join(HERE, 'coverage.tsv'))
    byid = {c['id']: c for c in cues}

    def table(g):
        rows = [c for c in cues if c['group'] == g and c['id'] not in music]
        if not rows:
            return 'No sound in this group.'
        out = ['| ID | Name | When it plays | What it sounds like (the text given to the generator) | Seconds | Loop | Takes | Tier |',
               '|---|---|---|---|---:|---|---:|---|']
        for c in rows:
            out.append('| %s | %s | %s | %s | %s | %s | %s | %s |' % (
                c['id'], esc(c['name']), esc(c['plays_when']), esc(c['sounds_like']), c['length_s'], c['loop'], c['takes'], c['tier']))
        return '\n'.join(out)

    def stinger_table():
        rows = [c for c in cues if c['id'] in music and music[c['id']]['kind'] == 'stinger']
        out = ['| ID | Stinger | When it plays | What it is | Seconds | Tier | The sound effect at the same moment, on Effects volume |',
               '|---|---|---|---|---:|---|---|']
        for c in rows:
            out.append('| %s | %s | %s | %s | %s | %s | %s |' % (c['id'], esc(c['name']), esc(c['plays_when']), esc(c['sounds_like']),
                                                         c['length_s'], c['tier'], esc(music[c['id']]['beside'])))
        return '\n'.join(out)

    def music_table():
        rows = [c for c in cues if c['id'] in music and music[c['id']]['kind'] != 'stinger']
        if not rows:
            return 'No track is listed yet.'
        out = ['| ID | Track | Where it plays | Mood | Tempo (beats a minute) | Instruments | Seconds | Loop | Tier | The text given to the generator, if it is generated |',
               '|---|---|---|---|---:|---|---:|---|---|---|']
        for c in rows:
            m = music[c['id']]
            out.append('| %s | %s | %s | %s | %s | %s | %s | %s | %s | %s |' % (
                c['id'], esc(c['name']), esc(m['where']), esc(m['mood']), m['tempo_bpm'], esc(m['instruments']),
                c['length_s'], c['loop'], c['tier'], esc(c['sounds_like'])))
        return '\n'.join(out)

    def group_counts():
        out = ['| Group | Sounds | Takes | must | should | could | Things in the plan that use them |',
               '|---|---:|---:|---:|---:|---:|---:|']
        for g in GROUP_ORDER:
            rows = [c for c in cues if c['group'] == g and c['id'] not in music]
            things = C['coverage'].get(g, {})
            t = [len([c for c in rows if c['tier'] == x]) for x in TIERS]
            out.append('| %s (%s) | %d | %d | %d | %d | %d | %d |' % (
                GROUP_NAME[g], g, len(rows), sum(int(c['takes']) for c in rows), t[0], t[1], t[2],
                things.get('events', 0) + things.get('members', 0)))
        out.append('| All sound effects | %d | %d | %d | %d | %d | %d |' % (
            C['sfx_cues'], C['sfx_takes'], C['by_tier']['must']['cues'], C['by_tier']['should']['cues'],
            C['by_tier']['could']['cues'], C['coverage_all']['things']))
        out.append('| Music tracks, listed apart | %d | | | | | |' % C['music_tracks'])
        out.append('| Stingers, listed with the music | %d | | | | | |' % C['stingers'])
        return '\n'.join(out)

    def families():
        """Every cue that covers named members, with the members in full."""
        mem = {}
        for r in cov:
            if r['kind'] != 'member':
                continue
            for cid in re.split(r'[;, ]+', r['cue_ids']):
                if cid:
                    mem.setdefault(cid, [])
                    if r['thing'] not in mem[cid]:
                        mem[cid].append(r['thing'])
        out = []
        for g in GROUP_ORDER:
            ids = [c['id'] for c in cues if c['group'] == g and c['id'] in mem]
            if not ids:
                continue
            out.append('%s (%s):' % ('The boss warning, the music and the stingers' if g == 'S' else GROUP_NAME[g], g))
            out.append('')
            out.append('| Sound | Used by | How many |')
            out.append('|---|---|---:|')
            for cid in ids:
                out.append('| %s %s | %s | %d |' % (cid, esc(byid[cid]['name']), esc('; '.join(mem[cid])), len(mem[cid])))
            out.append('')
        return '\n'.join(out).rstrip() or 'No family is listed yet.'

    def rate_facts():
        out = ['| Fact | Value | Label | Page | Read | The page\'s words |', '|---|---:|---|---|---|---|']
        for f in R['facts']:
            out.append('| %s | %s | %s | %s | %s | `%s` |' % (f['key'], f['value'], f['label'], f['page'], f['read'], esc(f.get('words', ''))))
        return '\n'.join(out)

    def budget_totals():
        out = ['| What is made | Sounds | Takes | Sound effects | Reserve | Together | Rounded up | Music tracks | Music with its reserve, if generated | Everything, rounded up |',
               '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
        for k in ('must', 'must and should', 'all three tiers'):
            v = B['summary'][k]
            out.append('| %s | %d | %d | %s | %s | %s | %s | %d | %s | %s |' % (
                k, v['cues'], v['takes'], n(v['effects']), n(v['reserve']), n(v['effects_with_reserve']), n(v['effects_rounded']),
                v['tracks'], 'UNKNOWN' if v['music_with_reserve'] is None else n(v['music_with_reserve']),
                'UNKNOWN' if v['all_rounded'] is None else n(v['all_rounded'])))
        return '\n'.join(out)

    def budget_beside():
        out = ['| What is made | The budget rule | No rounding of the second | The reported API rate |', '|---|---:|---:|---:|']
        for k in ('must', 'must and should', 'all three tiers'):
            v = B['beside'][k]
            out.append('| %s | %s | %s | %s |' % (k, n(v['budget_rule']), n(v['no_rounding']), n(v['reported_rate'])))
        return '\n'.join(out)

    def order_stages():
        out = ['| Step | Calls | Credits | Running total |', '|---|---:|---:|---:|']
        run = 0
        for st in B['stages']:
            if not st['calls']:
                continue
            run += st['credits']
            out.append('| %s | %d | %s | %s |' % (st['stage'], st['calls'], n(st['credits']), n(run)))
        return '\n'.join(out)

    def left_out():
        rows = [r for r in cov if r['kind'] == 'event' and r['note'].startswith('left out')]
        if not rows:
            return 'Nothing the readers listed is left out.'
        out = ['| What | Where the plan has it | Why it has no sound of its own |', '|---|---|---|']
        for r in rows:
            out.append('| %s | %s | %s |' % (esc(r['thing']), esc(r['plan_ref']), esc(r['note'].replace('left out: ', ''))))
        return '\n'.join(out)

    def budget_by_group():
        out = ['| Group | Sounds | Takes | Seconds generated | Credits |', '|---|---:|---:|---:|---:|']
        for g in B['by_group']:
            out.append('| %s (%s) | %d | %d | %s | %s |' % (g['name'], g['group'], g['cues'], g['takes'], fmt_s(g['seconds']), n(g['credits'])))
        out.append('| All sound effects, before the reserve | %d | %d | %s | %s |' % (B['sfx_cues'], B['sfx_takes'], fmt_s(B['sfx_seconds_all_takes']), n(B['sfx_all'])))
        return '\n'.join(out)

    def plan_share():
        pc = R['plans_credits_per_month']
        full = B['summary']['all three tiers']
        pp = R['plans_price_usd_per_month']
        out = ['| Plan | Price a month | Credits a month | The proposed number for sound effects as a share of one month | With the music generated too |', '|---|---:|---:|---:|---:|']
        for plan in ('Starter', 'Creator', 'Pro', 'Scale'):
            a = 100.0 * full['effects_rounded'] / pc[plan]
            b = None if full['all_rounded'] is None else 100.0 * full['all_rounded'] / pc[plan]
            out.append('| %s | $%s | %s | %s | %s |' % (plan, pp[plan], n(pc[plan]), '%.0f%%' % a, 'UNKNOWN' if b is None else '%.0f%%' % b))
        return '\n'.join(out)

    blocks = {'BUDGET_BY_GROUP': budget_by_group, 'PLAN_SHARE': plan_share, 'MUSIC_TABLE': music_table, 'STINGER_TABLE': stinger_table, 'GROUP_COUNTS': group_counts, 'FAMILIES': families,
              'RATE_FACTS': rate_facts, 'BUDGET_TOTALS': budget_totals, 'BUDGET_BESIDE': budget_beside,
              'ORDER_STAGES': order_stages, 'LEFT_OUT': left_out}
    bg = {g['group']: g for g in B['by_group']}

    def tk(k):
        return len([c for c in cues if c['id'] not in music and c['takes'] == str(k)])
    enm = ''
    try:
        st = open(os.path.join(R7, 'enemy_sound_reader', 'COUNTS.txt'), encoding='utf-8').read()
        if 'FIRST HALF' in st:
            enm = ' Group E (regular enemies) holds lands 1 to 4 only today; lands 5 to 8 are still being read, so the count and the numbers will rise a little.'
    except OSError:
        enm = ' Group E (regular enemies) is not in yet.'
    chk = 'The check of the list against the 72 boss and giant cards read whole is still running as this file is made; its counts stand here when it is done.'
    cp = os.path.join(HERE, 'src', 'card_check.txt')
    if os.path.exists(cp):
        chk = open(cp, encoding='utf-8').read().strip()
    import json as _j
    rep = _j.load(open(os.path.join(R7, 'elite_boss_sound_reader', 'build_report.json'), encoding='utf-8'))
    env = {'rep': rep, 'open': open, 'chr': chr, 'chk': chk, 'bg': bg, 'tk': tk, 'enm': enm, 'C': C, 'B': B, 'R': R, 'F': F, 'n': n, 's': fmt_s, 'len': len, 'cues': cues, 'music': music, 'cov': cov,
           'round': round, 'float': float, 'str': str, 'sorted': sorted, 'set': set, 'int': int, 'sum': sum, 'max': max, 'min': min}
    frame = open(os.path.join(HERE, 'SOUND.frame.md'), encoding='utf-8').read()

    def sub(m):
        body = m.group(1).strip()
        if body.startswith('='):
            return str(eval(body[1:].strip(), dict(env, __builtins__={})))
        if body.startswith('TABLE:'):
            return table(body.split(':', 1)[1].strip())
        if body in blocks:
            return blocks[body]()
        raise SystemExit('unknown placeholder: ' + body)

    text = re.sub(r'\{\{(.*?)\}\}', sub, frame, flags=re.S)
    open(os.path.join(HERE, 'SOUND.md'), 'w', encoding='utf-8').write(text)

    # checks
    faults = []
    his = open(os.path.join(R7, 'lead', 'sound', 'BRIEF.md'), encoding='utf-8').read()
    planmd = open(os.environ.get('PLAN_MD', '/tmp/plan_5cf695e2/PLAN.md'), encoding='utf-8').read()
    his += planmd
    # his words of the afternoon of Dec 2, 2026, which PLAN.md at 5cf695e2 does not hold (ruling SND-25 of Project Planner)
    his += open(os.path.join(R7, 'lead', 'mail', 'p196', 'HIS-DEC2-AFTERNOON.txt'), encoding='utf-8').read()
    plan_straight = planmd.replace(chr(8217), "'")
    for i, line in enumerate(text.split('\n'), 1):
        # his words carry the letters of PLAN.md, a curly apostrophe too (Project Planner, 12:40 PM); all else is ASCII
        if not is_ascii(re.sub(r'"[^"]*"', '', line)):
            faults.append('line %d: not ASCII outside his words' % i)
        if line.count('"') % 2:
            faults.append('line %d: odd number of double quotes' % i)
        for q in re.findall(r'"([^"]*)"', line):
            if q not in planmd and q.replace(chr(8217), "'") in plan_straight:
                faults.append('line %d: his words differ from PLAN.md in an apostrophe: %s' % (i, q[:50]))
            if q not in his:
                faults.append('line %d: quoted words are not in BRIEF.md or PLAN.md: %s' % (i, q[:50]))
        if '/home/' in line or '/tmp/' in line or '/Users/' in line:
            faults.append('line %d: a path of one machine' % i)
        if re.match(r'^\s+([-*]|\d+\.)\s', line):
            faults.append('line %d: a bullet under a bullet or under a numbered point' % i)
        if 'PENDING' in line:
            faults.append('line %d: PENDING' % i)
        if '{{' in line or '}}' in line:
            faults.append('line %d: placeholder left' % i)
    with open(os.path.join(HERE, 'SOUND-CHECK.txt'), 'w') as f:
        f.write('Check of SOUND.md by render.py: %d faults. %d lines, %d bytes.\n' % (len(faults), text.count('\n'), len(text.encode())))
        for x in faults:
            f.write(x + '\n')
    print('SOUND.md: %d lines, %d bytes, %d faults' % (text.count('\n'), len(text.encode()), len(faults)))


if __name__ == '__main__':
    main()
