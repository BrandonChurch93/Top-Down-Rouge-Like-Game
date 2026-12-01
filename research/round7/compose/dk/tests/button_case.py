"""The case of the words on buttons and tabs: the rule of RULINGS-G2 P2C-88, and every use that breaks it.

    python3 -B -m dk.tests.button_case            (no Chromium; prints the counts; exit 1 where a use breaks the rule)
    python3 -B -m dk.tests.button_case --write    (also writes list/button_case.md)
    python3 -B -m dk.tests.button_case --test     (made layouts: what counts, what breaks; exit 1 on a miss)

STATED dk_decisions/round7/lead/g2/RULINGS-G2.md P2C-88 (6:08 AM MT, Dec 1, 2026), the rule goes by the plate:
  (a) a command plate's word is in capitals: every `hero`, `main`, `second`, `second2`, `dock` and `warn` plate; a
      tab's word is in capitals; the word on a `tool` plate or a `small` plate is as its key gives (mixed case on the
      tools and inside notices; the small `BUY` keeps its capitals); a chip is mixed case;
  (b) the six group plates of Settings stay in mixed case (excepted here by the key's name);
  (d) one key cannot wear two cases.
What fails here (asked by the lead with the ruling): a command plate or a tab whose word has a small letter, the six
group keys excepted; and a key drawn on both a command plate and a `tool` or `small` plate in a case that breaks the
rule for either: mixed case breaks the command plate; capitals break a tool plate, whose word is in mixed case. A key
in capitals on a command plate and a `small` plate keeps the rule (the small `BUY`) and is listed, not failed.
What is read: every layout in layouts/ (examples and bad_ files left out). A button word is the text of a key that
(a) is drawn by an element whose `part` is a button or tab plate (`button.*`, `tab`), or (b) lies inside such a plate,
is set in a button or tab style and does not grow (a helper line or a price under the word is not the button's word).
The words are filled from dk/strings.py by the key, as compose.py fills them. The plate's kind: the element's `kind`
where it names one (`hero`, `hero_title`, `second2`, `dock`, `tool`), else by its role and part as dk/widgets.py
makes them (`primary` on `button.gold`: main; `secondary` on `button.iron`: second; on `button.warn`: warn; role
`small`: small). PROPOSAL (text tools builder): a `danger` plate (`button.danger`, the Delete save prompt) is a
command plate; the ruling does not name it.
"""
import collections, datetime, glob, json, os, re, subprocess, sys
from dk import measure as m, strings

ROOT = m.ROOT
RULING = 'RULINGS-G2 P2C-88'
COMMAND = ('hero', 'main', 'second', 'second2', 'dock', 'warn', 'danger')          # `danger`: PROPOSAL, see above
FREE = ('tool', 'small')
GROUP_KEYS = tuple('menu.settings.group_' + g for g in ('sound', 'display', 'danger', 'controls', 'gameplay', 'save'))          # P2C-88 (b)


def kind_of(plate):
    """The kind of plate an element is: 'tab', one of COMMAND, one of FREE, or None (a plate this script cannot name)."""
    part = str(plate.get('part', '')); role = plate.get('role'); k = plate.get('kind')
    if part == 'tab' or part.startswith('tab.') or role == 'tab': return 'tab'
    if k == 'hero_title': return 'hero'
    if k in COMMAND + FREE: return k
    if role == 'small': return 'small'
    if part.startswith('button.small'): return 'tool' if k == 'tool' else 'small'
    if part == 'button.gold': return 'main'
    if part == 'button.iron': return 'second'
    if part == 'button.warn': return 'warn'
    if part == 'button.danger': return 'danger'
    return None


def caps(text):
    """The words in capitals, the names of the blanks left as they are."""
    return ''.join(p if p.startswith('{') else p.upper() for p in re.split(r'(\{[^}]*\})', text))


def has_small(text):
    return any(c.islower() for c in re.sub(r'\{[^}]*\}', '', text))


def _plate(e):
    p = e.get('part'); return isinstance(p, str) and (p == 'tab' or p.startswith(('button.', 'tab.')) or p == 'button')


