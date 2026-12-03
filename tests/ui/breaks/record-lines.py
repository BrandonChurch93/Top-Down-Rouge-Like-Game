#!/usr/bin/env python3
"""The lines the record's own tool gives every string of the carried layouts, beside the lines the page gives.

The lead's mail of Dec 3, 2026, 12:14 PM MT, step 1: "on every string of the carried layouts, at its box's width
and its face, the lines the record's own tool gives (research/round7/compose/dk/measure.py, read and run only,
never edited) beside the lines the page gives today. Name to me how many strings break otherwise, and on which
screens they stand."

Run (the record's files are read out of git into a folder outside the tree; nothing of research/ is checked out):

    node tests/ui/breaks/page-lines.mjs                       # the page's lines -> out/work/breaks/page.jsonl
    R=/tmp/rec; mkdir -p $R/dk $R/fonts
    for f in dk/__init__.py dk/measure.py dk/strings.py styles.json rules.json fonts/Vollkorn-wght.ttf fonts/NotoSans-var.ttf; do
      git show origin/main:research/round7/compose/$f > $R/$f; done
    DK_COMPOSE=$R DK_REPO=$PWD python3 tests/ui/breaks/record-lines.py [out/work/breaks/page.jsonl]

Needs: pip install uharfbuzz fonttools (dk/measure.py's own needs).

What the record does with a text is compose.py's own path, followed here line for line (research/round7/compose/
compose.py text_html l.931-939, glue_last l.801-846, the room l.1373-1392): a text wraps where its `lines` is over
one, or where it grows under a Text size over 1; its room is its box less its pad, the pad the file's or, on a
control with a plate, rules.json `label_inset_pt`; with an icon beside it the tool does not know the room and the
browser wraps the words as they are in what the icon leaves. The words then go to dk/measure.py `broken`, whose
second answer is the lines. No number of the game is typed here: the rules and styles are the record's files.
"""
import collections, json, os, sys

ROOT = os.environ.get('DK_COMPOSE', '/tmp/rec')
sys.path.insert(0, ROOT)
from dk import measure as m          # noqa: E402  (the record's tool, run as it is)

R = json.load(open(os.path.join(ROOT, 'rules.json'), encoding='utf-8'))
S = json.load(open(os.path.join(ROOT, 'styles.json'), encoding='utf-8'))
PAD_ROLES = ('primary', 'secondary', 'tab', 'small', 'chip', 'field')          # compose.py l.26
SEP = ('\u2022', '\u00b7')
WJ, NBSP = '\u2060', '\u00a0'


def grows(el):          # compose.py l.775
    if 'scales' in el: return bool(el['scales'])
    if el.get('fixed_size'): return False
    return bool(S['styles'][el['style']].get('scales', True))


def record(el, txt, size, ts, shape):
    """-> (the record's lines, or None where it cannot be said here; a word of why or how)"""
    st = S['styles'].get(el.get('style'))
    if st is None or 'box' not in el: return None, 'no style or no box'
    w, h = el['box'][2], el['box'][3]
    sh = R['shapes'][shape]
    lines = el.get('lines', 1); wrap = lines > 1 or (ts > 1 and grows(el))
    if not wrap: return [m._clean(txt)], 'one line'
    role = el.get('role')
    if 'pad' in el: pad = el['pad']
    elif role in PAD_ROLES and 'part' in el:
        # compose.py tab_rule l.795-800, its fourth answer: the least side room of a tab's label on this shape
        pad = sh.get('tab_label_inset', R.get('tab_label_inset_pt', 16) * sh.get('scale', 1)) if role == 'tab' else R['label_inset_pt']
    elif role == 'stepper': pad = min(h, sh['sizes']['stepper']['h'])
    else: pad = 0
    pl, pr = (pad, pad) if isinstance(pad, (int, float)) else (pad[0], pad[1] if len(pad) > 1 else pad[0])
    state = S.get('states', {}).get(el.get('state')) if el.get('state') else None
    icon = el.get('icon') or ('icon.padlock' if isinstance(state, dict) and state.get('padlock') and el.get('padlock', True) is not False else None)
    kw = dict(weight=el.get('weight'), tracking_em=el.get('tracking_em'))
    if icon:
        # The tool hands the browser the words as they are; the icon takes its height (a square, STATED) and its gap from the room.
        side = el.get('icon_side', 'left')
        room = w - pl - pr - (0 if side == 'top' else el.get('icon_h', round(h * 0.5, 2)) + el.get('gap', 8))
        return m.wrap(txt, el['style'], size, room, **kw), 'icon'
    room_w = w - pl - pr
    pv = R.get('pair_last_word'); pair = pv == 'all' or (bool(pv) and el.get('align', 'center') == 'center')
    how = el.get('break') or ('sentence' if (R.get('sentence_first') and room_w and room_w > 0) else None)
    if how and room_w <= 0: how = None
    dot = bool(R.get('separator_dot_rule')) and any(q in txt for q in SEP) and room_w > 0
    if not how and not dot and (not pair or room_w <= 0): return m.wrap(txt, el['style'], size, room_w, **kw), 'as they fall'
    if how or dot:
        cap = m.line_cap(el.get('lines', 1), el.get('break'), R, room_h=h, line_h=size * float(el.get('line_height', 1.2)))
        out, laid = m.broken(txt, el['style'], size, room_w, how, hl=el.get('hl'), pair_last=pair, even=bool(R.get('sentence_even')), **({'max_lines': cap} if cap is not None else {}), **kw)
    else:
        out = m.glue_last(txt, el['style'], size, room_w, **kw); laid = None
    sep = SEP if (how or dot) else ()
    same = [q for q in out.replace(WJ, '').replace(NBSP, ' ').split() if q not in sep] == [q for q in txt.replace(WJ, '').split() if q not in sep]
    if not same: return m.wrap(txt, el['style'], size, room_w, **kw), 'the tool\'s answer refused'
    if laid is None: return [l.replace(NBSP, ' ') for l in m.wrap(out, el['style'], size, room_w, **kw)], 'pair'
    return [l.replace(WJ, '') for l, _w in laid], how or 'dot'


