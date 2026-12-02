from kc import *
import sys
which = sys.argv[1:]
def go(name, rows, **kw):
    if not which or name in which: sheet(name, rows, **kw)
E_ = (0.085,0.3,0.14,0.7)
def end(ref_, box, kit, label, end=None, face=E_, snap=True, pad=6, **kw):
    h = box[3] - box[1]; e = end or min(box[2] - box[0], 1.9 * h)
    return dict(ref=ref_, box=box, clip=(0, 0, e, h), kit=kit, label=label, pad=pad, face=face, snap=snap, **kw)
def corner(ref_, box, kit, label, c=70, face=(0.05,0.3,0.07,0.34), **kw):
    return dict(ref=ref_, box=box, clip=(0, 0, c, c), kit=kit, label=label, pad=5, face=face, **kw)
G = ('plate','button.gold'); I = ('plate','button.iron'); HP = ('plate','header.plate')
go('button_gold', [end('UI67-3_m1', (31.7,674.6,362.3,761.7), G, 'RIDE, hero', snap=False, face=(0.2,0.3,0.27,0.7)), end('UI62-1', (40.5,597,353,646), G, 'NEXT LEVEL', snap=False),
   end('UI59-3_m4', (90,567.2,303,609), G, 'Continue', snap=False), end('UI82-1_m2', (27.5,608,366,667), G, 'RESUME', snap=False)])
go('header_plate', [end('UI84-3_m2', (24,107,369,183), HP, 'CHOOSE ONE CHANGE plate', end=120, face=(0.06,0.4,0.1,0.6)), end('UI59-3_m4', (68,120.5,325,183), HP, 'EVOLUTION plate', end=110, face=(0.07,0.35,0.11,0.6))])
PF = ('frame','panel.frame')
go('panel_frame', [corner('UI62-1', (14.5,27.5,376,834), PF, 'Victory panel, top left'), corner('UI69-3_m6', (8,91,384,801), PF, 'Settings panel, top left'), corner('UI58-3_m1', (27.5,124,366,808), PF, 'Level up panel, top left')])
go('card_frames_default', [corner('UI58-3_m1', (42,287.5,354,402), ('frame','card.frame.default'), 'Greatsword card', c=75, face=(0.5,0.86,0.6,0.92)),
   corner('UI58-3_m1', (42,526.5,354,625), ('frame','card.frame.default'), 'Whetstone card', c=75, face=(0.75,0.8,0.9,0.9))])
go('card_frames_gold_evolved', [corner('UI84-3_m2', (14,192.5,379,435), ('frame','card.frame.gold'), 'Evolution choice card (gold frame)', c=80, face=(0.05,0.3,0.07,0.4)),
   corner('UI59-3_m4', (69,202,323.5,546), ('frame','card.frame.evolved'), 'Sunderlance card (evolved frame)', c=90, face=(0.2,0.75,0.3,0.8), snap=False)])
