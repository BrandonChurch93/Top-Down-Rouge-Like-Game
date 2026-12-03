#!/usr/bin/env python3 -B
"""page_patch6.py | PAB98 with PAB99 to PAB105 | lands PAGE-PLAN-24.tsv on the data6.js of
the build before N and makes build N (--build N).

Standard library only. Run with python3 -B.
Every check runs before anything is written. A failed check stops the run,
names the row, and leaves no output folder. Root's working picks; not
Brandon's rule, not an approval.
"""
import argparse, copy, hashlib, json, os, re, sys

PREFIX = 'window.RR6_DATA='
SUFFIX = ';\n'
COLS = ['path_row', 'queue_row', 'still', 'slot', 'action', 'now_image',
        'now_sha256', 'new_src', 'new_bytes', 'new_sha256', 'new_form',
        'new_dest', 'new_name', 'stamp', 'lines', 'root_line', 'counts',
        'note', 'sources']
ACTIONS = ('show', 'beside', 'lines', 'none')
BINS = ('passed', 'fault', 'not judged')
COUNTS = ('done', 'left', 'not counted')
TOTAL_B = 67
MAX_FILES = 5000
CLOSING = ('A No is an observation at one place and clears no still. '
           'Only Brandon approves a look.')
LEGEND_NAME = 'Not judged'
LEGEND_TEXT = ('No proved test has judged this scope. It is neither passed '
               'nor a fault. A count is not an approval, and only Brandon '
               'approves a look.')
ITEM_COLS = ['slot', 'code', 'new_src', 'new_bytes', 'new_sha256', 'new_dest',
             'new_name', 'stamp', 'caption']
# PAB99 point 1: the kind of a gained line.
KIND = {'passed': 'label', 'fault': 'fault', 'not judged': 'label'}
CLOSING_KIND = 'label'
PICK_KIND = 'pick'
PICK_PREFIX = 'Rests on a working pick: '
MOMENT_SEP = ' \u00b7 '  # PAB102: space, middle dot (U+00B7), space


class Stop(Exception):
    pass


def find_entries(text, entries):
    """PAB105 point 2: each entry found in text without regard to case, with
    no letter and no digit directly before or after it."""
    low = text.lower()
    found = []
    for e in entries:
        el = e.lower()
        start = 0
        while True:
            j = low.find(el, start)
            if j < 0:
                break
            end = j + len(el)
            if ((j == 0 or not low[j - 1].isalnum())
                    and (end == len(low) or not low[end].isalnum())):
                found.append(e)
                break
            start = j + 1
    return found


def sha_file(path):
    h = hashlib.sha256()
    n = 0
    with open(path, 'rb') as f:
        while True:
            b = f.read(1 << 20)
            if not b:
                break
            h.update(b)
            n += len(b)
    return n, h.hexdigest()


def dump(obj):
    return PREFIX + json.dumps(obj, ensure_ascii=False) + SUFFIX


def read_tsv_rows(path, label):
    with open(path, 'rb') as f:
        raw = f.read()
    try:
        text = raw.decode('utf-8')
    except UnicodeDecodeError as e:
        raise Stop(f'{label}: not UTF-8 ({e})')
    if text.startswith('\ufeff'):
        raise Stop(f'{label}: starts with a byte-order mark')
    if '\r' in text:
        raise Stop(f'{label}: holds a carriage return')
    lines = text.split('\n')
    if lines and lines[-1] == '':
        lines.pop()
    return lines


def parse_line(line, where):
    parts = line.split(' | ')
    if len(parts) != 4:
        raise Stop(f'{where}: a line must have four parts joined by " | ", '
                   f'found {len(parts)}: {line!r}')
    b, scope, words, source = parts
    if b not in BINS:
        raise Stop(f'{where}: check bin: {b!r} is not one of passed, fault, '
                   f'not judged')
    for name, v in (('scope', scope), ('words', words), ('source', source)):
        if not v.strip():
            raise Stop(f'{where}: the {name} part of a line is empty')
    return b, scope, words, source


