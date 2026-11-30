"""dk.strings: every word a screen shows comes from the plan.

Source: game-plan/GAME-PLAN-text.md (words by key) and game-plan/GAME-PLAN-catalogue.md (names by id) in the
repo. Repo root: environment variable DK_REPO; if it is not set, the first folder above this file that holds
game-plan/GAME-PLAN-text.md, else /home/user/workspace/tdr_r6. Read only.

The interface (names fixed Nov 30, 2026):

    from dk import strings
    strings.get(key)            -> {'key', 'text', 'room': (width_pt, size_pt, lines) or None, 'status', 'fills',
                                    'line', 'section', 'kind'}; raises strings.UnknownKey (a KeyError) naming the key
                                   kind is 'text', or 'rank_card' for the 72 rank card bodies (section 12): there
                                   'text' is the stat lines at the start values joined by a line end, 'lines' is
                                   the list of them, 'parts' is [(stat key, {fill: value}, setting)]
    strings.text(key)           -> the raw words, placeholders left in
    strings.fill(key, **vars)   -> the words with every {placeholder} filled; raises strings.Unfilled if one is left
    strings.longest(key)        -> the words with each placeholder at its longest value (section 2 of the file);
                                   longest(key, look='...') puts another value in place of the table's
    strings.used(key)           -> the placeholder names in a key's text
    strings.find(text)          -> list of keys whose text equals the words given
    strings.keys()              -> every key, in file order
    strings.placeholders()      -> {placeholder name: longest value}
    strings.names.get(id)       -> {'id', 'name', 'line', 'file', 'table', 'row'}; raises strings.UnknownKey
    strings.names.name(id)      -> the name
    strings.names.find(name)    -> list of ids with that name
    strings.names.ids()         -> every id, in file order
    strings.names.of(placeholder) -> the ids whose names can fill {weapon}, {item}, {relic}, {look}, {mount},
                                   {achievement}, {land}, {stage}, {lord}, {base_boss}
    strings.values(placeholder) -> the words the plan holds that can fill a placeholder: the names above, and for
                                   {boss}, {upgrade}, {rule}, {class}, {element} the lists the placeholder table names
    strings.values_source(placeholder) -> where those words were read
    strings.problems()          -> rows that could not be parsed: list of (file, line, why)

Where names come from (id -> shown name):
    GAME-PLAN-catalogue.md   every table with an ID column and a name column beside it: Store and Outfitter items,
                             mounts, achievements, weapons, evolved forms, fusions, the 176 Bestiary bodies; and
                             the eight lands from the headings "### LA1: Borderland Keep" (id LA1 to LA8)
    BALANCE-build.md         the 12 relics (first cell of the relic table: `relic_whetstone` / Whetstone); the
                             catalogue has no relic table
    GAME-PLAN-text.md        the 18 mutation stages (keys card.mutation.<id>.name); the catalogue has no stage table

Command line (run in dk_compose/):  python3 -m dk.strings            counts and rows not parsed
                                    python3 -m dk.strings KEY ...    one key or id
"""
import os, re

def _find_repo():
    """The plan's root: DK_REPO if set; else the first folder above this file that holds game-plan/GAME-PLAN-text.md
    (so a copy kept in the repo, under research/round7/compose/, reads the plan it lies in); else the workspace clone."""
    if os.environ.get('DK_REPO'): return os.environ['DK_REPO']
    d = os.path.dirname(os.path.abspath(__file__))
    while True:
        if os.path.isfile(os.path.join(d, 'game-plan', 'GAME-PLAN-text.md')): return d
        up = os.path.dirname(d)
        if up == d: return '/home/user/workspace/tdr_r6'
        d = up


REPO = _find_repo()
TEXT_FILE = os.path.join(REPO, 'game-plan', 'GAME-PLAN-text.md')
CATALOGUE_FILE = os.path.join(REPO, 'game-plan', 'GAME-PLAN-catalogue.md')
BUILD_FILE = os.path.join(REPO, 'game-plan', 'BALANCE-build.md')


class UnknownKey(KeyError):
    def __str__(self): return self.args[0] if self.args else ''


class Unfilled(ValueError):
    pass


_rows = None; _order = []; _ph = {}; _problems = []


