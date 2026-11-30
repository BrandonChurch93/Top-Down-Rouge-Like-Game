import numpy as np
from geom import *
out = []
def p(*a):
    s = ' '.join(str(x) for x in a); print(s); out.append(s)
RIM = 8.0
REF = 1.5
floor = R <= RIM
rim_solid = R > RIM
first = sector_mask(0, 90, REF, RIM) | sector_mask(180, 90, REF, RIM)
second = sector_mask(90, 90, REF, RIM) | sector_mask(-90, 90, REF, RIM)

p('R6 First Light. Arena rim 8 L (solid). Four 90-degree sectors from the 1.5 L refuge to the rim.')
p('Reading ruled in WD2: on beat one only the first pair closes floor; the second pair is a preview.')
ok1, cnt1 = counted_floor(first, solid=rim_solid)
gap = cnt1 & (R > REF) & (R <= RIM)
p(f'  beat one: counted floor in the first gaps begins {R[gap].min():.2f} L from the centre (refuge edge is 1.50 L)')
# widest clear disk at the refuge edge inside a first gap: distance from the gap centreline point at r to the first pair
d1 = dist_to(first)
for r in (1.5, 2.0, 3.0, 8.0 - 0.58):
    i, j = idx(0.0, r)
    p(f'    on a first gap centre line, {r:.2f} L out: {2*d1[i,j]:.2f} L clear between the two first sectors')

# where can a rider be standing, unhurt, when beat one has struck: pivot off the beat-one paint, on the floor
d_rim = dist_to(rim_solid)
stand1 = (d1 >= OUTSET - 1e-9) & (d_rim >= 0.36 - 1e-9)
# beat two: the second pair is the danger; counted floor then
ok2, cnt2 = counted_floor(second, solid=rim_solid)
d_to_cnt2 = edt(~cnt2) * RES
# the rider who used a first gap stands in a second sector (outside the refuge disk of counted floor)
in_gap = stand1 & (np.abs((TH % 180) - 90) < 45) & (R > REF)
worst = d_to_cnt2[in_gap].max()
a = np.unravel_index(np.argmax(np.where(in_gap, d_to_cnt2, -1)), R.shape)
p(f'  handover: worst ride from any standing place in a first gap to counted floor of beat two: {worst:.2f} L (rider {R[a]:.2f} L out, bearing {TH[a]:.1f})')
for t in (2.00,):
    p(f'  the card gives {t:.2f} s harmless handover: {t*4.0:.2f} L of riding; less 0.30 s to read: {(t-0.3)*4.0:.2f} L')
# beat one itself: worst ride from anywhere on the floor to beat-one counted floor, tell 1.90 s -> reach 6.4 L
d_to_cnt1 = edt(~cnt1) * RES
anywhere = (d_rim >= 0.36 - 1e-9) & floor
worst1 = d_to_cnt1[anywhere].max()
a = np.unravel_index(np.argmax(np.where(anywhere, d_to_cnt1, -1)), R.shape)
p(f'  beat one: worst ride from anywhere on the floor to counted floor: {worst1:.2f} L (rider {R[a]:.2f} L out, bearing {TH[a]:.1f}); reach 6.40 L (1.90 s tell)')

p('The other reading (the previewed pair closes floor on beat one): the refuge is the only counted floor.')
ok0, cnt0 = counted_floor(first | second, solid=rim_solid)
d_to_cnt0 = edt(~cnt0) * RES
worst0 = d_to_cnt0[anywhere].max()
p(f'  worst ride to it: {worst0:.2f} L; reach 6.40 L')
open('r6_output.txt', 'w').write('\n'.join(out) + '\n')