def wordsOf(lines): return [[q for q in l.replace(WJ, '').replace(NBSP, ' ').split() if q not in SEP] for l in lines]
def key(text, w, s, n): return (text, round(w, 2), round(s, 3), n)


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else 'out/work/breaks/page.jsonl'
    n = collections.Counter(); screens = collections.defaultdict(collections.Counter); why = collections.Counter(); shapes = collections.Counter(); out = []
    for line in open(src, encoding='utf-8'):
        f = json.loads(line); ts = float(f.get('text_scale') or 1); n['files'] += 1
        page = collections.defaultdict(list)
        asked = set(); other = set()
        for it in f['items']: page[key(it['text'], it['w'], it['s'], it['lines'])].append(it)
        n['words drawn by the page'] += len(f['items'])
        for e in f['els']:
            el = e['el']; n['elements with words'] += 1
            if e['hidden']: n['hidden'] += 1; continue
            pad = el.get('pad', 0); pl, pr = (pad, pad) if isinstance(pad, (int, float)) else (pad[0], pad[1] if len(pad) > 1 else pad[0])
            k = key(e['text'], (el.get('box') or [0, 0, 0, 0])[2] - pl - pr, e['size'], e['lines']); asked.add(k)
            got = page.get(k)
            if not got: n['not drawn as words by the page'] += 1; continue
            if len({json.dumps(g['page']) for g in got}) > 1: n['the page gives two answers to one key'] += 1; continue
            g = got[0]; n['compared'] += 1
            if abs(m.size_at(el['style'], el['size'], ts, element_scales=el.get('scales'), fixed_size=el.get('fixed_size'), shape=f['shape']) - e['size']) > 1e-6: n['size of the page is not the record\'s'] += 1
            try: rec, how = record(el, e['text'], e['size'], ts, f['shape'])
            except Exception as x: n['the record\'s tool raised'] += 1; why[f'raised {type(x).__name__}'] += 1; continue
            if rec is None: n['room not known here'] += 1; why[how] += 1; continue
            if len(rec) > 1 or len(g['page']) > 1: n['on two lines or more by either'] += 1
            if wordsOf(rec) == wordsOf(g['page']): continue
            kind = ('more lines by the record' if len(rec) > len(g['page']) else 'more lines by the page' if len(rec) < len(g['page']) else 'the same count, other breaks')
            other.add(k); n['BREAK OTHERWISE'] += 1; screens[f['screen']][kind] += 1; why[f'{how}: {kind}'] += 1; shapes[f"{f['shape']} x{ts:g}"] += 1
            out.append(dict(screen=f['screen'], file=f['name'], who=e['who'], how=how, kind=kind, style=el['style'], size=e['size'], box_w=el['box'][2], lines=el.get('lines', 1), page_lines=e['lines'], record=rec, page=g['page']))
        n['words drawn that no element of the file answers to'] += sum(len(v) for k, v in page.items() if k not in asked)
        n['of the words drawn, break otherwise'] += sum(len(page[k]) for k in other)
        n['words drawn on two lines or more'] += sum(1 for it in f['items'] if len(it['page']) > 1)
    os.makedirs('out/work/breaks', exist_ok=True)
    json.dump(out, open('out/work/breaks/differ.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    distinct = {(d['screen'], d['who'].split(' > ')[-1], json.dumps(d['record']), json.dumps(d['page'])) for d in out}
    print('record-lines:', ', '.join(f'{k} {v}' for k, v in n.items()))
    print('distinct (screen, element, record lines, page lines):', len(distinct), '; distinct strings:', len({' '.join(sum(wordsOf(d['record']), [])) for d in out}))
    print('how:', ', '.join(f'{k} {v}' for k, v in why.most_common()))
    print('shapes:', ', '.join(f'{k} {v}' for k, v in sorted(shapes.items())))
    print(f'screens ({len(screens)}):')
    for s, c in sorted(screens.items(), key=lambda kv: -sum(kv[1].values())): print(f'  {s} {sum(c.values())}: ' + ', '.join(f'{k} {v}' for k, v in c.most_common()))


if __name__ == '__main__': main()
