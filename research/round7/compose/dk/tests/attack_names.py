"""RULINGS-G2 P2C-43 (d): a draft table of attack names for GAME-PLAN-catalogue.md.

An attack's shown name is a named thing: it lives in the catalogue under the attack's ID, as the ENEMIES-*.md files
write it. This reads the names where the plan writes them (strings.attack_rows(): the head of each attack card of
the 16 named elites in ENEMIES-elites.md and of the 8 lords in ENEMIES-lords.md), joins each to its body's ID in
the catalogue, and writes list/attack_names.md. It writes no name of its own; the IDs are a PROPOSAL.
Run:  python3 -B -m dk.tests.attack_names      (no browser; exit 1 on a miss)
"""
import collections, os, re, subprocess, sys

from dk import measure, strings

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'list', 'attack_names.md')
RULING = os.path.join(os.path.dirname(ROOT), 'dk_decisions', 'round7', 'lead', 'g2', 'part2', 'PART2-CORRECTIONS-2.md')
BAD = re.compile('[\u2014\u2013!"\u201c\u201d|`{}]')          # the text file's rules for a shown string (line 17), and what would break a table


def snake(s): return re.sub(r'[^a-z0-9]+', '_', s.lower().replace("'", '').replace('\u2019', '')).strip('_')


def rows():
    n = strings.names; n._load(); out = []; miss = []
    kind = lambda i: n.get(i)['row'].get('kind and role', '').split(':')[0].strip()
    bodies = {n.name(i): i for i in n.ids() if kind(i) in ('Named elite', 'Lord')}
    for r in strings.attack_rows():
        bid = bodies.get(r['body'])
        if not bid: miss.append(f'{r["file"]} line {r["line"]}: `{r["name"]}` is of `{r["body"]}`, which is no named elite or lord of the catalogue'); continue
        out.append(dict(r, body_id=bid, kind=kind(bid), id='attack_' + re.sub(r'^enemy_', '', bid) + '_' + snake(r['name'])))
    per = collections.Counter(r['body_id'] for r in out)
    for nm, i in bodies.items():
        if not per[i]: miss.append(f'`{nm}` (`{i}`, {kind(i)}): the plan gives it no attack card with a name')
        elif kind(i) == 'Named elite' and per[i] != collections.Counter(per[j] for j in bodies.values() if kind(j) == 'Named elite').most_common(1)[0][0]: miss.append(f'`{nm}` (`{i}`): {per[i]} named attacks; every other named elite has two cards in ENEMIES-elites.md')
    for i, c in collections.Counter(r['id'] for r in out).items():
        if c > 1: miss.append(f'the ID `{i}` is made {c} times')
    for r in out:
        if BAD.search(r['name']): miss.append(f'{r["file"]} line {r["line"]}: `{r["name"]}` holds a mark a shown string may not (GAME-PLAN-text.md line 17)')
        if measure.missing(r['name'], 'item_name'): miss.append(f'{r["file"]} line {r["line"]}: `{r["name"]}` holds a letter the typeface lacks: {measure.missing(r["name"], "item_name")}')
    return out, miss, bodies


