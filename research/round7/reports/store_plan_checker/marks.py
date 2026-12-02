#!/usr/bin/env python3
"""marks.py BEFORE AFTER : take every quotation mark (straight and curved) and every code mark out of both files and compare."""
import sys,hashlib,difflib
M='"\u201c\u201d`'
def strip(p):
    t=open(p,encoding='utf-8').read()
    return ''.join(c for c in t if c not in M)
a,b=strip(sys.argv[1]),strip(sys.argv[2])
ha=hashlib.md5(a.encode()).hexdigest();hb=hashlib.md5(b.encode()).hexdigest()
print('before, whole file md5:',hashlib.md5(open(sys.argv[1],'rb').read()).hexdigest())
print('after,  whole file md5:',hashlib.md5(open(sys.argv[2],'rb').read()).hexdigest())
print('before, marks out md5: ',ha);print('after,  marks out md5: ',hb)
print('EQUAL' if a==b else 'NOT EQUAL')
if a!=b:
    al,bl=a.split('\n'),b.split('\n')
    for l in difflib.unified_diff(al,bl,lineterm='',n=0):
        print(l[:600])