def _room(el, shape, RJ):
    """The width the lint gives the words of this element (fit_layout's judge)."""
    if el.get('role') == 'tab' and 'part' in el: return m.tab_room(el, shape, RJ)[0]
    role = el.get('role'); h = el['box'][3]
    pad = el.get('pad', RJ.get('label_inset_pt', 8) if (role in m._PAD_ROLES and 'part' in el) else (h if role == 'stepper' else 0))
    pl, pr = (pad, pad) if isinstance(pad, (int, float)) else pad; rw = el['box'][2] - pl - pr
    if el.get('icon') and el.get('icon_side', 'left') != 'top': rw -= m._icon_w(el['icon'], el.get('icon_h', round(h * 0.5, 2)))[0] + el.get('gap', 8)
    return rw


def read(layouts=None):
    """-> dict(files, uses=[dict(kind, key, words, file, shape, el, plate, inside)], nokey=[...], lines=[...], chips=[...])."""
    if layouts is None:
        layouts = []
        for f in sorted(glob.glob(os.path.join(ROOT, 'layouts', '**', '*.json'), recursive=True)):
            rel = os.path.relpath(f, ROOT)
            if any(p.startswith(('_', 'bad_')) for p in rel.split(os.sep)) or len(rel.split(os.sep)) < 3: continue          # a file at the top of layouts/ is a fixture of the pilot, not a screen (RULINGS-G2 P2C-94, point 2)
            try:
                with open(f, encoding='utf-8') as fh: layouts.append((rel, json.load(fh)))
            except (OSError, ValueError): pass
    uses = []; nokey = []; lines = []; chips = []
    def words(e):
        try:
            if e.get('text_key'): return strings.fill(e['text_key'], **(e.get('vars') or {}))
            if 'name_id' in e: return strings.names.name(e['name_id'])
            return str(e['text'])
        except Exception:
            try: return strings.longest(e['text_key'])
            except Exception: return None
    def walk(e, f, shape, plate):
        if isinstance(e, dict):
            mine = _plate(e); has = any(k in e for k in ('text_key', 'name_id', 'text'))
            if has and (e.get('role') == 'chip' or str(e.get('part', '')).startswith('chip')):
                chips.append(dict(key=e.get('text_key') or e.get('name_id'), words=words(e), file=f))
            elif has and (mine or plate):
                w = words(e); st = str(e.get('style', '')); word = mine or (st.startswith(('button_on_', 'tab_')) and not m.scales(st, e.get('scales'), e.get('fixed_size')))
                d = dict(kind='tab' if (e if mine else plate).get('part', '').startswith('tab') else 'button', key=e.get('text_key'), words=w, file=f, shape=shape, el=e,
                         plate=(e if mine else plate).get('part'), plate_el=(e if mine else plate), inside=not mine)
                if not word: lines.append(d)
                elif not e.get('text_key'): nokey.append(d)
                else: uses.append(d)
            for v in e.values():
                if isinstance(v, (dict, list)): walk(v, f, shape, e if mine else plate)
        elif isinstance(e, list):
            for v in e: walk(v, f, shape, plate)
    for f, L in layouts:
        if isinstance(L, dict): walk(L.get('elements', []), f, L.get('shape'), None)
    return dict(files=len(layouts), uses=uses, nokey=nokey, lines=lines, chips=chips)


