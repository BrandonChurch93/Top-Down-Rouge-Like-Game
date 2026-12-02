"""Independent, read-only checks of the final kit report's Part B."""
import csv
from collections import Counter, defaultdict
import hashlib
import json
from pathlib import Path
import re


KIT = Path(__file__).resolve().parents[2]
ROOT_REPORT = KIT / 'out/root_report1'
REPORT = ROOT_REPORT / 'FINAL-KIT-REPORT-AS-OF-L13.md'
DATA = ROOT_REPORT / 'FINAL-KIT-REPORT-AS-OF-L13-DATA.tsv'
HISTORY = ROOT_REPORT / 'REDRAW-ON-MAIN.tsv'
TREE = ROOT_REPORT / 'main_tree_22e6f41f.tsv'
PARTS = KIT / 'out/pab53/land_r13/parts/kit_parts_status.json'
KP = ROOT_REPORT / 'K-PATHS-ON-MAIN.tsv'
LEDGER = KIT / 'redraw/LEDGER.tsv'
STAND = 'STAND-IN (what goes to the build if not landed)'
PREFIX = 'references/kit/parts/redraw/'
LANDS = dict(enumerate(('8ad58629', 'dbde5eaf', '27fe086d', '5ed368d0', '7f90a1eb',
                        'c44d9816', '34871fe4', 'ed9c6027', 'f85372e1',
                        'c521c4be', 'a0551476', 'ba2cdf23', '22e6f41f'), 1))
FROM_HASH = {s: n for n, s in LANDS.items()}
FILE = 'file under references/kit/parts/redraw/'
FIRST = 'first commit on main that carries the file'
LATER = 'newest commit that changed the file, if another'
SHARED = ('code', 'piece(s)', 'bin', 'tries spent, shown with its fault', STAND,
          'where it stands', 'ledger state', 'newest blind reading', 'why, with whose',
          'faults named', 'longest use')


def tsv(path, skip=0):
    with path.open(newline='') as f:
        for _ in range(skip):
            next(f)
        return list(csv.DictReader(f, delimiter='\t'))


def file_records(group):
    if isinstance(group, dict):
        if 'file' in group and 'status' in group:
            yield group
        else:
            for value in group.values():
                yield from file_records(value)


def primary_code(f, r, ledger, takes):
    # The bought frames have no painted take; match their exact numbered file
    # to the entry with the identical number in the ledger's piece field.
    if re.fullmatch(r'card\.frame\.cosmetic\.frame_[126]\.png', f):
        assert r['take'].startswith('bought frame, scaled by the cutter')
        n = re.search(r'_(\d)\.png$', f)[1]
        assert ledger['A1.' + n]['entry_piece'] == 'card.frame.cosmetic.' + n
        return 'A1.' + n
    # Same family is not same entry. Take prefixes distinguish the reused iron
    # plate, toggles, tab/pill variants, stat icons, and seal variants.
    token = r['take'].split()[0]
    take_n = re.match(r'^\S+ take (\d+)\b', r['take'])
    if take_n:
        owners = takes[f'{token}_t{take_n[1]}']
        if len(owners) == 1:
            return next(iter(owners))
        if owners:
            raise ValueError((f, token, owners))
    if token == 'RA2g':
        assert f == 'button.small.gold.normal.png'
        return '2.3'
    if token == 'RA2i':
        assert f == 'button.small.iron.normal.png'
        return '2.3'  # 3.4's written reason explicitly refers RA2i to 2.3
    if token in ('RA3d', 'RA3g'):
        assert f in ('badge.gold.png', 'badge.iron.png')
        return '1.9'
    if token in ('RA4n', 'RA4c', 'RA4l'):
        assert f.startswith('well.art.')
        return '1.13'
    stem = token if token.startswith('RI.') else token.removeprefix('R')
    if stem in ledger:
        return stem
    for cut in range(1, 3):
        if stem[-cut:].isalpha() and stem[:-cut] in ledger:
            return stem[:-cut]
    raise ValueError((f, token))


def history_for(files, history):
    first, changed = {}, {}
    for name in files:
        row = history[name]
        first[name] = FROM_HASH[row[FIRST][:8]]
        if row[LATER] != '-':
            changed[name] = FROM_HASH[row[LATER][:8]]
    return first, changed


def landing_claim(value):
    # The first clauses are this row's landing marks. Later prose can name
    # another entry, blind evidence, or summarize a date, so don't mine it.
    if value.startswith('not landed'):
        return []
    claims = []
    for clause in value.split('; '):
        m = re.fullmatch(r'(?:landing (\d+)|landed) \(([a-f0-9]{7,40})\)', clause)
        if not m:
            break
        n, mark = m.groups()
        if n is None:
            matches = [number for number, sha in LANDS.items()
                       if sha.startswith(mark) or mark.startswith(sha)]
            assert len(matches) == 1, value
            n = matches[0]
        claims.append((int(n), mark))
    assert claims, value
    return claims


