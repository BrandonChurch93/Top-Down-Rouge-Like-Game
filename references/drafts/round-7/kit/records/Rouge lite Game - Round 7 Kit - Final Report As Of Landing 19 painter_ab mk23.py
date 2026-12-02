# PAB-REDRAW-43 job 1: draft 23 = draft 22 with the two changes root named (and the draft number in the title). Reads only; writes one new file.
import hashlib, os, sys
K = '/home/user/workspace/r6/kit'; SRC = K + '/out/pab70/FINAL-KIT-REPORT-DRAFT22.md'; OUT = K + '/out/pab71/FINAL-KIT-REPORT-DRAFT23.md'
D22 = '1bb619845c57758cbc7c03d26a104f1b664cc4e2dab2557ddbb7d62ffa7daa2a'
T22 = '# Final kit report, draft 22, as of landing 19 (PAB-REDRAW-42)'
T23 = '# Final kit report, draft 23, as of landing 19 (PAB-REDRAW-42; mended by PAB-REDRAW-43)'
OLD1 = ("10 files, 3,125,012 B (MEASURED from its plan, r6/kit/out/pab68/land_mend3/STAGE-PLAN-M3.md, sha256 160f339a927474f5...): "
        "kit/parts/ 5 files, 1,500,790 B; kit/parts/redraw/ 2 files, 1,399,537 B; drafts/round-7/kit/records/ 2 files, 12,994 B; drafts/round-7/kit/proofs/ 1 files, 211,691 B.")
NEW1 = ("9 files on main, 2,425,118 B (MEASURED by root through the repo's API, PAB-REDRAW-43: 3 added, 6 changed): "
        "kit/parts/ 5 files, 1,500,790 B; kit/parts/redraw/ 1 file, 699,643 B; drafts/round-7/kit/records/ 2 files, 12,994 B; drafts/round-7/kit/proofs/ 1 file, 211,691 B. "
        "Its plan (r6/kit/out/pab68/land_mend3/STAGE-PLAN-M3.md, sha256 160f339a927474f5...) has ten rows because it names the plaque twice, the picture replaced (699,894 B) and the picture that replaces it (699,643 B); main holds the one plaque of 699,643 B.")
L19 = '- Landing 19 (c672ecd2beece7fd2edb0c391d01dc02f809797a): '
L20 = ('- Landing 20 (d82c422af8f4ccaeae3025e36fedefcea50b448a, 3:56:50 AM MT, Wed Dec 2): records only, 4 files, 118,258 B: '
       "root's report addendum as of landing 19 (page, data table, tool) and root's working picks 376 to 444 as one file; no parts data, no bin move "
       '(STATED by root, PAB-REDRAW-43, as MEASURED by root).')
def build(text):
    lines = text.split('\n')
    assert lines[0] == T22; lines[0] = T23
    hit = [i for i, l in enumerate(lines) if OLD1 in l]; assert len(hit) == 1 and lines[hit[0]].startswith('- Mend 3 (4dae2c7')
    lines[hit[0]] = lines[hit[0]].replace(OLD1, NEW1)
    j = [i for i, l in enumerate(lines) if l.startswith(L19)]; assert len(j) == 1
    lines.insert(j[0] + 1, L20)
    return '\n'.join(lines)
if __name__ == '__main__':
    b = open(SRC, 'rb').read(); assert hashlib.sha256(b).hexdigest() == D22
    assert not os.path.exists(OUT)
    open(OUT, 'x', encoding='utf-8', newline='').write(build(b.decode('utf-8')))
    print('wrote', OUT, hashlib.sha256(open(OUT, 'rb').read()).hexdigest())