def audit(layouts=None):
    """-> (what read() gives, {key: dict(key, text, line, status, kinds {kind: uses}, screens, small (the drawn words have a small
    letter), fails [(why, file, kind)], both (drawn on a command plate and on a tool or small plate)}, unnamed plates)."""
    R = read(layouts); keys = {}; unnamed = []
    for u in R['uses']:
        kind = kind_of(u['plate_el']); u['plate_kind'] = kind
        if kind is None: unnamed.append(u); continue
        k = keys.setdefault(u['key'], dict(key=u['key'], kinds=collections.Counter(), screens=set(), drawn=set(), fails=[], small_uses=0))
        k['kinds'][kind] += 1; k['drawn'].add(u['words']); k['screens'].add(u['file'].split(os.sep)[1] if os.sep in u['file'][8:] else u['file'])
        small = bool(u['words']) and any(c.islower() for c in u['words'])
        if small and (kind in COMMAND or (kind == 'tab' and u['key'] not in GROUP_KEYS)):
            k['fails'].append(('a small letter on a %s' % ('tab' if kind == 'tab' else kind + ' plate'), u['file'], kind))
    for k in keys.values():
        try: r = strings.get(k['key'])
        except Exception: r = None
        k['text'] = r['text'] if r else None; k['line'] = r.get('line') if r else None; k['status'] = r['status'] if r else ''
        k['small'] = any(w and any(c.islower() for c in w) for w in k['drawn'])
        cmd = [x for x in k['kinds'] if x in COMMAND]; free = [x for x in k['kinds'] if x in FREE]
        k['both'] = bool(cmd and free)
        if k['both'] and not k['small'] and 'tool' in free:          # capitals on a tool plate: the tools are in mixed case; mixed case on the command plate is failed above, use by use
            k['fails'] += [('capitals on a tool plate, of a key that a %s plate draws too' % cmd[0], u['file'], 'tool') for u in R['uses'] if u['key'] == k['key'] and u.get('plate_kind') == 'tool']
    return R, keys, unnamed


def write(R, keys, unnamed, path):
    now = subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p MT'], capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip() or datetime.datetime.now().isoformat()
    esc = lambda s: str(s).replace('|', '\\|')
    bad = sorted([k for k in keys.values() if k['fails']], key=lambda k: (k['line'] or 10 ** 6, k['key']))
    kinds = lambda k: ', '.join('%s %d' % kv for kv in sorted(k['kinds'].items()))
    both_ok = sorted([k for k in keys.values() if k['both'] and not k['fails']], key=lambda k: k['key'])
    groups = sorted([k for k in keys.values() if k['key'] in GROUP_KEYS], key=lambda k: k['key'])
    tools = sorted([k for k in keys.values() if set(k['kinds']) <= set(FREE)], key=lambda k: k['key'])
    chipk = sorted({str(c['key']) for c in R['chips']}); chipcaps = sorted({str(c['key']) for c in R['chips'] if c['words'] and not any(ch.islower() for ch in c['words'])})
    per = collections.Counter(u['plate_kind'] for u in R['uses'] if u.get('plate_kind'))
    o = ['# Button and tab words\' case: the rule of P2C-88, and every use that breaks it', '',
         f'Written by `python3 -B -m dk.tests.button_case --write` on {now}. Do not edit by hand; run it again. The layouts move as the writers work: the counts are of that minute.', '',
         '## The rule', '',
         'STATED `dk_decisions/round7/lead/g2/RULINGS-G2.md` P2C-88: (a) a command plate\'s word is in capitals (every `hero`, `main`, `second`, `second2`, `dock` and `warn` plate); a tab\'s word is in capitals; '
         'the word on a `tool` plate or a `small` plate is as its key gives; a chip is mixed case. (b) The six group plates of Settings stay in mixed case. (d) One key cannot wear two cases.', '',
         'What fails here (asked by the lead with the ruling): a command plate or a tab whose word has a small letter, the six group keys excepted by name; '
         'and a key drawn on both a command plate and a `tool` or `small` plate in a case that breaks the rule for either (mixed case breaks the command plate; capitals break a tool plate). '
         'PROPOSAL (text tools builder): a `danger` plate (`button.danger`) is read as a command plate; the ruling does not name it.', '',
         '## What was read', '',
         f'- MEASURED by this script: {R["files"]} layout files in `layouts/` (examples and `bad_` files left out); {len(R["uses"])} words on button and tab plates with a key, {len(keys)} keys; the words are filled from `dk/strings.py` by the key, as `compose.py` fills them.',
         '- Uses by the kind of plate: ' + ', '.join('%s %d' % kv for kv in sorted(per.items())) + '.',
         f'- Plates this script could not name a kind for: {len(unnamed)}' + (': ' + ', '.join(sorted({"`%s` (`%s`)" % (u["file"], u["plate"]) for u in unnamed})[:10]) if unnamed else '') + '.',
         f'- Words on a button or tab plate with no key: {len(R["nokey"])} elements in {len({d["file"] for d in R["nokey"]})} files'
         + (': ' + ', '.join(f'`{f}`' for f in sorted({d['file'] for d in R['nokey']})) if R['nokey'] else '') + '.',
         f'- Chips: {len(chipk)} keys and names, in capitals {len(chipcaps)}' + (': ' + ', '.join(f'`{x}`' for x in chipcaps) if chipcaps else '') + '.',
         '- Not seen: a button no layout draws yet; a key the layouts draw only as plain text.', '',
         f'## Uses that break the rule: {sum(len(k["fails"]) for k in bad)} uses, {len(bad)} keys', '']
    if bad:
        o += ['| key | line | words | why | uses that break | of uses | plates (uses) | screens | layouts (the first three) |', '|---|---|---|---|---|---|---|---|---|']
        for k in bad:
            why = sorted({f[0] for f in k['fails']}); files = sorted({f[1] for f in k['fails']})
            o.append(f'| `{k["key"]}` | {k["line"] or "new (ruling row)"} | `{esc(k["text"])}` | {"; ".join(why)} | {len(k["fails"])} | {sum(k["kinds"].values())} | {kinds(k)} | ' + ', '.join(sorted(k['screens']))
                     + ' | ' + ', '.join(f'`{f}`' for f in files[:3]) + (f' and {len(files) - 3} more' if len(files) > 3 else '') + ' |')
    else: o.append('None.')
    o += ['', f'## Keys on a command plate and on a small plate, in capitals: {len(both_ok)} (kept: the small plate\'s word is as its key gives)', '']
    o += ['| key | words | plates (uses) | screens |', '|---|---|---|---|'] + [f'| `{k["key"]}` | `{esc(k["text"])}` | {kinds(k)} | {", ".join(sorted(k["screens"]))} |' for k in both_ok] if both_ok else ['None.']
    o += ['', f'## The six group keys of Settings (P2C-88 (b)): {len(groups)} drawn', '', '| key | words | plates (uses) |', '|---|---|---|'] + [f'| `{k["key"]}` | `{esc(k["text"])}` | {kinds(k)} |' for k in groups]
    o += ['', f'## Keys drawn only on tool and small plates: {len(tools)} (as their key gives)', '', '| key | words | plates (uses) |', '|---|---|---|'] + [f'| `{k["key"]}` | `{esc(k["text"])}` | {kinds(k)} |' for k in tools]
    with open(path, 'w', encoding='utf-8') as f: f.write('\n'.join(o) + '\n')


