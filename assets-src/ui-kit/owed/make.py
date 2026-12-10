#!/usr/bin/env python3
"""Row O1755 of work/OWED.md, THE LIST FIRST: the icons the kit's own list names and no row of the kit's register
draws, each with what a carried layout lays in its place and the kit builder's pick. No picture is made by this
script and none is read: it counts names in files of the tree and writes one table.

    python3 assets-src/ui-kit/owed/make.py            writes assets-src/ui-kit/owed/ICONS-OWED.md; exit 1 on a fault
    python3 assets-src/ui-kit/owed/make.py --check    writes nothing; exit 1 on a fault, or when the table in the
                                                      tree is not the one the tree gives now

WHAT IS READ, all of it files of the tree:
  parts/ICONS.json                    the mapper's list of the kit's icons; the icons of this table are its rows
                                      whose `row` is null (the register draws none of them);
  public/assets/ui/kit/register.json  the kit's register as shipped: `parts`, `by_code`, `lacking`;
  src/ui/layouts, src/packs/layouts   the carried layouts (never written here): every `part` and every `icon` an
                                      element names. An icon named by a path into the record's part pictures is
                                      read as the composer reads it (src/ui/compose.ts, iconPart: the part whose
                                      name leads the file's name, the longest such name);
  src/**/*.ts                         the words in quotes that begin `icon.`;
  src/data/ui/icons.json              the names of the glyphs by code and the names read as another's;
  assets-src/ui-kit/owed/picks.json   the picks, by hand.

WHAT IS HELD, each a fault (exit 1):
  the picks are those of the icons with no row, no more and no fewer (but see IN_NOW);
  no name of picks.json is a row of the register;
  no element of a layout, and no word of the code, asks an icon by a name of picks.json (so no player meets a
  plate for one of them);
  IN_NOW, the fourth pick (KIT 117): the kit has made a row of the icon and the list, another seat's file, still
  says none. The first of its names IS a row of the register (a fault when it is not) and may be asked and named;
  its other names are held as every name. The day the list's keeper writes the row, the pick may stay until it is
  taken out here: a pick of an icon the list gives a row is held only as IN_NOW, the list's row the first of its
  names;
  every name a carried layout asks as a part or an icon is a row of the register;
  every line of `stands` counts above none, and where it says `no_icon` not one of the elements carries an icon;
  the register lacks nothing.
"""
import collections, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
HERE = 'assets-src/ui-kit/owed'
LIST = 'parts/ICONS.json'
REGISTER = 'public/assets/ui/kit/register.json'
TREES = {'carried': 'src/ui/layouts', 'packs': 'src/packs/layouts'}
GLYPHS = 'src/data/ui/icons.json'
PARTS = 'src/data/ui/kit_parts.json'
PICKS = f'{HERE}/picks.json'
TABLE = f'{HERE}/ICONS-OWED.md'
KIT_PICTURES = 'references/kit/parts/'
IN_NOW = 'a row of the kit now'
PICKS_OF = ('drawn by another row', 'not laid', "another painter's", IN_NOW)
ASKS = ('part', 'icon')