def line_text(b, scope, words):
    return f'{b[0].upper()}{b[1:]} ({scope}): {words}'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--build', default=None,
                    help='N, the build being made: a whole number of 2 or more '
                         '(required); the records are ADD-N.tsv, CHANGES-N.md, '
                         'CHECK-N.json')
    ap.add_argument('--data', required=True,
                    help="the data6.js of the build before N")
    ap.add_argument('--tree', required=True,
                    help='the TREE file of the build before N')
    ap.add_argument('--table', required=True, help='PAGE-PLAN-24.tsv')
    ap.add_argument('--root-lines', default=None,
                    help="root's lines file: path_row, a tab, the text (optional)")
    ap.add_argument('--pick-lines', default=None,
                    help='pick lines file: path_row, a tab, the words (optional)')
    ap.add_argument('--replace-lines', default=None,
                    help='replace lines file: tile id, a tab, old text, a tab, '
                         'new text (optional). A line with a display field '
                         'quotes the plan and is never replaced: the run stops '
                         'on it.')
    ap.add_argument('--plain-words', default=None,
                    help='plain words file: one word or phrase on a line, no '
                         'header (optional)')
    ap.add_argument('--items', default=None,
                    help="root's own items file, 9 columns (optional)")
    ap.add_argument('--updated', required=True, help='the text for updated')
    ap.add_argument('--out', required=True, help='new output folder')
    ap.add_argument('--base', default='/home/user/workspace',
                    help='folder new_src paths are read from')
    a = ap.parse_args()
    checks = []

    def ok(name, detail):
        checks.append({'check': name, 'result': 'passed', 'detail': detail})

    try:
        # PAB105 point 1: the build number is an input.
        if a.build is None:
            raise Stop('check build: --build N is required (the build being '
                       'made)')
        if not re.fullmatch(r'[1-9][0-9]*', a.build):
            raise Stop(f'check build: --build {a.build!r} is not a whole number '
                       f'(digits, no leading zero)')
        N = int(a.build)
        if N < 2:
            raise Stop(f'check build: --build {N} is under 2')
        P = N - 1
        if os.path.lexists(a.out):
            raise Stop(f'output folder exists: {a.out}')

        # ---- data file
        with open(a.data, 'rb') as f:
            data_raw = f.read()
        data_text = data_raw.decode('utf-8')
        if not (data_text.startswith(PREFIX) and data_text.endswith(SUFFIX)):
            raise Stop('data file: not window.RR6_DATA= ... ;\\n')
        before = json.loads(data_text[len(PREFIX):-len(SUFFIX)])
        if dump(before).encode('utf-8') != data_raw:
            raise Stop('data file: json.dumps does not give it back byte for byte')
        data_sha = hashlib.sha256(data_raw).hexdigest()
        ok('data round trip', f'{len(data_raw)} B, sha256 {data_sha}')

        # ---- tree
        tl = read_tsv_rows(a.tree, 'TREE')
        if not tl or tl[0] != 'path\tbytes\tsha256':
            raise Stop('TREE: header is not path, bytes, sha256')
        tree = {}
        for i, ln in enumerate(tl[1:], 1):
            c = ln.split('\t')
            if len(c) != 3 or not c[1].isdigit() or len(c[2]) != 64:
                raise Stop(f'TREE row {i}: malformed: {ln!r}')
            if c[0] in tree:
                raise Stop(f'TREE row {i}: path listed twice: {c[0]}')
            tree[c[0]] = (int(c[1]), c[2])
        tree_total = len(tree)
        ok('tree read', f'{tree_total} files')
        # PAB100 point 2: the files key must be the number of files TREE lists.
        fk = before.get('files')
        if ('files' not in before or type(fk) is not int
                or fk != tree_total):
            raise Stop('check files key: data file files key is '
                       + ('missing' if 'files' not in before else repr(fk))
                       + f', TREE lists {tree_total} files')
        ok('files key equals TREE', f'files {fk}, TREE {tree_total}')

        # ---- tiles index
        tiles = {}
        for where, lst in (('tiles', before['tiles']),
                           ('tellKeys.tiles', before['tellKeys']['tiles'])):
            for idx, t in enumerate(lst):
                if t['id'] in tiles:
                    raise Stop(f'data file: tile id twice: {t["id"]}')
                tiles[t['id']] = (where, idx)

        # ---- table
        rl = read_tsv_rows(a.table, 'table')
        if not rl or rl[0].split('\t') != COLS:
            raise Stop('table: header is not the 19 columns in order')
        rows = []
        for i, ln in enumerate(rl[1:], 2):
            c = ln.split('\t')
            if len(c) != len(COLS):
                raise Stop(f'table line {i}: check no tab in a cell: '
                           f'{len(c)} cells, not 19')
            r = dict(zip(COLS, c))
            r['_line'] = i
            rows.append(r)
        ok('no cell holds a tab', f'{len(rows)} rows, 19 cells each')

        def rid(r):
            return f'table line {r["_line"]} (path_row {r["path_row"]!r})'

        seen_pr = set()
        for r in rows:
            if not r['path_row'].isdigit() or r['path_row'] in seen_pr:
                raise Stop(f'{rid(r)}: path_row empty, not a number, or twice')
            seen_pr.add(r['path_row'])
            if r['action'] not in ACTIONS:
                raise Stop(f'{rid(r)}: action {r["action"]!r} is not show, '
                           f'beside, lines or none')
            if r['root_line'] not in ('yes', 'no'):
                raise Stop(f'{rid(r)}: root_line {r["root_line"]!r} not yes/no')
            if r['counts'] not in COUNTS:
                raise Stop(f'{rid(r)}: counts {r["counts"]!r} is not done, '
                           f'left or not counted')
        ok('action, root_line, counts words', 'all rows')

        # ---- root's lines
        rlines = {}
        rl_line = {}        # line of the file -> path_row (PAB105)
        for i, ln in enumerate(read_tsv_rows(a.root_lines, 'root lines')
                               if a.root_lines else [], 1):
            c = ln.split('\t')
            if len(c) != 2:
                raise Stop(f"root lines line {i}: not path_row, a tab, the text")
            if c[0] in rlines:
                raise Stop(f'root lines line {i}: path_row {c[0]} twice')
            rlines[c[0]] = c[1]
            rl_line[i] = c[0]
        missing = [r['path_row'] for r in rows
                   if r['root_line'] == 'yes' and r['path_row'] not in rlines]
        if missing:
            raise Stop("check root_line: rows with root_line yes and no line in "
                       f"root's file: path_row {', '.join(missing)}")
        yes = {r['path_row'] for r in rows if r['root_line'] == 'yes'}
        stray = sorted(set(rlines) - yes, key=int)
        if stray:
            raise Stop("root lines: a line for a row without root_line yes: "
                       f"path_row {', '.join(stray)}")
        ok('root_line yes rows have their line', f'{len(yes)} rows')

        # ---- pick lines (PAB101 point 3)
        by_pr = {r['path_row']: r for r in rows}
        picks = {}
        pk_line = {}        # line of the file -> path_row (PAB105)
        for i, ln in enumerate(read_tsv_rows(a.pick_lines, 'pick lines')
                               if a.pick_lines else [], 1):
            c = ln.split('\t')
            w = f'pick lines line {i}'
            if len(c) != 2:
                raise Stop(f'{w}: not path_row, a tab, the words')
            pr, words = c
            if pr in picks:
                raise Stop(f'{w}: check pick line: path_row {pr!r} given twice')
            if pr not in by_pr:
                raise Stop(f'{w}: check pick line: path_row {pr!r} is not in '
                           f'the table')
            if by_pr[pr]['action'] not in ('show', 'beside'):
                raise Stop(f'{w}: check pick line: path_row {pr} is a '
                           f'{by_pr[pr]["action"]!r} row, not show or beside')
            if not words.strip():
                raise Stop(f'{w}: check pick line: path_row {pr} has empty words')
            picks[pr] = words
            pk_line[i] = pr
        for r in rows:
            if r['action'] == 'show' and r['path_row'] not in picks:
                raise Stop(f'{rid(r)}: check pick line: a show row without '
                           f'a pick line')
        ok('every show row has exactly one pick line', f'{len(picks)} pick lines')

        # ---- replace lines (PAB103)
        show_tiles = {r['slot'].split('/')[0] for r in rows
                      if r['action'] == 'show'}
        replaces = []       # (tile id, index in faceLines, old, new, where)
        seen_rep = set()
        for i, ln in enumerate(read_tsv_rows(a.replace_lines, 'replace lines')
                               if a.replace_lines else [], 1):
            c = ln.split('\t')
            w = f'replace lines line {i}'
            if len(c) != 3:
                raise Stop(f'{w}: check replace: {len(c)} cells, not 3 (tile id, '
                           f'old text, new text)')
            tid, old, new = c
            if tid not in tiles:
                raise Stop(f'{w}: check replace: tile {tid!r} is not in the '
                           f'data file')
            if tid not in show_tiles:
                raise Stop(f'{w}: check replace: no show row of the table names '
                           f'tile {tid}')
            if (tid, old) in seen_rep:
                raise Stop(f'{w}: check replace: tile {tid} and this old text '
                           f'are given twice')
            seen_rep.add((tid, old))
            where, idx = tiles[tid]
            tl = (before['tiles'] if where == 'tiles'
                  else before['tellKeys']['tiles'])[idx]
            hits = [j for j, f in enumerate(tl['faceLines'])
                    if f.get('text') == old]
            if len(hits) != 1:
                raise Stop(f'{w}: check replace: the old text is the text of '
                           f'{len(hits)} lines of tile {tid}, not exactly one')
            if not new.strip() or new == old:
                raise Stop(f'{w}: check replace: the new text is empty or equal '
                           f'to the old text')
            if 'display' in tl['faceLines'][hits[0]]:
                raise Stop(f'{w}: check replace: the line has a display field; '
                           f'a line with a display field quotes the plan and '
                           f'is never replaced (RUN-105.md)')
            replaces.append((tid, hits[0], old, new, w))
        ok('replace lines', f'{len(replaces)} lines to replace'
           if a.replace_lines else 'no replace lines file')

        def resolve(slot, where_txt):
            parts = slot.split('/')
            if len(parts) == 2:
                tid, k, code = parts[0], parts[1], None
            elif len(parts) == 3 and parts[1] == 'extra':
                tid, k, code = parts[0], None, parts[2]
            else:
                raise Stop(f'{where_txt}: check slot: {slot!r} is not tile/k or '
                           f'tile/extra/code')
            if tid not in tiles:
                raise Stop(f'{where_txt}: check slot: no tile {tid!r}')
            where, idx = tiles[tid]
            t = (before['tiles'] if where == 'tiles'
                 else before['tellKeys']['tiles'])[idx]
            if k is not None:
                hits = [m for m in t['moments'] if m.get('k') == k]
            else:
                hits = [e for e in t['extra'] if e.get('code') == code]
            if len(hits) != 1:
                raise Stop(f'{where_txt}: check slot: {slot!r} names {len(hits)} '
                           f'moments or items, not exactly one')
            pool = t['moments'] if k is not None else t['extra']
            pos = next(i for i, x in enumerate(pool) if x is hits[0])
            return tid, k, code, hits[0], pos

        def new_file(r, where_txt, owner):
            src = r['new_src']
            if (src.startswith('/') or not src.startswith('r6/')
                    or '..' in src.split('/')):
                raise Stop(f'{where_txt}: new_src {src!r} is not a path '
                           f'under r6/')
            full = os.path.join(a.base, src)
            if not os.path.isfile(full):
                raise Stop(f'{where_txt}: check new_src: {src} does not exist')
            n, h = sha_file(full)
            if str(n) != r['new_bytes'] or h != r['new_sha256']:
                raise Stop(f'{where_txt}: check new_src: file {n} B {h}, '
                           f'table {r["new_bytes"]} B {r["new_sha256"]}')
            d = r['new_dest']
            if d != 'assets6/shown/' + os.path.basename(src):
                raise Stop(f'{where_txt}: new_dest {d!r} is not assets6/'
                           f'shown/ and the file name of new_src')
            if d in tree:
                if tree[d] != (n, h):
                    raise Stop(f'{where_txt}: check new_dest: {d} is in TREE '
                               f'with other bytes')
            elif d in dests:
                if dests[d][:2] != (h, n):
                    raise Stop(f'{where_txt}: check new_dest: {d} is also on '
                               f'{dests[d][3]} with other bytes')
            else:
                dests[d] = (h, n, src, owner)
                adds.append((d, src, n, h))

        # ---- per row
        show_slots = {}
        dests = {}          # new_dest -> (sha, bytes, src, row)
        adds = []
        plan = []           # (row, tile_id, target)
        empty_slot_rows = 0
        for r in rows:
            slot = r['slot']
            if slot == '':
                # PAB101 point 1: a still the build before N does not show at all.
                if r['action'] != 'none':
                    raise Stop(f'{rid(r)}: check empty slot: action '
                               f'{r["action"]!r}, not none')
                if r['root_line'] == 'yes':
                    raise Stop(f'{rid(r)}: check empty slot: root_line yes')
                for cn in COLS[5:15]:
                    if r[cn]:
                        raise Stop(f'{rid(r)}: check empty slot: {cn} filled')
                empty_slot_rows += 1
                plan.append((r, None, None, None, None, []))
                continue
            tid, k, code, target, pos = resolve(slot, rid(r))
            if code is not None and r['action'] in ('show', 'beside'):
                raise Stop(f'{rid(r)}: {r["action"]} on an extra slot: the '
                           f'format lands show and beside on a moment only')
            # now_image / now_sha256
            if r['now_image'] != target.get('image'):
                raise Stop(f'{rid(r)}: check now_image: table {r["now_image"]!r}'
                           f', data file {target.get("image")!r}')
            if r['now_image'] not in tree:
                raise Stop(f'{rid(r)}: check now_sha256: {r["now_image"]} is '
                           f'not in TREE')
            if r['now_sha256'] != tree[r['now_image']][1]:
                raise Stop(f'{rid(r)}: check now_sha256: table '
                           f'{r["now_sha256"]}, TREE {tree[r["now_image"]][1]}')
            # show twice
            if r['action'] == 'show':
                if slot in show_slots:
                    raise Stop(f'{rid(r)}: check show twice: slot {slot} has '
                               f'show also on {rid(show_slots[slot])}')
                show_slots[slot] = r
            # lines
            gained = []
            if r['lines']:
                for j, ln in enumerate(r['lines'].split(' || '), 1):
                    gained.append(parse_line(ln, f'{rid(r)} line {j}') +
                                  ('table',))
            if r['root_line'] == 'yes':
                gained.append(parse_line(rlines[r['path_row']],
                                         f"{rid(r)} root's line") +
                              ("root's lines file",))
            if r['action'] == 'beside':
                # PAB101 point 2: at least one not judged line, any source.
                if not any(g[0] == 'not judged' for g in gained):
                    raise Stop(f'{rid(r)}: check beside: the row gains no line '
                               f'in the bin not judged (table or root\'s lines)')
            if r['action'] in ('none',) and gained:
                raise Stop(f'{rid(r)}: action none, yet the row gains lines')
            if r['action'] == 'lines' and not gained and not r['stamp']:
                raise Stop(f'{rid(r)}: action lines with no line and no stamp')
            # new file
            newcells = ('new_src', 'new_bytes', 'new_sha256', 'new_dest')
            if r['action'] in ('show', 'beside'):
                for cn in newcells + ('new_name', 'stamp'):
                    if not r[cn]:
                        raise Stop(f'{rid(r)}: {r["action"]} with {cn} empty'
                                   + (' (root names it)' if cn == 'new_dest'
                                      else ''))
                new_file(r, rid(r), rid(r))
            else:
                for cn in newcells:
                    if r[cn]:
                        raise Stop(f'{rid(r)}: action {r["action"]} with '
                                   f'{cn} filled')
                if r['action'] == 'none' and r['stamp']:
                    raise Stop(f'{rid(r)}: action none with a stamp')
            plan.append((r, tid, k, code, pos, gained))
        ok('slot names exactly one moment or item',
           f'{len(rows) - empty_slot_rows} rows with a slot')
        ok('empty-slot rows are none with columns 6 to 15 empty and root_line no',
           f'{empty_slot_rows} rows')
        ok('now_image and now_sha256 equal data file and TREE', f'{len(rows)} rows')
        # ---- root's own items (PAB99 point 5)
        items = []
        if a.items:
            il = read_tsv_rows(a.items, 'items')
            if not il or il[0].split('\t') != ITEM_COLS:
                raise Stop('items: header is not the 9 columns in order')
            for i, ln in enumerate(il[1:], 2):
                c = ln.split('\t')
                w = f'items line {i}'
                if len(c) != len(ITEM_COLS):
                    raise Stop(f'{w}: check no tab in a cell: {len(c)} cells, '
                               f'not 9')
                it = dict(zip(ITEM_COLS, c))
                for cn in ITEM_COLS[:-1]:
                    if not it[cn]:
                        raise Stop(f'{w}: {cn} empty' + (' (root names it)'
                                   if cn == 'new_dest' else ''))
                tid = resolve(it['slot'], w)[0]
                new_file(it, w, w)
                items.append((it, tid, w))
        ok('items file', f'{len(items)} items' if a.items else 'no items file')
        ok('new_src exists with the table bytes and SHA-256',
           f'{sum(1 for r in rows if r["action"] in ("show", "beside"))} rows')
        ok('new_dest is new or byte-equal', f'{len(adds)} files to add')

        # ---- plain words (PAB105 point 2)
        pw = None
        if a.plain_words:
            entries = []
            seen_e = {}
            for i, ln in enumerate(read_tsv_rows(a.plain_words, 'plain words'), 1):
                w = f'plain words line {i}'
                if not ln.strip():
                    raise Stop(f'{w}: check plain words: an empty line')
                if '\t' in ln:
                    raise Stop(f'{w}: check plain words: the line holds a tab')
                if ln.lower() in seen_e:
                    raise Stop(f'{w}: check plain words: {ln!r} is given twice '
                               f'(also on line {seen_e[ln.lower()]}, compared '
                               f'without regard to case)')
                seen_e[ln.lower()] = i
                entries.append(ln)
            texts = []          # (input file, row or line, part, text)
            tf = f'table {a.table}'
            for r in rows:
                where = rid(r)
                if r['action'] in ('show', 'beside'):
                    texts.append((tf, where, 'new_name', r['new_name']))
                if r['action'] in ('show', 'beside', 'lines') and r['stamp']:
                    texts.append((tf, where, 'stamp', r['stamp']))
                if r['lines']:
                    for j, ln in enumerate(r['lines'].split(' || '), 1):
                        _, scope, words, _ = parse_line(ln, f'{where} line {j}')
                        texts.append((tf, f'{where} line {j}', 'scope', scope))
                        texts.append((tf, f'{where} line {j}', 'words', words))
            rlf = f'root lines {a.root_lines}'
            for i, pr in rl_line.items():
                _, scope, words, _ = parse_line(rlines[pr], f'root lines line {i}')
                texts.append((rlf, f'root lines line {i}', 'scope', scope))
                texts.append((rlf, f'root lines line {i}', 'words', words))
            for i, pr in pk_line.items():
                texts.append((f'pick lines {a.pick_lines}', f'pick lines line {i}',
                              'words', picks[pr]))
            for tid, pos, old, new, w in replaces:
                texts.append((f'replace lines {a.replace_lines}', w, 'new text', new))
            for it, tid, w in items:
                for cn in ('code', 'new_dest', 'new_name', 'stamp', 'caption'):
                    if it[cn]:
                        texts.append((f'items {a.items}', w, cn, it[cn]))
            texts.append(('command line', '--updated', 'updated', a.updated))
            finds = []
            for f_, where, part, txt in texts:
                for e in find_entries(txt, entries):
                    finds.append(f'{f_} | {where} | {part} | {e!r}')
            if finds:
                raise Stop(f'check plain words: {len(finds)} found in '
                           f'{len(texts)} texts read:\n  ' + '\n  '.join(finds))
            pn, ph = sha_file(a.plain_words)
            pw = {'path': a.plain_words, 'bytes': pn, 'sha256': ph}
            ok('plain words', f'{len(entries)} entries, {len(texts)} texts '
               f'read, nothing found')
        ok('no slot has show twice', f'{len(show_slots)} show slots')
        ok('bins are one of the three words', 'all lines')

        total_after = tree_total + len(adds)
        if total_after > MAX_FILES:
            raise Stop(f'check file total: {total_after} files after the build,'
                       f' over {MAX_FILES}')
        ok('file total at or under 5000', f'{total_after}')

        cnt = {'done': 0, 'left': 0, 'not counted': 0}
        for r in rows:
            cnt[r['counts']] += 1
        if not rows:
            ok('done and left add up to 67', 'not tested: the table has no '
               'rows, so the counts are not written (PAB99 point 2)')
        elif cnt['done'] + cnt['left'] != TOTAL_B:
            raise Stop(f'check counts: done {cnt["done"]} + left {cnt["left"]}'
                       f' = {cnt["done"] + cnt["left"]}, not {TOTAL_B} '
                       f'(rows: ' + ', '.join(r['path_row'] for r in rows
                                             if r['counts'] != 'not counted')
                       + ')')
        else:
            ok('done and left add up to 67',
               f'done {cnt["done"]}, left {cnt["left"]}')

        # ---- land
        after = copy.deepcopy(before)

        def tile_of(obj, tid):
            where, idx = tiles[tid]
            return (obj['tiles'] if where == 'tiles'
                    else obj['tellKeys']['tiles'])[idx]

        # PAB103: replacements are made before any line is appended.
        for tid, pos, old, new, w in replaces:
            tile_of(after, tid)['faceLines'][pos]['text'] = new

        changes = [f'# CHANGES-{N}', '',
                   'One line for each slot of the table, in table order: '
                   'before, after, and the source of each gained line. '
                   "Root's working picks; not Brandon's rule, not an approval.",
                   '']
        gained_tiles = []
        bin_gained = False
        tile_lines = {}
        for r, tid, k, code, pos, gained in plan:
            if tid is None:
                changes.append(f'- path_row {r["path_row"]} | no slot (not on '
                               f'the page) | none | counts: {r["counts"]}')
                continue
            t = tile_of(after, tid)
            tgt = (t['moments'] if k is not None else t['extra'])[pos]
            # PAB101 point 4: the before is the build before N's, not the build's.
            tb = tile_of(before, tid)
            b18 = (tb['moments'] if k is not None else tb['extra'])[pos]
            b_img, b_stamp = b18.get('image'), b18.get('stamp')
            act = r['action']
            note = ''
            if act == 'show':
                t['extra'].append({'image': r['now_image'],
                                   'name': r['new_name'],
                                   'code': tgt['code'], 'stamp': b_stamp,
                                   'comparisonOnly': True})
                tgt['image'] = r['new_dest']
                tgt['stamp'] = r['stamp']
                note = f'old picture kept as comparison item "{r["new_name"]}"'
            elif act == 'beside':
                t['extra'].append({'image': r['new_dest'],
                                   'name': r['new_name'],
                                   'code': r['still'], 'stamp': r['stamp'],
                                   'comparisonOnly': True})
                note = f'comparison item added: {r["new_dest"]}'
            elif act == 'lines' and r['stamp']:
                tgt['stamp'] = r['stamp']
            # PAB102: a line on a moment slot names its moment first.
            lead = f'Moment {k}{MOMENT_SEP}' if k is not None else ''
            for g in gained:
                tile_lines.setdefault(tid, []).append(
                    {'kind': KIND[g[0]],
                     'text': lead + line_text(g[0], g[1], g[2])})
                if tid not in gained_tiles:
                    gained_tiles.append(tid)
            if r['path_row'] in picks:
                tile_lines.setdefault(tid, []).append(
                    {'kind': PICK_KIND, 'text': PICK_PREFIX + picks[r['path_row']]})
                if tid not in gained_tiles:
                    gained_tiles.append(tid)
            if gained:
                bin_gained = True
            src_txt = '; '.join(f'{g[0]} from {g[4]} ({g[3]})' for g in gained)
            changes.append(
                f'- path_row {r["path_row"]} | {r["slot"]} | {act} | before: '
                f'{b_img} / {b_stamp} | after: {tgt.get("image")} / '
                f'{tgt.get("stamp")}' + (f' | {note}' if note else '') +
                f' | lines gained: {len(gained)}' +
                (f' ({src_txt})' if gained else '') +
                (' | pick line gained (from the pick lines file)'
                 if r['path_row'] in picks else '') +
                f' | counts: {r["counts"]}')
        for it, tid, w in items:
            t = tile_of(after, tid)
            item = {'image': it['new_dest'], 'name': it['new_name'],
                    'code': it['code'], 'stamp': it['stamp']}
            if it['caption']:
                item['captionExtra'] = it['caption']
            item['comparisonOnly'] = True
            t['extra'].append(item)
            changes.append(f'- {w} (root\'s items) | {it["slot"]} | comparison '
                           f'item added: {it["new_dest"]} "{it["new_name"]}" / '
                           f'{it["stamp"]}')
        for tid, pos, old, new, w in replaces:
            changes.append(f'- replaced ({w}) | tile {tid} | old: {old} | '
                           f'new: {new}')
        for tid in gained_tiles:
            t = tile_of(after, tid)
            t['faceLines'].extend(tile_lines[tid])
            t['faceLines'].append({'kind': CLOSING_KIND, 'text': CLOSING})
        changes.append('')
        changes.append(f'Tiles that gained lines, each closed once with the '
                       f'sentence "{CLOSING}": ' +
                       (', '.join(gained_tiles) if gained_tiles else 'none'))
        after['updated'] = a.updated
        after['files'] = total_after  # PAB100 point 1
        if rows:
            after['groundMarks']['stills']['6'] = {'done': cnt['done'],
                                                   'left': cnt['left']}
        legend_added = False
        if bin_gained and not any(isinstance(e, list) and e and
                                    e[0] == LEGEND_NAME for e in after['legend']):
            after['legend'].append([LEGEND_NAME, LEGEND_TEXT])
            legend_added = True
        changes.append(f'updated: {before["updated"]!r} -> {a.updated!r}')
        changes.append(f'groundMarks.stills["6"]: {before["groundMarks"]["stills"].get("6")}'
                       f' -> {after["groundMarks"]["stills"]["6"]}')
        changes.append('legend: ' + ('entry "Not judged" added last' if legend_added
                                     else 'unchanged (no line of the three bins '
                                     'gained, or it has "Not judged" already)'))
        changes.append(f'files key: {before["files"]} -> {after["files"]} '
                       f'(TREE {tree_total} plus {len(adds)} new names in '
                       f'ADD-{N}.tsv)')

        # ---- after-checks
        named = ({tid for _, tid, _, _, _, _ in plan if tid is not None}
                 | {tid for _, tid, _ in items})
        for tid in tiles:
            if tid not in named and tile_of(before, tid) != tile_of(after, tid):
                raise Stop(f'check untouched tiles: tile {tid} changed')
        if len(before['tiles']) != len(after['tiles']):
            raise Stop('check untouched tiles: tile count changed')
        if after['files'] != tree_total + len(adds):
            raise Stop(f'check files key: after is not TREE plus ADD-{N}')
        allowed = {'updated', 'legend', 'groundMarks', 'tiles', 'tellKeys',
                   'files'}
        for key in set(before) | set(after):
            if key not in allowed and before.get(key) != after.get(key):
                raise Stop(f'check nothing else changes: key {key} changed')
        tb, ta = dict(before['tellKeys']), dict(after['tellKeys'])
        tb.pop('tiles'); ta.pop('tiles')
        gb, ga = copy.deepcopy(before['groundMarks']), copy.deepcopy(after['groundMarks'])
        gb['stills'].pop('6', None); ga['stills'].pop('6', None)
        if tb != ta or gb != ga or after['legend'][:len(before['legend'])] != before['legend']:
            raise Stop('check nothing else changes: tellKeys, groundMarks or '
                       'legend changed outside the rules')
        # PAB103 point 3: a named tile keeps the lines of the build before N.
        rep_at = {(tid, pos): new for tid, pos, _, new, _ in replaces}
        for tid in sorted(named):
            old_l = tile_of(before, tid)['faceLines']
            new_l = tile_of(after, tid)['faceLines']
            if len(new_l) < len(old_l):
                raise Stop(f'check old lines: tile {tid} has fewer lines')
            for j, f in enumerate(old_l):
                g = dict(new_l[j])
                if (tid, j) in rep_at:
                    if g.get('text') != rep_at[(tid, j)]:
                        raise Stop(f'check old lines: tile {tid} line {j + 1} '
                                   f'is not its replacement')
                    g['text'] = f.get('text')
                if g != f:
                    raise Stop(f'check old lines: tile {tid} line {j + 1} '
                               f'differs from build {P}')
        ok(f'named tiles keep their build-{P} lines (number, order, kind, text '
           'but the replaced)', f'{len(named)} tiles, {len(replaces)} replaced')
        ok('every tile the table does not name is equal before and after',
           f'{len(tiles) - len(named)} tiles compared')
        out_raw = dump(after).encode('utf-8')
        if json.loads(out_raw.decode('utf-8')[len(PREFIX):-len(SUFFIX)]) != after:
            raise Stop('output does not read back')
        counts = {'rows': len(rows), 'by_action': {x: sum(
            1 for r in rows if r['action'] == x) for x in ACTIONS},
            'tiles_named': len(named), 'tiles_gaining_lines': len(gained_tiles),
            'lines_gained': sum(len(v) for v in tile_lines.values()),
            'closing_sentences': len(gained_tiles), 'files_added': len(adds),
            'done': cnt['done'], 'left': cnt['left'],
            'not_counted': cnt['not counted'], 'legend_entry_added': legend_added,
            'root_items': len(items),
            'empty_slot_rows': empty_slot_rows,
            'pick_lines': len(picks),
            'lines_replaced': len(replaces),
            'files_key_before': before['files'],
            'files_key_after': after['files'],
            'counts_written': bool(rows),
            'data_equal_to_input': out_raw == data_raw}
        return write_all(a, out_raw, adds, changes, checks, counts,
                         total_after, data_sha, N, pw)
    except Stop as e:
        print(f'FAULT: {e}', file=sys.stderr)
        print('Nothing was written.', file=sys.stderr)
        return 1
    except (OSError, ValueError, KeyError, TypeError, IndexError) as e:
        print(f'FAULT: cannot read inputs: {type(e).__name__}: {e}',
              file=sys.stderr)
        print('Nothing was written.', file=sys.stderr)
        return 1