def test():
    """Made layouts: what counts as a button word, the kind of its plate, what breaks the rule."""
    t = lambda **kw: {**dict(style='button_on_gold', size=18, box=[0, 0, 200, 40], scales=False), **kw}
    L = dict(shape='upright_phone', elements=[
        t(role='primary', part='button.gold', text_key='menu.common.cancel'),                                             # main, capitals: kept
        dict(role='secondary', part='button.iron', box=[0, 0, 300, 60], children=[
            t(text_key='menu.save.export_btn'),                                                                          # the word inside a second plate, mixed case: breaks
            dict(style='small', size=12, box=[0, 0, 200, 20], scales=True, text_key='menu.main.land_line', vars=dict(land='Borderland Keep', level=3))]),     # a helper line
        t(role='tab', part='tab', text_key='menu.settings.group_sound', style='tab_selected'),                           # a group key: excepted
        t(role='tab', part='tab', text_key='menu.codex.section_weapons', style='tab_selected'),                          # a tab in mixed case: breaks
        t(role='chip', part='chip', text_key='menu.codex.section_weapons', style='tab_selected'),
        t(role='secondary', part='button.iron', text='Loose words'),
        dict(style='small', size=12, box=[0, 0, 200, 20], text_key='menu.save.retry'),                                    # plain text, no plate
        t(role='small', part='button.small', text_key='menu.save.export_btn'),                                           # small, mixed: kept on this plate
        t(role='secondary', part='button.small.gold', kind='tool', text_key='run.card.tool_skip'),                       # tool, mixed: kept
        t(role='secondary', part='button.small', kind='tool', text_key='run.card.cancel'),                               # capitals on a tool plate ...
        t(role='secondary', part='button.warn', text_key='run.card.cancel'),                                             # ... of a key a warn plate draws too: breaks on the tool plate
        t(role='primary', part='button.gold', kind='hero', text_key='menu.store.buy'),                                   # capitals on a hero and on a small plate: kept, listed
        t(role='small', part='button.small', text_key='menu.store.buy'),
        t(role='secondary', part='button.danger', text_key='menu.save.delete_btn')])
    R, keys, unnamed = audit([('layouts/x/made_upright_phone.json', L)]); bad = []; n = [0]
    def want(what, got, exp):
        n[0] += 1
        if got != exp: bad.append(f'{what}: got {got}, want {exp}')
    want('button and tab words with a key', len(R['uses']), 11)
    want('the helper line is not a button word', [d['key'] for d in R['lines']], ['menu.main.land_line'])
    want('the chip is apart', [c['key'] for c in R['chips']], ['menu.codex.section_weapons'])
    want('words with no key', [d['words'] for d in R['nokey']], ['Loose words'])
    want('every made plate has a kind', len(unnamed), 0)
    want('kinds', sorted(set(u['plate_kind'] for u in R['uses'])), ['danger', 'hero', 'main', 'second', 'small', 'tab', 'tool', 'warn'])
    want('keys that break', sorted(k['key'] for k in keys.values() if k['fails']), ['menu.codex.section_weapons', 'menu.save.export_btn', 'run.card.cancel'])
    want('mixed case on a second plate breaks there and not on the small plate', [(f[2]) for f in keys['menu.save.export_btn']['fails']], ['second'])
    want('capitals on a tool plate break there', [f[2] for f in keys['run.card.cancel']['fails']], ['tool'])
    want('a group key on a tab is excepted', keys['menu.settings.group_sound']['fails'], [])
    want('capitals on a hero and a small plate are kept', (keys['menu.store.buy']['both'], keys['menu.store.buy']['fails']), (True, []))
    want('a tool word in mixed case is kept', keys['run.card.tool_skip']['fails'], [])
    want('plain text off a plate is not counted', 'menu.save.retry' in keys, False)
    want('kind_of: a title hero is a hero', kind_of(dict(role='primary', part='button.gold', kind='hero_title')), 'hero')
    want('kind_of: a dock', kind_of(dict(role='secondary', part='button.iron', kind='dock')), 'dock')
    want('has_small() does not read a blank\'s name', has_small('BUY {item_caps}?'), False)
    for k in strings.P2C88_CAPS: want('strings: %s is in capitals' % k[0], has_small(strings.get(k[0])['text']), False)
    for k in GROUP_KEYS: want('strings: %s stays in mixed case' % k, has_small(strings.get(k)['text']), True)
    print(f'button_case --test: {n[0]} checks: ' + ('PASS' if not bad else f'{len(bad)} MISSES'))
    for b in bad: print('   MISS', b[:300])
    return 1 if bad else 0


def main(argv):
    if '--test' in argv: return test()
    R, keys, unnamed = audit(); bad = [k for k in keys.values() if k['fails']]
    print(f'{R["files"]} layouts, {len(R["uses"])} button and tab words with a key ({len(keys)} keys); uses that break the rule of P2C-88: {sum(len(k["fails"]) for k in bad)} in {len(bad)} keys; '
          f'plates with no kind read: {len(unnamed)}; words with no key: {len(R["nokey"])} elements')
    for k in sorted(bad, key=lambda k: k['key']):
        print(f'   MISS  {k["key"]}  `{k["text"]}`  {len(k["fails"])} uses: ' + '; '.join(sorted({f[0] for f in k['fails']})) + '; first ' + sorted(f[1] for f in k['fails'])[0])
    if '--write' in argv:
        p = os.path.join(ROOT, 'list', 'button_case.md'); write(R, keys, unnamed, p); print('wrote', p)
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
