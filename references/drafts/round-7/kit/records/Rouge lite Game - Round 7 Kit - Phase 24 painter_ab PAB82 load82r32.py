# load82r32.py: PAB82-A row 32 (AT4-3_m1_t1). A new file; load82.py is not edited. Adds JOBS['ROW32'] from root's PAB82-A bindings.
# T2 is the second file, take 2 (the third file is built on it). Take 1 (x_ldb_P24_9_row32_partA/AT4-3_m1_t1_bare_r2_t1.webp) is not loaded.
# Parent and _r1 masks as in PAB81 (pab81/load81.py, not edited).
from load82 import *
JOBS['ROW32'] = dict(still='AT4-3_m1_t1', P=('/dev/shm/attach_hbap2410/AT4-3_m1_t1.webp', 648052, '814a57c75a75fc1ab61e3b5ea362e25c760f049e4582b94471283ff3eaeef2a9'),
   T1=(I + 'x_ldb_P24_8_row32/AT4-3_m1_t1_bare_r1_t1.webp', 2238200, '208dbeedede8088ac000a6341e93ca00465d49b1e52e1086c81bff5038445819'),
   T2=(I + 'x_ldb_P24_9_row32_partB/AT4-3_m1_t1_bare_r2_t2.webp', 2238172, '26de1a5bffe7d9064a1c1b9d42e64d1e9662aea30eb5548cf5aa5e4f3155240c'),
   T3=(I + 'x_ldb_P24_9_row32_partB/AT4-3_m1_t1_bare_r3_t1.webp', 2237452, '8545c2f888fbcbccd7b4d08e8847ec888fbfdfa858445b71bc4f42371cf1a281'),
   R=(I + 'x_ldb_P24_9_row32_partB/AT4-3_m1_t1_gen_t1.png', 3217450, '1c8cc4cbf05d7da1a1c6d2d7ca20e9f7a5da07b81490ee31bbca7901becea4fb'),
   K7=(I + 'x_ldb_P24_9_row32_partB/AT4-3_m1_t1_from_m7_key_r2_t2.png', 2037, '5d92aa7e9254c02e14b42e6120b8a06c492b8bbf8d46449d0e752de492f7851e'),
   KC=(I + 'x_ldb_P24_9_row32_partB/AT4-3_m1_t1_from_call_key_r3.png', 1738, 'bc3ec16bb63effd6e07990413827711411c7f323760ba45e48f9e4af6789d076'),
   KL=(I + 'x_ldb_P24_9_row32_partB/AT4-3_m1_t1_left_key_r3.png', 1680, '82cb4f93c09635cad25ada38d699564eaf515271553227e8a6c0912aa874d411'),
   FAR=(RM + 'AT4-3_m1_t1_paint_fp_far_r2.png', 1931, '8a8f893cdf25ad12c692188fe88a2724eb956c2456282b00a153f4225bd2e1fd'),
   REST=(RM + 'AT4-3_m1_t1_paint_fp_rest_r2.png', 1728, 'b5dc4cdcf62c93daa1fe7cef05b0635695e85e7498420623a70b837a9a853f6e'),
   MD=I + 'x_hba_P24_11_row32/AT4-3_m1_t1_%s_r1.png')
