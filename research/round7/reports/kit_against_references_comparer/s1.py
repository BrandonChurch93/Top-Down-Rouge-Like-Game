from kc import *
import sys
which = sys.argv[1:]
def go(name, rows, **kw):
    if not which or name in which: sheet(name, rows, **kw)
E_ = (0.085,0.3,0.14,0.7)
def end(ref_, box, kit, label, end=None, face=E_, snap=True, pad=4, **kw):
    h = box[3] - box[1]; e = end or min(box[2] - box[0], 1.9 * h)
    return dict(ref=ref_, box=box, clip=(0, 0, e, h), kit=kit, label=label, pad=pad, face=face, snap=snap, **kw)
G = ('plate','button.gold'); I = ('plate','button.iron'); HP = ('plate','header.plate')
go('button_gold', [end('UI67-3_m1', (31.7,674.6,362.3,761.7), G, 'RIDE, hero', snap=False, face=(0.2,0.3,0.27,0.7)), end('UI62-1', (40.5,597,353,646), G, 'NEXT LEVEL', snap=False),
   end('UI59-3_m4', (90,567.2,303,609), G, 'Continue', snap=False), end('UI82-1_m2', (27.5,608,366,667), G, 'RESUME', snap=False)])
go('button_iron', [end('UI62-1', (41.5,656.4,352.4,703.4), I, 'UPGRADES, Victory', snap=False), end('UI68-3_m1', (24.7,724.1,365.3,772.6), I, 'UPGRADES, Main menu', snap=False),
   end('UI82-1_m2', (27.5,676,366,735), I, 'ABANDON RUN'), end('UI84-3_m2', (104,728,289.5,777), I, 'Not now', face=(0.14,0.3,0.2,0.7))])
go('header_plate', [end('UI84-3_m2', (24,107,369,183), HP, 'CHOOSE ONE CHANGE plate', end=110, face=(0.06,0.4,0.1,0.6)), end('UI59-3_m4', (68,120.5,325,183), HP, 'EVOLUTION plate', end=100, face=(0.07,0.35,0.11,0.6))])
