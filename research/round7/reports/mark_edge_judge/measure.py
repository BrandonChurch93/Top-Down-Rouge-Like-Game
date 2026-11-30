#!/usr/bin/env python3
"""Measure the delivered FX13-6 / FX14-3 / FX15-2 pictures: plate box, inset, plate vs floor, glyph vs plate."""
import glob, sys
import numpy as np
from PIL import Image
D='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
def lum(a):
    x=a.astype(np.float64)/255
    x=np.where(x<=0.04045,x/12.92,((x+0.055)/1.055)**2.4)
    return x[...,0]*.2126+x[...,1]*.7152+x[...,2]*.0722
def ratio(a,b): return (np.maximum(a,b)+.05)/(np.minimum(a,b)+.05)
PLATE=np.array([0x18,0x1B,0x20])
for n in ['FX13-6_m1_c','FX13-6_m2_c','FX13-6_m3_c','FX14-3_m1_c','FX14-3_m2_c','FX14-3_m3_c']:
    f=glob.glob(D+f'Rouge lite Game - Round 6 {n} - Clean - *.webp')[0]
    im=np.asarray(Image.open(f).convert('RGB')); H,W,_=im.shape
    for b,land in enumerate(('LA1','LA8','LA2')):
        band=im[b*736:(b+1)*736]
        right=band[:, W-200:]
        near=(np.abs(right.astype(int)-PLATE).max(-1)<=10)
        ys,xs=np.nonzero(near)
        # plate box = densest rows/cols
        rows=np.nonzero(near.sum(1)>=30)[0]; cols=np.nonzero(near.sum(0)>=20)[0]
        t,bm,l,r=rows.min(),rows.max(),cols.min(),cols.max()
        w,h=r-l+1,bm-t+1; inset=200-1-r
        box=right[t:bm+1,l:r+1]; L=lum(box)
        plateL=lum(PLATE[None,None,:].astype(np.uint8))[0,0]
        glyph=L>0.3
        g_ratio=ratio(L[glyph],plateL)
        # floor ring 1..12 px outside plate
        ring=np.ones(right.shape[:2],bool); ring[:]=False
        ring[max(t-12,0):bm+13, max(l-12,0):min(r+13,200)]=True; ring[max(t-1,0):bm+2, max(l-1,0):r+2]=False
        fl=lum(right)[ring]
        pr=ratio(fl,plateL); gr=ratio(fl,lum(np.array([[[0xDE,0xDF,0xDD]]],dtype=np.uint8))[0,0])
        print(f"{n} {land}: plate {w}x{h} px, inset {inset} px, glyph px {int(glyph.sum())}, glyph vs plate min {g_ratio.min():.2f} p10 {np.percentile(g_ratio,10):.2f}; "
              f"plate vs floor ring: p10 {np.percentile(pr,10):.2f} median {np.median(pr):.2f}; pale glyph vs floor ring p10 {np.percentile(gr,10):.2f}; stronger-of-two p10 {np.percentile(np.maximum(pr,gr),10):.2f}; floor ring median lum {np.median(fl):.3f}")
