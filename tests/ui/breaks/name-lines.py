#!/usr/bin/env python3
"""
Where the page ends a line, by every word it draws (O1097; the lead's ruling of Dec 4, 2026, 9:10 PM MT: "a name
may break over two lines at a word's end at the larger text size; never inside a word, never three lines. CLOSED
IF the page does so; a break inside a word or a third line is a fault").

Reads out/work/breaks/page.jsonl, which `node tests/ui/breaks/page-lines.mjs` writes: every carried layout (the
four windows, the three Text sizes) composed in a browser as the app composes it, and for every word drawn the
lines the canvas makes of it with the painter's own style, in the painter's own room. Counts, by Text size:
  (1) a line's end INSIDE a word: the words of the lines are not the words of the text, one for one;
  (2) a name over a THIRD line: two line ends or more fall inside one name;
  (3) a line's end AFTER A HYPHEN between two letters (a joined word, as a browser ends a line and the record's
      tool does, dk/measure.py `_breaks`): counted and named apart, for the lead's eye; not counted in (1);
  (4) a name over two lines, at a word's end: counted and named, no fault by the ruling.
A name is a shown name of the data (src/data/catalogue.json `Shown name` and `Evolved name`, relics.json `name`,
levels.json the lands' names) or the words of any element the layouts name by `name_id`. Nothing of the game is
typed here. Not a test and not a part of the site. Ends 1 where (1) or (2) counts anything.
  node tests/ui/breaks/page-lines.mjs && python3 tests/ui/breaks/name-lines.py [--names]
"""
import collections, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
PAGE = os.path.join(ROOT, 'out', 'work', 'breaks', 'page.jsonl')
DATA = os.path.join(ROOT, 'src', 'data')
SEP = ('\u2022', '\u00b7')
WJ, NBSP = '\u2060', '\u00a0'


def clean(s): return ' '.join(str(s).replace(WJ, '').replace(NBSP, ' ').split())
def tokens(s): return [q for q in clean(s).split() if q not in SEP]


def data_names():
    out = set()
    groups = json.load(open(os.path.join(DATA, 'catalogue.json'), encoding='utf-8'))['groups']
    for group in groups.values():
        for row in group['items'].values():
            for column in ('Shown name', 'Evolved name'):
                cell = row.get(column)
                if isinstance(cell, dict) and cell.get('raw'): out.add(clean(cell['raw']))
    for row in json.load(open(os.path.join(DATA, 'relics.json'), encoding='utf-8'))['items'].values():
        if row.get('name'): out.add(clean(row['name']))
    for land in json.load(open(os.path.join(DATA, 'levels.json'), encoding='utf-8'))['lands']:
        if isinstance(land.get('name'), str): out.add(clean(land['name']))
    return out


def glued(lines):
    """The lines with every line's end after a hyphen between two letters closed, so a joined word is one word again."""
    out = []
    for line in lines:
        if out and len(out[-1]) > 1 and out[-1][-1] == '-' and out[-1][-2].isalpha() and line[:1].isalpha(): out[-1] += line
        else: out.append(line)
    return out


def ends_inside(lines, names):
    """Each name of two words or more in these lines with the count of line ends that fall inside it (over 0)."""
    if len(lines) < 2: return []
    text = ' '.join(lines); ends = []; at = 0
    for line in lines[:-1]: at += len(line); ends.append(at); at += 1          # the blank that stands for the line's end
    out = []
    for name in names:
        i = text.find(name)
        while i >= 0:
            n = sum(1 for e in ends if i < e < i + len(name))
            if n > 0: out.append((name, n))
            i = text.find(name, i + 1)
    return out


def main():
    if not os.path.exists(PAGE): sys.exit('name-lines: no out/work/breaks/page.jsonl: run node tests/ui/breaks/page-lines.mjs first')
    files = [json.loads(line) for line in open(PAGE, encoding='utf-8')]
    names = data_names(); of_data = len(names)
    for f in files:
        for e in f['els']:
            if e['el'].get('name_id') is not None and clean(e['text']): names.add(clean(e['text']))
    many = sorted(n for n in names if ' ' in n)
    n = collections.defaultdict(collections.Counter)
    inside, third, hyphen, two = [], [], [], collections.defaultdict(collections.Counter)
    for f in files:
        ts = f['text_scale']; where = f"{f['screen']}/{f['name']}"
        n[ts]['files'] += 1
        for it in f['items']:
            n[ts]['words drawn'] += 1
            lines = [clean(l) for l in it['page']]
            lines = [l for l in lines if l]
            if len(lines) > 1: n[ts]['on two lines or more'] += 1
            if tokens(it['text']) != [q for l in lines for q in tokens(l)]:
                if tokens(it['text']) == [q for l in glued(lines) for q in tokens(l)]:
                    n[ts]['after a hyphen'] += 1; hyphen.append((ts, where, it['text'], it['page']))
                else:
                    n[ts]['A LINE\'S END INSIDE A WORD'] += 1; inside.append((ts, where, it['text'], it['page']))
            cut = ends_inside(lines, many)
            if not cut: continue
            n[ts]['with a name over a line\'s end'] += 1
            if any(k > 1 for _, k in cut):
                n[ts]['A NAME OVER A THIRD LINE'] += 1; third.append((ts, where, cut, it['page']))
            else:
                n[ts]['of them, a name on two lines at a word\'s end'] += 1
                for name, _ in cut: two[ts][name] += 1
    print(f"name-lines: {len(files)} files of out/work/breaks/page.jsonl; names: {len(names)} ({of_data} of src/data, the others by an element's name_id), {len(many)} of two words or more")
    for ts in sorted(n):
        row = n[ts]
        print(f"  Text size {ts}: {row['files']} files, {row['words drawn']} words drawn, {row['on two lines or more']} on two lines or more; "
              f"a line's end inside a word: {row['A LINE\'S END INSIDE A WORD']}; a name over a third line: {row['A NAME OVER A THIRD LINE']}; "
              f"a line's end after a hyphen of a joined word: {row['after a hyphen']}; "
              f"a name on two lines at a word's end: {row['of them, a name on two lines at a word\'s end']} words ({len(two[ts])} names)")
    for ts, where, text, page in inside: print(f"  INSIDE A WORD: Text size {ts}: {where}: {json.dumps(text, ensure_ascii=False)}: the page {json.dumps(page, ensure_ascii=False)}")
    for ts, where, text, page in hyphen: print(f"  after a hyphen: Text size {ts}: {where}: {json.dumps(text, ensure_ascii=False)}: the page {json.dumps(page, ensure_ascii=False)}")
    for ts, where, cut, page in third: print(f"  A THIRD LINE: Text size {ts}: {where}: {', '.join(name for name, _ in cut)}: the page {json.dumps(page, ensure_ascii=False)}")
    if '--names' in sys.argv:
        for ts in sorted(two):
            print(f"  on two lines at Text size {ts}: " + '; '.join(f'{name} {count}' for name, count in two[ts].most_common()))
    bad = len(inside) + len(third)
    print(f"name-lines: {'PASS' if bad == 0 else 'FAIL'}: {len(inside)} line ends inside a word, {len(third)} names over a third line; {len(hyphen)} line ends after a hyphen of a joined word, named above")
    sys.exit(0 if bad == 0 else 1)


if __name__ == '__main__': main()
