# Land view: the trial for the knight's seat (for the lead, before anything is built)

Land view layout writer, Tue Dec 1, 2026, 2:05 PM MT (clock read). MEASURED by me between 1:46 and 2:04 PM MT, in copies of the module `research/round7/compose/screens/land_view.py` under `/tmp`, no render, the library's seventeenth stamp, the header laid by P2C-159 (c). Nothing here is built. Asked by the lead's mail of 1:43 PM MT.

## How he was tried

- By his painted shape: the points of `art/cache/knight.webp` whose paint is half opaque or more (40.1% of the box; 44.8% with any paint), and his base as an oval (`base.knight`, 0.6 of his width). Not by his picture's box.
- Places round the open seal every 7.5 degrees, counted by where the middle of his base stands. 0 is the painted place (UI71-3 m1_c): the base level with the seal's middle at its right, his body above it. Minus is upward, plus downward; 0 is tried first, then each side in turn.
- His own seal: paint and base keep the selected ring and 1 pt off its rim. At each angle the nearest such place, and up to 16 pt further out (line W40: up to 40 pt).
- His paint and his base stay inside the route's lane.
- The open level 1 to 10, the levels under it cleared, those over it locked; the badges of that land (Keep: seals 5 and 8, the crown on 10 while it is locked; Weald: seal 3 and the crown). The six other lands are not in the module: UNKNOWN.
- A: clear of every other seal and every badge by half of `S.pad_s` or more. a: clear by 1 pt or more. B: his paint laps another seal's rim, and stands 1 pt or more clear of every seal's number, of the mark under it and of every badge. -: none of these.
- In a line of the table: level, class, angle, how far out past the nearest place (pt), `cl` the least room to another seal or badge (under 0: he laps it by that much), `f` the least room to a number, a mark or a badge.

## 1. The route as built (107 pt kept at the right for his box), full size, 100%, the Keep

```
upright_phone 1 LA1 - - - A - - - - A A | A 3 a 0 B 0 none 7
   4:A@0+3 cl 4.7 f 16.1; 9:A@0+0 cl 55.3 f 63.4; 10:A@15+13 cl 15.1 f 25.5
sideways_phone 1 LA1 - B B A B B A A A A | A 5 a 0 B 4 none 1
   2:B@-45+0 cl -15.5 f 3.1; 3:B@-135+14 cl -16.3 f 1.6; 4:A@0+0 cl 10.2 f 16.8; 5:B@-37.5+16 cl -12.4 f 1.4; 6:B@22.5+0 cl -13.9 f 1.8; 7:A@-22.5+0 cl 8.4 f 14.8; 8:A@-127.5+9 cl 4.6 f 12.7; 9:A@0+0 cl 67.6 f 78.6; 10:A@15+6 cl 26.5 f 39.4
ipad 1 LA1 - B a A - B A B A A | A 4 a 1 B 3 none 2
   2:B@-60+0 cl -29.6 f 2.1; 3:a@30+11.8 cl 1 f 8.8; 4:A@0+0 cl 28.5 f 38.3; 6:B@-45+7.4 cl -33.7 f 1.2; 7:A@-37.5+0 cl 5.9 f 25.8; 8:B@-7.5+7.4 cl -17.7 f 1.8; 9:A@0+0 cl 110.4 f 132.1; 10:A@0+0 cl 81.6 f 86.3
computer 1 LA1 B a B A A A A A A A | A 7 a 1 B 2 none 0
   1:B@0+0 cl -21.1 f 17.4; 2:a@-165+9.9 cl 1.8 f 20.7; 3:B@15+7.4 cl -27.6 f 1.6; 4:A@0+0 cl 65.5 f 76.4; 5:A@-172.5+0 cl 5.5 f 18.9; 6:A@15+7.4 cl 5.7 f 19.1; 7:A@0+0 cl 26.9 f 59.7; 8:A@0+12.4 cl 5.8 f 5.8; 9:A@0+0 cl 209.5 f 238.3; 10:A@22.5+0 cl 97.3 f 128
```

## 2. The same painted shares spread over the lane's whole width (nothing kept at the right), and the smaller knights on the upright phone

W: full size (68, 68, 100 pt, 168 px). W40: full size, up to 40 pt out. k64 reserve 0.1: a knight 64 pt high, 10.7 pt kept at the right. k56, k52: a knight 56 and 52 pt high, whole width. The lane and the panel do not move in any of them (MEASURED: upright phone at 100% lane `[16, 152, 361, 273.5]`, panel top 425.5 in both).

