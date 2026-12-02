#!/usr/bin/env python3
"""Receive a farm worker's tars: check md5, unpack into dk_compose/out, keep a younger local file, delete the tar.
usage: receive.py <round dir> <snapshot epoch> <tar> [<tar> ...]   (a tar named *_logs.tar is unpacked into <round dir>/logs_<letter>/, one named *_layouts.tar into <round dir>/layouts/)
A member <module>/<file> is written to dk_compose/out/<module>/<file> unless a local file of that name is younger than the snapshot:
then the local file stays and the farm's goes to <round dir>/held/<module>/<file>."""
import sys, os, tarfile, hashlib, time
OUT = '/home/user/workspace/dk_compose/out'
rd, snap = sys.argv[1], float(sys.argv[2]); tars = sys.argv[3:]
os.makedirs(rd, exist_ok=True)
man = open(os.path.join(rd, 'RECEIVED.tsv'), 'a')
for t in tars:
    b = open(t, 'rb').read(); md5 = hashlib.md5(b).hexdigest(); name = os.path.basename(t)
    wrote = held = 0; mods = {}
    with tarfile.open(t) as tf:
        if name.endswith('_logs.tar'):
            dst = os.path.join(rd, 'logs_' + name.split('_')[1]); os.makedirs(dst, exist_ok=True); tf.extractall(dst, filter='data')
            print(f'{name}\t{len(b)}\t{md5}\tlogs -> {dst}'); man.write(f'{time.time():.0f}\t{name}\t{len(b)}\t{md5}\tlogs\t0\t0\n'); man.flush(); os.remove(t); continue
        if name.endswith('_layouts.tar'):
            dst = os.path.join(rd, 'layouts'); os.makedirs(dst, exist_ok=True); n = sum(1 for m in tf.getmembers() if m.isfile()); tf.extractall(dst, filter='data')
            print(f'{name}\t{len(b)}\t{md5}\tlayouts {n} -> {dst}'); man.write(f'{time.time():.0f}\t{name}\t{len(b)}\t{md5}\tlayouts\t{n}\t0\n'); man.flush(); os.remove(t); continue
        for m in tf.getmembers():
            if not m.isfile(): continue
            parts = m.name.split('/')
            if len(parts) != 2 or '..' in m.name or m.name.startswith('/'): print('SKIP odd member', m.name); continue
            mod, fn = parts; dst = os.path.join(OUT, mod, fn)
            # A picture and its two measures files are one set, judged by the picture (cure of 7:28 PM MT, Dec 1: round 1 judged file by file
            # and split 25 sets of the Pause writer, whose own measures were younger and whose own pictures were gone).
            key = fn
            for suf in ('.webp', '_measures.json', '_measures.md'):
                if fn.endswith(suf): key = fn[:-len(suf)]
            pic = os.path.join(OUT, mod, key + '.webp')
            if os.path.exists(pic) and os.path.getmtime(pic) > snap and not os.path.exists(os.path.join(rd, 'farm_pic', mod, key)):
                dst = os.path.join(rd, 'held', mod, fn); held += 1
            else:
                if os.path.exists(dst) and os.path.getmtime(dst) > snap and not fn.endswith('.webp') and not os.path.exists(os.path.join(rd, 'farm_pic', mod, key)):
                    side = os.path.join(rd, 'held_local', mod, fn); os.makedirs(os.path.dirname(side), exist_ok=True); os.replace(dst, side)
                wrote += 1; mods[mod] = mods.get(mod, 0) + (1 if fn.endswith('.webp') else 0)
                if fn.endswith('.webp'):
                    mark = os.path.join(rd, 'farm_pic', mod, key); os.makedirs(os.path.dirname(mark), exist_ok=True); open(mark, 'w').close()
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            with tf.extractfile(m) as src, open(dst, 'wb') as f: f.write(src.read())
    print(f'{name}\t{len(b)}\t{md5}\twrote {wrote}\theld {held}\t' + ' '.join(f'{k}:{v}' for k, v in sorted(mods.items())))
    man.write(f'{time.time():.0f}\t{name}\t{len(b)}\t{md5}\tpictures\t{wrote}\t{held}\n'); man.flush(); os.remove(t)
