import sys, re
sys.path.insert(0, 'work')
from rows_a import ROWS_A
from rows_b import ROWS_B
rows = ROWS_A + ROWS_B
assert [r[0] for r in rows] == list(range(1, len(rows) + 1))
out = []; idx = []
for n, topic, ruling, why in rows:
    for cell in (topic, ruling, why):
        assert '|' not in cell, (n, 'pipe')
        assert '\n' not in cell, (n, 'newline')
        assert '!' not in cell, (n, 'exclamation')
        assert '*' not in cell and not re.search(r'(^|\s)_\w', cell), (n, 'italic')
        assert not re.search(r'[\U0001F300-\U0001FAFF\u2600-\u27BF]', cell), (n, 'emoji')
    assert why.endswith('PROPOSAL of Project Planner.'), n
    assert any(k in why for k in ('MEASURED', 'STATED')), n
    assert 'case against' in why, n
    assert 'Vampire Survivors' in why, n
    out.append(f"| LR-S{n} | {topic} | {ruling} | {why} |")
    idx.append(f"| LR-S{n} | {topic} |")
later = [l for l in open('rows_later.md').read().split('\n') if l.startswith('| LR-T')]
for l in later:
    c = [x.strip() for x in l.strip().strip('|').split('|')]
    idx.append(f"| {c[0]} | {c[1]} | (in `rows_later.md`, for the sixth group; not in `rows.md`)")
open('rows.md', 'w').write('\n'.join(out) + '\n'); open('index.md', 'w').write('\n'.join(idx) + '\n')
print(len(rows), 'rows;', sum(len(l) for l in out), 'chars')