def read(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return json.load(f)


def elements(tree):
    """Every element of every layout under `tree`: (screen, file, element). An element is a table with a name."""
    out, files = [], 0

    def walk(o, screen, name):
        if isinstance(o, dict):
            if 'name' in o:
                out.append((screen, name, o))
            for v in o.values():
                walk(v, screen, name)
        elif isinstance(o, list):
            for v in o:
                walk(v, screen, name)

    top = os.path.join(ROOT, tree)
    for screen in sorted(os.listdir(top)):
        d = os.path.join(top, screen)
        if not os.path.isdir(d):
            continue
        for name in sorted(os.listdir(d)):
            if name.endswith('.json'):
                files += 1
                with open(os.path.join(d, name), encoding='utf-8') as f:
                    walk(json.load(f), screen, name)
    return out, files


def icon_part(icon, ids):
    """The composer's reading of an icon named by a file of the record (src/ui/compose.ts, iconPart)."""
    if not icon.startswith(KIT_PICTURES):
        return icon
    stem = icon.rsplit('/', 1)[-1]
    led = [i for i in ids if stem.startswith(i + '.')]
    return max(led, key=len) if led else icon


def code_words():
    """The words in quotes that begin `icon.`, in the code under src: word -> the files that hold it."""
    held = collections.defaultdict(set)
    word = re.compile(r"""['"`](icon\.[A-Za-z0-9_.]+)['"`]""")
    for d, _, names in os.walk(os.path.join(ROOT, 'src')):
        for name in names:
            if name.endswith('.ts') or name.endswith('.tsx'):
                path = os.path.join(d, name)
                with open(path, encoding='utf-8') as f:
                    for w in word.findall(f.read()):
                        held[w].add(os.path.relpath(path, ROOT).replace(os.sep, '/'))
    return held


def matches(stand, screen, el):
    if 'screen' in stand and stand['screen'] != screen:
        return False
    if 'name' in stand and not re.search(stand['name'], str(el.get('name', ''))):
        return False
    for key in ('part', 'icon', 'text_key', 'flip'):
        if key in stand and el.get(key) != stand[key]:
            return False
    if 'picture' in stand and stand['picture'] not in str(el.get('picture', '')):
        return False
    if 'icon_or_part' in stand and stand['icon_or_part'] not in (el.get('part'), el.get('icon')):
        return False
    if 'part_prefix' in stand and not str(el.get('part', '')).startswith(stand['part_prefix']):
        return False
    return True


def make():
    faults = []
    listed = read(LIST)
    owed = [r for r in listed['icons'] if r['row'] is None]
    picks = read(PICKS)
    register = read(REGISTER)
    rows = set(register['parts']) | set(register['by_code'])
    ids = [p['id'] for p in read(PARTS)['parts']]
    glyphs = read(GLYPHS)
    words = code_words()

    # A pick of an icon the list gives a row: held only as IN_NOW, the list's row the first of its names.
    given = {r['icon']: r['row'] for r in listed['icons'] if r['row'] is not None}
    ahead = sorted(i for i in picks['picks'] if i in given)
    for i in ahead:
        if picks['picks'][i]['pick'] != IN_NOW or picks['picks'][i]['names'][0] != given[i]:
            faults.append(f"{i}: the list gives it the row `{given[i]}`, and its pick is not `{IN_NOW}` with that row first")
    if sorted(r['icon'] for r in owed) != sorted(i for i in picks['picks'] if i not in ahead):
        faults.append('the picks are not those of the icons with no row')
    if register['lacking']:
        faults.append(f"the register lacks {len(register['lacking'])}")

    trees, asked, files = {}, {}, {}
    for tree, path in TREES.items():
        trees[tree], files[tree] = elements(path)
        count = collections.Counter()
        for _, _, el in trees[tree]:
            for key in ASKS:
                if isinstance(el.get(key), str):
                    count[icon_part(el[key], ids)] += 1
        asked[tree] = count

    bare = sorted(name for name in asked['carried'] if name not in rows)
    if bare:
        faults.append(f"the carried layouts ask {len(bare)} names the register has no row of: {', '.join(bare)}")

    lines = []
    tally = collections.Counter()
    for r in owed:
        pick = picks['picks'].get(r['icon'])
        if pick is None:
            continue
        if pick['pick'] not in PICKS_OF:
            faults.append(f"{r['icon']}: the pick `{pick['pick']}` is none of the three")
        tally[pick['pick']] += 1
        names = pick['names']
        made = names[0] if pick['pick'] == IN_NOW else None
        if made is not None and made not in rows:
            faults.append(f"{r['icon']}: `{made}` is no row of the register, and its pick is `{IN_NOW}`")
        for n in names:
            if n == made:
                continue
            if n in rows:
                faults.append(f"{r['icon']}: `{n}` is a row of the register")
            for tree in TREES:
                if asked[tree][n]:
                    faults.append(f"{r['icon']}: `{n}` is asked {asked[tree][n]} times by the {tree} layouts")
            if n in words:
                faults.append(f"{r['icon']}: `{n}` is named by {', '.join(sorted(words[n]))}")
        stands = []
        for stand in pick['stands']:
            hit = [(s, el) for s, _, el in trees['carried'] if matches(stand, s, el)]
            if not hit:
                faults.append(f"{r['icon']}: nothing stands as `{stand['say']}`")
            if stand.get('no_icon') and any('icon' in el for _, el in hit):
                faults.append(f"{r['icon']}: an element of `{stand['say']}` carries an icon")
            screens = len({s for s, _ in hit})
            stands.append(f"{stand['say']} ({len(hit)} elements on {screens} screen{'s' if screens != 1 else ''})")
        short = [n.split('.', 1)[1] for n in names]
        glyph = [g for g in short if g in glyphs['glyphs']]
        alias = [f"`{g}` read as `{glyphs['aliases'][g]}`" for g in short if g in glyphs['aliases']]
        data = '; '.join(([f"a glyph by strokes `{g}`, asked by no layout" for g in glyph]) + alias) or 'none'
        why = picks['whys'].get(pick['why'], pick['why'])
        counts = (asked['carried'][made], asked['packs'][made], len(words.get(made, ()))) if made is not None else (0, 0, 0)
        stood = '; '.join(stands) or (f'the row `{made}` of the register' if made is not None else 'nothing')
        lines.append(f"| `{r['icon']}` | {r['is']} | {', '.join('`' + n + '`' for n in names)} | {' | '.join(str(c) for c in counts)} | {data} | "
                     f"{stood} | **{pick['pick']}** | {why} |")

    # Beside the list: what a layout or the code asks and the register has no row of.
    beside = []
    for tree in TREES:
        for name, n in sorted(asked[tree].items()):
            if name not in rows:
                beside.append(f"| `{name}` | the {tree} layouts (`{TREES[tree]}`) | {n} elements |")
    for w in sorted(words):
        if w not in rows:
            beside.append(f"| `{w}` | the code | {', '.join('`' + f + '`' for f in sorted(words[w]))} |")

    n = {t: len(trees[t]) for t in TREES}
    out = [
        '# The icons the kit\'s list names and no row draws (row O1755)',
        '',
        f'Made by `python3 {HERE}/make.py` from the files of the tree; never by hand. The picks and their words are',
        f'`{PICKS}`, by hand. Held by `--check` and by `tests/world/kit/ui_kit.owed.test.ts`.',
        '',
        'NOTHING IS GENERATED, PAINTED OR CUT BY THIS ROW: it is a list and a pick an icon. A pick is the kit',
        'builder\'s and stands until the lead says no.',
        '',
        '## What was counted (MEASURED by the script on this tree)',
        '',
        f"- The mapper's list `{LIST}`: {len(listed['icons'])} icons, {len(owed)} of them with no row of the register.",
        f"- The register as shipped, `{REGISTER}`: {len(register['parts'])} parts, {len(register['by_code'])} drawn by code, "
        f"{len(register['lacking'])} lacking.",
        f"- The carried layouts, `{TREES['carried']}`: {files['carried']} files, {n['carried']} elements, "
        f"{len(asked['carried'])} names asked as a part or an icon, {len(bare)} of them with no row of the register "
        f"(held at none: so whatever its name, no carried layout asks a picture the kit does not draw).",
        f"- The layouts of the packs, `{TREES['packs']}`: {files['packs']} files, {n['packs']} elements, "
        f"{len(asked['packs'])} names asked.",
        f"- The code under `src`: {len(words)} words in quotes that begin `icon.`.",
        '',
        f'## The {len(owed)} icons',
        '',
        'The three columns of noughts are held by the script: an icon of this table asked by an element or named by',
        'the code would be a plate a player could meet, and is a fault. So of these icons NONE is owed to a screen',
        f'as the screens are carried today. An icon whose pick is `{IN_NOW}` is counted by its row\'s name, the first',
        'of its names, which may be asked and named: the kit has the row and the list does not say so yet.',
        '',
        '| the list\'s icon | the plan\'s words | the names looked for | asked by the carried layouts | asked by the layouts of the packs | named by the code | in the data\'s glyphs | what stands in its place today | pick | why |',
        '|---|---|---|---|---|---|---|---|---|---|',
        *lines,
        '',
        '## The picks, counted',
        '',
        *[f'- **{p}**: {tally[p]}' for p in PICKS_OF],
        '',
        '- `drawn by another row`: the screens show the thing today by a row the kit has, or by the layout\'s own',
        '  shapes, or by a picture of another pack. Nothing is owed; "as drawn" stays the rule.',
        '- `not laid`: no carried layout has a place for it. Nothing is owed until a layout lays one; the day one',
        '  does, the register\'s `lacking` names it and the kit\'s own tests go red.',
        '- `another painter\'s`: ruled to another seat; the kit paints none of them.',
        f'- `{IN_NOW}`: the kit holds a row of it; the list (`{LIST}`, its keeper\'s by hand) still says none.',
        '',
        '## Beside the list: asked, and no row of the register',
        '',
        '| name | asked by | where |',
        '|---|---|---|',
        *(beside or ['| none | | |']),
        '',
    ]
    return '\n'.join(out), faults


def main():
    text, faults = make()
    for f in faults:
        print(f'FAULT: {f}')
    path = os.path.join(ROOT, TABLE)
    if '--check' in sys.argv:
        kept = open(path, encoding='utf-8').read() if os.path.exists(path) else None
        if kept != text:
            print(f'FAULT: {TABLE} is not what the tree gives now')
            faults.append('stale')
    else:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(text)
    print(f"owed icons: {'whole' if not faults else str(len(faults)) + ' faults'}")
    sys.exit(1 if faults else 0)


if __name__ == '__main__':
    main()
