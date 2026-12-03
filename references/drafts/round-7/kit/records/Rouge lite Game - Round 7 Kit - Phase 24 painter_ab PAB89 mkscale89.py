# mkscale89.py (PAB89 job 3, painter_ab): writes a git fast-import stream to stdout for the scale test.
# base: 22,188 files, all the empty blob (so the clone's working files may be empty and still match):
#   15,000 under research/round7/base/, 2,000 under references/approved/base/, 5,186 under plain folders, 2 at the top.
# delta (one commit): 31,461 added or changed under the two SKIP folders (328 + 7 changed, 30,942 + 184 added),
#   101 elsewhere (41 changed, 60 added), 47 removed under research/round7/. Every new blob is small and its own.
import sys
w = sys.stdout.buffer.write
def blob(mark, data):
    w(b'blob\nmark :%d\ndata %d\n%s\n' % (mark, len(data), data))
blob(1, b'')
base = ['research/round7/base/d%03d/f%05d.txt' % (i // 500, i) for i in range(15000)]
base += ['references/approved/base/p%04d.png' % i for i in range(2000)]
base += ['%s/d%02d/f%05d.txt' % (('game-plan', 'kit', 'config', 'tools', 'docs')[i % 5], i // 200, i) for i in range(5186)]
base += ['README.md', 'top.md']
assert len(base) == 22188
w(b'commit refs/heads/main\nmark :2\ncommitter Base <b@example.invalid> 1764700000 +0000\ndata 4\nbase\n')
for p in base:
    w(b'M 100644 :1 %s\n' % p.encode())
w(b'\n')
m = 3; ops = []
def new(path, tag):
    global m
    blob(m, b'%s %s\n' % (tag.encode(), path.encode())); ops.append(b'M 100644 :%d %s\n' % (m, path.encode())); m += 1
for p in base[:328]: new(p, 'changed')
for p in base[15000:15007]: new(p, 'changed')
for i in range(30942): new('research/round7/new/d%03d/n%05d.txt' % (i // 500, i), 'added')
for i in range(184): new('references/approved/new/q%04d.png' % i, 'added')
plain = [p for p in base if not p.startswith(('research/', 'references/'))]
for p in plain[:41]: new(p, 'changed')
for i in range(60): new('game-plan/new/g%03d.md' % i, 'added')
dels = base[1000:1047]
w(b'commit refs/heads/next\nmark :%d\ncommitter Second Writer <w2@example.invalid> 1764700100 +0000\ndata 5\ndelta\nfrom :2\n' % m)
w(b''.join(ops)); w(b''.join(b'D %s\n' % p.encode() for p in dels)); w(b'\n')
sys.stderr.write('ops %d (skip %d, plain %d), deletes %d\n' % (len(ops), sum(1 for o in ops if b' research/' in o or b' references/' in o), sum(1 for o in ops if not (b' research/' in o or b' references/' in o)), len(dels)))