def md_row(line):
    # Escaped bars in cells are Markdown serialization, not a cell boundary.
    return [x.strip().replace(r'\|', '|') for x in
            re.split(r'(?<!\\)\|', line.strip())[1:-1]]


def main():
    for p, n, h in ((REPORT, 176725, 'c48d5529049bdfd5'),
                    (DATA, 122582, '884a3377132afdcf'),
                    (HISTORY, 40505, '1f436fa4a6f329d1'),
                    (TREE, 993228, 'c2e78cb094ecd08e'),
                    (PARTS, 375243, 'b4ded68bebaa3e01')):
        assert p.stat().st_size == n and hashlib.sha256(p.read_bytes()).hexdigest().startswith(h), p
    data = tsv(DATA)
    B = {r['code']: r for r in data if r['part'] == 'B'}
    A = {r['code']: r for r in data if r['part'] == 'A'}
    ledger_rows = tsv(LEDGER)
    ledger = {r['entry']: r for r in ledger_rows if r['row_type'] == 'entry'}
    takes = defaultdict(set)
    for r in ledger_rows:
        if r['row_type'] == 'take':
            takes[r['take']].add(r['entry'])
    assert len(data) == 166 and len(A) == 31 and len(B) == 135 and B.keys() == ledger.keys()
    hist_rows = tsv(HISTORY)
    history = {r[FILE]: r for r in hist_rows}
    tree = {r['path'].removeprefix(PREFIX): r for r in tsv(TREE, skip=1)
            if r['path'].startswith(PREFIX) and r['type'] == 'blob'}
    records = list(file_records(json.loads(PARTS.read_text())['redraw_parts']))
    files = {r['file'].removeprefix('redraw/'): r for r in records}
    assert len(hist_rows) == len(history) == len(records) == len(files) == len(tree) == 170
    assert history.keys() == files.keys() == tree.keys()
    assert Counter(r['status'] for r in records) == {'fault': 17, 'not judged': 153}
    for name in files:
        assert (history[name]['blob sha'], history[name]['bytes on main']) == (
            tree[name]['blob_or_tree_sha'], tree[name]['size_bytes']), name

    b_paths, a_paths = defaultdict(set), defaultdict(set)
    for f, r in files.items():
        b_paths[primary_code(f, r, ledger, takes)].add(f)
    for r in tsv(KP):
        assert r['K'] in A and r['on main at 22e6f41f'] == 'yes'
        if r['path'].startswith(PREFIX):
            f = r['path'].removeprefix(PREFIX)
            assert f in history
            a_paths[f].add(r['K'])
    b_owners = defaultdict(set)
    for code, names in b_paths.items():
        for f in names:
            b_owners[f].add(code)

    md = REPORT.read_text().splitlines()
    assert md[58] == "## B. The redraw order's entries" and md[264] == '## STAND-IN list for Brandon'
    start = next(i for i, s in enumerate(md[59:264], 59) if s.startswith('| entry | piece | bin |'))
    end = next(i for i in range(start + 2, 264) if not md[i].startswith('|'))
    table_rows = [(i + 1, md_row(md[i])) for i in range(start + 2, end)]
    assert len(table_rows) == len(B) == 135
    assert all(len(row) == len(SHARED) for _, row in table_rows)
    md_table = {row[0]: (i, row) for i, row in table_rows}
    assert list(md_table) == list(B) and len(md_table) == len(B)
    stand_stop = next(i for i in range(265, len(md)) if md[i].startswith('## '))
    stand_rows = {}
    for s in md[265:stand_stop]:
        if s.startswith('- '):
            code = s.split()[1]
            assert code not in stand_rows and code in (A.keys() | B.keys()), s
            tag = f"{B[code]['piece(s)']}, {B[code]['bin']}" if code in B else A[code]['bin']
            prefix = f'- {code} ({tag}): '
            assert s.startswith(prefix), s
            stand_rows[code] = (tag, s.removeprefix(prefix))

    # Proof against eye-read records, before using the bulk comparisons.
    # MD 102: 3.3, button.disabled, fault, no stand-in, landings 5/6;
    # history 18/19 plus parts statuses (plate fault; run970 not judged).
    assert md_table['3.3'][0] == 102 and md_table['3.3'][1][:5] == [
        '3.3', 'button.disabled', 'fault', '-', '-']
    assert [B['3.3'][k] for k in SHARED[:5]] == md_table['3.3'][1][:5]
    plate, run = 'button.disabled.plate.png', 'button.disabled.run970_t2.webp'
    assert b_paths['3.3'] == {plate, run} and b_owners[plate] == {'3.3'}
    assert history_for(b_paths['3.3'], history) == ({plate: 5, run: 6}, {})
    assert landing_claim(B['3.3']['where it stands']) == [(5, '7f90a1e'), (6, 'c44d981')]
    assert (files[plate]['status'], files[run]['status']) == ('fault', 'not judged')
    # MD 86 and 269: 1.14 not landed; revision-2 slot K08 is the stand-in.
    assert md_table['1.14'][0] == 86 and not b_paths['1.14']
    assert not landing_claim(B['1.14']['where it stands'])
    assert B['1.14'][STAND] == stand_rows['1.14'][1] == (
        'STAND-IN: the revision-2 piece(s) on main, slot: slot (K08, passed)')
    # K path table 43 and MD 103: RA2i not a second paint under 3.4.
    assert a_paths['button.small.iron.normal.png'] == {'K14'}
    assert b_owners['button.small.iron.normal.png'] == {'2.3'}
    assert 'refers the iron plate to 2.3 (RA2i)' in B['3.4']['why, with whose']
    assert takes['R3.2h_t2'] == b_owners['button.iconbox.pause.png'] == {'A17'}
    assert 'button.iconbox.pause R3.2h_t2' in B['3.2']['newest blind reading']
    assert 'field.text.field.png' not in tree
    assert 'landing 10 took out the old redraw/field.text.field.png' in B['3.19']['where it stands']

    print('1  LANDINGS')
    for code, row in B.items():
        claims = landing_claim(row['where it stands'])
        found, changed = history_for(b_paths[code], history)
        full_shas = {FROM_HASH[h[:8]]: h for f in b_paths[code]
                     for h in (history[f][FIRST], history[f][LATER]) if h != '-'}
        numbers = [n for n, _ in claims]
        measured = sorted(set(found.values()) | set(changed.values()))
        if numbers != measured or any(not full_shas.get(n, '').startswith(mark)
                                      for n, mark in claims):
            print(code, 'report:', claims, 'first by file:', found, 'later by file:', changed)
    print('claimed landed/unlanded', Counter(bool(landing_claim(r['where it stands'])) for r in B.values()))
    print('measured landed/unlanded', Counter(bool(b_paths[c]) for c in B))
    print('MD headline:', md[66])

    print('2  COVERAGE')
    print('coverage by primary B count', Counter(len(b_owners[f]) for f in files))
    print('coverage by all named B/A counts', Counter(len(b_owners[f]) + len(a_paths[f]) for f in files))
    print('Evidence cross-reference, not ownership: 3.2 cites A17’s Pause blind reading.')
    for f in sorted(files):
        if len(b_owners[f]) + len(a_paths[f]) != 1:
            print(f, 'B:', ','.join(sorted(b_owners[f])) or '-', 'A:', ','.join(sorted(a_paths[f])) or '-')

    print('3  BINS')
    for code, row in B.items():
        states = {f: files[f]['status'] for f in sorted(b_paths[code])}
        # Rule on MD 65: a fault can come from a part, or the entry ledger
        # marks the entry with a fault even if a landed part is not present.
        ledger_fault = bool(re.search(r'\bfaults?\b', ledger[code]['entry_state']))
        bin_ = 'fault' if ledger_fault or 'fault' in states.values() else 'not judged'
        if bin_ != row['bin'] or len(set(states.values())) > 1 or (not states and bin_ == 'fault'):
            print(code, 'report:', row['bin'], 'rule:', bin_, 'parts:', states,
                  'ledger:', ledger[code]['entry_state'])
    print('reported bins', Counter(r['bin'] for r in B.values()))

    print('4  STAND-INS')
    for kind, unlanded in (
        ('report', [c for c, r in B.items() if not landing_claim(r['where it stands'])]),
        ('measured', [c for c in B if not b_paths[c]])):
        empty = [c for c in unlanded if B[c][STAND] in ('', '-')]
        print(kind, 'unlanded', len(unlanded), 'with STAND-IN', len(unlanded) - len(empty))
        for c in empty:
            print('missing STAND-IN, check reason:', c, B[c]['why, with whose'])
    for label, rows in (('B', B), ('A', A)):
        expected = {code: row[STAND] for code, row in rows.items() if row[STAND] not in ('', '-')}
        extracted = {code: text for code, (_, text) in stand_rows.items() if code in rows}
        print(label, 'table/list counts', len(expected), len(extracted))
        for code in sorted(expected.keys() | extracted.keys()):
            if expected.get(code) != extracted.get(code):
                print(code, 'data:', repr(expected.get(code)), 'list:', repr(extracted.get(code)))
    print('MD headline:', md[266])

    print('5  MD/TSV')
    mismatches = only_edges = 0
    for code, (i, cells) in md_table.items():
        for key, md_value in zip(SHARED, cells):
            if md_value != B[code][key]:
                print(code, 'MD line', i, key, 'MD:', repr(md_value), 'TSV:', repr(B[code][key]))
                mismatches += 1
                only_edges += md_value == B[code][key].strip()
    print(len(B) * len(SHARED), 'cells compared;', mismatches, 'mismatch(es)')
    print('mismatches limited to TSV cell-edge whitespace:', only_edges)


if __name__ == '__main__':
    main()
