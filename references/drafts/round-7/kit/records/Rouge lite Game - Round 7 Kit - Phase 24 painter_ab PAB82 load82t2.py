# load82t2.py: PAB82-B items 2 and 3, the mended takes of rows 33 and 34. A new file; load82.py and load82r32.py are not edited.
# ROW33-T2: second file take 2, third file take 2, three new keys (x_hbb_P24_7_A_row33/). ROW34-T2: third file take 2, new call and left keys
# (x_kbb_P24_13_A_row34/); second file and m7 key as PAB82 named them. Take 1 files are kept as T2_t1 / T3_t1 for the take-against-take lines.
from load82 import *
A33 = I + 'x_hbb_P24_7_A_row33/'; A34 = I + 'x_kbb_P24_13_A_row34/'
JOBS['ROW33-T2'] = dict(JOBS['ROW33'], t3name='bare_r3_t2',
   T2=(A33 + 'AT4-3_m2_t1_bare_r2_t2.webp', 2132754, '6aaf69801d47a710afd5c64a3af052fa2eeefe688d7ef5c086011ff3827b7f19'),
   T3=(A33 + 'AT4-3_m2_t1_bare_r3_t2.webp', 2133108, '4d4c27fd4c158bb117dfa11454c5d612b563ef93abd0960162f0e4e25ccf762a'),
   K7=(A33 + 'AT4-3_m2_t1_from_m7_key_r2_t2.png', 1927, '78f4ce05400384b8d677049562dcf1d5858bd9d12fad1175c4747027ba14bd31'),
   KC=(A33 + 'AT4-3_m2_t1_from_call_key_r3_t2.png', 1815, '431ecd280b66a83ef3480abf9c87c1a2c39faeb7deda7bd147abe0c14bcfe367'),
   KL=(A33 + 'AT4-3_m2_t1_left_key_r3_t2.png', 1747, 'ac513c835f627f825854c01df1b6bd3e396d7a55c519a4fec0c6a656908696ad'),
   T2_t1=JOBS['ROW33']['T2'], T3_t1=JOBS['ROW33']['T3'], K7_t1=JOBS['ROW33']['K7'], KC_t1=JOBS['ROW33']['KC'], KL_t1=JOBS['ROW33']['KL'])
JOBS['ROW34-T2'] = dict(JOBS['ROW34'], t3name='bare_r3_t2',
   T3=(A34 + 'AT4-3_m3_t1_bare_r3_t2.webp', 2056564, 'cb1426722a2f84565059cc9184e953d5b3861f03bf58df949ab3b68f32dce4e0'),
   KC=(A34 + 'AT4-3_m3_t1_from_call_key_r3_t2.png', 1758, '3b84e3dfb6e76651b2295824e434b5e59498efe383f9fc5cf93cbd84f148885c'),
   KL=(A34 + 'AT4-3_m3_t1_left_key_r3_t2.png', 1628, 'e2d5bf462341749968ff36c766bde91ef1d3f15bb2b2b23c8fc80b0788f2e551'),
   T2_t1=JOBS['ROW34']['T2'], T3_t1=JOBS['ROW34']['T3'], K7_t1=JOBS['ROW34']['K7'], KC_t1=JOBS['ROW34']['KC'], KL_t1=JOBS['ROW34']['KL'])