```
W full size, whole width upright_phone 1 LA1 B B B B B B A A - A | A 3 a 0 B 6 none 1
   1:B@-67.5+3 cl -13.2 f 1.1; 2:B@-37.5+0 cl -9.1 f 6.3; 3:B@-135+15 cl -12.2 f 1; 4:B@-127.5+6 cl -16.9 f 1.4; 5:B@-15+3 cl -15.5 f 1; 6:B@-15+0 cl -11.8 f 5.2; 7:A@-7.5+0 cl 7.4 f 18.3; 8:A@-142.5+0 cl 10.4 f 15.2; 9:-@105+7 cl -24.5 f 0; 10:A@157.5+3 cl 4.3 f 15.8
W full size, whole width upright_phone 1 LA2 B B B B a B A A B A | A 3 a 1 B 6 none 0
   1:B@-67.5+3 cl -13.2 f 1.1; 2:B@-37.5+0 cl -9.1 f 6.3; 3:B@-30+6 cl -16.8 f 1.5; 4:B@-127.5+6 cl -16.9 f 1.4; 5:a@-37.5+2 cl 1.6 f 6.7; 6:B@-15+0 cl -11.8 f 5.9; 7:A@-7.5+0 cl 7.4 f 18.3; 8:A@-142.5+0 cl 10.4 f 15.2; 9:B@165+0 cl -4.8 f 9.9; 10:A@157.5+3 cl 4.3 f 15.8
W full size, whole width upright_phone 1.25 LA1 B B B B B B A A - A | A 3 a 0 B 6 none 1
   1:B@-67.5+3 cl -13.2 f 1.1; 2:B@-37.5+0 cl -9.1 f 6.3; 3:B@-135+15 cl -12.2 f 1; 4:B@-127.5+6 cl -16.9 f 1.4; 5:B@-15+3 cl -15.5 f 1; 6:B@-15+0 cl -11.8 f 5.2; 7:A@-7.5+0 cl 7.4 f 18.3; 8:A@-142.5+0 cl 10.4 f 15.2; 9:-@105+7 cl -24.5 f 0; 10:A@157.5+3 cl 4.3 f 15.8
W full size, whole width upright_phone 1.25 LA2 B B B B a B A A B A | A 3 a 1 B 6 none 0
   1:B@-67.5+3 cl -13.2 f 1.1; 2:B@-37.5+0 cl -9.1 f 6.3; 3:B@-30+6 cl -16.8 f 1.5; 4:B@-127.5+6 cl -16.9 f 1.4; 5:a@-37.5+2 cl 1.6 f 6.7; 6:B@-15+0 cl -11.8 f 5.9; 7:A@-7.5+0 cl 7.4 f 18.3; 8:A@-142.5+0 cl 10.4 f 15.2; 9:B@165+0 cl -4.8 f 9.9; 10:A@157.5+3 cl 4.3 f 15.8
W full size, whole width upright_phone 1.5 LA1 B B B B B B A A - A | A 3 a 0 B 6 none 1
   1:B@-67.5+3 cl -13.2 f 1.1; 2:B@-37.5+0 cl -9.1 f 6.3; 3:B@-135+15 cl -12.2 f 1; 4:B@-127.5+6 cl -16.9 f 1.4; 5:B@-15+3 cl -15.5 f 1; 6:B@-15+0 cl -11.8 f 5.2; 7:A@-7.5+0 cl 7.4 f 18.3; 8:A@-142.5+0 cl 10.4 f 15.2; 9:-@105+7 cl -24.5 f 0; 10:A@157.5+3 cl 4.3 f 15.8
W full size, whole width upright_phone 1.5 LA2 B B B B a B A A B A | A 3 a 1 B 6 none 0
   1:B@-67.5+3 cl -13.2 f 1.1; 2:B@-37.5+0 cl -9.1 f 6.3; 3:B@-30+6 cl -16.8 f 1.5; 4:B@-127.5+6 cl -16.9 f 1.4; 5:a@-37.5+2 cl 1.6 f 6.7; 6:B@-15+0 cl -11.8 f 5.9; 7:A@-7.5+0 cl 7.4 f 18.3; 8:A@-142.5+0 cl 10.4 f 15.2; 9:B@165+0 cl -4.8 f 9.9; 10:A@157.5+3 cl 4.3 f 15.8
W full size, whole width sideways_phone 1 LA1 a A B B A A A A A A | A 7 a 1 B 2 none 0
   1:a@7.5+0 cl 2.2 f 12.5; 2:A@-45+0 cl 7.9 f 20.6; 3:B@-15+0 cl -6.4 f 8.3; 4:B@-120+14 cl -18 f 1.7; 5:A@-30+9 cl 4.3 f 4.3; 6:A@-22.5+10 cl 4 f 16.8; 7:A@0+0 cl 25.3 f 41.9; 8:A@15+7 cl 4.4 f 4.4; 9:A@-120+0 cl 18.6 f 18.6; 10:A@15+6 cl 32.2 f 43.6
W full size, whole width sideways_phone 1 LA2 a A B B A A A A A A | A 7 a 1 B 2 none 0
   1:a@7.5+0 cl 2.2 f 12.5; 2:A@-45+0 cl 7.9 f 20.6; 3:B@-15+3 cl -9 f 1.4; 4:B@-120+14 cl -18 f 1.7; 5:A@-30+0 cl 10.1 f 26; 6:A@-22.5+10 cl 4 f 16.8; 7:A@0+0 cl 25.3 f 41.9; 8:A@15+0 cl 4.6 f 10.9; 9:A@-120+0 cl 18.6 f 18.6; 10:A@15+6 cl 32.2 f 43.6
W full size, whole width sideways_phone 1.25 LA1 a A B B A A A A A A | A 7 a 1 B 2 none 0
   1:a@7.5+0 cl 2.2 f 12.5; 2:A@-45+0 cl 7.9 f 20.6; 3:B@-15+0 cl -6.4 f 8.3; 4:B@-120+14 cl -18 f 1.7; 5:A@-30+9 cl 4.3 f 4.3; 6:A@-22.5+10 cl 4 f 16.8; 7:A@0+0 cl 25.3 f 41.9; 8:A@15+7 cl 4.4 f 4.4; 9:A@-120+0 cl 18.6 f 18.6; 10:A@15+6 cl 32.2 f 43.6
W full size, whole width sideways_phone 1.25 LA2 a A B B A A A A A A | A 7 a 1 B 2 none 0
   1:a@7.5+0 cl 2.2 f 12.5; 2:A@-45+0 cl 7.9 f 20.6; 3:B@-15+3 cl -9 f 1.4; 4:B@-120+14 cl -18 f 1.7; 5:A@-30+0 cl 10.1 f 26; 6:A@-22.5+10 cl 4 f 16.8; 7:A@0+0 cl 25.3 f 41.9; 8:A@15+0 cl 4.6 f 10.9; 9:A@-120+0 cl 18.6 f 18.6; 10:A@15+6 cl 32.2 f 43.6
W full size, whole width sideways_phone 1.5 LA1 a a B a A A A A A A | A 6 a 3 B 1 none 0
   1:a@-67.5+11 cl 1.2 f 11; 2:a@-30+0 cl 3.7 f 13; 3:B@-7.5+0 cl -3.9 f 7.9; 4:a@-135+16 cl 1.4 f 11.6; 5:A@-22.5+9 cl 4.4 f 4.4; 6:A@-15+5 cl 4.7 f 18.2; 7:A@0+0 cl 31.3 f 46.3; 8:A@120+0 cl 4.1 f 13.7; 9:A@-127.5+0 cl 13.6 f 13.6; 10:A@22.5+0 cl 14.6 f 24.3
W full size, whole width sideways_phone 1.5 LA2 a a a a A A A A A A | A 6 a 4 B 0 none 0
   1:a@-67.5+11 cl 1.2 f 11; 2:a@-30+0 cl 3.7 f 13; 3:a@-22.5+7 cl 1.8 f 2.4; 4:a@-135+16 cl 1.4 f 11.6; 5:A@-15+0 cl 6.1 f 19.3; 6:A@-15+5 cl 4.7 f 18.2; 7:A@0+0 cl 31.3 f 46.3; 8:A@22.5+0 cl 7 f 13.4; 9:A@-127.5+0 cl 13.6 f 13.6; 10:A@22.5+0 cl 14.6 f 24.3
W full size, whole width ipad 1 LA1 A A B B A A A A A A | A 8 a 0 B 2 none 0
   1:A@-30+0 cl 7.8 f 15.5; 2:A@-157.5+8.8 cl 4.2 f 14.1; 3:B@15+0 cl -13.3 f 6.3; 4:B@-105+0 cl -20.7 f 1; 5:A@-165+0 cl 5.4 f 14.9; 6:A@15+0 cl 11.9 f 24.4; 7:A@0+0 cl 16.5 f 40.5; 8:A@0+11.8 cl 5 f 5; 9:A@-112.5+8.8 cl 26.9 f 40.9; 10:A@15+0 cl 93.8 f 110.2
W full size, whole width ipad 1 LA2 A A B a A A A A A A | A 8 a 1 B 1 none 0
   1:A@-30+0 cl 7.8 f 15.5; 2:A@-157.5+8.8 cl 4.2 f 14.1; 3:B@15+4.4 cl -15.6 f 2; 4:a@-135+0 cl 1.4 f 10.7; 5:A@-165+0 cl 5.4 f 14.9; 6:A@15+0 cl 11.9 f 24.4; 7:A@0+0 cl 16.5 f 40.5; 8:A@0+0 cl 18.4 f 26.3; 9:A@-112.5+8.8 cl 26.9 f 40.9; 10:A@15+0 cl 93.8 f 116.6
W full size, whole width ipad 1.25 LA1 A A B B A A A A A A | A 8 a 0 B 2 none 0
   1:A@-30+0 cl 7.8 f 15.5; 2:A@-157.5+8.8 cl 4.2 f 14.1; 3:B@15+0 cl -13.3 f 6.3; 4:B@-105+0 cl -20.7 f 1; 5:A@-165+0 cl 5.4 f 14.9; 6:A@15+0 cl 11.9 f 24.4; 7:A@0+0 cl 16.5 f 40.5; 8:A@0+11.8 cl 5 f 5; 9:A@-112.5+8.8 cl 26.9 f 40.9; 10:A@15+0 cl 93.8 f 110.2
W full size, whole width ipad 1.25 LA2 A A B a A A A A A A | A 8 a 1 B 1 none 0
   1:A@-30+0 cl 7.8 f 15.5; 2:A@-157.5+8.8 cl 4.2 f 14.1; 3:B@15+4.4 cl -15.6 f 2; 4:a@-135+0 cl 1.4 f 10.7; 5:A@-165+0 cl 5.4 f 14.9; 6:A@15+0 cl 11.9 f 24.4; 7:A@0+0 cl 16.5 f 40.5; 8:A@0+0 cl 18.4 f 26.3; 9:A@-112.5+8.8 cl 26.9 f 40.9; 10:A@15+0 cl 93.8 f 116.6
W full size, whole width ipad 1.5 LA1 A A B B A A A A A A | A 8 a 0 B 2 none 0
   1:A@-30+0 cl 7.8 f 15.5; 2:A@-157.5+8.8 cl 4.2 f 14.1; 3:B@15+0 cl -13.3 f 6.3; 4:B@-105+0 cl -20.7 f 1; 5:A@-165+0 cl 5.4 f 14.9; 6:A@15+0 cl 11.9 f 24.4; 7:A@0+0 cl 16.5 f 40.5; 8:A@0+11.8 cl 5 f 5; 9:A@-112.5+8.8 cl 26.9 f 40.9; 10:A@15+0 cl 93.8 f 110.2
W full size, whole width ipad 1.5 LA2 A A B a A A A A A A | A 8 a 1 B 1 none 0
   1:A@-30+0 cl 7.8 f 15.5; 2:A@-157.5+8.8 cl 4.2 f 14.1; 3:B@15+4.4 cl -15.6 f 2; 4:a@-135+0 cl 1.4 f 10.7; 5:A@-165+0 cl 5.4 f 14.9; 6:A@15+0 cl 11.9 f 24.4; 7:A@0+0 cl 16.5 f 40.5; 8:A@0+0 cl 18.4 f 26.3; 9:A@-112.5+8.8 cl 26.9 f 40.9; 10:A@15+0 cl 93.8 f 116.6
W full size, whole width computer 1 LA1 A A A A A A A A A A | A 10 a 0 B 0 none 0
   1:A@0+0 cl 55.6 f 73.7; 2:A@0+0 cl 11.5 f 22.4; 3:A@-22.5+2.5 cl 7.2 f 33.8; 4:A@-150+0 cl 6.4 f 17.1; 5:A@0+12.4 cl 5.8 f 5.8; 6:A@0+0 cl 21.6 f 64.6; 7:A@0+0 cl 109 f 148.7; 8:A@22.5+0 cl 6.1 f 6.1; 9:A@-127.5+0 cl 89 f 93.1; 10:A@22.5+0 cl 119.4 f 148.4
W full size, whole width computer 1 LA2 A A A A A A A A A A | A 10 a 0 B 0 none 0
   1:A@0+0 cl 55.6 f 73.7; 2:A@0+0 cl 11.5 f 22.4; 3:A@-172.5+0 cl 6.3 f 18.9; 4:A@-150+0 cl 6.4 f 17.1; 5:A@0+0 cl 30.4 f 64.6; 6:A@0+0 cl 21.6 f 64.6; 7:A@0+0 cl 109 f 148.7; 8:A@7.5+0 cl 11 f 22.5; 9:A@-127.5+0 cl 89 f 93.1; 10:A@22.5+0 cl 119.4 f 148.4
W full size, whole width computer 1.25 LA1 A A A A A A A A A A | A 10 a 0 B 0 none 0
   1:A@0+0 cl 55.6 f 73.7; 2:A@0+0 cl 11.5 f 22.4; 3:A@-22.5+2.5 cl 7.2 f 33.8; 4:A@-150+0 cl 6.4 f 17.1; 5:A@0+12.4 cl 5.8 f 5.8; 6:A@0+0 cl 21.6 f 64.6; 7:A@0+0 cl 109 f 148.7; 8:A@22.5+0 cl 6.1 f 6.1; 9:A@-127.5+0 cl 89 f 93.1; 10:A@22.5+0 cl 119.4 f 148.4
W full size, whole width computer 1.25 LA2 A A A A A A A A A A | A 10 a 0 B 0 none 0
   1:A@0+0 cl 55.6 f 73.7; 2:A@0+0 cl 11.5 f 22.4; 3:A@-172.5+0 cl 6.3 f 18.9; 4:A@-150+0 cl 6.4 f 17.1; 5:A@0+0 cl 30.4 f 64.6; 6:A@0+0 cl 21.6 f 64.6; 7:A@0+0 cl 109 f 148.7; 8:A@7.5+0 cl 11 f 22.5; 9:A@-127.5+0 cl 89 f 93.1; 10:A@22.5+0 cl 119.4 f 148.4
W full size, whole width computer 1.5 LA1 A A A A A A A A A A | A 10 a 0 B 0 none 0
   1:A@0+0 cl 55.6 f 73.7; 2:A@0+0 cl 11.5 f 22.4; 3:A@-22.5+2.5 cl 7.2 f 33.8; 4:A@-150+0 cl 6.4 f 17.1; 5:A@0+12.4 cl 5.8 f 5.8; 6:A@0+0 cl 21.6 f 64.6; 7:A@0+0 cl 109 f 148.7; 8:A@22.5+0 cl 6.1 f 6.1; 9:A@-127.5+0 cl 89 f 93.1; 10:A@22.5+0 cl 119.4 f 148.4
W full size, whole width computer 1.5 LA2 A A A A A A A A A A | A 10 a 0 B 0 none 0
   1:A@0+0 cl 55.6 f 73.7; 2:A@0+0 cl 11.5 f 22.4; 3:A@-172.5+0 cl 6.3 f 18.9; 4:A@-150+0 cl 6.4 f 17.1; 5:A@0+0 cl 30.4 f 64.6; 6:A@0+0 cl 21.6 f 64.6; 7:A@0+0 cl 109 f 148.7; 8:A@7.5+0 cl 11 f 22.5; 9:A@-127.5+0 cl 89 f 93.1; 10:A@22.5+0 cl 119.4 f 148.4
W40 full size, whole width, up to 40 pt out upright_phone 1 LA1 B B B B B A A A B A | A 4 a 0 B 6 none 0
   1:B@-67.5+3 cl -13.2 f 1.1; 2:B@-37.5+0 cl -9.1 f 6.3; 3:B@-135+15 cl -12.2 f 1; 4:B@-112.5+26 cl -16.6 f 1.1; 5:B@-15+3 cl -15.5 f 1; 6:A@-52.5+37 cl 4.3 f 20.8; 7:A@-7.5+0 cl 7.4 f 18.3; 8:A@-142.5+0 cl 10.4 f 15.2; 9:B@120+19 cl -13.2 f 1.8; 10:A@157.5+3 cl 4.3 f 15.8
W40 full size, whole width, up to 40 pt out upright_phone 1 LA2 B B B a a A A A B A | A 4 a 2 B 4 none 0
   1:B@-67.5+3 cl -13.2 f 1.1; 2:B@-37.5+0 cl -9.1 f 6.3; 3:B@-30+6 cl -16.8 f 1.5; 4:a@-127.5+26 cl 1.1 f 7.4; 5:a@-37.5+2 cl 1.6 f 6.7; 6:A@-52.5+37 cl 4.3 f 20.8; 7:A@-7.5+0 cl 7.4 f 18.3; 8:A@-142.5+0 cl 10.4 f 15.2; 9:B@165+0 cl -4.8 f 9.9; 10:A@157.5+3 cl 4.3 f 15.8
W40 full size, whole width, up to 40 pt out upright_phone 1.25 LA1 B B B B B A A A B A | A 4 a 0 B 6 none 0
   1:B@-67.5+3 cl -13.2 f 1.1; 2:B@-37.5+0 cl -9.1 f 6.3; 3:B@-135+15 cl -12.2 f 1; 4:B@-112.5+26 cl -16.6 f 1.1; 5:B@-15+3 cl -15.5 f 1; 6:A@-52.5+37 cl 4.3 f 20.8; 7:A@-7.5+0 cl 7.4 f 18.3; 8:A@-142.5+0 cl 10.4 f 15.2; 9:B@120+19 cl -13.2 f 1.8; 10:A@157.5+3 cl 4.3 f 15.8
W40 full size, whole width, up to 40 pt out upright_phone 1.25 LA2 B B B a a A A A B A | A 4 a 2 B 4 none 0
   1:B@-67.5+3 cl -13.2 f 1.1; 2:B@-37.5+0 cl -9.1 f 6.3; 3:B@-30+6 cl -16.8 f 1.5; 4:a@-127.5+26 cl 1.1 f 7.4; 5:a@-37.5+2 cl 1.6 f 6.7; 6:A@-52.5+37 cl 4.3 f 20.8; 7:A@-7.5+0 cl 7.4 f 18.3; 8:A@-142.5+0 cl 10.4 f 15.2; 9:B@165+0 cl -4.8 f 9.9; 10:A@157.5+3 cl 4.3 f 15.8
W40 full size, whole width, up to 40 pt out upright_phone 1.5 LA1 B B B B B A A A B A | A 4 a 0 B 6 none 0
   1:B@-67.5+3 cl -13.2 f 1.1; 2:B@-37.5+0 cl -9.1 f 6.3; 3:B@-135+15 cl -12.2 f 1; 4:B@-112.5+26 cl -16.6 f 1.1; 5:B@-15+3 cl -15.5 f 1; 6:A@-52.5+37 cl 4.3 f 20.8; 7:A@-7.5+0 cl 7.4 f 18.3; 8:A@-142.5+0 cl 10.4 f 15.2; 9:B@120+19 cl -13.2 f 1.8; 10:A@157.5+3 cl 4.3 f 15.8
W40 full size, whole width, up to 40 pt out upright_phone 1.5 LA2 B B B a a A A A B A | A 4 a 2 B 4 none 0
   1:B@-67.5+3 cl -13.2 f 1.1; 2:B@-37.5+0 cl -9.1 f 6.3; 3:B@-30+6 cl -16.8 f 1.5; 4:a@-127.5+26 cl 1.1 f 7.4; 5:a@-37.5+2 cl 1.6 f 6.7; 6:A@-52.5+37 cl 4.3 f 20.8; 7:A@-7.5+0 cl 7.4 f 18.3; 8:A@-142.5+0 cl 10.4 f 15.2; 9:B@165+0 cl -4.8 f 9.9; 10:A@157.5+3 cl 4.3 f 15.8
k64 reserve 0.1 upright_phone 1 LA1 B B B B B B A A a A | A 3 a 1 B 6 none 0
   1:B@-67.5+7.5 cl -14.1 f 1; 2:B@-37.5+0 cl -10.3 f 6.3; 3:B@-135+13.9 cl -9.6 f 1.6; 4:B@-120+16 cl -13.1 f 1.1; 5:B@-22.5+6.4 cl -13.2 f 2; 6:B@-15+0 cl -11.7 f 5.1; 7:A@-7.5+0 cl 7.3 f 18.2; 8:A@-127.5+0 cl 5.1 f 11.8; 9:a@-105+6.4 cl 1.6 f 1.6; 10:A@15+1.1 cl 19.4 f 29.9
k64 reserve 0.1 upright_phone 1 LA2 B B B B a B A A a A | A 3 a 2 B 5 none 0
   1:B@-67.5+7.5 cl -14.1 f 1; 2:B@-37.5+0 cl -10.3 f 6.3; 3:B@-37.5+4.3 cl -10.2 f 1.3; 4:B@-120+16 cl -13.1 f 1.1; 5:a@-37.5+1.1 cl 1.3 f 11.2; 6:B@-15+0 cl -11.7 f 5.1; 7:A@-7.5+0 cl 7.3 f 18.2; 8:A@-127.5+0 cl 5.1 f 11.8; 9:a@-105+6.4 cl 1.6 f 1.6; 10:A@15+1.1 cl 19.4 f 29.9
k64 reserve 0.1 upright_phone 1.25 LA1 B B B B B B A A a A | A 3 a 1 B 6 none 0
   1:B@-67.5+7.5 cl -14.1 f 1; 2:B@-37.5+0 cl -10.3 f 6.3; 3:B@-135+13.9 cl -9.6 f 1.6; 4:B@-120+16 cl -13.1 f 1.1; 5:B@-22.5+6.4 cl -13.2 f 2; 6:B@-15+0 cl -11.7 f 5.1; 7:A@-7.5+0 cl 7.3 f 18.2; 8:A@-127.5+0 cl 5.1 f 11.8; 9:a@-105+6.4 cl 1.6 f 1.6; 10:A@15+1.1 cl 19.4 f 29.9
k64 reserve 0.1 upright_phone 1.25 LA2 B B B B a B A A a A | A 3 a 2 B 5 none 0
   1:B@-67.5+7.5 cl -14.1 f 1; 2:B@-37.5+0 cl -10.3 f 6.3; 3:B@-37.5+4.3 cl -10.2 f 1.3; 4:B@-120+16 cl -13.1 f 1.1; 5:a@-37.5+1.1 cl 1.3 f 11.2; 6:B@-15+0 cl -11.7 f 5.1; 7:A@-7.5+0 cl 7.3 f 18.2; 8:A@-127.5+0 cl 5.1 f 11.8; 9:a@-105+6.4 cl 1.6 f 1.6; 10:A@15+1.1 cl 19.4 f 29.9
k64 reserve 0.1 upright_phone 1.5 LA1 B B B B B B A A a A | A 3 a 1 B 6 none 0
   1:B@-67.5+7.5 cl -14.1 f 1; 2:B@-37.5+0 cl -10.3 f 6.3; 3:B@-135+13.9 cl -9.6 f 1.6; 4:B@-120+16 cl -13.1 f 1.1; 5:B@-22.5+6.4 cl -13.2 f 2; 6:B@-15+0 cl -11.7 f 5.1; 7:A@-7.5+0 cl 7.3 f 18.2; 8:A@-127.5+0 cl 5.1 f 11.8; 9:a@-105+6.4 cl 1.6 f 1.6; 10:A@15+1.1 cl 19.4 f 29.9
k64 reserve 0.1 upright_phone 1.5 LA2 B B B B a B A A a A | A 3 a 2 B 5 none 0
   1:B@-67.5+7.5 cl -14.1 f 1; 2:B@-37.5+0 cl -10.3 f 6.3; 3:B@-37.5+4.3 cl -10.2 f 1.3; 4:B@-120+16 cl -13.1 f 1.1; 5:a@-37.5+1.1 cl 1.3 f 11.2; 6:B@-15+0 cl -11.7 f 5.1; 7:A@-7.5+0 cl 7.3 f 18.2; 8:A@-127.5+0 cl 5.1 f 11.8; 9:a@-105+6.4 cl 1.6 f 1.6; 10:A@15+1.1 cl 19.4 f 29.9
k56 whole width upright_phone 1 LA1 B A B B A a A A A A | A 6 a 1 B 3 none 0
   1:B@7.5+0 cl -9.7 f 6; 2:A@-52.5+0 cl 6.2 f 12.5; 3:B@-15+0 cl -15.4 f 2.1; 4:B@-120+10.3 cl -16.4 f 1; 5:A@-37.5+9.3 cl 4.1 f 4.1; 6:a@22.5+0 cl 1.7 f 7.2; 7:A@0+0 cl 10.2 f 24.2; 8:A@15+5.6 cl 4.5 f 4.5; 9:A@-112.5+2.8 cl 9.1 f 9.1; 10:A@15+0 cl 23.3 f 33.5
k56 whole width upright_phone 1 LA2 B A B B A a A A A A | A 6 a 1 B 3 none 0
   1:B@7.5+0 cl -9.7 f 6; 2:A@-52.5+0 cl 6.2 f 12.5; 3:B@-22.5+5.6 cl -10.5 f 1.1; 4:B@-120+10.3 cl -16.4 f 1; 5:A@-37.5+1.9 cl 4 f 17.9; 6:a@22.5+0 cl 1.7 f 7.2; 7:A@0+0 cl 10.2 f 24.2; 8:A@15+0 cl 4.7 f 10; 9:A@-112.5+2.8 cl 9.1 f 9.1; 10:A@15+0 cl 23.3 f 33.5
k56 whole width upright_phone 1.25 LA1 B A B B A a A A A A | A 6 a 1 B 3 none 0
   1:B@7.5+0 cl -9.7 f 6; 2:A@-52.5+0 cl 6.2 f 12.5; 3:B@-15+0 cl -15.4 f 2.1; 4:B@-120+10.3 cl -16.4 f 1; 5:A@-37.5+9.3 cl 4.1 f 4.1; 6:a@22.5+0 cl 1.7 f 7.2; 7:A@0+0 cl 10.2 f 24.2; 8:A@15+5.6 cl 4.5 f 4.5; 9:A@-112.5+2.8 cl 9.1 f 9.1; 10:A@15+0 cl 23.3 f 33.5
k56 whole width upright_phone 1.25 LA2 B A B B A a A A A A | A 6 a 1 B 3 none 0
   1:B@7.5+0 cl -9.7 f 6; 2:A@-52.5+0 cl 6.2 f 12.5; 3:B@-22.5+5.6 cl -10.5 f 1.1; 4:B@-120+10.3 cl -16.4 f 1; 5:A@-37.5+1.9 cl 4 f 17.9; 6:a@22.5+0 cl 1.7 f 7.2; 7:A@0+0 cl 10.2 f 24.2; 8:A@15+0 cl 4.7 f 10; 9:A@-112.5+2.8 cl 9.1 f 9.1; 10:A@15+0 cl 23.3 f 33.5
k56 whole width upright_phone 1.5 LA1 B A B B A a A A A A | A 6 a 1 B 3 none 0
   1:B@7.5+0 cl -9.7 f 6; 2:A@-52.5+0 cl 6.2 f 12.5; 3:B@-15+0 cl -15.4 f 2.1; 4:B@-120+10.3 cl -16.4 f 1; 5:A@-37.5+9.3 cl 4.1 f 4.1; 6:a@22.5+0 cl 1.7 f 7.2; 7:A@0+0 cl 10.2 f 24.2; 8:A@15+5.6 cl 4.5 f 4.5; 9:A@-112.5+2.8 cl 9.1 f 9.1; 10:A@15+0 cl 23.3 f 33.5
k56 whole width upright_phone 1.5 LA2 B A B B A a A A A A | A 6 a 1 B 3 none 0
   1:B@7.5+0 cl -9.7 f 6; 2:A@-52.5+0 cl 6.2 f 12.5; 3:B@-22.5+5.6 cl -10.5 f 1.1; 4:B@-120+10.3 cl -16.4 f 1; 5:A@-37.5+1.9 cl 4 f 17.9; 6:a@22.5+0 cl 1.7 f 7.2; 7:A@0+0 cl 10.2 f 24.2; 8:A@15+0 cl 4.7 f 10; 9:A@-112.5+2.8 cl 9.1 f 9.1; 10:A@15+0 cl 23.3 f 33.5
k52 whole width upright_phone 1 LA1 B A B B A A A A A A | A 7 a 0 B 3 none 0
   1:B@0+0 cl -0.4 f 5.2; 2:A@-52.5+0 cl 7.2 f 16.4; 3:B@-15+0 cl -12.5 f 2.5; 4:B@-120+13.9 cl -13 f 1.3; 5:A@-37.5+8.7 cl 4.6 f 4.6; 6:A@22.5+0 cl 4.1 f 9.5; 7:A@0+0 cl 13.4 f 27.7; 8:A@7.5+15.6 cl 4.4 f 9; 9:A@-105+14.7 cl 10.3 f 10.3; 10:A@7.5+0 cl 35.3 f 45.2
k52 whole width upright_phone 1 LA2 B A B B A A A A A A | A 7 a 0 B 3 none 0
   1:B@0+0 cl -0.4 f 5.2; 2:A@-52.5+0 cl 7.2 f 16.4; 3:B@-15+2.6 cl -14.8 f 1.5; 4:B@-120+13.9 cl -13 f 1.3; 5:A@-37.5+0.9 cl 4.5 f 21.6; 6:A@22.5+0 cl 4.1 f 9.5; 7:A@0+0 cl 13.4 f 27.7; 8:A@7.5+15.6 cl 4.4 f 9; 9:A@-105+14.7 cl 10.3 f 10.3; 10:A@7.5+0 cl 35.3 f 45.2
k52 whole width upright_phone 1.25 LA1 B A B B A A A A A A | A 7 a 0 B 3 none 0
   1:B@0+0 cl -0.4 f 5.2; 2:A@-52.5+0 cl 7.2 f 16.4; 3:B@-15+0 cl -12.5 f 2.5; 4:B@-120+13.9 cl -13 f 1.3; 5:A@-37.5+8.7 cl 4.6 f 4.6; 6:A@22.5+0 cl 4.1 f 9.5; 7:A@0+0 cl 13.4 f 27.7; 8:A@7.5+15.6 cl 4.4 f 9; 9:A@-105+14.7 cl 10.3 f 10.3; 10:A@7.5+0 cl 35.3 f 45.2
k52 whole width upright_phone 1.25 LA2 B A B B A A A A A A | A 7 a 0 B 3 none 0
   1:B@0+0 cl -0.4 f 5.2; 2:A@-52.5+0 cl 7.2 f 16.4; 3:B@-15+2.6 cl -14.8 f 1.5; 4:B@-120+13.9 cl -13 f 1.3; 5:A@-37.5+0.9 cl 4.5 f 21.6; 6:A@22.5+0 cl 4.1 f 9.5; 7:A@0+0 cl 13.4 f 27.7; 8:A@7.5+15.6 cl 4.4 f 9; 9:A@-105+14.7 cl 10.3 f 10.3; 10:A@7.5+0 cl 35.3 f 45.2
k52 whole width upright_phone 1.5 LA1 B A B B A A A A A A | A 7 a 0 B 3 none 0
   1:B@0+0 cl -0.4 f 5.2; 2:A@-52.5+0 cl 7.2 f 16.4; 3:B@-15+0 cl -12.5 f 2.5; 4:B@-120+13.9 cl -13 f 1.3; 5:A@-37.5+8.7 cl 4.6 f 4.6; 6:A@22.5+0 cl 4.1 f 9.5; 7:A@0+0 cl 13.4 f 27.7; 8:A@7.5+15.6 cl 4.4 f 9; 9:A@-105+14.7 cl 10.3 f 10.3; 10:A@7.5+0 cl 35.3 f 45.2
k52 whole width upright_phone 1.5 LA2 B A B B A A A A A A | A 7 a 0 B 3 none 0
   1:B@0+0 cl -0.4 f 5.2; 2:A@-52.5+0 cl 7.2 f 16.4; 3:B@-15+2.6 cl -14.8 f 1.5; 4:B@-120+13.9 cl -13 f 1.3; 5:A@-37.5+0.9 cl 4.5 f 21.6; 6:A@22.5+0 cl 4.1 f 9.5; 7:A@0+0 cl 13.4 f 27.7; 8:A@7.5+15.6 cl 4.4 f 9; 9:A@-105+14.7 cl 10.3 f 10.3; 10:A@7.5+0 cl 35.3 f 45.2
```

## 3. Tried and of no use

- The knight mirrored on the upright phone, whole width: 7 seats of 10 (none at 1, 4, 9).
- Kept room at the right of 0.2 to 0.5 of the 107 pt, full size, upright phone: 7 or 8 seats (level 9 seats from 0.3, levels 1 and 4 then have none).
- Full size on the upright phone with 0.05 to 0.15 kept: 8 seats (none at 4 and 9).