def write_all(a, out_raw, adds, changes, checks, counts, total_after, data_sha,
              N, pw):
    os.mkdir(a.out)  # stops if it exists
    with open(os.path.join(a.out, 'data6.js'), 'xb') as f:
        f.write(out_raw)
    with open(os.path.join(a.out, f'ADD-{N}.tsv'), 'x', encoding='utf-8',
              newline='\n') as f:
        f.write('new_dest\tnew_src\tbytes\tsha256\n')
        for d, s, n, h in adds:
            f.write(f'{d}\t{s}\t{n}\t{h}\n')
    with open(os.path.join(a.out, f'CHANGES-{N}.md'), 'x', encoding='utf-8',
              newline='\n') as f:
        f.write('\n'.join(changes) + '\n')
    rec = {'tool': 'page_patch6.py (PAB98 with PAB99 to PAB105)',
           'inputs': {'data': a.data, 'data_sha256': data_sha, 'tree': a.tree,
                      'table': a.table, 'root_lines': a.root_lines,
                      'items': a.items, 'pick_lines': a.pick_lines,
                      'replace_lines': a.replace_lines,
                      'updated': a.updated},
           'checks': checks, 'counts': counts,
           'page_files_after_build': total_after,
           'files_key': {'before': counts['files_key_before'],
                         'after': counts['files_key_after']},
           'data6_js_out': {'bytes': len(out_raw),
                            'sha256': hashlib.sha256(out_raw).hexdigest()},
           'note': "Root's working picks; not Brandon's rule, not an approval."}
    if pw is not None:
        # PAB105 point 5: named among the inputs only with the file.
        rec['inputs']['plain_words'] = pw
    with open(os.path.join(a.out, f'CHECK-{N}.json'), 'x', encoding='utf-8',
              newline='\n') as f:
        json.dump(rec, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(f'OK: wrote {a.out} ({len(adds)} files to add, '
          f'{total_after} page files after the build)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
