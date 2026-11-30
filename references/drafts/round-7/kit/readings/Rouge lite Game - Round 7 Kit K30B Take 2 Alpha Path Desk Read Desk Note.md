# Rouge lite Game: K30B take 2, six bodies on their own alpha

MEASURED: The return is 1602×981, not the supplied 1672×941 guide or the 1536×1024 full order. Check 2 on the diagnostic path finds exactly six alpha≥128 bodies. Their closest strong-alpha boxes are 157 px apart; the closest boxes including their attached soft edges are 148 px apart. All have positive canvas clearance. The 1559 alpha-positive islands in the raw include detached thin noise; the table keeps those visible as a separate count, not as extra painted bodies.

| MEASURED pip | Alpha≥128 size px; floor | Strong/positive islands in its box; nearest strong box | Bare outline and face | Check 6 | Upper-left/lower-right rim L* |
|---|---|---|---|---|---|
| Diamond filled | 231×233; PASS 231≥180 | 1/11; 157 px | Four vertices, gold face, no tile or hole | PASS, 0 | 93.04/42.86 |
| Diamond empty | 231×233; PASS 231≥180 | 1/6; 163 px | Four vertices, opaque dark face, no tile or hole | PASS, 0 | 92.55/40.89 |
| Star filled | 242×232; PASS 232≥180 | 1/22; 164 px | Five tips and five notches, gold face, no tile or hole | PASS, 0 | 86.21/48.43 |
| Star empty | 243×236; PASS 236≥180 | 1/15; 157 px | Five tips and five notches, opaque dark face, no tile or hole | PASS, 0 | 84.53/52.53 |
| Dot filled | 228×232; PASS 228≥180 | 1/23; 163 px | Round, circularity 0.899, gold face, no tile or hole | PASS, 0 | 84.46/35.74 |
| Dot empty | 229×232; PASS 229≥180 | 1/10; 164 px | Round, circularity 0.901, opaque dark face, no tile or hole | FAIL, compact J at 74.935 confidence; legibility UNKNOWN | 83.57/43.50 |

MEASURED: The empty diamond, star and dot centre alpha is 253/253/253, with median centre RGB (73,64,59), (70,64,60), (64,60,58). Shape is read at alpha 128 without using a key or stretching. The upper-left inner-rim samples are lighter on all six; STATED: the cutter records the upper-left light requirement but sets no numerical light pass line.

MEASURED: More than 2 px from any body lie 15,780 raw pixels of alpha 1–127 (10,271 attached to a body's positive-alpha island, 5,509 detached); they change 8,598 pixels by up to 6 RGB levels over dark iron and 15,687 by up to 9 over parchment, with detached pixels changing either ground by at most 1.

STATED: Check 1 (one-colour spread and asked key hue) and both bright and dark Check 3 key-hue rows are N/A on this alpha path because there is no measured key or donor-to-key projection. Check 2 island isolation and Check 7 fixed whole boundaries and the 180 px floor are measured on alpha instead. Checks 4 and 5 are N/A for a fixed pip; Check 8 has no slice set, Checks 9–11 have no run and Check 12 is only for selected tabs. The keyed stock verdict is unchanged.
