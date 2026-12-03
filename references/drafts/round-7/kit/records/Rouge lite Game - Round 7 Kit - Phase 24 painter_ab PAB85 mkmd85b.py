# mkmd85b.py: as mkmd85 with mail, look, briefs and prompts also dropped from B.
# mkmd85.py: from plan85f's outputs, narrows class B (drops /tmp folders already in C, and any folder that is a tool, page source,
# order, guide, root's, or a project with its own deploy), writes DISK-PLAN-8.tsv, B-REMOVE-LIST.txt and DISK-PLAN-8.md ('x'). Removes nothing.
import json, re, subprocess, time, os, collections
os.environ['TZ'] = 'America/Boise'; time.tzset()
D = json.load(open('.plan85f.json'))
rows = [l.rstrip('\n').split('\t') for l in open('DISK-PLAN-8_NOT-PROVED-B-overlaps-C.tsv')]
cols, rows = rows[0], rows[1:]
blist = collections.defaultdict(list)
for l in open('B-REMOVE-LIST_NOT-PROVED-B-overlaps-C.txt'):
    p, g = l.rstrip('\n').split('\t'); blist[os.path.dirname(p) + '/'].append((p, g))
DROP = re.compile(r'^/tmp/|root|order|mail|/look/|briefs|prompts|/tools/|/src/|guides|^blender-test/|^motion-test/|deploy')
out = []
for r in rows:
    if r[0] == 'B' and int(r[4]) and DROP.search(r[1]):
        why = 'in class C already' if r[1].startswith('/tmp/') else 'a tool, source, order, mail, look, brief, prompt, guide, root\'s folder or a project with a deploy: not removed on a name test alone'
        r = r[:4] + ['0'] + r[5:7] + ['none: ' + why] + r[8:]
    out.append(r)
with open('DISK-PLAN-8.tsv', 'x') as f:
    f.write('\t'.join(cols) + '\n')
    for r in out: f.write('\t'.join(r) + '\n')
with open('B-REMOVE-LIST.txt', 'x') as f:
    for r in out:
        if r[0] == 'B' and int(r[4]):
            key = r[1]
            for p, g in blist[key]: f.write('%s\t%s\n' % (p, g))
tot = collections.Counter(); cnt = collections.Counter(); cntp = collections.Counter()
for r in out:
    tot[r[0]] += int(r[4]); cnt[r[0]] += 1; cntp[r[0]] += 1 if int(r[4]) else 0
free0 = D['free0']; order = ['A', 'E', 'C', 'B', 'D']
json.dump(dict(tot=tot, cnt=cnt, cntp=cntp, free0=free0, clock0=D['clock0']), open('.mkmd85.json', 'x'))
print(dict(tot), dict(cntp), free0)