def _cells(line):
    """Split one table row on the pipes that are not inside code marks."""
    out = []; cur = ''; code = False; s = line.strip()
    if s.startswith('|'): s = s[1:]
    if s.endswith('|'): s = s[:-1]
    i = 0
    while i < len(s):
        c = s[i]
        if c == '\\' and i + 1 < len(s) and s[i + 1] == '|': cur += '|'; i += 2; continue
        if c == '`': code = not code
        if c == '|' and not code: out.append(cur.strip()); cur = ''
        else: cur += c
        i += 1
    out.append(cur.strip()); return out


def _uncode(cell):
    m = re.fullmatch(r'`(.*)`', cell, re.S)
    return m.group(1) if m and '`' not in m.group(1) else None


def _load():
    global _rows, _order, _ph, _problems
    if _rows is not None: return
    rows = {}; order = []; ph = {}; problems = []; head = None; section = ''; body_room = None; rank = []
    with open(TEXT_FILE, encoding='utf-8') as f: lines = f.read().split('\n')
    for n, line in enumerate(lines, 1):
        if line.startswith('#'): section = line.lstrip('#').strip(); head = None; continue
        if not line.startswith('|'):
            head = None; m = re.search(r'Room for the joined body: (\d+)/(\d+)/(\d+)', line)
            if m: body_room = (float(m.group(1)), float(m.group(2)), int(m.group(3)))
            continue
        c = _cells(line)
        if all(re.fullmatch(r':?-+:?', x) for x in c): continue
        if head is None: head = [x.lower() for x in c]; continue
        if head == ['key', 'weapon id', 'rank', 'lines and fills']:
            key = _uncode(c[0]) if c else None
            if key is None or len(c) != 4: problems.append((TEXT_FILE, n, 'rank card row not read: ' + line[:80])); continue
            if key in rows: problems.append((TEXT_FILE, n, f'key twice: {key} (first on line {rows[key]["line"]})')); continue
            parts = []
            for p in c[3].split(';'):
                m = re.fullmatch(r'`([a-z0-9_.]+)`((?: [a-z_]+=[0-9.,+-]+)*)(?: from `([A-Za-z0-9_]+)`)?', p.strip())
                if not m: problems.append((TEXT_FILE, n, f'{key}: part not read: {p.strip()[:60]}')); parts = None; break
                parts.append((m.group(1), dict(x.split('=') for x in m.group(2).split()), m.group(3)))
            if parts is None: continue
            rows[key] = dict(key=key, text=None, room=body_room, status='', fills=c[3], line=n, section=section, kind='rank_card',
                             parts=parts, weapon=c[1], rank=int(c[2]) if c[2].isdigit() else c[2])
            order.append(key); rank.append(key); continue
        if head[:2] == ['placeholder', 'longest value used in the check']:
            val = _uncode(c[1]) if len(c) > 1 else None
            names = re.findall(r'`\{(\w+)\}`', c[0])
            if val is None or not names: problems.append((TEXT_FILE, n, 'placeholder row not read')); continue
            for nm in names: ph[nm] = val
            continue
        if head[0] != 'key' or 'text' not in head: continue
        d = dict(zip(head, c)); key = _uncode(d.get('key', '')); txt = _uncode(d.get('text', ''))
        if key is None or txt is None or len(c) != len(head):
            problems.append((TEXT_FILE, n, 'key or text not in code marks, or wrong number of cells: ' + line[:80])); continue
        room = None; m = re.fullmatch(r'(\d+(?:\.\d+)?)\s*/\s*(\d+(?:\.\d+)?)\s*/\s*(\d+)', d.get('room', ''))
        if m: room = (float(m.group(1)), float(m.group(2)), int(m.group(3)))
        elif 'room' in head: problems.append((TEXT_FILE, n, f'room not read for {key}: {d.get("room", "")[:60]}'))
        if key in rows: problems.append((TEXT_FILE, n, f'key twice: {key} (first on line {rows[key]["line"]})')); continue
        rows[key] = dict(key=key, text=txt, room=room, status=d.get('status', ''), fills=d.get('fills', ''), line=n, section=section, kind='text')
        order.append(key)
    _rows, _order, _ph, _problems = rows, order, ph, problems
    for key in rank:          # a rank card body: each part is a stat key filled at the start value
        r = rows[key]; ls = []
        for sk, vals, setting in r['parts']:
            if sk not in rows or rows[sk]['kind'] != 'text': problems.append((TEXT_FILE, r['line'], f'{key}: stat key {sk} has no text')); continue
            try: ls.append(_resolve(rows[sk]['text'], vals, sk))
            except Unfilled as e: problems.append((TEXT_FILE, r['line'], f'{key}: {e}'))
        r['lines'] = ls; r['text'] = '\n'.join(ls)
        if r['room'] is None: problems.append((TEXT_FILE, r['line'], f'{key}: no room found for rank card bodies'))


