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

    ks = strings.keys(); words = [k for k in ks if strings.get(k)['kind'] == 'text']; rank = [k for k in ks if strings.get(k)['kind'] == 'rank_card']
    print(f'source: {strings.TEXT_FILE}')
    print(f'keys: {len(ks)} ({len(words)} with words, {len(rank)} rank card bodies); placeholders: {len(strings.placeholders())}; names: {len(strings.names.ids())}')
    ps = strings.problems()
    print(f'rows not parsed: {len(ps)}')
    for p in ps: print(f'   {os.path.basename(p[0])} line {p[1]}: {p[2]}')
    check('no row left unparsed', not ps)

    # the same count by a plain search of the file: every table row that starts with a key in code marks
    raw = [l for l in open(strings.TEXT_FILE, encoding='utf-8').read().split('\n') if re.match(r'\| `[a-z][a-z0-9_]*(\.[a-z0-9_]+)+` \|', l)]
    check('every row that starts with a key was read', len(raw) == len(ks), f'{len(raw)} rows in the file, {len(ks)} keys read')
    # the plan's own count (game-plan/model/check_text_output.txt)
    try:
        m = re.search(r'Keys with text: (\d+); rank card keys: (\d+); total keys: (\d+)', open(os.path.join(strings.REPO, 'game-plan', 'model', 'check_text_output.txt')).read())
        check("the plan's own check counts the same", (len(words), len(rank), len(ks)) == tuple(int(x) for x in m.groups()), m.group(0))
    except Exception as e: check("the plan's own check counts the same", False, str(e))

    n = 0
    for k in ks:
        r = strings.get(k)
        try:
            t = strings.longest(k)
            if '{' in t or '}' in t or not t.strip(): bad.append(k); print(f'MISS  {k} (line {r["line"]}): longest() left a bracket or is empty: {t}')
            if r['room'] is None: bad.append(k); print(f'MISS  {k} (line {r["line"]}): no room')
            if r['kind'] == 'text':
                vals = {p: strings.placeholders()[p] for p in strings.used(k)}
                if strings.fill(k, **vals) != t and 'plural' not in r['text']: bad.append(k); print(f'MISS  {k}: fill with the longest values differs from longest()')
            n += 1
        except Exception as e: bad.append(k); print(f'MISS  {k} (line {r["line"]}): {e}')
    check('every key loads, has a room and fills with the longest values', n == len(ks), f'{n} of {len(ks)}')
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
    check('plural, longest', strings.longest('run.result.survival_bonus') == 'Survival bonus, 99 quarters', strings.longest('run.result.survival_bonus'))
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
