"""Test of dk/strings.py. Run in dk_compose/:  python3 -m dk.tests.test_strings

Every key in game-plan/GAME-PLAN-text.md loads; the count and every row that could not be parsed are printed with
its line. Exit code 1 if a check misses.
"""
import os, re, sys

from dk import strings


def main():
    bad = []
    def check(what, ok, detail=''):
        print(('ok    ' if ok else 'MISS  ') + what + (f': {detail}' if detail else ''))
        if not ok: bad.append(what)

    allk = strings.keys(); newk = [k for k in allk if strings.get(k).get('new')]          # keys a ruling created that the text file does not hold yet
    ks = [k for k in allk if k not in newk]; words = [k for k in ks if strings.get(k)['kind'] == 'text']; rank = [k for k in ks if strings.get(k)['kind'] == 'rank_card']
    print(f'source: {strings.TEXT_FILE}')
    print(f'keys in the file: {len(ks)} ({len(words)} with words, {len(rank)} rank card bodies); placeholders: {len(strings.placeholders())}; names: {len(strings.names.ids())}')
    rn = strings.ruled_new(); held = [r for r in rn if r['in_file']]
    print(f'keys new by a ruling (RULINGS-6, RULINGS-7), not in the file yet: {len(newk)} ({len([k for k in newk if strings.get(k)["room"] is None])} with no room in their row); entries the file holds already: {len(held)}')
    for r in held: print(f'   {r["key"]}: the file says `{r["file_text"]}`, the ruling `{r["text"]}`' + ('' if r['file_text'] == r['text'] else '  (the words differ; the file is used)'))
    for r in rn:
        if not r['in_file'] and r['after'] not in allk: check(f'{r["key"]}: the key it goes after is known', False, r['after'])
    ps = strings.problems()
    print(f'rows not parsed: {len(ps)}')
    for p in ps: print(f'   {os.path.basename(p[0])} line {p[1]}: {p[2]}')
    check('no row left unparsed', not ps)

    # the same count by a plain search of the file: every table row that starts with a key in code marks
    raw = [l for l in open(strings.TEXT_FILE, encoding='utf-8').read().split('\n') if re.match(r'\| `[a-z][a-z0-9_]*(\.[a-z0-9_]+)+` \|', l)]
    ret = strings.retired(); ret_in = [k for k, v in ret.items() if v['line']]
    print(f'keys retired by a ruling: {len(ret)} ({len(ret_in)} still have a row in the file)')
    check('every row that starts with a key was read', len(raw) == len(ks) + len(ret_in), f'{len(raw)} rows in the file, {len(ks)} keys read and {len(ret_in)} retired')
    for k, v in ret.items():
        try: strings.get(k); check(f'{k}: get() on a retired key fails', False)
        except strings.RetiredKey as e:
            if v['use']: check(f'{k}: get() on a retired key fails and names the key to use', v['use'] in str(e) and v['use'] in strings.keys(), str(e))
            else:          # no key takes its place (P2C-106 (b)): the error says so and why, and every key the reason names is a key
                named = re.findall(r'`([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)`', v['why'] or '')
                check(f'{k}: get() on a retired key fails, says no key takes its place and why', 'no key takes its place' in str(e) and bool(v['why']) and v['why'] in str(e) and all(x in strings.keys() for x in named), str(e))
    # P2C-106 (a): the one form of the clock
    cl = [d for d in strings.pending() if d['what'] == 'placeholder meaning' and d['name'] == 'clock']
    check('{clock}: the longest value of the table is in the form of P2C-106 (a)', strings.clock_ok(strings.placeholders()['clock']), strings.placeholders()['clock'])
    check('clock_ok: `03:30`, `07:42`, `15:00` pass; `3:30`, `7:00`, `10:60`, `100:00`, a dash and no words do not',
          all(strings.clock_ok(x) for x in ('03:30', '07:42', '15:00', '00:00', '99:59')) and not any(strings.clock_ok(x) for x in ('3:30', '7:00', '10:60', '100:00', '\u2013', '', ' 03:30', '03.30', '0330')))
    check('{clock}: the ruled words of its row are pending or in the file', len(cl) == 1 and (cl[0]['landed'] or cl[0]['line'] is not None), str(cl)[:200])
    # the plan's own count (game-plan/model/check_text_output.txt)
    try:
        m = re.search(r'Keys with text: (\d+); rank card keys: (\d+); total keys: (\d+)', open(os.path.join(strings.REPO, 'game-plan', 'model', 'check_text_output.txt')).read())
        infile = (len(words) + len(ret_in), len(rank), len(ks) + len(ret_in)); same = infile == tuple(int(x) for x in m.groups())          # the file's rows, the retired ones too
        # the old check's stored report is kept as a record and is not run again (lead, 3:18 AM MT, Nov 30, 2026: check_text_real is the plan's check), so it may lag the file
        print(('ok    ' if same else 'NOTE  ') + f"the old check's stored report (game-plan/model/check_text_output.txt, a record): {m.group(0)}" + ('' if same else f'; the file now holds {infile[0]}, {infile[1]}, {infile[2]}'))
    except Exception as e: print(f"NOTE  the old check's stored report was not read: {e}")

    n = 0
    for k in allk:
        r = strings.get(k)
        try:
            t = strings.longest(k)
            if '{' in t or '}' in t or not t.strip(): bad.append(k); print(f'MISS  {k} (line {r["line"]}): longest() left a bracket or is empty: {t}')
            if r['room'] is None and not r.get('new'): bad.append(k); print(f'MISS  {k} (line {r["line"]}): no room')
            if r['kind'] == 'text':
                vals = {p: strings.placeholders()[p] for p in strings.used(k)}
                kl = strings.key_longest(k)          # P2C-24: a key with a bound of its own is filled with one of its cases
                if kl:
                    fills = [strings.fill(k, **dict(vals, **c)) for c in kl['cases']]
                    if t not in fills or len(t) != max(len(x) for x in fills): bad.append(k); print(f'MISS  {k}: longest() is not the longest of the key\'s own cases')
                    for c in kl['cases']:
                        if set(c) - set(strings.used(k)): bad.append(k); print(f'MISS  {k}: its bound names a blank the key does not hold: {sorted(set(c) - set(strings.used(k)))}')
                elif strings.fill(k, **vals) != t and 'plural' not in r['text']: bad.append(k); print(f'MISS  {k}: fill with the longest values differs from longest()')
            n += 1
        except Exception as e: bad.append(k); print(f'MISS  {k} (line {r["line"]}): {e}')
    check('every key loads, has a room (a key new by a ruling may have none) and fills with the longest values', n == len(allk), f'{n} of {len(allk)}')
    und = sorted({p for k in words for p in strings.used(k) if p not in strings.placeholders()})
    check('every placeholder used is in the placeholder table', not und, ', '.join(und))

    # behaviour
    try: strings.get('no.such.key'); check('an unknown key raises and names the key', False)
    except strings.UnknownKey as e: check('an unknown key raises and names the key', 'no.such.key' in str(e), str(e))
    try: strings.fill('run.hud.health', hp=120); check('a placeholder left unfilled raises', False)
    except strings.Unfilled as e: check('a placeholder left unfilled raises', 'max_hp' in str(e), str(e))
    check('fill', strings.fill('run.hud.health', hp=120, max_hp=150) == '120 / 150', strings.fill('run.hud.health', hp=120, max_hp=150))
    check('plural, one', strings.fill('card.count.longbow', n=1) == '+1 Arrow', strings.fill('card.count.longbow', n=1))
    check('plural, other', strings.fill('card.count.longbow', n=3) == '+3 Arrows', strings.fill('card.count.longbow', n=3))
    check('plural, longest: the key\'s own bound (P2C-24, BALANCE.md line 1007: three marks)', strings.longest('run.result.survival_bonus') == 'Survival bonus, 3\u00a0quarters', strings.longest('run.result.survival_bonus'))
    check('plural, a count given', strings.fill('run.result.survival_bonus', n=99) == 'Survival bonus, 99\u00a0quarters', strings.fill('run.result.survival_bonus', n=99))
    check('a bound of a key: {dps}', strings.longest('run.result.damage_dps') == '9,999\u00a0DPS', strings.longest('run.result.damage_dps'))          # a no-break space before the unit (the lead's mail of 9:43 PM MT, Dec 1, 2026)
    check('find', strings.find('PAUSED') == ['run.pause.title'], str(strings.find('PAUSED')))
    check('find gives every key with those words', len(strings.find('RESUME')) > 1, str(strings.find('RESUME')))
    check('a rank card body', strings.get('card.weapon.greatsword.rank2')['lines'] == ['Damage +33%'], str(strings.get('card.weapon.greatsword.rank2')['lines']))
    check('names: weapon', strings.names.name('greatsword') == 'Greatsword')
    check('names: evolved form', strings.names.name('evolved_crimson_oath') == 'Crimson Oath')
    check('names: land', strings.names.name('LA1') == 'Borderland Keep')
    check('names: relic (from BALANCE-build.md)', strings.names.name('relic_gamblers_bones') == "Gambler's Bones")
    check('names: mutation stage (from the text file)', strings.names.name('mutation_holy_halo') == 'Halo')
    check('names: find', strings.names.find('Wingless Drake') == ['mount_wingless_drake'], str(strings.names.find('Wingless Drake')))
    try: strings.names.get('no_such_id'); check('an unknown id raises and names the id', False)
    except strings.UnknownKey as e: check('an unknown id raises and names the id', 'no_such_id' in str(e))
    # the placeholder table's longest names against the names read
    for ph, pre in (('mount', 'mount_'), ('achievement', 'achievement_'), ('relic', 'relic_'), ('land', 'LA')):
        i = strings.names.longest(pre); nm = strings.names.name(i)
        check(f'longest {{{ph}}} in the placeholder table is as long as the longest name read', len(strings.placeholders()[ph]) >= len(nm), f'table "{strings.placeholders()[ph]}", longest read "{nm}"')
    print(f'\n{"PASS" if not bad else "MISS"}: {len(bad)} misses')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