def get(key):
    _load()
    if key not in _rows: raise UnknownKey(f'no key "{key}" in {TEXT_FILE}')
    return dict(_rows[key])


def text(key): return get(key)['text']


def keys(): _load(); return list(_order)


def placeholders(): _load(); return dict(_ph)


def problems(): _load(); names._load(); return list(_problems) + list(names._problems)


def _plural_end(s, i):
    """s[i] is '{'; return the index after its matching '}'."""
    d = 0
    for j in range(i, len(s)):
        if s[j] == '{': d += 1
        elif s[j] == '}':
            d -= 1
            if d == 0: return j + 1
    raise Unfilled(f'bracket never closed in: {s}')


_PL = re.compile(r'\{(\w+),\s*plural,')


def _forms(body):
    """'one {a} other {b}' -> {'one': 'a', 'other': 'b'}"""
    out = {}; i = 0
    while i < len(body):
        m = re.compile(r'\s*(=\d+|\w+)\s*').match(body, i)
        if not m or m.end() >= len(body) or body[m.end()] != '{': break
        e = _plural_end(body, m.end()); out[m.group(1)] = body[m.end() + 1:e - 1]; i = e
    return out


def _num(v):
    try: return float(str(v).replace(',', ''))
    except ValueError: return None


def _resolve(s, vals, key, pick=None):
    """Fill plurals then plain placeholders. pick: None = by value, else a function (forms, var) -> form text."""
    out = ''; i = 0
    while True:
        m = _PL.search(s, i)
        if not m: out += s[i:]; break
        out += s[i:m.start()]; e = _plural_end(s, m.start()); var = m.group(1); forms = _forms(s[m.end():e - 1])
        if pick: form = pick(forms, var)
        else:
            if var not in vals: raise Unfilled(f'{key}: placeholder {{{var}}} was not given (plural)')
            n = _num(vals[var]); form = forms.get(f'={int(n)}') if n is not None and n == int(n) else None
            if form is None: form = forms.get('one') if n == 1 and 'one' in forms else forms.get('other')
            if form is None: raise Unfilled(f'{key}: plural has no form for {vals[var]}')
        out += _resolve(form.replace('#', '{' + var + '}'), vals, key, pick); i = e

    def sub(m):
        if m.group(1) not in vals: raise Unfilled(f'{key}: placeholder {{{m.group(1)}}} was not given')
        return str(vals[m.group(1)])
    return re.sub(r'\{(\w+)\}', sub, out)


def fill(key, **vars):
    """The words with every placeholder filled. A rank card body takes no fills (it is filled at the start values)."""
    r = get(key)
    return r['text'] if r['kind'] == 'rank_card' else _resolve(r['text'], vars, key)


def used(key):
    """The placeholder names a key's text holds, in order."""
    r = get(key); out = []
    for nm in re.findall(r'\{(\w+)[,}]', r['text'] if r['kind'] == 'text' else ''):
        if nm not in out: out.append(nm)
    return out


def longest(key, **override):
    """Each placeholder at its longest value (the placeholder table); a plural in its longest form (most characters
    after filling). override: other values for some placeholders, e.g. longest(key, look='Black and white dye, quartered')."""
    _load(); r = get(key)
    if r['kind'] == 'rank_card': return r['text']
    vals = dict(_ph); vals.update(override)
    return _resolve(r['text'], vals, key, pick=lambda forms, var: max(forms.values(), key=lambda f: len(_resolve(f.replace('#', '{' + var + '}'), vals, key, pick=lambda fo, v: max(fo.values(), key=len)))))


def find(text):
    _load(); return [k for k in _order if _rows[k]['kind'] == 'text' and _rows[k]['text'] == text]


