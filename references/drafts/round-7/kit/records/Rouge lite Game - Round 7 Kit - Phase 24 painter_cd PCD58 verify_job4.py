"""Check Job 4 structure and write its manifest after all content freezes."""
import csv, hashlib, re, shutil
from pathlib import Path

o=Path(__file__).parent
def read(p):
 with p.open(newline='') as f:return list(csv.reader(f,delimiter='\t'))
old=read(o.parent/'pcd57/PHASE24-PATH-9.tsv')
new=read(o/'PHASE24-PATH-10.tsv')
assert len(old)==len(new)==83 and all(len(r)==27 for r in new)
updates={n for n in range(2,84) if new[n-1]!=old[n-1]+['']}
assert updates=={2,3,6,8,11,12,21,23,24,25,26,27,28,29,30,31,32,33,34,35,38,39,40,43,46,47,48,50,53,55,56,57,58,60,62,64,66,67,68,69,70}
for i in range(1,83):
 assert new[i][:5]==old[i][:5]
 assert new[i][7:9]==old[i][7:9]
 assert (new[i][5]!=old[i][5])==(i+1==56)
for i in range(72,84):assert new[i-1][:-1]==old[i-1]
q=read(o/'PHASE24-PATH-TO-DONE-AT-PATH-10.tsv')
end=q.index([])
assert q[0]==['ORDER NOW'] and q[2][:2]==['32, 33, 34','3']
ids=[int(v.strip()) for r in q[2:end] for v in r[0].split(',')]
assert sum(int(d[1]) for d in q[2:end])==len(ids)==len(set(ids))==56
assert set(ids)=={int(d[0]) for d in q[end+2:]}-{41,71}
rec=(o/'RECOVERIES.md').read_text()
ids=set(map(int,re.findall(r'^## Row (\d+): .* \| found in part$',rec,re.M)))
assert ids=={3,6,8,21,27,29,30,31,35,40,43,46,47}
drafts=sorted(o.glob('RECOVERY-ORDER-*.txt'))
for p in drafts:assert f'{p.name}` ({p.stat().st_size} B)' in rec
assert {int(p.name.split('-')[2]) for p in drafts}==ids
files=sorted(drafts+[o/p for p in (
 'RECOVERIES.md','RECOVERY-SEARCH.tsv','PHASE24-PATH-10.tsv','PATH-10-CHANGES.md',
 'PHASE24-PATH-TO-DONE-AT-PATH-10.md','PHASE24-PATH-TO-DONE-AT-PATH-10.tsv',
 'recover_job4.py','build_job4.py','verify_job4.py')])
assert shutil.disk_usage('/').free>=1288490188
with (o/'SHA256SUMS-JOB4').open('x') as out:
 for p in files:
  b=p.read_bytes()
  assert 0<len(b)<2000000
  out.write(f'{hashlib.sha256(b).hexdigest()}  {p.name}\n')
print(f'PATH-10: {len(updates)} changes, 82 physical records, 56 unfinished owners; {len(drafts)} recovery drafts, {len(files)} manifest entries')
