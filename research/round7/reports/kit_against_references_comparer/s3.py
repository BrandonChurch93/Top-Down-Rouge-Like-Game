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
PF = ('frame','panel.frame')
go('panel_frame', [corner('UI62-1', (14.5,27.5,376,834), PF, 'Victory panel, top left corner', c=55, fp=(40,35,52,50)), corner('UI69-3_m6', (8,91,384,801), PF, 'Settings panel, top left corner', c=55, fp=(40,60,52,70)),
   corner('UI58-3_m1', (27.5,124,366,808), PF, 'Level up panel, top left corner', c=55, fp=(30,30,45,40)), corner('UI75-3_m1', (9,212,384,415), PF, 'Store preview panel, top left corner', c=55, fp=(30,30,50,50))], zmax=6)
CD = ('frame','card.frame.default')
go('card_frame_default', [corner('UI58-3_m1', (42,287.5,354,402), CD, 'Greatsword card, top left', c=62, fp=(8,8,60,12), whole=True),
   corner('UI58-3_m1', (42,526.5,354,625), CD, 'Whetstone card, top left', c=62, fp=(8,8,60,12), whole=True),
   corner('R6UI85-3_m1', (4,300,389,470), CD, 'Level up (Round 6 UI85) first card', c=62, fp=(8,8,60,12), whole=True, win=8)])
go('card_frame_dark', [corner('UI75-3_m1', (10.5,423,192.5,545), ('frame','card.frame.dark'), 'Store item card, Greatsword', c=50, fp=(25,25,45,45), whole=True),
   corner('UI75-3_m1', (201,423,383,545), ('frame','card.frame.dark'), 'Store item card, Knight\'s Lance', c=50, fp=(25,25,45,45), whole=True)])
go('card_frame_gold', [corner('UI75-3_m1', (10.5,575.6,192.5,698), ('frame','card.frame.gold'), 'Store item card, selected (Pyre Nova)', c=50, fp=(25,25,45,45), whole=True),
   corner('UI84-3_m2', (14,192.5,379,435), ('frame','card.frame.gold'), 'Evolution choice card', c=60, fp=(20,60,30,75), whole=True)])
go('card_frame_evolved', [corner('UI59-3_m4', (69,202,323.5,546), ('frame','card.frame.evolved'), 'Sunderlance card', c=80, fp=(60,60,75,75), snap=False, whole=True),
   corner('UI59-3_m3', (69,202,323.5,546), ('frame','card.frame.evolved'), 'Evolution card (m3)', c=80, fp=(60,60,75,75), whole=True, win=10)])
go('crest', [whole('UI62-1', (97,14,296,70), ('piece','panel.crest',{'fit':'w'}), 'Victory crest', measure=False, snap=False, pad=6),
   whole('UI69-3_m6', (58,75,333,143), ('piece','panel.crest',{'fit':'w'}), 'Settings crest', measure=False, snap=False, pad=6),
   whole('UI68-3_m1', (68,65,323.5,117), ('piece','panel.crest',{'fit':'w'}), 'Main menu crest', measure=False, snap=False, pad=6),
   whole('UI69-3_m6', (166,75,228.6,137), ('piece','seal'), 'Settings seal alone', measure=False, snap=False, pad=4)], zmax=5)