class _Names:
    """Named things: id -> shown name. Sources are listed at the top of this file."""
    def __init__(self): self._rows = None; self._order = []; self._problems = []

    def _load(self):
        if self._rows is not None: return
        rows = {}; order = []; problems = []

        def add(i, nm, fpath, n, table, row):
            if i in rows:
                if rows[i]['name'] != nm: problems.append((fpath, n, f'id {i} has two names: "{rows[i]["name"]}" (line {rows[i]["line"]}) and "{nm}"'))
                else: rows[i].setdefault('also', []).append((os.path.basename(fpath), n))
                return
            rows[i] = dict(id=i, name=nm, line=n, file=os.path.basename(fpath), table=table, row=row); order.append(i)

        head = None; section = ''
        with open(CATALOGUE_FILE, encoding='utf-8') as f: lines = f.read().split('\n')
        for n, line in enumerate(lines, 1):
            if line.startswith('#'):
                section = line.lstrip('#').strip(); head = None
                m = re.fullmatch(r'(LA\d+): (.+)', section)
                if m: add(m.group(1), m.group(2), CATALOGUE_FILE, n, 'Lands (headings)', {})
                continue
            if not line.startswith('|'): head = None; continue
            c = _cells(line)
            if all(re.fullmatch(r':?-+:?', x) for x in c): continue
            if head is None: head = [x.lower() for x in c]; continue
            # an id column is one whose header ends in " id" or is "id"; its name is the next column with "name" in it
            pairs = []
            for j, h in enumerate(head):
                if h == 'id' or (h.endswith(' id') and h not in ('reward id',)):
                    k = next((q for q in range(j + 1, len(head)) if 'name' in head[q]), None)
                    if k is not None: pairs.append((j, k))
            if not pairs: continue
            if len(c) != len(head): problems.append((CATALOGUE_FILE, n, 'wrong number of cells: ' + line[:80])); continue
            d = dict(zip(head, c))
            for j, k in pairs:
                i = c[j].strip('`').strip(); nm = c[k].strip('`').strip()
                if not re.fullmatch(r'[A-Za-z0-9_]+', i) or not nm: problems.append((CATALOGUE_FILE, n, f'id or name not read ({head[j]}): ' + line[:80])); continue
                add(i, nm, CATALOGUE_FILE, n, section, d)
        # relics: BALANCE-build.md, first cell "`relic_x` / Name"
        try:
            with open(BUILD_FILE, encoding='utf-8') as f:
                for n, line in enumerate(f.read().split('\n'), 1):
                    m = re.match(r'\| `(relic_[a-z0-9_]+)` / ([^|]+?) \|', line)
                    if m: add(m.group(1), m.group(2).strip(), BUILD_FILE, n, 'Relics', {})
        except OSError as e: problems.append((BUILD_FILE, 0, f'relic names not read: {e}'))
        # mutation stages: GAME-PLAN-text.md, keys card.mutation.<id>.name
        _load()
        for k in _order:
            m = re.fullmatch(r'card\.mutation\.(mutation_[a-z0-9_]+)\.name', k)
            if m: add(m.group(1), _rows[k]['text'], TEXT_FILE, _rows[k]['line'], 'Mutation stages', {})
        self._rows, self._order, self._problems = rows, order, problems

    def get(self, id):
        self._load()
        if id not in self._rows: raise UnknownKey(f'no id "{id}" in {CATALOGUE_FILE} (nor a relic in BALANCE-build.md, nor a mutation stage in GAME-PLAN-text.md)')
        return dict(self._rows[id])

    def name(self, id): return self.get(id)['name']

    def find(self, name): self._load(); return [i for i in self._order if self._rows[i]['name'] == name]

    def ids(self): self._load(); return list(self._order)

    def longest(self, prefix=''):
        """The id with the longest name (most characters) among ids that start with prefix."""
        self._load(); c = [i for i in self._order if i.startswith(prefix)]
        return max(c, key=lambda i: len(self._rows[i]['name'])) if c else None

    def of(self, placeholder):
        """The ids whose names can fill a placeholder of the text file, where the tables say so: weapon, item,
        relic, look, mount, achievement, land, stage, lord. Else an empty list."""
        self._load(); t = lambda *tabs: [i for i in self._order if self._rows[i]['table'] in tabs]
        kind = lambda *w: [i for i in self._order if self._rows[i]['row'].get('kind and role', '').split(':')[0] in w]
        weapon = t('Weapons', 'Armoury and build IDs')
        return {'weapon': weapon, 'weapon_a': weapon, 'weapon_b': weapon, 'relic': t('Relics'), 'item': weapon + t('Relics'),
                'look': t('Armour', 'Dyes', 'Banners', 'Card Frames', 'Horse Cloth'), 'mount': t('Stable'), 'mount_caps': t('Stable'),
                'achievement': t('Achievements'), 'land': t('Lands (headings)'), 'land_caps': t('Lands (headings)'),
                'stage': t('Mutation stages'), 'stage_b': t('Mutation stages'), 'lord': kind('Lord'),
                'base_boss': kind('Boss', 'Giant', 'Lord')}.get(placeholder, [])


