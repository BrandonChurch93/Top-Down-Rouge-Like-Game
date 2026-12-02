from kc import *
import sys
which = sys.argv[1:]
def go(name, rows, **kw):
    if not which or name in which: sheet(name, rows, **kw)
E_ = (0.085,0.3,0.14,0.7)
def end(ref_, box, kit, label, end=None, face=E_, snap=True, pad=5, **kw):
    h = box[3] - box[1]; e = end or min(box[2] - box[0], 1.9 * h)
    return dict(ref=ref_, box=box, clip=(0, 0, e, h), kit=kit, label=label, pad=pad, face=face, snap=snap, **kw)
def corner(ref_, box, kit, label, c=60, fp=None, **kw):
    return dict(ref=ref_, box=box, clip=(0, 0, c, c), kit=kit, label=label, pad=5, face_pt=fp or (c * 0.55, c * 0.55, c * 0.8, c * 0.8), whole=kw.pop('whole', False), **kw)
def whole(ref_, box, kit, label, **kw):
    return dict(ref=ref_, box=box, kit=kit, label=label, pad=kw.pop('pad', 4), **kw)
def P_(pid, **o): return ('plate', pid, o)
def F_(pid, **o): return ('frame', pid, o)
def X_(pid, **o): return ('piece', pid, o)