def main():
    out, miss, bodies = rows(); room = strings.get('menu.codex.attack_name')['room']
    st = measure.style_for('x', room[1], key='menu.codex.attack_name')
    for r in out: r['w'] = measure.width(r['name'], st, room[1]); r['lines'] = len(measure.wrap(r['name'], st, room[1], room[0]))
    widest = max(out, key=lambda r: r['w']); longest = max(out, key=lambda r: len(r['name']))
    now = subprocess.run(['date', '+%-I:%M %p MT, %a %b %-d, %Y'], env=dict(os.environ, TZ='America/Boise'), capture_output=True, text=True).stdout.strip()
    ne = sum(1 for r in out if r['kind'] == 'Named elite'); nl = len(out) - ne
    o = ['# Attack names: a draft table for `GAME-PLAN-catalogue.md` (RULINGS-G2 P2C-43 (d), P2C-61 (a), (b), (d))', '',
         f'Written by `python3 -B -m dk.tests.attack_names` (text tools builder), {now}. The plan is not written by this tool: the lead carries the table into the plan at integration.', '',
         'STATED `RULINGS-G2.md` P2C-43 (d): an attack\'s shown name is a named thing; it lives in the catalogue under the attack\'s ID, as the `ENEMIES-*.md` files write it; the text file takes the placeholder `{attack}` and the line `menu.codex.attack_name`.', '',
         f'MEASURED by this script on the plan as it stands: {len(out)} attack names, {ne} of the {sum(1 for i in bodies.values() if "_" in i and strings.names.get(i)["row"].get("kind and role", "").startswith("Named elite"))} named elites (the head `#### Name, Elite` of each attack card in `ENEMIES-elites.md`) and {nl} of the 8 lords (the head `### V1. Name, Lord` in `ENEMIES-lords.md`). '
         f'No name is written here that the plan does not write. Names the plan lacks: {len(miss)}.', '',
         f'MEASURED (dk.measure, `{st}` at {room[1]:g}, the room of `menu.codex.attack_name`, {room[0]:g}/{room[1]:g}/{room[2]}): the widest is `{widest["name"]}`, {widest["w"]:.1f} pt (the value of `{{attack}}`); the one with the most letters is `{longest["name"]}`, {longest["w"]:.1f} pt; {sum(1 for r in out if r["lines"] > 1)} of {len(out)} take more than one line.', '',
         'PROPOSAL of the text tools builder; the first two stand by RULINGS-G2 P2C-61 (a):', '',
         '- The ID: `attack_`, the body\'s ID without `enemy_`, then the name in small letters with `_` between words. Why: it is unique without a counter, it sorts by land and body, and it reads as the name does. The lords\' card letters (V1 to R8) stay in their own column, since the lords\' file names its cards so.',
         '- The table stands in the catalogue\'s Bestiary section, after the eight land tables, under a head `### Attacks`. Why: an attack belongs to a body, and the bodies are named there.',
         '- Only the attacks of named elites and lords are in it. Why: `SCREENS-menus.md` line 236 gives attack names to those entries only (the 16 named elites; a lord\'s three phases, each with a new attack). A boss\'s signature (`ENEMIES-bosses.md` section 4.9) is not on its entry today.', '',
         '## The table', '', '| ID | Shown name | Body ID | Body | Card | Source |', '|---|---|---|---|---|---|']
    for r in out: o.append(f'| {r["id"]} | {r["name"]} | {r["body_id"]} | {r["body"]} | {r["code"]} | `{r["file"]}` line {r["line"]}{(" (the plan writes `" + r["plan_name"] + "`; ruled P2C-61 (b))") if r["name"] != r["plan_name"] else ""} |')
    o += ['', '## Names the plan lacks', ''] + ([f'- {m}' for m in miss] or ['None: every named elite has two named attack cards and every lord has named cards.']) + ['']
    # P2C-61 (d): the attack named on each phase of a lord's entry, by the ruling's rule from the plan's Fight order lines; checked against the ruling's own eight lines
    ph = strings.lord_phases(); ruled = {}
    try:
        for l in open(RULING, encoding='utf-8'):
            m = re.match(r'\s+- (.+?): Phase I (.+?) \((\w\d+)\); Phase II (.+?) \((\w\d+)\); Phase III (.+?)\.\s*$', l)
            if m: ruled[m.group(1)] = [[m.group(2)], [m.group(4)], re.findall(r'(?:^| and )(.+?) \(\w\d+\)', m.group(6))]
    except OSError: pass
    for r in ph:
        if len(ruled) and ruled.get(r['lord']) != r['phases']: miss.append(f'{r["lord"]}: the rule gives {r["phases"]} from `{r["file"]}` line {r["line"]}; the ruling writes {ruled.get(r["lord"])}')
    if len(ph) != 8: miss.append(f'{len(ph)} lords with a Fight order line; 8 wanted')
    o += ['## The attack named on each phase of a lord\'s entry (RULINGS-G2 P2C-61 (d))', '',
          'STATED `lead/g2/part2/PART2-CORRECTIONS-2.md` P2C-61 (d): each phase names the first card of its order that no earlier phase used; Phase III names the signature as well where that is another card. '
          f'MEASURED by this script: the rule, run on the eight `Fight order` lines of `ENEMIES-lords.md`, gives the lines below; {"they are the ruling\'s own eight lines, name for name" if len(ruled) == 8 and not any("the rule gives" in x for x in miss) else "CHECK: the ruling\'s lines were not all read or differ"}. '
          'A layout reads them from `strings.lord_phases()`.', '',
          '| Lord | Phase I | Phase II | Phase III | Fight order |', '|---|---|---|---|---|']
    for r in ph: o.append('| ' + ' | '.join([r['lord']] + [' and '.join(f'{n} ({c})' for n, c in zip(a, b)) for a, b in zip(r['phases'], r['cards'])]) + f' | `{r["file"]}` line {r["line"]} |')
    # P2C-61 (b): a ruled spelling the plan does not carry yet
    sp = [r for r in out if r['name'] != r['plan_name']]; gp = os.path.dirname(strings.TEXT_FILE); hits = []
    for old in strings.RULED_SPELLING:
        word = old.split()[0]
        for fn in sorted(os.listdir(gp)):
            if not fn.endswith('.md'): continue
            for n, l in enumerate(open(os.path.join(gp, fn), encoding='utf-8'), 1):
                if word in l: hits.append((fn, n, l.count(word), old in l))
    o += ['', '## A spelling ruled and not yet in the plan (RULINGS-G2 P2C-61 (b))', '']
    for r in sp: o.append(f'- `{r["plan_name"]}` (`{r["file"]}` line {r["line"]}) is shown as `{r["name"]}`: {strings.RULED_SPELLING[r["plan_name"]][1]}. The table above and `{{attack}}` carry the ruled word; the ID follows it.')
    if hits: o += ['- A row for the plan: every `Judgment` becomes `Judgement`. MEASURED by this script, the word stands ' + str(sum(h[2] for h in hits)) + ' times on ' + str(len(hits)) + ' lines: ' + ', '.join(f'`{fn}` line {n}' + (f' ({c} times)' if c > 1 else '') for fn, n, c, _ in hits) + '.']
    if not sp: o.append('None open: the plan carries every ruled spelling.')
    o.append('')
    open(OUT, 'w', encoding='utf-8').write('\n'.join(o))
    print(f'{len(out)} attack names ({ne} of named elites, {nl} of lords); names the plan lacks: {len(miss)}; widest `{widest["name"]}` {widest["w"]:.1f} pt; {"PASS" if not miss else "MISS"}; wrote {OUT}')
    for m in miss: print('  MISS', m)
    return 1 if miss else 0


if __name__ == '__main__': sys.exit(main())