names = _Names()


SPINE_FILE = os.path.join(REPO, 'game-plan', 'SPINE.md')


def _values(placeholder):
    """-> (words, where they were read). Words that can fill a placeholder: names by id (names.of), and for
    {boss}, {upgrade}, {rule}, {class}, {element} the lists the placeholder table points at (ruled by the lead,
    2:05 AM MT, Nov 30, 2026: these five are checked against the plan's names)."""
    _load(); names._load(); p = placeholder
    if p.endswith('_caps') and p not in ('land_caps', 'mount_caps'):      # RULINGS-5 TT5: {item_caps}, {class_caps} are the base words in capitals
        w, src = _values(p[:-5]); return [x.upper() for x in w], src + ', set in capitals (RULINGS-5 TT5)'
    txt = lambda pre, skip=(): [_rows[k]['text'] for k in _order if k.startswith(pre) and not k.endswith(skip) and _rows[k].get('kind', 'text') == 'text']
    if p == 'boss':
        kind = lambda *w: [names.name(i) for i in names.ids() if names.get(i)['row'].get('kind and role', '').split(':')[0] in w]
        b = kind('Boss'); return b + kind('Giant', 'Lord') + ['Dread ' + x for x in b], \
            'the boss, giant and lord names of `GAME-PLAN-catalogue.md`, and each boss name with Dread in front (`ENEMIES-bosses.md` line 96)'
    if p == 'upgrade':
        st = [names.name(i) for i in names.ids() if names.get(i)['table'] == 'Weapons' and 'starter' in names.get(i)['row'].get('opened by', '').lower()]
        # ruled by the lead, 2:23 AM MT, Nov 30: {upgrade} stands inside a sentence, so the capitals names are set in mixed case
        return st + [w.title() for w in txt('menu.upgrades.up_', ('_desc',)) + txt('menu.upgrades.single_', ('_desc', '_note'))], \
            'the starter weapons of `GAME-PLAN-catalogue.md` (Opened by: starter) and the upgrade names `menu.upgrades.up_*` and `menu.upgrades.single_*` of the text file, set in mixed case (ruled by the lead, 2:23 AM MT, Nov 30)'
    if p == 'rule': return txt('menu.codex.rule_la'), 'the text file\'s keys `menu.codex.rule_la2` to `_la8` (the catalogue has no land rule names)'
    if p == 'element': return txt('card.element.'), 'the text file\'s keys `card.element.*` (the catalogue has no table of elements)'
    if p == 'class':
        out = []
        try:
            with open(SPINE_FILE, encoding='utf-8') as f:
                for line in f:
                    m = re.match(r'- (Speed|Health classes|Damage classes)[^:]*: (.+)', line)
                    if m: out += [re.sub(r'\s*[\d.]+%?(\s*\(.*\))?$', '', w.strip(' .')).strip() for w in m.group(2).rstrip('.\n').split(',')]
        except OSError: pass
        return [w for w in out if w], 'the speed, health and damage class words of `SPINE.md` lines 121 to 123 (the catalogue has no class words)'
    return [names.name(i) for i in names.of(p)], 'names of `GAME-PLAN-catalogue.md` by id (`strings.names.of`)'


def values(placeholder):
    """The words the plan holds that can fill a placeholder (an empty list for a number or a free value)."""
    return list(_values(placeholder)[0])


def values_source(placeholder): return _values(placeholder)[1]

def main(argv):
    if argv:
        for k in argv:
            try: r = get(k); print(k, '->', r); print('   longest:', longest(k))
            except UnknownKey:
                try: print(k, '->', names.get(k))
                except UnknownKey as e: print(e); return 1
        return 0
    ks = keys(); rk = [k for k in ks if get(k)['kind'] == 'rank_card']; ps = problems()
    print(f'{TEXT_FILE}: {len(ks)} keys ({len(ks) - len(rk)} with words, {len(rk)} rank card bodies), {len(placeholders())} placeholders')
    import collections
    src = collections.Counter(names.get(i)['file'] for i in names.ids())
    print(f'names: {len(names.ids())} ids (' + ', '.join(f'{v} from {k}' for k, v in src.items()) + ')')
    print(f'rows not parsed: {len(ps)}')
    for p in ps: print('  ', os.path.basename(p[0]), 'line', p[1], p[2])
    return 1 if ps else 0


if __name__ == '__main__':
    import sys
    sys.exit(main(sys.argv[1:]))
