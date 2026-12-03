# tree85.py: main's tree through the API, by folder where the recursive answer is truncated. Read only. Writes .maintree85b.xz ('x').
import subprocess, json, lzma, time, os
os.environ['TZ'] = 'America/Boise'; time.tzset()
R = 'repos/BrandonChurch93/Top-Down-Rouge-Like-Game'; FET = [0]; LOG = []
def api(p):
    b = subprocess.run(['gh', 'api', p], capture_output=True, check=True).stdout; FET[0] += len(b); return json.loads(b)
head = api(R + '/git/ref/heads/main')['object']['sha']; clock = time.strftime('%I:%M:%S %p MT %b %d')
root = api(R + '/git/commits/' + head)['tree']['sha']
BL = []
def get(sha, pre):
    t = api(R + '/git/trees/%s?recursive=1' % sha)
    if not t['truncated']:
        BL.extend((pre + e['path'], e['sha'], e['size']) for e in t['tree'] if e['type'] == 'blob'); LOG.append((pre, 'recursive', len(t['tree']))); return
    t = api(R + '/git/trees/' + sha); LOG.append((pre, 'split', len(t['tree'])))
    for e in t['tree']:
        if e['type'] == 'blob': BL.append((pre + e['path'], e['sha'], e['size']))
        elif e['type'] == 'tree': get(e['sha'], pre + e['path'] + '/')
get(root, '')
with lzma.open('.maintree85b.xz', 'xt') as f: json.dump(dict(head=head, clock=clock, fetched=FET[0], log=LOG, tree=BL), f)
print(head, clock, 'blobs', len(BL), 'fetched', FET[0], [l for l in LOG if l[1] == 'split'])
