# full86.py (PAB86 job 2): the 13 xz candidates over 16 MB packed in memory in full (xz -6 preset), so their figures are MEASURED. Writes .full86.json ('x').
import json, lzma, sys
from multiprocessing import Pool
def f(p):
    c = lzma.LZMACompressor(preset=6); n = 0
    with open(p, 'rb') as fh:
        for b in iter(lambda: fh.read(4 << 20), b''): n += len(c.compress(b))
    return p, n + len(c.flush())
if __name__ == '__main__':
    s = json.load(open('.s86.json')); big = [r[0] for r in s['xz'] if not r[4]]
    with Pool(2) as pool: r = pool.map(f, big, chunksize=1)
    json.dump(dict(r), open('.full86.json', 'x')); print(len(r))
