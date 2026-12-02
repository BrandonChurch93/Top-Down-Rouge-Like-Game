# P2C-141 draft rule on 80 real windows (made by windows_p2c141.py; do not edit by hand)

By window_mock_maker. Everything here is MEASURED: computed by the script from the draft rule and from the 80 windows and system insets in the researcher's `windows.py` (read, not run). The window sizes and insets themselves are his, with his sources; I checked none of them.

Units: pt on iOS, dp on Android, CSS px on the web, px on computer. Insets are top/bottom/left/right. s is the scale. Text is the smallest text (12, 12, 16 pt, 26 px at the reference) times s, printed to two places because 360 wide Android lands at 10.99. Touch is the smallest drawn touch side (48 pt at the reference) times s; rule 6 gives none for the computer. Spare is the room to spare, width x height, in real pt: the real safe box minus the design box times s.

Marks: **TEXT<11** = smallest text under 11 pt (px on computer). **s<0.916** = scale under 0.916.

How I read what the draft rule leaves open:

- Centred means centred in the real safe box, not in the window.
- Since the ruling P2C-141 (c) of 12:35 PM MT, December 1, 2026: on the upright phone family the system's top inset counts 1 pt more, in s and in the safe box. I add 1 real pt (not times s) to the top inset whatever it is, also where it is 0; there the own margin rules and nothing changes. The mock sheets were drawn before this and were not drawn again: their upright tiles and captions carry the s of before (up to 0.002 more) and a block up to 0.5 pt higher.
- s_ipad >= T is taken with a tolerance of 0.0005 (a scale that prints as 1.000 counts as 1.00).
- An exact square (802 x 802) is wide (width >= height), as the rule says.
- A window with no stated insets has insets 0, as the researcher took them.
- Android immersive lines, exactly: only full windows get one (a split window keeps its bars). Where the researcher states a left or right inset, that is the cutout: it is kept, top and bottom go to 0. Where he states a top inset and no side inset, the top inset is kept whole as the cutout and the bottom goes to 0 (as the brief does on S3, S7 and S10; on a screen with no hole, such as the Pixel Tablet or the Pixel Fold inner screen, the true number is likely 0, which I did not check). Where he states no insets, an upright window gets top 30, and a wide or square window gets no second line because it would be the same.

## 1. Every window, at T = 1.00, 0.90 and 0.75

One row per window and inset line. The T = 0.90 and T = 0.75 cells say "same" where nothing changes.

| # | Window | Size | Inset line | Insets | Family (T 1.00) | s | Text | Touch | Spare W | Spare H | Marks | T = 0.90 | T = 0.75 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | iPhone SE 3 / iPhone 8 upright | 375 x 667 | as listed | 20/0/0/0 | upright | 0.835 | 10.02 | 40.1 | 47 | 0 | TEXT<11 s<0.916 | same | same |
| 2 | iPhone SE 3 / iPhone 8 sideways | 667 x 375 | as listed | none | sideways | 0.871 | 10.45 | 41.8 | 0 | 33 | TEXT<11 s<0.916 | same | same |
| 3 | iPhone 8 Plus upright | 414 x 736 | none stated, taken as 0 | none | upright | 0.932 | 11.18 | 44.7 | 48 | 0 |  | same | same |
| 4 | iPhone 13 mini upright | 375 x 812 | none stated, taken as 0 | none | upright | 0.954 | 11.45 | 45.8 | 0 | 58 |  | same | same |
| 5 | iPhone 16e / 17e upright | 390 x 844 | as listed | 47/34/0/0 | upright | 0.992 | 11.91 | 47.6 | 0 | 10 |  | same | same |
| 6 | iPhone 16e / 17e sideways | 844 x 390 | as listed | 0/20/47/47 | sideways | 0.992 | 11.91 | 47.6 | 22 | 0 |  | same | same |
| 7 | iPhone 16 upright (reference) | 393 x 852 | as listed | 59/34/0/0 | upright | 1.000 | 12.00 | 48.0 | 0 | 0 |  | same | same |
| 8 | iPhone 16 sideways (reference) | 852 x 393 | as listed | 0/20/59/59 | sideways | 1.000 | 12.00 | 48.0 | 0 | 0 |  | same | same |
| 9 | iPhone 17 / 18 Pro upright | 402 x 874 | as listed | 62/34/0/0 | upright | 1.023 | 12.27 | 49.1 | 0 | 2 |  | same | same |
| 10 | iPhone 17 / 18 Pro sideways | 874 x 402 | as listed | 20/20/62/62 | sideways | 1.003 | 12.03 | 48.1 | 14 | 0 |  | same | same |
| 11 | iPhone Air upright | 420 x 912 | as listed | 68/34/0/0 | upright | 1.067 | 12.81 | 51.2 | 1 | 0 |  | same | same |
| 12 | iPhone Air sideways | 912 x 420 | as listed | 0/20/68/68 | sideways | 1.057 | 12.69 | 50.7 | 0 | 5 |  | same | same |
| 13 | iPhone 16 Plus upright | 430 x 932 | as listed | 59/34/0/0 | upright | 1.094 | 13.13 | 52.5 | 0 | 9 |  | same | same |
| 14 | iPhone 17 / 18 Pro Max upright | 440 x 956 | as listed | 62/34/0/0 | upright | 1.120 | 13.44 | 53.7 | 0 | 10 |  | same | same |
| 15 | iPhone 17 / 18 Pro Max sideways | 956 x 440 | as listed | 0/20/62/62 | sideways | 1.120 | 13.44 | 53.7 | 10 | 0 |  | same | same |
| 16 | iPhone 11 / XR upright | 414 x 896 | none stated, taken as 0 | none | upright | 1.053 | 12.64 | 50.6 | 0 | 64 |  | same | same |
| 17 | iPhone 16, Larger Text zoom, upright | 320 x 694 | none stated, taken as 0 | none | upright | 0.814 | 9.77 | 39.1 | 0 | 51 | TEXT<11 s<0.916 | same | same |
| 18 | iPhone Duo cover upright | 466 x 678 | as listed | 0/34/0/84 | upright | 0.832 | 9.98 | 39.9 | 68 | 0 | TEXT<11 s<0.916 | same | same |
| 19 | iPhone Duo cover sideways | 678 x 466 | as listed | 0/34/84/0 | sideways | 0.792 | 9.50 | 38.0 | 0 | 140 | TEXT<11 s<0.916 | same | same |
| 20 | iPhone Duo inner upright | 669 x 951 | as listed | 82/34/0/0 | upright | 1.100 | 13.20 | 52.8 | 237 | 0 |  | same | same |
| 21 | iPhone Duo inner sideways | 951 x 669 | as listed | 0/34/0/84 | sideways | 1.156 | 13.87 | 55.5 | 0 | 208 |  | same | **ipad 0.855, text 13.67, touch 41.0, spare 0 x 0 [s<0.916]** |
| 22 | Android 360x800 upright | 360 x 800 | none stated, taken as 0 | none | upright | 0.916 | 10.99 | 44.0 | 0 | 76 | TEXT<11 | same | same |
|  | Android 360x800 upright | 360 x 800 | immersive | 30/0/0/0 | upright | 0.916 | 10.99 | 44.0 | 0 | 60 | TEXT<11 | same | same |
| 23 | Android 360x800 sideways | 800 x 360 | none stated, taken as 0 | none | sideways | 0.916 | 10.99 | 44.0 | 98 | 0 | TEXT<11 | same | same |
| 24 | Android 360x780 upright | 360 x 780 | bars as listed | 45.33/24/0/0 | upright | 0.916 | 10.99 | 44.0 | 0 | 15 | TEXT<11 | same | same |
|  | Android 360x780 upright | 360 x 780 | immersive | 45.33/0/0/0 | upright | 0.916 | 10.99 | 44.0 | 0 | 25 | TEXT<11 | same | same |
| 25 | Android 360x780 sideways | 780 x 360 | bars as listed | 24/24/45.33/0 | sideways | 0.874 | 10.49 | 41.9 | 79 | 0 | TEXT<11 s<0.916 | same | same |
|  | Android 360x780 sideways | 780 x 360 | immersive | 0/0/45.33/0 | sideways | 0.916 | 10.99 | 44.0 | 48 | 0 | TEXT<11 | same | same |
| 26 | Android 384x832 upright | 384 x 832 | none stated, taken as 0 | none | upright | 0.977 | 11.73 | 46.9 | 0 | 60 |  | same | same |
|  | Android 384x832 upright | 384 x 832 | immersive | 30/0/0/0 | upright | 0.977 | 11.73 | 46.9 | 0 | 45 |  | same | same |
| 27 | Android 384x854 upright | 384 x 854 | none stated, taken as 0 | none | upright | 0.977 | 11.73 | 46.9 | 0 | 82 |  | same | same |
|  | Android 384x854 upright | 384 x 854 | immersive | 30/0/0/0 | upright | 0.977 | 11.73 | 46.9 | 0 | 67 |  | same | same |
| 28 | Android 393x873 upright | 393 x 873 | none stated, taken as 0 | none | upright | 1.000 | 12.00 | 48.0 | 0 | 83 |  | same | same |
|  | Android 393x873 upright | 393 x 873 | immersive | 30/0/0/0 | upright | 1.000 | 12.00 | 48.0 | 0 | 68 |  | same | same |
| 29 | Pixel 8 (412x915) upright | 411.43 x 914.29 | bars as listed | 50.29/24/0/0 | upright | 1.047 | 12.56 | 50.3 | 0 | 45 |  | same | same |
|  | Pixel 8 (412x915) upright | 411.43 x 914.29 | immersive | 50.29/0/0/0 | upright | 1.047 | 12.56 | 50.3 | 0 | 53 |  | same | same |
| 30 | Pixel 8 (412x915) sideways | 914.29 x 411.43 | bars as listed | 28.19/24/50.29/0 | sideways | 1.006 | 12.07 | 48.3 | 110 | 0 |  | same | same |
|  | Pixel 8 (412x915) sideways | 914.29 x 411.43 | immersive | 0/0/50.29/0 | sideways | 1.047 | 12.56 | 50.3 | 79 | 0 |  | same | same |
| 31 | Phone 412x915 in 50/50 split, upright | 412 x 457 | none stated, taken as 0 | none | upright | 0.578 | 6.94 | 27.8 | 185 | 0 | TEXT<11 s<0.916 | same | same |
| 32 | Pixel Fold cover upright | 411.43 x 796.95 | bars as listed | 41.9/24/0/0 | upright | 0.963 | 11.56 | 46.2 | 33 | 0 |  | same | same |
|  | Pixel Fold cover upright | 411.43 x 796.95 | immersive | 41.9/0/0/0 | upright | 0.974 | 11.69 | 46.8 | 29 | 0 |  | same | same |
| 33 | Pixel Fold inner (wide) | 841.14 x 700.95 | bars as listed | 28.19/32/0/0 | sideways | 1.098 | 13.18 | 52.7 | 0 | 249 |  | same | **ipad 0.821, text 13.14, touch 39.4, spare 0 x 57 [s<0.916]** |
|  | Pixel Fold inner (wide) | 841.14 x 700.95 | immersive | 28.19/0/0/0 | sideways | 1.098 | 13.18 | 52.7 | 0 | 254 |  | same | **ipad 0.821, text 13.14, touch 39.4, spare 0 x 68 [s<0.916]** |
| 34 | Pixel Fold inner turned (tall) | 700.95 x 841.14 | bars as listed | 28.19/32/0/0 | upright | 1.029 | 12.35 | 49.4 | 297 | 0 |  | same | same |
|  | Pixel Fold inner turned (tall) | 700.95 x 841.14 | immersive | 28.19/0/0/0 | upright | 1.049 | 12.59 | 50.4 | 289 | 0 |  | same | same |
| 35 | Pixel 9 Pro Fold cover upright | 443.08 x 994.46 | bars as listed | 62.36/24.21/0/0 | upright | 1.127 | 13.53 | 54.1 | 0 | 52 |  | same | same |
|  | Pixel 9 Pro Fold cover upright | 443.08 x 994.46 | immersive | 62.36/0/0/0 | upright | 1.127 | 13.53 | 54.1 | 0 | 58 |  | same | same |
| 36 | Pixel 9 Pro Fold inner (tall by 31) | 851.69 x 882.87 | bars as listed | 55.79/32/0/0 | upright | 1.048 | 12.57 | 50.3 | 440 | 0 |  | same | same |
|  | Pixel 9 Pro Fold inner (tall by 31) | 851.69 x 882.87 | immersive | 55.79/0/0/0 | upright | 1.067 | 12.81 | 51.2 | 432 | 0 |  | same | same |
| 37 | Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | bars as listed | 55.79/32/0/0 | sideways | 1.153 | 13.83 | 55.3 | 0 | 352 |  | same | **ipad 0.862, text 13.79, touch 41.4, spare 0 x 151 [s<0.916]** |
|  | Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | immersive | 55.79/0/0/0 | sideways | 1.153 | 13.83 | 55.3 | 0 | 357 |  | same | **ipad 0.862, text 13.79, touch 41.4, spare 0 x 161 [s<0.916]** |
| 38 | Galaxy Z Fold7 cover upright | 411.43 x 960 | none stated, taken as 0 | none | upright | 1.047 | 12.56 | 50.3 | 0 | 133 |  | same | same |
|  | Galaxy Z Fold7 cover upright | 411.43 x 960 | immersive | 30/0/0/0 | upright | 1.047 | 12.56 | 50.3 | 0 | 119 |  | same | same |
| 39 | Galaxy Z Fold7 inner (tall) | 749.71 x 832 | none stated, taken as 0 | none | upright | 1.053 | 12.64 | 50.6 | 336 | 0 |  | same | same |
|  | Galaxy Z Fold7 inner (tall) | 749.71 x 832 | immersive | 30/0/0/0 | upright | 1.035 | 12.42 | 49.7 | 343 | 0 |  | same | same |
| 40 | Galaxy Z Fold7 inner turned | 832 x 749.71 | none stated, taken as 0 | none | sideways | 1.086 | 13.03 | 52.1 | 0 | 323 |  | same | **ipad 0.812, text 13.00, touch 39.0, spare 0 x 126 [s<0.916]** |
| 41 | Galaxy Z Fold8 cover upright | 475 x 751 | none stated, taken as 0 | none | upright | 0.951 | 11.41 | 45.6 | 101 | 0 |  | same | same |
|  | Galaxy Z Fold8 cover upright | 475 x 751 | immersive | 30/0/0/0 | upright | 0.930 | 11.16 | 44.7 | 109 | 0 |  | same | same |
| 42 | Galaxy Z Fold8 cover sideways | 751 x 475 | none stated, taken as 0 | none | sideways | 0.980 | 11.77 | 47.1 | 0 | 90 |  | same | same |
| 43 | Galaxy Z Fold8 inner (wide) | 932 x 704 | none stated, taken as 0 | none | sideways | 1.217 | 14.60 | 58.4 | 0 | 226 |  | **ipad 0.910, text 14.56, touch 43.7, spare 0 x 5 [s<0.916]** | **ipad 0.910, text 14.56, touch 43.7, spare 0 x 5 [s<0.916]** |
| 44 | Galaxy Z Fold8 inner turned | 704 x 932 | none stated, taken as 0 | none | upright | 1.180 | 14.16 | 56.6 | 240 | 0 |  | same | same |
|  | Galaxy Z Fold8 inner turned | 704 x 932 | immersive | 30/0/0/0 | upright | 1.164 | 13.97 | 55.9 | 247 | 0 |  | same | same |
| 45 | Android test fold 1:1 inner | 802 x 802 | none stated, taken as 0 | none | sideways | 1.047 | 12.56 | 50.3 | 0 | 391 |  | same | **ipad 0.783, text 12.53, touch 37.6, spare 0 x 200 [s<0.916]** |
| 46 | 1:1 fold in 50/50 split | 401 x 802 | none stated, taken as 0 | none | upright | 1.015 | 12.18 | 48.7 | 2 | 0 |  | same | same |
| 47 | iPad mini (A17 Pro) sideways | 1133 x 744 | as listed | 32/20/0/0 | sideways | 1.479 | 17.75 | 71.0 | 0 | 148 |  | **ipad 0.967, text 15.48, touch 46.4, spare 142 x 0** | **ipad 0.967, text 15.48, touch 46.4, spare 142 x 0** |
| 48 | iPad mini (A17 Pro) upright | 744 x 1133 | as listed | 32/20/0/0 | upright | 1.421 | 17.05 | 68.2 | 185 | 0 |  | same | same |
| 49 | iPad 9.7 sideways (reference) | 1024 x 768 | none stated, taken as 0 | none | ipad | 1.000 | 16.00 | 48.0 | 0 | 0 |  | same | same |
| 50 | iPad 9.7 upright | 768 x 1024 | none stated, taken as 0 | none | upright | 1.296 | 15.55 | 62.2 | 259 | 0 |  | same | same |
| 51 | iPad (A16) / Air 11 sideways | 1180 x 820 | as listed | 32/20/0/0 | ipad | 1.068 | 17.08 | 51.2 | 87 | 0 |  | same | same |
| 52 | iPad (A16) / Air 11 upright | 820 x 1180 | as listed | 32/20/0/0 | upright | 1.482 | 17.78 | 71.1 | 238 | 0 |  | same | same |
| 53 | iPad Pro 11 (M5) sideways | 1210 x 834 | as listed | 32/20/0/0 | ipad | 1.086 | 17.38 | 52.1 | 98 | 0 |  | same | same |
| 54 | iPad Pro 13 (M5) sideways | 1376 x 1032 | as listed | 32/20/0/0 | ipad | 1.344 | 21.50 | 64.5 | 0 | 0 |  | same | same |
| 55 | iPad Pro 13 (M5) upright | 1032 x 1376 | as listed | 32/20/0/0 | upright | 1.735 | 20.82 | 83.3 | 350 | 0 |  | same | same |
| 56 | iPad Pro 13 half window (sideways device) | 688 x 1032 | as listed | 32/20/0/0 | upright | 1.291 | 15.49 | 62.0 | 181 | 0 |  | same | same |
| 57 | iPad Pro 13 third window | 459 x 1032 | as listed | 32/20/0/0 | upright | 1.168 | 14.02 | 56.1 | 0 | 94 |  | same | same |
| 58 | iPad Pro 13 two thirds window | 917 x 1032 | as listed | 32/20/0/0 | upright | 1.291 | 15.49 | 62.0 | 410 | 0 |  | same | same |
| 59 | iPad Air 11 half window (sideways device) | 590 x 820 | as listed | 32/20/0/0 | upright | 1.012 | 12.14 | 48.6 | 192 | 0 |  | same | same |
| 60 | iPad window 500 wide (Apple example least) | 500 x 820 | as listed | 32/20/0/0 | upright | 1.012 | 12.14 | 48.6 | 102 | 0 |  | same | same |
| 61 | Pixel Tablet sideways | 1280 x 800 | bars as listed | 24/32/0/0 | ipad | 1.034 | 16.54 | 49.6 | 222 | 0 |  | same | same |
|  | Pixel Tablet sideways | 1280 x 800 | immersive | 24/0/0/0 | ipad | 1.042 | 16.67 | 50.0 | 213 | 0 |  | same | same |
| 62 | Pixel Tablet / Galaxy Tab S9 upright | 800 x 1280 | bars as listed | 24/32/0/0 | upright | 1.612 | 19.35 | 77.4 | 166 | 0 |  | same | same |
|  | Pixel Tablet / Galaxy Tab S9 upright | 800 x 1280 | immersive | 24/0/0/0 | upright | 1.620 | 19.44 | 77.8 | 163 | 0 |  | same | same |
| 63 | Pixel Tablet 50/50 split (sideways device) | 640 x 800 | bars as listed | 24/32/0/0 | upright | 0.980 | 11.76 | 47.1 | 255 | 0 |  | same | same |
| 64 | Safari iPhone 16, bars shown | 393 x 699 | none stated, taken as 0 | none | upright | 0.885 | 10.62 | 42.5 | 45 | 0 | TEXT<11 s<0.916 | same | same |
| 65 | Browser iPhone 15, Playwright viewport | 393 x 659 | none stated, taken as 0 | none | upright | 0.834 | 10.01 | 40.0 | 65 | 0 | TEXT<11 s<0.916 | same | same |
| 66 | Safari iPhone 16 Pro, toolbar shown | 402 x 718 | none stated, taken as 0 | none | upright | 0.909 | 10.91 | 43.6 | 45 | 0 | TEXT<11 s<0.916 | same | same |
| 67 | Safari iPhone Duo inner | 951 x 589 | none stated, taken as 0 | none | sideways | 1.242 | 14.90 | 59.6 | 0 | 101 |  | same | **ipad 0.767, text 12.27, touch 36.8, spare 166 x 0 [s<0.916]** |
| 68 | Computer 800x600 | 800 x 600 | none stated, taken as 0 | none | computer | 0.417 | 10.83 | n/a | 0 | 150 | TEXT<11 s<0.916 | same | same |
| 69 | Computer 1024x768 | 1024 x 768 | none stated, taken as 0 | none | computer | 0.533 | 13.87 | n/a | 0 | 192 | s<0.916 | same | same |
| 70 | Computer 1280x720 | 1280 x 720 | none stated, taken as 0 | none | computer | 0.667 | 17.33 | n/a | 0 | 0 | s<0.916 | same | same |
| 71 | Steam Deck 1280x800 | 1280 x 800 | none stated, taken as 0 | none | computer | 0.667 | 17.33 | n/a | 0 | 80 | s<0.916 | same | same |
| 72 | Computer 1366x768 | 1366 x 768 | none stated, taken as 0 | none | computer | 0.711 | 18.49 | n/a | 1 | 0 | s<0.916 | same | same |
| 73 | Computer 1440x900 | 1440 x 900 | none stated, taken as 0 | none | computer | 0.750 | 19.50 | n/a | 0 | 90 | s<0.916 | same | same |
| 74 | Computer 1536x864 | 1536 x 864 | none stated, taken as 0 | none | computer | 0.800 | 20.80 | n/a | 0 | 0 | s<0.916 | same | same |
| 75 | Computer 1280x1200 | 1280 x 1200 | none stated, taken as 0 | none | computer | 0.667 | 17.33 | n/a | 0 | 480 | s<0.916 | same | same |
| 76 | Computer 1920x1080 (reference) | 1920 x 1080 | none stated, taken as 0 | none | computer | 1.000 | 26.00 | n/a | 0 | 0 |  | same | same |
| 77 | Computer 2560x1440 | 2560 x 1440 | none stated, taken as 0 | none | computer | 1.333 | 34.67 | n/a | 0 | 0 |  | same | same |
| 78 | Computer 2560x1600 | 2560 x 1600 | none stated, taken as 0 | none | computer | 1.333 | 34.67 | n/a | 0 | 160 |  | same | same |
| 79 | Computer 3440x1440 | 3440 x 1440 | none stated, taken as 0 | none | computer | 1.333 | 34.67 | n/a | 880 | 0 |  | same | same |
| 80 | Computer 3840x2160 | 3840 x 2160 | none stated, taken as 0 | none | computer | 2.000 | 52.00 | n/a | 0 | 0 |  | same | same |

## 2. Wide touch windows: the ipad layout beside the sideways phone layout

Every touch window with width >= height. Both families are worked out whatever T is; the last three columns say which one the rule picks.

| Window | Size | Inset line | Insets | ipad s | ipad text | ipad touch | ipad spare | ipad marks | sideways s | sideways text | sideways touch | sideways spare | sideways marks | T 1.00 | T 0.90 | T 0.75 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| iPhone SE 3 / iPhone 8 sideways | 667 x 375 | as listed | none | 0.488 | 7.81 | 23.4 | 167 x 0 | TEXT<11 s<0.916 | 0.871 | 10.45 | 41.8 | 0 x 33 | TEXT<11 s<0.916 | sideways | sideways | sideways |
| iPhone 16e / 17e sideways | 844 x 390 | as listed | 0/20/47/47 | 0.498 | 7.97 | 23.9 | 250 x 0 | TEXT<11 s<0.916 | 0.992 | 11.91 | 47.6 | 22 x 0 |  | sideways | sideways | sideways |
| iPhone 16 sideways (reference) | 852 x 393 | as listed | 0/20/59/59 | 0.502 | 8.03 | 24.1 | 230 x 0 | TEXT<11 s<0.916 | 1.000 | 12.00 | 48.0 | 0 x 0 |  | sideways | sideways | sideways |
| iPhone 17 / 18 Pro sideways | 874 x 402 | as listed | 20/20/62/62 | 0.509 | 8.15 | 24.4 | 239 x 0 | TEXT<11 s<0.916 | 1.003 | 12.03 | 48.1 | 14 x 0 |  | sideways | sideways | sideways |
| iPhone Air sideways | 912 x 420 | as listed | 0/20/68/68 | 0.538 | 8.61 | 25.8 | 235 x 0 | TEXT<11 s<0.916 | 1.057 | 12.69 | 50.7 | 0 x 5 |  | sideways | sideways | sideways |
| iPhone 17 / 18 Pro Max sideways | 956 x 440 | as listed | 0/20/62/62 | 0.565 | 9.04 | 27.1 | 264 x 0 | TEXT<11 s<0.916 | 1.120 | 13.44 | 53.7 | 10 x 0 |  | sideways | sideways | sideways |
| iPhone Duo cover sideways | 678 x 466 | as listed | 0/34/84/0 | 0.581 | 9.30 | 27.9 | 4 x 0 | TEXT<11 s<0.916 | 0.792 | 9.50 | 38.0 | 0 x 140 | TEXT<11 s<0.916 | sideways | sideways | sideways |
| iPhone Duo inner sideways | 951 x 669 | as listed | 0/34/0/84 | 0.855 | 13.67 | 41.0 | 0 x 0 | s<0.916 | 1.156 | 13.87 | 55.5 | 0 x 208 |  | sideways | sideways | ipad |
| Android 360x800 sideways | 800 x 360 | none stated, taken as 0 | none | 0.469 | 7.50 | 22.5 | 320 x 0 | TEXT<11 s<0.916 | 0.916 | 10.99 | 44.0 | 98 x 0 | TEXT<11 | sideways | sideways | sideways |
| Android 360x780 sideways | 780 x 360 | bars as listed | 24/24/45.33/0 | 0.439 | 7.02 | 21.1 | 290 x 0 | TEXT<11 s<0.916 | 0.874 | 10.49 | 41.9 | 79 x 0 | TEXT<11 s<0.916 | sideways | sideways | sideways |
| Android 360x780 sideways | 780 x 360 | immersive | 0/0/45.33/0 | 0.469 | 7.50 | 22.5 | 259 x 0 | TEXT<11 s<0.916 | 0.916 | 10.99 | 44.0 | 48 x 0 | TEXT<11 | sideways | sideways | sideways |
| Pixel 8 (412x915) sideways | 914.29 x 411.43 | bars as listed | 28.19/24/50.29/0 | 0.505 | 8.08 | 24.3 | 352 x 0 | TEXT<11 s<0.916 | 1.006 | 12.07 | 48.3 | 110 x 0 |  | sideways | sideways | sideways |
| Pixel 8 (412x915) sideways | 914.29 x 411.43 | immersive | 0/0/50.29/0 | 0.536 | 8.57 | 25.7 | 321 x 0 | TEXT<11 s<0.916 | 1.047 | 12.56 | 50.3 | 79 x 0 |  | sideways | sideways | sideways |
| Pixel Fold inner (wide) | 841.14 x 700.95 | bars as listed | 28.19/32/0/0 | 0.821 | 13.14 | 39.4 | 0 x 57 | s<0.916 | 1.098 | 13.18 | 52.7 | 0 x 249 |  | sideways | sideways | ipad |
| Pixel Fold inner (wide) | 841.14 x 700.95 | immersive | 28.19/0/0/0 | 0.821 | 13.14 | 39.4 | 0 x 68 | s<0.916 | 1.098 | 13.18 | 52.7 | 0 x 254 |  | sideways | sideways | ipad |
| Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | bars as listed | 55.79/32/0/0 | 0.862 | 13.79 | 41.4 | 0 x 151 | s<0.916 | 1.153 | 13.83 | 55.3 | 0 x 352 |  | sideways | sideways | ipad |
| Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | immersive | 55.79/0/0/0 | 0.862 | 13.79 | 41.4 | 0 x 161 | s<0.916 | 1.153 | 13.83 | 55.3 | 0 x 357 |  | sideways | sideways | ipad |
| Galaxy Z Fold7 inner turned | 832 x 749.71 | none stated, taken as 0 | none | 0.812 | 13.00 | 39.0 | 0 x 126 | s<0.916 | 1.086 | 13.03 | 52.1 | 0 x 323 |  | sideways | sideways | ipad |
| Galaxy Z Fold8 cover sideways | 751 x 475 | none stated, taken as 0 | none | 0.618 | 9.90 | 29.7 | 118 x 0 | TEXT<11 s<0.916 | 0.980 | 11.77 | 47.1 | 0 x 90 |  | sideways | sideways | sideways |
| Galaxy Z Fold8 inner (wide) | 932 x 704 | none stated, taken as 0 | none | 0.910 | 14.56 | 43.7 | 0 x 5 | s<0.916 | 1.217 | 14.60 | 58.4 | 0 x 226 |  | sideways | ipad | ipad |
| Android test fold 1:1 inner | 802 x 802 | none stated, taken as 0 | none | 0.783 | 12.53 | 37.6 | 0 x 200 | s<0.916 | 1.047 | 12.56 | 50.3 | 0 x 391 |  | sideways | sideways | ipad |
| iPad mini (A17 Pro) sideways | 1133 x 744 | as listed | 32/20/0/0 | 0.967 | 15.48 | 46.4 | 142 x 0 |  | 1.479 | 17.75 | 71.0 | 0 x 148 |  | sideways | ipad | ipad |
| iPad 9.7 sideways (reference) | 1024 x 768 | none stated, taken as 0 | none | 1.000 | 16.00 | 48.0 | 0 x 0 |  | 1.337 | 16.04 | 64.2 | 0 x 243 |  | ipad | ipad | ipad |
| iPad (A16) / Air 11 sideways | 1180 x 820 | as listed | 32/20/0/0 | 1.068 | 17.08 | 51.2 | 87 x 0 |  | 1.540 | 18.49 | 73.9 | 0 x 201 |  | ipad | ipad | ipad |
| iPad Pro 11 (M5) sideways | 1210 x 834 | as listed | 32/20/0/0 | 1.086 | 17.38 | 52.1 | 98 x 0 |  | 1.580 | 18.96 | 75.8 | 0 x 200 |  | ipad | ipad | ipad |
| iPad Pro 13 (M5) sideways | 1376 x 1032 | as listed | 32/20/0/0 | 1.344 | 21.50 | 64.5 | 0 x 0 |  | 1.796 | 21.56 | 86.2 | 0 x 316 |  | ipad | ipad | ipad |
| Pixel Tablet sideways | 1280 x 800 | bars as listed | 24/32/0/0 | 1.034 | 16.54 | 49.6 | 222 x 0 |  | 1.671 | 20.05 | 80.2 | 0 x 139 |  | ipad | ipad | ipad |
| Pixel Tablet sideways | 1280 x 800 | immersive | 24/0/0/0 | 1.042 | 16.67 | 50.0 | 213 x 0 |  | 1.671 | 20.05 | 80.2 | 0 x 139 |  | ipad | ipad | ipad |
| Safari iPhone Duo inner | 951 x 589 | none stated, taken as 0 | none | 0.767 | 12.27 | 36.8 | 166 x 0 | s<0.916 | 1.242 | 14.90 | 59.6 | 0 x 101 |  | sideways | sideways | ipad |

## 3. The check on the reference windows (rule 3)

| Reference window | Insets | s_width | s_height | s | Design box lands at (x0, y0, x1, y1) | The plan says |
|---|---|---|---|---|---|---|
| upright_phone 393 x 852 | 59/34/0/0 | 1.0000 | 1.0000 | 1.0000 | 16.0, 60.0, 377.0, 818.0 | x 16 to 377, y 60 to 818 |
| sideways_phone 852 x 393 | 0/21/59/59 | 1.0000 | 1.0000 | 1.0000 | 59.0, 12.0, 793.0, 369.0 | x 59 to 793, y 12 to 369 |
| ipad 1024 x 768 | 20/0/0/0 | 1.0000 | 1.0000 | 1.0000 | 10.0, 32.0, 1014.0, 743.0 | x 10 to 1014, y 32 to 743 |
| computer 1920 x 1080 | none | 1.0000 | 1.0000 | 1.0000 | 0.0, 0.0, 1920.0, 1080.0 | the window |

## 4. The windows of the mock sheets, with the insets the brief gives

These are the numbers printed under the tiles. Where the brief's insets differ from the researcher's (the iPads: top 24 in the brief, 32 in his list) the brief's are used here and his are in table 1.

| Sheet | Window | Size | Insets | Family | s | Tight axis | Text | Touch | Spare W | Spare H | Design window cut off (left/top/right/bottom, real pt) | Marks |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| S1 | Android 360 x 800, immersive | 360 x 800 | 30/0/0/0 | upright | 0.916 | width | 10.99 | 44.0 | 0 | 60 | 0/0/0/0 | TEXT<11 |
| S2 | iPhone SE | 375 x 667 | 20/0/0/0 | upright | 0.835 | height | 10.02 | 40.1 | 47 | 0 | 0/29/0/15 | TEXT<11 s<0.916 |
| S3 | Pixel 8, immersive | 411.43 x 914.29 | 50.29/0/0/0 | upright | 1.047 | width | 12.56 | 50.3 | 0 | 53 | 0/0/0/0 |  |
| S4 | iPad (A16) upright | 820 x 1180 | 24/20/0/0 | upright | 1.492 | height | 17.91 | 71.6 | 234 | 0 | 0/65/0/27 |  |
| S5 | iPad Pro 13 half window | 688 x 1032 | 24/20/0/0 | upright | 1.301 | height | 15.61 | 62.4 | 177 | 0 | 0/53/0/23 |  |
| S6 | iPad mini sideways | 1133 x 744 | 24/20/0/0 | ipad | 0.969 | height | 15.50 | 46.5 | 141 | 0 | 0/0/0/0 |  |
| S6 | iPad mini sideways | 1133 x 744 | 24/20/0/0 | sideways | 1.479 | width | 17.75 | 71.0 | 0 | 156 | 64/0/64/0 |  |
| S7 | Pixel Fold inner | 841.14 x 700.95 | 28.19/0/0/0 | ipad | 0.821 | width | 13.14 | 39.4 | 0 | 68 | 0/0/0/0 | s<0.916 |
| S7 | Pixel Fold inner | 841.14 x 700.95 | 28.19/0/0/0 | sideways | 1.098 | width | 13.18 | 52.7 | 0 | 254 | 47/0/47/0 |  |
| S8 | iPhone Duo inner sideways | 951 x 669 | 0/34/0/84 | ipad | 0.855 | height | 13.67 | 41.0 | 0 | 0 | 0/0/0/0 | s<0.916 |
| S8 | iPhone Duo inner sideways | 951 x 669 | 0/34/0/84 | sideways | 1.156 | width | 13.87 | 55.5 | 0 | 208 | 50/0/0/0 |  |
| S9 | fold 1:1 | 802 x 802 | none | ipad | 0.783 | width | 12.53 | 37.6 | 0 | 200 | 0/0/0/0 | s<0.916 |
| S9 | fold 1:1 | 802 x 802 | none | sideways | 1.047 | width | 12.56 | 50.3 | 0 | 391 | 45/0/45/0 |  |
| S9 | fold 1:1 | 802 x 802 | none | upright | 1.015 | height | 12.18 | 48.7 | 403 | 0 | 0/45/0/18 |  |
| S10 | Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | 55.79/0/0/0 | ipad | 0.862 | width | 13.79 | 41.4 | 0 | 161 | 0/0/0/0 | s<0.916 |
| S10 | Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | 55.79/0/0/0 | sideways | 1.153 | width | 13.83 | 55.3 | 0 | 357 | 50/0/50/0 |  |
| S11 | Galaxy Z Fold8 inner | 932 x 704 | none | ipad | 0.910 | width | 14.56 | 43.7 | 0 | 5 | 0/0/0/0 | s<0.916 |
| S11 | Galaxy Z Fold8 inner | 932 x 704 | none | sideways | 1.217 | width | 14.60 | 58.4 | 0 | 226 | 52/0/52/0 |  |
| S12a | computer 1366 x 768 | 1366 x 768 | none | computer | 0.711 | height | 18.49 | n/a | 1 | 0 | 0/0/0/0 | s<0.916 |
| S12b | computer 1280 x 800 (Steam Deck) | 1280 x 800 | none | computer | 0.667 | width | 17.33 | n/a | 0 | 80 | 0/0/0/0 | s<0.916 |
| S12c | computer 3440 x 1440 | 3440 x 1440 | none | computer | 1.333 | height | 34.67 | n/a | 880 | 0 | 0/0/0/0 |  |
| S12d | computer 1280 x 1200 | 1280 x 1200 | none | computer | 0.667 | width | 17.33 | n/a | 0 | 480 | 0/0/0/0 | s<0.916 |

## 5. Counts

80 windows with the insets as the researcher lists them (67 touch, 13 computer), and 20 extra immersive lines.

### The 80 windows, insets as listed

| T | upright | sideways | ipad | computer | TEXT<11 (touch) | TEXT<11 (computer) | s<0.916 (touch) | s<0.916 (computer) | either mark | no mark |
|---|---|---|---|---|---|---|---|---|---|---|
| 1.00 | 43 | 19 | 5 | 13 | 13 | 1 | 10 | 8 | 21 | 59 |
| 0.90 | 43 | 17 | 7 | 13 | 13 | 1 | 11 | 8 | 22 | 58 |
| 0.75 | 43 | 11 | 13 | 13 | 13 | 1 | 17 | 8 | 28 | 52 |

### The immersive lines only

| T | upright | sideways | ipad | computer | TEXT<11 (touch) | TEXT<11 (computer) | s<0.916 (touch) | s<0.916 (computer) | either mark | no mark |
|---|---|---|---|---|---|---|---|---|---|---|
| 1.00 | 15 | 4 | 1 | 0 | 3 | 0 | 0 | 0 | 3 | 17 |
| 0.90 | 15 | 4 | 1 | 0 | 3 | 0 | 0 | 0 | 3 | 17 |
| 0.75 | 15 | 2 | 3 | 0 | 3 | 0 | 2 | 0 | 5 | 15 |

## 6. Windows whose family differs between T = 1.00, 0.90 and 0.75

| Window | Size | Inset line | Insets | s_ipad | s_sideways | T 1.00 | T 0.90 | T 0.75 |
|---|---|---|---|---|---|---|---|---|
| iPhone Duo inner sideways | 951 x 669 | as listed | 0/34/0/84 | 0.855 | 1.156 | sideways 1.156, text 13.87, touch 55.5, spare 0 x 208 | sideways 1.156, text 13.87, touch 55.5, spare 0 x 208 | ipad 0.855, text 13.67, touch 41.0, spare 0 x 0 [s<0.916] |
| Pixel Fold inner (wide) | 841.14 x 700.95 | bars as listed | 28.19/32/0/0 | 0.821 | 1.098 | sideways 1.098, text 13.18, touch 52.7, spare 0 x 249 | sideways 1.098, text 13.18, touch 52.7, spare 0 x 249 | ipad 0.821, text 13.14, touch 39.4, spare 0 x 57 [s<0.916] |
| Pixel Fold inner (wide) | 841.14 x 700.95 | immersive | 28.19/0/0/0 | 0.821 | 1.098 | sideways 1.098, text 13.18, touch 52.7, spare 0 x 254 | sideways 1.098, text 13.18, touch 52.7, spare 0 x 254 | ipad 0.821, text 13.14, touch 39.4, spare 0 x 68 [s<0.916] |
| Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | bars as listed | 55.79/32/0/0 | 0.862 | 1.153 | sideways 1.153, text 13.83, touch 55.3, spare 0 x 352 | sideways 1.153, text 13.83, touch 55.3, spare 0 x 352 | ipad 0.862, text 13.79, touch 41.4, spare 0 x 151 [s<0.916] |
| Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | immersive | 55.79/0/0/0 | 0.862 | 1.153 | sideways 1.153, text 13.83, touch 55.3, spare 0 x 357 | sideways 1.153, text 13.83, touch 55.3, spare 0 x 357 | ipad 0.862, text 13.79, touch 41.4, spare 0 x 161 [s<0.916] |
| Galaxy Z Fold7 inner turned | 832 x 749.71 | none stated, taken as 0 | none | 0.812 | 1.086 | sideways 1.086, text 13.03, touch 52.1, spare 0 x 323 | sideways 1.086, text 13.03, touch 52.1, spare 0 x 323 | ipad 0.812, text 13.00, touch 39.0, spare 0 x 126 [s<0.916] |
| Galaxy Z Fold8 inner (wide) | 932 x 704 | none stated, taken as 0 | none | 0.910 | 1.217 | sideways 1.217, text 14.60, touch 58.4, spare 0 x 226 | ipad 0.910, text 14.56, touch 43.7, spare 0 x 5 [s<0.916] | ipad 0.910, text 14.56, touch 43.7, spare 0 x 5 [s<0.916] |
| Android test fold 1:1 inner | 802 x 802 | none stated, taken as 0 | none | 0.783 | 1.047 | sideways 1.047, text 12.56, touch 50.3, spare 0 x 391 | sideways 1.047, text 12.56, touch 50.3, spare 0 x 391 | ipad 0.783, text 12.53, touch 37.6, spare 0 x 200 [s<0.916] |
| iPad mini (A17 Pro) sideways | 1133 x 744 | as listed | 32/20/0/0 | 0.967 | 1.479 | sideways 1.479, text 17.75, touch 71.0, spare 0 x 148 | ipad 0.967, text 15.48, touch 46.4, spare 142 x 0 | ipad 0.967, text 15.48, touch 46.4, spare 142 x 0 |
| Safari iPhone Duo inner | 951 x 589 | none stated, taken as 0 | none | 0.767 | 1.242 | sideways 1.242, text 14.90, touch 59.6, spare 0 x 101 | sideways 1.242, text 14.90, touch 59.6, spare 0 x 101 | ipad 0.767, text 12.27, touch 36.8, spare 166 x 0 [s<0.916] |

10 lines.

### Wide touch windows near a candidate T (s_ipad within 0.03 of 1.00, 0.90 or 0.75)

| Window | Inset line | s_ipad | Near T |
|---|---|---|---|
| Galaxy Z Fold8 inner (wide) 932 x 704 | none stated, taken as 0 | 0.9102 | 0.90 |
| iPad 9.7 sideways (reference) 1024 x 768 | none stated, taken as 0 | 1.0000 | 1.00 |
| Safari iPhone Duo inner 951 x 589 | none stated, taken as 0 | 0.7669 | 0.75 |

### Wide touch windows that stay sideways_phone at every T (s_ipad under 0.75)

- iPhone SE 3 / iPhone 8 sideways 667 x 375, as listed: s_ipad 0.488, sideways 0.871
- iPhone 16e / 17e sideways 844 x 390, as listed: s_ipad 0.498, sideways 0.992
- iPhone 16 sideways (reference) 852 x 393, as listed: s_ipad 0.502, sideways 1.000
- iPhone 17 / 18 Pro sideways 874 x 402, as listed: s_ipad 0.509, sideways 1.003
- iPhone Air sideways 912 x 420, as listed: s_ipad 0.538, sideways 1.057
- iPhone 17 / 18 Pro Max sideways 956 x 440, as listed: s_ipad 0.565, sideways 1.120
- iPhone Duo cover sideways 678 x 466, as listed: s_ipad 0.581, sideways 0.792
- Android 360x800 sideways 800 x 360, none stated, taken as 0: s_ipad 0.469, sideways 0.916
- Android 360x780 sideways 780 x 360, bars as listed: s_ipad 0.439, sideways 0.874
- Android 360x780 sideways 780 x 360, immersive: s_ipad 0.469, sideways 0.916
- Pixel 8 (412x915) sideways 914.29 x 411.43, bars as listed: s_ipad 0.505, sideways 1.006
- Pixel 8 (412x915) sideways 914.29 x 411.43, immersive: s_ipad 0.536, sideways 1.047
- Galaxy Z Fold8 cover sideways 751 x 475, none stated, taken as 0: s_ipad 0.618, sideways 0.980

## 7. Rule BF ("best fit") beside the draft rule, at T = 0.6875, 0.70, 0.75, 0.80

Asked by the lead at 12:12 PM MT, December 1, 2026. Made by `bestfit_p2c141.py`; every number here is MEASURED by that script. The same lines as tab-separated values: `BF.tsv`.

Rule BF: on a touch window s is worked out for all three touch families by the draft's scale formula. The iPad family is on offer only if s_ipad >= T. The family on offer whose block (box width x box height x s squared) is largest is taken. On an exact tie the draft's order. Computer windows are unchanged.

How I read what it leaves open:

- s_ipad >= T is taken with the same tolerance of 0.0005 as in the draft rule's table.
- Covered share = block area over the window less its system insets, in percent. That ground is the same for all three families, so the largest share is the largest block. The share over the family's own safe box is in `BF.tsv` (own_share columns); it is a little higher.
- An exact tie did not occur on any line (MEASURED): the tie order was never used.
- "Touch" in the cells is rule 6's 48 pt times s. "Drawn" is the smallest drawn side of any touch thing in that family's layouts (piece 2, `TOUCH.md`) times s: upright 40 pt (chip All lands, role chip, on codex_bestiary/focus_cell_upright_phone), sideways 40 pt (chip All lands, role chip, on codex_bestiary/focus_cell_sideways_phone), ipad 40 pt (Close, role icon, on resume_panel/boss_note_ipad).

### 7.1 The upright holds the lead named

Four of the seven are in the researcher's list already and were in parts 1 to 6:

- Galaxy Z Fold7 inner upright 750 x 832: there as "Galaxy Z Fold7 inner (tall)", 749.71 x 832.
- Pixel 9 Pro Fold inner upright 852 x 883: there as "Pixel 9 Pro Fold inner (tall by 31)", 851.69 x 882.87.
- Pixel Fold inner upright 701 x 841: there as "Pixel Fold inner turned (tall)", 700.95 x 841.14.
- iPad mini upright 744 x 1133: there as "iPad mini (A17 Pro) upright", 744 x 1133.

Three were not there and are added (5 lines, each named ADDED in the table). What I assumed, exactly:

- ADDED iPad 11 inch upright 834 x 1194, insets top/bottom/left/right 32/20/0/0 (as the list gives iPads): not in the list (it has iPad (A16) / Air 11 upright 820 x 1180 and iPad Pro 11 (M5) sideways 1210 x 834). Insets top 32, bottom 20, as the list gives every iPad, both ways up.
- ADDED 7 inch Android tablet upright 600 x 960, insets top/bottom/left/right 24/32/0/0 (bars, as Pixel Tablet): no 7 inch tablet is in the list. Insets as the list gives the Pixel Tablet both ways up: status bar 24 at the top, navigation bar 32 at the bottom.
- ADDED 7 inch Android tablet upright 600 x 960, insets top/bottom/left/right 24/0/0/0 (immersive): as my immersive rule does for the Pixel Tablet: the top 24 kept, the bottom bar hidden. A 7 inch tablet has no hole in its screen as a rule, so the true top is likely 0; not checked.
- ADDED 7 inch Android tablet sideways 960 x 600, insets top/bottom/left/right 24/32/0/0 (bars, as Pixel Tablet): the same insets, the top inset staying at the top.
- ADDED 7 inch Android tablet sideways 960 x 600, insets top/bottom/left/right 24/0/0/0 (immersive): the same, bottom bar hidden.

### 7.2 Every touch line (92: 87 of the 100 lines of part 1, and the 5 added)

Share = block area over the window less its system insets. A cell under a T: family by BF, its s, smallest text (pt), 48 pt touch side times s, smallest drawn touch side times s. "= draft" or "DRAFT: family" says what the draft rule gives at the same T.

| Window | Size | Inset line | Insets | s upright | s sideways | s ipad | share upright | share sideways | share ipad | BF at T 0.6875 | BF at T 0.70 | BF at T 0.75 | BF at T 0.80 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| iPhone SE 3 / iPhone 8 upright | 375 x 667 | as listed | 20/0/0/0 | 0.835 | 0.490 | 0.366 | 78.6 | 25.9 | 39.5 | upright 0.835, text 10.02, touch 40.1, drawn 33.4 (= draft) | upright 0.835, text 10.02, touch 40.1, drawn 33.4 (= draft) | upright 0.835, text 10.02, touch 40.1, drawn 33.4 (= draft) | upright 0.835, text 10.02, touch 40.1, drawn 33.4 (= draft) |
| iPhone SE 3 / iPhone 8 sideways | 667 x 375 | as listed | none | 0.475 | 0.871 | 0.488 | 24.7 | 79.4 | 68.0 | sideways 0.871, text 10.45, touch 41.8, drawn 34.8 (= draft) | sideways 0.871, text 10.45, touch 41.8, drawn 34.8 (= draft) | sideways 0.871, text 10.45, touch 41.8, drawn 34.8 (= draft) | sideways 0.871, text 10.45, touch 41.8, drawn 34.8 (= draft) |
| iPhone 8 Plus upright | 414 x 736 | none stated, taken as 0 | none | 0.932 | 0.540 | 0.404 | 77.9 | 25.1 | 38.3 | upright 0.932, text 11.18, touch 44.7, drawn 37.3 (= draft) | upright 0.932, text 11.18, touch 44.7, drawn 37.3 (= draft) | upright 0.932, text 11.18, touch 44.7, drawn 37.3 (= draft) | upright 0.932, text 11.18, touch 44.7, drawn 37.3 (= draft) |
| iPhone 13 mini upright | 375 x 812 | none stated, taken as 0 | none | 0.954 | 0.490 | 0.366 | 81.8 | 20.6 | 31.4 | upright 0.954, text 11.45, touch 45.8, drawn 38.2 (= draft) | upright 0.954, text 11.45, touch 45.8, drawn 38.2 (= draft) | upright 0.954, text 11.45, touch 45.8, drawn 38.2 (= draft) | upright 0.954, text 11.45, touch 45.8, drawn 38.2 (= draft) |
| iPhone 16e / 17e upright | 390 x 844 | as listed | 47/34/0/0 | 0.992 | 0.509 | 0.381 | 90.6 | 22.8 | 34.8 | upright 0.992, text 11.91, touch 47.6, drawn 39.7 (= draft) | upright 0.992, text 11.91, touch 47.6, drawn 39.7 (= draft) | upright 0.992, text 11.91, touch 47.6, drawn 39.7 (= draft) | upright 0.992, text 11.91, touch 47.6, drawn 39.7 (= draft) |
| iPhone 16e / 17e sideways | 844 x 390 | as listed | 0/20/47/47 | 0.478 | 0.992 | 0.498 | 22.5 | 93.0 | 63.8 | sideways 0.992, text 11.91, touch 47.6, drawn 39.7 (= draft) | sideways 0.992, text 11.91, touch 47.6, drawn 39.7 (= draft) | sideways 0.992, text 11.91, touch 47.6, drawn 39.7 (= draft) | sideways 0.992, text 11.91, touch 47.6, drawn 39.7 (= draft) |
| iPhone 16 upright (reference) | 393 x 852 | as listed | 59/34/0/0 | 1.000 | 0.513 | 0.384 | 91.7 | 23.1 | 35.2 | upright 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) | upright 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) | upright 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) | upright 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) |
| iPhone 16 sideways (reference) | 852 x 393 | as listed | 0/20/59/59 | 0.482 | 1.000 | 0.502 | 23.2 | 95.7 | 65.7 | sideways 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) | sideways 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) | sideways 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) | sideways 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) |
| iPhone 17 / 18 Pro upright | 402 x 874 | as listed | 62/34/0/0 | 1.023 | 0.525 | 0.393 | 91.5 | 23.1 | 35.2 | upright 1.023, text 12.27, touch 49.1, drawn 40.9 (= draft) | upright 1.023, text 12.27, touch 49.1, drawn 40.9 (= draft) | upright 1.023, text 12.27, touch 49.1, drawn 40.9 (= draft) | upright 1.023, text 12.27, touch 49.1, drawn 40.9 (= draft) |
| iPhone 17 / 18 Pro sideways | 874 x 402 | as listed | 20/20/62/62 | 0.476 | 1.003 | 0.509 | 22.9 | 97.0 | 68.2 | sideways 1.003, text 12.03, touch 48.1, drawn 40.1 (= draft) | sideways 1.003, text 12.03, touch 48.1, drawn 40.1 (= draft) | sideways 1.003, text 12.03, touch 48.1, drawn 40.1 (= draft) | sideways 1.003, text 12.03, touch 48.1, drawn 40.1 (= draft) |
| iPhone Air upright | 420 x 912 | as listed | 68/34/0/0 | 1.067 | 0.548 | 0.410 | 91.6 | 23.2 | 35.3 | upright 1.067, text 12.81, touch 51.2, drawn 42.7 (= draft) | upright 1.067, text 12.81, touch 51.2, drawn 42.7 (= draft) | upright 1.067, text 12.81, touch 51.2, drawn 42.7 (= draft) | upright 1.067, text 12.81, touch 51.2, drawn 42.7 (= draft) |
| iPhone Air sideways | 912 x 420 | as listed | 0/20/68/68 | 0.517 | 1.057 | 0.538 | 23.5 | 94.4 | 66.7 | sideways 1.057, text 12.69, touch 50.7, drawn 42.3 (= draft) | sideways 1.057, text 12.69, touch 50.7, drawn 42.3 (= draft) | sideways 1.057, text 12.69, touch 50.7, drawn 42.3 (= draft) | sideways 1.057, text 12.69, touch 50.7, drawn 42.3 (= draft) |
| iPhone 16 Plus upright | 430 x 932 | as listed | 59/34/0/0 | 1.094 | 0.561 | 0.420 | 90.8 | 22.9 | 34.9 | upright 1.094, text 13.13, touch 52.5, drawn 43.8 (= draft) | upright 1.094, text 13.13, touch 52.5, drawn 43.8 (= draft) | upright 1.094, text 13.13, touch 52.5, drawn 43.8 (= draft) | upright 1.094, text 13.13, touch 52.5, drawn 43.8 (= draft) |
| iPhone 17 / 18 Pro Max upright | 440 x 956 | as listed | 62/34/0/0 | 1.120 | 0.574 | 0.430 | 90.6 | 22.8 | 34.8 | upright 1.120, text 13.44, touch 53.7, drawn 44.8 (= draft) | upright 1.120, text 13.44, touch 53.7, drawn 44.8 (= draft) | upright 1.120, text 13.44, touch 53.7, drawn 44.8 (= draft) | upright 1.120, text 13.44, touch 53.7, drawn 44.8 (= draft) |
| iPhone 17 / 18 Pro Max sideways | 956 x 440 | as listed | 0/20/62/62 | 0.543 | 1.120 | 0.565 | 23.1 | 94.0 | 65.3 | sideways 1.120, text 13.44, touch 53.7, drawn 44.8 (= draft) | sideways 1.120, text 13.44, touch 53.7, drawn 44.8 (= draft) | sideways 1.120, text 13.44, touch 53.7, drawn 44.8 (= draft) | sideways 1.120, text 13.44, touch 53.7, drawn 44.8 (= draft) |
| iPhone 11 / XR upright | 414 x 896 | none stated, taken as 0 | none | 1.053 | 0.540 | 0.404 | 81.9 | 20.6 | 31.5 | upright 1.053, text 12.64, touch 50.6, drawn 42.1 (= draft) | upright 1.053, text 12.64, touch 50.6, drawn 42.1 (= draft) | upright 1.053, text 12.64, touch 50.6, drawn 42.1 (= draft) | upright 1.053, text 12.64, touch 50.6, drawn 42.1 (= draft) |
| iPhone 16, Larger Text zoom, upright | 320 x 694 | none stated, taken as 0 | none | 0.814 | 0.418 | 0.312 | 81.7 | 20.6 | 31.4 | upright 0.814, text 9.77, touch 39.1, drawn 32.6 (= draft) | upright 0.814, text 9.77, touch 39.1, drawn 32.6 (= draft) | upright 0.814, text 9.77, touch 39.1, drawn 32.6 (= draft) | upright 0.814, text 9.77, touch 39.1, drawn 32.6 (= draft) |
| iPhone Duo cover upright | 466 x 678 | as listed | 0/34/0/84 | 0.832 | 0.509 | 0.377 | 77.0 | 27.6 | 41.2 | upright 0.832, text 9.98, touch 39.9, drawn 33.3 (= draft) | upright 0.832, text 9.98, touch 39.9, drawn 33.3 (= draft) | upright 0.832, text 9.98, touch 39.9, drawn 33.3 (= draft) | upright 0.832, text 9.98, touch 39.9, drawn 33.3 (= draft) |
| iPhone Duo cover sideways | 678 x 466 | as listed | 0/34/84/0 | 0.558 | 0.792 | 0.581 | 33.2 | 64.1 | 94.0 | sideways 0.792, text 9.50, touch 38.0, drawn 31.7 (= draft) | sideways 0.792, text 9.50, touch 38.0, drawn 31.7 (= draft) | sideways 0.792, text 9.50, touch 38.0, drawn 31.7 (= draft) | sideways 0.792, text 9.50, touch 38.0, drawn 31.7 (= draft) |
| iPhone Duo inner upright | 669 x 951 | as listed | 82/34/0/0 | 1.100 | 0.873 | 0.653 | 59.3 | 35.8 | 54.5 | upright 1.100, text 13.20, touch 52.8, drawn 44.0 (= draft) | upright 1.100, text 13.20, touch 52.8, drawn 44.0 (= draft) | upright 1.100, text 13.20, touch 52.8, drawn 44.0 (= draft) | upright 1.100, text 13.20, touch 52.8, drawn 44.0 (= draft) |
| iPhone Duo inner sideways | 951 x 669 | as listed | 0/34/0/84 | 0.820 | 1.156 | 0.855 | 33.5 | 63.6 | 94.7 | ipad 0.855, text 13.67, touch 41.0, drawn 34.2 (= draft) | ipad 0.855, text 13.67, touch 41.0, drawn 34.2 (= draft) | ipad 0.855, text 13.67, touch 41.0, drawn 34.2 (= draft) | ipad 0.855, text 13.67, touch 41.0, drawn 34.2 (= draft) |
| Android 360x800 upright | 360 x 800 | none stated, taken as 0 | none | 0.916 | 0.470 | 0.352 | 79.7 | 20.1 | 30.6 | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) |
| Android 360x800 upright | 360 x 800 | immersive | 30/0/0/0 | 0.916 | 0.470 | 0.352 | 82.8 | 20.9 | 31.8 | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) |
| Android 360x800 sideways | 800 x 360 | none stated, taken as 0 | none | 0.456 | 0.916 | 0.469 | 19.7 | 76.3 | 54.5 | sideways 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | sideways 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | sideways 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | sideways 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) |
| Android 360x780 upright | 360 x 780 | bars as listed | 45.33/24/0/0 | 0.916 | 0.470 | 0.352 | 89.7 | 22.6 | 34.5 | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) |
| Android 360x780 upright | 360 x 780 | immersive | 45.33/0/0/0 | 0.916 | 0.470 | 0.352 | 86.8 | 21.9 | 33.4 | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | upright 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) |
| Android 360x780 sideways | 780 x 360 | bars as listed | 24/24/45.33/0 | 0.410 | 0.874 | 0.439 | 20.1 | 87.3 | 60.0 | sideways 0.874, text 10.49, touch 41.9, drawn 35.0 (= draft) | sideways 0.874, text 10.49, touch 41.9, drawn 35.0 (= draft) | sideways 0.874, text 10.49, touch 41.9, drawn 35.0 (= draft) | sideways 0.874, text 10.49, touch 41.9, drawn 35.0 (= draft) |
| Android 360x780 sideways | 780 x 360 | immersive | 0/0/45.33/0 | 0.456 | 0.916 | 0.469 | 21.5 | 83.1 | 59.3 | sideways 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | sideways 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | sideways 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) | sideways 0.916, text 10.99, touch 44.0, drawn 36.6 (= draft) |
| Android 384x832 upright | 384 x 832 | none stated, taken as 0 | none | 0.977 | 0.501 | 0.375 | 81.8 | 20.6 | 31.4 | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) |
| Android 384x832 upright | 384 x 832 | immersive | 30/0/0/0 | 0.977 | 0.501 | 0.375 | 84.8 | 21.4 | 32.6 | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) |
| Android 384x854 upright | 384 x 854 | none stated, taken as 0 | none | 0.977 | 0.501 | 0.375 | 79.7 | 20.1 | 30.6 | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) |
| Android 384x854 upright | 384 x 854 | immersive | 30/0/0/0 | 0.977 | 0.501 | 0.375 | 82.6 | 20.8 | 31.7 | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) | upright 0.977, text 11.73, touch 46.9, drawn 39.1 (= draft) |
| Android 393x873 upright | 393 x 873 | none stated, taken as 0 | none | 1.000 | 0.513 | 0.384 | 79.8 | 20.1 | 30.6 | upright 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) | upright 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) | upright 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) | upright 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) |
| Android 393x873 upright | 393 x 873 | immersive | 30/0/0/0 | 1.000 | 0.513 | 0.384 | 82.6 | 20.8 | 31.7 | upright 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) | upright 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) | upright 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) | upright 1.000, text 12.00, touch 48.0, drawn 40.0 (= draft) |
| Pixel 8 (412x915) upright | 411.43 x 914.29 | bars as listed | 50.29/24/0/0 | 1.047 | 0.537 | 0.402 | 86.8 | 21.9 | 33.3 | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) |
| Pixel 8 (412x915) upright | 411.43 x 914.29 | immersive | 50.29/0/0/0 | 1.047 | 0.537 | 0.402 | 84.4 | 21.3 | 32.4 | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) |
| Pixel 8 (412x915) sideways | 914.29 x 411.43 | bars as listed | 28.19/24/50.29/0 | 0.473 | 1.006 | 0.505 | 19.7 | 85.4 | 58.7 | sideways 1.006, text 12.07, touch 48.3, drawn 40.2 (= draft) | sideways 1.006, text 12.07, touch 48.3, drawn 40.2 (= draft) | sideways 1.006, text 12.07, touch 48.3, drawn 40.2 (= draft) | sideways 1.006, text 12.07, touch 48.3, drawn 40.2 (= draft) |
| Pixel 8 (412x915) sideways | 914.29 x 411.43 | immersive | 0/0/50.29/0 | 0.521 | 1.047 | 0.536 | 20.9 | 80.8 | 57.6 | sideways 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | sideways 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | sideways 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | sideways 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) |
| Phone 412x915 in 50/50 split, upright | 412 x 457 | none stated, taken as 0 | none | 0.578 | 0.538 | 0.402 | 48.6 | 40.3 | 61.4 | upright 0.578, text 6.94, touch 27.8, drawn 23.1 (= draft) | upright 0.578, text 6.94, touch 27.8, drawn 23.1 (= draft) | upright 0.578, text 6.94, touch 27.8, drawn 23.1 (= draft) | upright 0.578, text 6.94, touch 27.8, drawn 23.1 (= draft) |
| Pixel Fold cover upright | 411.43 x 796.95 | bars as listed | 41.9/24/0/0 | 0.963 | 0.537 | 0.402 | 84.4 | 25.1 | 38.3 | upright 0.963, text 11.56, touch 46.2, drawn 38.5 (= draft) | upright 0.963, text 11.56, touch 46.2, drawn 38.5 (= draft) | upright 0.963, text 11.56, touch 46.2, drawn 38.5 (= draft) | upright 0.963, text 11.56, touch 46.2, drawn 38.5 (= draft) |
| Pixel Fold cover upright | 411.43 x 796.95 | immersive | 41.9/0/0/0 | 0.974 | 0.537 | 0.402 | 83.6 | 24.3 | 37.1 | upright 0.974, text 11.69, touch 46.8, drawn 39.0 (= draft) | upright 0.974, text 11.69, touch 46.8, drawn 39.0 (= draft) | upright 0.974, text 11.69, touch 46.8, drawn 39.0 (= draft) | upright 0.974, text 11.69, touch 46.8, drawn 39.0 (= draft) |
| Pixel Fold inner (wide) | 841.14 x 700.95 | bars as listed | 28.19/32/0/0 | 0.844 | 1.098 | 0.821 | 36.2 | 58.6 | 89.4 | ipad 0.821, text 13.14, touch 39.4, drawn 32.9 (= draft) | ipad 0.821, text 13.14, touch 39.4, drawn 32.9 (= draft) | ipad 0.821, text 13.14, touch 39.4, drawn 32.9 (= draft) | ipad 0.821, text 13.14, touch 39.4, drawn 32.9 (= draft) |
| Pixel Fold inner (wide) | 841.14 x 700.95 | immersive | 28.19/0/0/0 | 0.868 | 1.098 | 0.821 | 36.4 | 55.8 | 85.1 | ipad 0.821, text 13.14, touch 39.4, drawn 32.9 (= draft) | ipad 0.821, text 13.14, touch 39.4, drawn 32.9 (= draft) | ipad 0.821, text 13.14, touch 39.4, drawn 32.9 (= draft) | ipad 0.821, text 13.14, touch 39.4, drawn 32.9 (= draft) |
| Pixel Fold inner turned (tall) | 700.95 x 841.14 | bars as listed | 28.19/32/0/0 | 1.029 | 0.915 | 0.685 | 52.9 | 40.1 | 61.1 | upright 1.029, text 12.35, touch 49.4, drawn 41.2 (= draft) | upright 1.029, text 12.35, touch 49.4, drawn 41.2 (= draft) | upright 1.029, text 12.35, touch 49.4, drawn 41.2 (= draft) | upright 1.029, text 12.35, touch 49.4, drawn 41.2 (= draft) |
| Pixel Fold inner turned (tall) | 700.95 x 841.14 | immersive | 28.19/0/0/0 | 1.049 | 0.915 | 0.685 | 52.8 | 38.5 | 58.7 | upright 1.049, text 12.59, touch 50.4, drawn 42.0 (= draft) | upright 1.049, text 12.59, touch 50.4, drawn 42.0 (= draft) | upright 1.049, text 12.59, touch 50.4, drawn 42.0 (= draft) | upright 1.049, text 12.59, touch 50.4, drawn 42.0 (= draft) |
| Pixel 9 Pro Fold cover upright | 443.08 x 994.46 | bars as listed | 62.36/24.21/0/0 | 1.127 | 0.578 | 0.433 | 86.5 | 21.8 | 33.2 | upright 1.127, text 13.53, touch 54.1, drawn 45.1 (= draft) | upright 1.127, text 13.53, touch 54.1, drawn 45.1 (= draft) | upright 1.127, text 13.53, touch 54.1, drawn 45.1 (= draft) | upright 1.127, text 13.53, touch 54.1, drawn 45.1 (= draft) |
| Pixel 9 Pro Fold cover upright | 443.08 x 994.46 | immersive | 62.36/0/0/0 | 1.127 | 0.578 | 0.433 | 84.2 | 21.2 | 32.4 | upright 1.127, text 13.53, touch 54.1, drawn 45.1 (= draft) | upright 1.127, text 13.53, touch 54.1, drawn 45.1 (= draft) | upright 1.127, text 13.53, touch 54.1, drawn 45.1 (= draft) | upright 1.127, text 13.53, touch 54.1, drawn 45.1 (= draft) |
| Pixel 9 Pro Fold inner (tall by 31) | 851.69 x 882.87 | bars as listed | 55.79/32/0/0 | 1.048 | 1.112 | 0.832 | 44.3 | 47.8 | 72.9 | ipad 0.832, text 13.31, touch 39.9, drawn 33.3 (DRAFT: upright) | ipad 0.832, text 13.31, touch 39.9, drawn 33.3 (DRAFT: upright) | ipad 0.832, text 13.31, touch 39.9, drawn 33.3 (DRAFT: upright) | ipad 0.832, text 13.31, touch 39.9, drawn 33.3 (DRAFT: upright) |
| Pixel 9 Pro Fold inner (tall by 31) | 851.69 x 882.87 | immersive | 55.79/0/0/0 | 1.067 | 1.112 | 0.832 | 44.2 | 46.0 | 70.1 | ipad 0.832, text 13.31, touch 39.9, drawn 33.3 (DRAFT: upright) | ipad 0.832, text 13.31, touch 39.9, drawn 33.3 (DRAFT: upright) | ipad 0.832, text 13.31, touch 39.9, drawn 33.3 (DRAFT: upright) | ipad 0.832, text 13.31, touch 39.9, drawn 33.3 (DRAFT: upright) |
| Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | bars as listed | 55.79/32/0/0 | 1.006 | 1.153 | 0.862 | 41.1 | 51.6 | 78.7 | ipad 0.862, text 13.79, touch 41.4, drawn 34.5 (= draft) | ipad 0.862, text 13.79, touch 41.4, drawn 34.5 (= draft) | ipad 0.862, text 13.79, touch 41.4, drawn 34.5 (= draft) | ipad 0.862, text 13.79, touch 41.4, drawn 34.5 (= draft) |
| Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | immersive | 55.79/0/0/0 | 1.027 | 1.153 | 0.862 | 41.1 | 49.5 | 75.5 | ipad 0.862, text 13.79, touch 41.4, drawn 34.5 (= draft) | ipad 0.862, text 13.79, touch 41.4, drawn 34.5 (= draft) | ipad 0.862, text 13.79, touch 41.4, drawn 34.5 (= draft) | ipad 0.862, text 13.79, touch 41.4, drawn 34.5 (= draft) |
| Galaxy Z Fold7 cover upright | 411.43 x 960 | none stated, taken as 0 | none | 1.047 | 0.537 | 0.402 | 75.9 | 19.1 | 29.2 | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) |
| Galaxy Z Fold7 cover upright | 411.43 x 960 | immersive | 30/0/0/0 | 1.047 | 0.537 | 0.402 | 78.4 | 19.8 | 30.1 | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) | upright 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) |
| Galaxy Z Fold7 inner (tall) | 749.71 x 832 | none stated, taken as 0 | none | 1.053 | 0.979 | 0.732 | 48.7 | 40.2 | 61.3 | ipad 0.732, text 11.71, touch 35.1, drawn 29.3 (DRAFT: upright) | ipad 0.732, text 11.71, touch 35.1, drawn 29.3 (DRAFT: upright) | upright 1.053, text 12.64, touch 50.6, drawn 42.1 (= draft) | upright 1.053, text 12.64, touch 50.6, drawn 42.1 (= draft) |
| Galaxy Z Fold7 inner (tall) | 749.71 x 832 | immersive | 30/0/0/0 | 1.035 | 0.979 | 0.732 | 48.7 | 41.7 | 63.6 | ipad 0.732, text 11.71, touch 35.1, drawn 29.3 (DRAFT: upright) | ipad 0.732, text 11.71, touch 35.1, drawn 29.3 (DRAFT: upright) | upright 1.035, text 12.42, touch 49.7, drawn 41.4 (= draft) | upright 1.035, text 12.42, touch 49.7, drawn 41.4 (= draft) |
| Galaxy Z Fold7 inner turned | 832 x 749.71 | none stated, taken as 0 | none | 0.949 | 1.086 | 0.812 | 39.5 | 49.6 | 75.5 | ipad 0.812, text 13.00, touch 39.0, drawn 32.5 (= draft) | ipad 0.812, text 13.00, touch 39.0, drawn 32.5 (= draft) | ipad 0.812, text 13.00, touch 39.0, drawn 32.5 (= draft) | ipad 0.812, text 13.00, touch 39.0, drawn 32.5 (= draft) |
| Galaxy Z Fold8 cover upright | 475 x 751 | none stated, taken as 0 | none | 0.951 | 0.620 | 0.464 | 69.3 | 28.2 | 43.1 | upright 0.951, text 11.41, touch 45.6, drawn 38.0 (= draft) | upright 0.951, text 11.41, touch 45.6, drawn 38.0 (= draft) | upright 0.951, text 11.41, touch 45.6, drawn 38.0 (= draft) | upright 0.951, text 11.41, touch 45.6, drawn 38.0 (= draft) |
| Galaxy Z Fold8 cover upright | 475 x 751 | immersive | 30/0/0/0 | 0.930 | 0.620 | 0.464 | 69.1 | 29.4 | 44.8 | upright 0.930, text 11.16, touch 44.7, drawn 37.2 (= draft) | upright 0.930, text 11.16, touch 44.7, drawn 37.2 (= draft) | upright 0.930, text 11.16, touch 44.7, drawn 37.2 (= draft) | upright 0.930, text 11.16, touch 44.7, drawn 37.2 (= draft) |
| Galaxy Z Fold8 cover sideways | 751 x 475 | none stated, taken as 0 | none | 0.601 | 0.980 | 0.618 | 27.7 | 70.6 | 76.5 | sideways 0.980, text 11.77, touch 47.1, drawn 39.2 (= draft) | sideways 0.980, text 11.77, touch 47.1, drawn 39.2 (= draft) | sideways 0.980, text 11.77, touch 47.1, drawn 39.2 (= draft) | sideways 0.980, text 11.77, touch 47.1, drawn 39.2 (= draft) |
| Galaxy Z Fold8 inner (wide) | 932 x 704 | none stated, taken as 0 | none | 0.891 | 1.217 | 0.910 | 33.1 | 59.1 | 90.1 | ipad 0.910, text 14.56, touch 43.7, drawn 36.4 (= draft) | ipad 0.910, text 14.56, touch 43.7, drawn 36.4 (= draft) | ipad 0.910, text 14.56, touch 43.7, drawn 36.4 (= draft) | ipad 0.910, text 14.56, touch 43.7, drawn 36.4 (= draft) |
| Galaxy Z Fold8 inner turned | 704 x 932 | none stated, taken as 0 | none | 1.180 | 0.919 | 0.688 | 58.0 | 33.7 | 51.4 | upright 1.180, text 14.16, touch 56.6, drawn 47.2 (= draft) | upright 1.180, text 14.16, touch 56.6, drawn 47.2 (= draft) | upright 1.180, text 14.16, touch 56.6, drawn 47.2 (= draft) | upright 1.180, text 14.16, touch 56.6, drawn 47.2 (= draft) |
| Galaxy Z Fold8 inner turned | 704 x 932 | immersive | 30/0/0/0 | 1.164 | 0.919 | 0.688 | 58.4 | 34.9 | 53.1 | upright 1.164, text 13.97, touch 55.9, drawn 46.6 (= draft) | upright 1.164, text 13.97, touch 55.9, drawn 46.6 (= draft) | upright 1.164, text 13.97, touch 55.9, drawn 46.6 (= draft) | upright 1.164, text 13.97, touch 55.9, drawn 46.6 (= draft) |
| Android test fold 1:1 inner | 802 x 802 | none stated, taken as 0 | none | 1.015 | 1.047 | 0.783 | 43.8 | 44.7 | 68.1 | ipad 0.783, text 12.53, touch 37.6, drawn 31.3 (= draft) | ipad 0.783, text 12.53, touch 37.6, drawn 31.3 (= draft) | ipad 0.783, text 12.53, touch 37.6, drawn 31.3 (= draft) | sideways 1.047, text 12.56, touch 50.3, drawn 41.9 (= draft) [flaps, 0.8] |
| 1:1 fold in 50/50 split | 401 x 802 | none stated, taken as 0 | none | 1.015 | 0.523 | 0.392 | 87.7 | 22.3 | 34.0 | upright 1.015, text 12.18, touch 48.7, drawn 40.6 (= draft) | upright 1.015, text 12.18, touch 48.7, drawn 40.6 (= draft) | upright 1.015, text 12.18, touch 48.7, drawn 40.6 (= draft) | upright 1.015, text 12.18, touch 48.7, drawn 40.6 (= draft) |
| iPad mini (A17 Pro) sideways | 1133 x 744 | as listed | 32/20/0/0 | 0.912 | 1.479 | 0.967 | 29.0 | 73.1 | 85.2 | ipad 0.967, text 15.48, touch 46.4, drawn 38.7 (= draft) | ipad 0.967, text 15.48, touch 46.4, drawn 38.7 (= draft) | ipad 0.967, text 15.48, touch 46.4, drawn 38.7 (= draft) | ipad 0.967, text 15.48, touch 46.4, drawn 38.7 (= draft) |
| iPad mini (A17 Pro) upright | 744 x 1133 | as listed | 32/20/0/0 | 1.421 | 0.971 | 0.727 | 68.7 | 30.7 | 46.9 | upright 1.421, text 17.05, touch 68.2, drawn 56.8 (= draft) | upright 1.421, text 17.05, touch 68.2, drawn 56.8 (= draft) | upright 1.421, text 17.05, touch 68.2, drawn 56.8 (= draft) | upright 1.421, text 17.05, touch 68.2, drawn 56.8 (= draft) |
| iPad 9.7 sideways (reference) | 1024 x 768 | none stated, taken as 0 | none | 0.972 | 1.337 | 1.000 | 32.9 | 59.5 | 90.8 | ipad 1.000, text 16.00, touch 48.0, drawn 40.0 (= draft) | ipad 1.000, text 16.00, touch 48.0, drawn 40.0 (= draft) | ipad 1.000, text 16.00, touch 48.0, drawn 40.0 (= draft) | ipad 1.000, text 16.00, touch 48.0, drawn 40.0 (= draft) |
| iPad 9.7 upright | 768 x 1024 | none stated, taken as 0 | none | 1.296 | 1.003 | 0.750 | 58.5 | 33.5 | 51.1 | upright 1.296, text 15.55, touch 62.2, drawn 51.8 (= draft) | upright 1.296, text 15.55, touch 62.2, drawn 51.8 (= draft) | upright 1.296, text 15.55, touch 62.2, drawn 51.8 (= draft) | upright 1.296, text 15.55, touch 62.2, drawn 51.8 (= draft) |
| iPad (A16) / Air 11 sideways | 1180 x 820 | as listed | 32/20/0/0 | 1.012 | 1.540 | 1.068 | 30.9 | 68.6 | 89.8 | ipad 1.068, text 17.08, touch 51.2, drawn 42.7 (= draft) | ipad 1.068, text 17.08, touch 51.2, drawn 42.7 (= draft) | ipad 1.068, text 17.08, touch 51.2, drawn 42.7 (= draft) | ipad 1.068, text 17.08, touch 51.2, drawn 42.7 (= draft) |
| iPad (A16) / Air 11 upright | 820 x 1180 | as listed | 32/20/0/0 | 1.482 | 1.070 | 0.801 | 65.0 | 32.5 | 49.5 | upright 1.482, text 17.78, touch 71.1, drawn 59.3 (= draft) | upright 1.482, text 17.78, touch 71.1, drawn 59.3 (= draft) | upright 1.482, text 17.78, touch 71.1, drawn 59.3 (= draft) | upright 1.482, text 17.78, touch 71.1, drawn 59.3 (= draft) |
| iPad Pro 11 (M5) sideways | 1210 x 834 | as listed | 32/20/0/0 | 1.030 | 1.580 | 1.086 | 30.7 | 69.1 | 89.0 | ipad 1.086, text 17.38, touch 52.1, drawn 43.4 (= draft) | ipad 1.086, text 17.38, touch 52.1, drawn 43.4 (= draft) | ipad 1.086, text 17.38, touch 52.1, drawn 43.4 (= draft) | ipad 1.086, text 17.38, touch 52.1, drawn 43.4 (= draft) |
| iPad Pro 13 (M5) sideways | 1376 x 1032 | as listed | 32/20/0/0 | 1.291 | 1.796 | 1.344 | 33.8 | 62.7 | 95.6 | ipad 1.344, text 21.50, touch 64.5, drawn 53.8 (= draft) | ipad 1.344, text 21.50, touch 64.5, drawn 53.8 (= draft) | ipad 1.344, text 21.50, touch 64.5, drawn 53.8 (= draft) | ipad 1.344, text 21.50, touch 64.5, drawn 53.8 (= draft) |
| iPad Pro 13 (M5) upright | 1032 x 1376 | as listed | 32/20/0/0 | 1.735 | 1.347 | 1.008 | 60.3 | 34.8 | 53.1 | upright 1.735, text 20.82, touch 83.3, drawn 69.4 (= draft) | upright 1.735, text 20.82, touch 83.3, drawn 69.4 (= draft) | upright 1.735, text 20.82, touch 83.3, drawn 69.4 (= draft) | upright 1.735, text 20.82, touch 83.3, drawn 69.4 (= draft) |
| iPad Pro 13 half window (sideways device) | 688 x 1032 | as listed | 32/20/0/0 | 1.291 | 0.898 | 0.672 | 67.6 | 31.4 | 47.8 | upright 1.291, text 15.49, touch 62.0, drawn 51.6 (= draft) | upright 1.291, text 15.49, touch 62.0, drawn 51.6 (= draft) | upright 1.291, text 15.49, touch 62.0, drawn 51.6 (= draft) | upright 1.291, text 15.49, touch 62.0, drawn 51.6 (= draft) |
| iPad Pro 13 third window | 459 x 1032 | as listed | 32/20/0/0 | 1.168 | 0.599 | 0.448 | 83.0 | 20.9 | 31.9 | upright 1.168, text 14.02, touch 56.1, drawn 46.7 (= draft) | upright 1.168, text 14.02, touch 56.1, drawn 46.7 (= draft) | upright 1.168, text 14.02, touch 56.1, drawn 46.7 (= draft) | upright 1.168, text 14.02, touch 56.1, drawn 46.7 (= draft) |
| iPad Pro 13 two thirds window | 917 x 1032 | as listed | 32/20/0/0 | 1.291 | 1.197 | 0.896 | 50.7 | 41.8 | 63.7 | ipad 0.896, text 14.33, touch 43.0, drawn 35.8 (DRAFT: upright) | ipad 0.896, text 14.33, touch 43.0, drawn 35.8 (DRAFT: upright) | ipad 0.896, text 14.33, touch 43.0, drawn 35.8 (DRAFT: upright) | ipad 0.896, text 14.33, touch 43.0, drawn 35.8 (DRAFT: upright) |
| iPad Air 11 half window (sideways device) | 590 x 820 | as listed | 32/20/0/0 | 1.012 | 0.770 | 0.576 | 61.8 | 34.3 | 52.3 | upright 1.012, text 12.14, touch 48.6, drawn 40.5 (= draft) | upright 1.012, text 12.14, touch 48.6, drawn 40.5 (= draft) | upright 1.012, text 12.14, touch 48.6, drawn 40.5 (= draft) | upright 1.012, text 12.14, touch 48.6, drawn 40.5 (= draft) |
| iPad window 500 wide (Apple example least) | 500 x 820 | as listed | 32/20/0/0 | 1.012 | 0.653 | 0.488 | 73.0 | 29.1 | 44.3 | upright 1.012, text 12.14, touch 48.6, drawn 40.5 (= draft) | upright 1.012, text 12.14, touch 48.6, drawn 40.5 (= draft) | upright 1.012, text 12.14, touch 48.6, drawn 40.5 (= draft) | upright 1.012, text 12.14, touch 48.6, drawn 40.5 (= draft) |
| Pixel Tablet sideways | 1280 x 800 | bars as listed | 24/32/0/0 | 0.980 | 1.671 | 1.034 | 27.6 | 76.8 | 80.1 | ipad 1.034, text 16.54, touch 49.6, drawn 41.3 (= draft) [flaps, 3.3] | ipad 1.034, text 16.54, touch 49.6, drawn 41.3 (= draft) [flaps, 3.3] | ipad 1.034, text 16.54, touch 49.6, drawn 41.3 (= draft) [flaps, 3.3] | ipad 1.034, text 16.54, touch 49.6, drawn 41.3 (= draft) [flaps, 3.3] |
| Pixel Tablet sideways | 1280 x 800 | immersive | 24/0/0/0 | 1.001 | 1.671 | 1.042 | 27.6 | 73.7 | 78.0 | ipad 1.042, text 16.67, touch 50.0, drawn 41.7 (= draft) [flaps, 4.3] | ipad 1.042, text 16.67, touch 50.0, drawn 41.7 (= draft) [flaps, 4.3] | ipad 1.042, text 16.67, touch 50.0, drawn 41.7 (= draft) [flaps, 4.3] | ipad 1.042, text 16.67, touch 50.0, drawn 41.7 (= draft) [flaps, 4.3] |
| Pixel Tablet / Galaxy Tab S9 upright | 800 x 1280 | bars as listed | 24/32/0/0 | 1.612 | 1.044 | 0.781 | 72.7 | 29.2 | 44.5 | upright 1.612, text 19.35, touch 77.4, drawn 64.5 (= draft) | upright 1.612, text 19.35, touch 77.4, drawn 64.5 (= draft) | upright 1.612, text 19.35, touch 77.4, drawn 64.5 (= draft) | upright 1.612, text 19.35, touch 77.4, drawn 64.5 (= draft) |
| Pixel Tablet / Galaxy Tab S9 upright | 800 x 1280 | immersive | 24/0/0/0 | 1.620 | 1.044 | 0.781 | 71.5 | 28.4 | 43.4 | upright 1.620, text 19.44, touch 77.8, drawn 64.8 (= draft) | upright 1.620, text 19.44, touch 77.8, drawn 64.8 (= draft) | upright 1.620, text 19.44, touch 77.8, drawn 64.8 (= draft) | upright 1.620, text 19.44, touch 77.8, drawn 64.8 (= draft) |
| Pixel Tablet 50/50 split (sideways device) | 640 x 800 | bars as listed | 24/32/0/0 | 0.980 | 0.836 | 0.625 | 55.2 | 38.4 | 58.6 | upright 0.980, text 11.76, touch 47.1, drawn 39.2 (= draft) | upright 0.980, text 11.76, touch 47.1, drawn 39.2 (= draft) | upright 0.980, text 11.76, touch 47.1, drawn 39.2 (= draft) | upright 0.980, text 11.76, touch 47.1, drawn 39.2 (= draft) |
| Safari iPhone 16, bars shown | 393 x 699 | none stated, taken as 0 | none | 0.885 | 0.513 | 0.384 | 78.0 | 25.1 | 38.3 | upright 0.885, text 10.62, touch 42.5, drawn 35.4 (= draft) | upright 0.885, text 10.62, touch 42.5, drawn 35.4 (= draft) | upright 0.885, text 10.62, touch 42.5, drawn 35.4 (= draft) | upright 0.885, text 10.62, touch 42.5, drawn 35.4 (= draft) |
| Browser iPhone 15, Playwright viewport | 393 x 659 | none stated, taken as 0 | none | 0.834 | 0.513 | 0.384 | 73.5 | 26.6 | 40.6 | upright 0.834, text 10.01, touch 40.0, drawn 33.4 (= draft) | upright 0.834, text 10.01, touch 40.0, drawn 33.4 (= draft) | upright 0.834, text 10.01, touch 40.0, drawn 33.4 (= draft) | upright 0.834, text 10.01, touch 40.0, drawn 33.4 (= draft) |
| Safari iPhone 16 Pro, toolbar shown | 402 x 718 | none stated, taken as 0 | none | 0.909 | 0.525 | 0.393 | 78.3 | 25.0 | 38.1 | upright 0.909, text 10.91, touch 43.6, drawn 36.4 (= draft) | upright 0.909, text 10.91, touch 43.6, drawn 36.4 (= draft) | upright 0.909, text 10.91, touch 43.6, drawn 36.4 (= draft) | upright 0.909, text 10.91, touch 43.6, drawn 36.4 (= draft) |
| Safari iPhone Duo inner | 951 x 589 | none stated, taken as 0 | none | 0.746 | 1.242 | 0.767 | 27.2 | 72.1 | 75.0 | ipad 0.767, text 12.27, touch 36.8, drawn 30.7 (= draft) [flaps, 2.9] | ipad 0.767, text 12.27, touch 36.8, drawn 30.7 (= draft) [flaps, 2.9] | ipad 0.767, text 12.27, touch 36.8, drawn 30.7 (= draft) [flaps, 2.9] | sideways 1.242, text 14.90, touch 59.6, drawn 49.7 (= draft) |
| ADDED iPad 11 inch upright | 834 x 1194 | as the list gives iPads | 32/20/0/0 | 1.500 | 1.089 | 0.814 | 64.6 | 32.6 | 49.7 | upright 1.500, text 18.00, touch 72.0, drawn 60.0 (= draft) | upright 1.500, text 18.00, touch 72.0, drawn 60.0 (= draft) | upright 1.500, text 18.00, touch 72.0, drawn 60.0 (= draft) | upright 1.500, text 18.00, touch 72.0, drawn 60.0 (= draft) |
| ADDED 7 inch Android tablet upright | 600 x 960 | bars, as Pixel Tablet | 24/32/0/0 | 1.191 | 0.783 | 0.586 | 71.6 | 29.6 | 45.2 | upright 1.191, text 14.30, touch 57.2, drawn 47.7 (= draft) | upright 1.191, text 14.30, touch 57.2, drawn 47.7 (= draft) | upright 1.191, text 14.30, touch 57.2, drawn 47.7 (= draft) | upright 1.191, text 14.30, touch 57.2, drawn 47.7 (= draft) |
| ADDED 7 inch Android tablet upright | 600 x 960 | immersive | 24/0/0/0 | 1.208 | 0.783 | 0.586 | 71.1 | 28.6 | 43.6 | upright 1.208, text 14.50, touch 58.0, drawn 48.3 (= draft) | upright 1.208, text 14.50, touch 58.0, drawn 48.3 (= draft) | upright 1.208, text 14.50, touch 58.0, drawn 48.3 (= draft) | upright 1.208, text 14.50, touch 58.0, drawn 48.3 (= draft) |
| ADDED 7 inch Android tablet sideways | 960 x 600 | bars, as Pixel Tablet | 24/32/0/0 | 0.716 | 1.253 | 0.764 | 26.9 | 78.8 | 79.9 | ipad 0.764, text 12.23, touch 36.7, drawn 30.6 (= draft) [flaps, 1.1] | ipad 0.764, text 12.23, touch 36.7, drawn 30.6 (= draft) [flaps, 1.1] | ipad 0.764, text 12.23, touch 36.7, drawn 30.6 (= draft) [flaps, 1.1] | sideways 1.253, text 15.04, touch 60.2, drawn 50.1 (= draft) |
| ADDED 7 inch Android tablet sideways | 960 x 600 | immersive | 24/0/0/0 | 0.743 | 1.253 | 0.781 | 27.3 | 74.4 | 78.8 | ipad 0.781, text 12.50, touch 37.5, drawn 31.2 (= draft) [flaps, 4.4] | ipad 0.781, text 12.50, touch 37.5, drawn 31.2 (= draft) [flaps, 4.4] | ipad 0.781, text 12.50, touch 37.5, drawn 31.2 (= draft) [flaps, 4.4] | sideways 1.253, text 15.04, touch 60.2, drawn 50.1 (= draft) |

The 13 computer lines are unchanged by BF: family computer, s = min(W / 1920, H / 1080), as in part 1.

### 7.3 Counts

The 67 touch windows of the list with their insets as listed (no immersive lines, no added lines):

| T | BF upright | BF sideways | BF ipad | draft upright | draft sideways | draft ipad | lines where BF differs from the draft | lines that flap (under 5 points) |
|---|---|---|---|---|---|---|---|---|
| 0.6875 | 40 | 11 | 16 | 43 | 11 | 13 | 3 | 2 |
| 0.70 | 40 | 11 | 16 | 43 | 11 | 13 | 3 | 2 |
| 0.75 | 41 | 11 | 15 | 43 | 11 | 13 | 2 | 2 |
| 0.80 | 41 | 13 | 13 | 43 | 13 | 11 | 2 | 2 |

All 92 touch lines (with the 20 immersive lines and the 5 added):

| T | BF upright | BF sideways | BF ipad | draft upright | draft sideways | draft ipad | lines where BF differs from the draft | lines that flap (under 5 points) |
|---|---|---|---|---|---|---|---|---|
| 0.6875 | 56 | 13 | 23 | 61 | 13 | 18 | 5 | 5 |
| 0.70 | 56 | 13 | 23 | 61 | 13 | 18 | 5 | 5 |
| 0.75 | 58 | 13 | 21 | 61 | 13 | 18 | 3 | 5 |
| 0.80 | 58 | 17 | 17 | 61 | 17 | 14 | 3 | 3 |

### 7.4 Every line where BF's family differs from the draft rule's at the same T (5 lines)

A cell: draft family and s, then BF family and s, with the BF family's text and 48 pt touch side. A dash: the two agree at that T.

| Window | Size | Inset line | Shares upright / sideways / ipad | T 0.6875 | T 0.70 | T 0.75 | T 0.80 | Sheet |
|---|---|---|---|---|---|---|---|---|
| Pixel 9 Pro Fold inner (tall by 31) | 851.69 x 882.87 | bars as listed | 44.3 / 47.8 / 72.9 | draft upright 1.048 (text 12.57, touch 50.3), BF ipad 0.832 (text 13.31, touch 39.9) | draft upright 1.048 (text 12.57, touch 50.3), BF ipad 0.832 (text 13.31, touch 39.9) | draft upright 1.048 (text 12.57, touch 50.3), BF ipad 0.832 (text 13.31, touch 39.9) | draft upright 1.048 (text 12.57, touch 50.3), BF ipad 0.832 (text 13.31, touch 39.9) | S13 |
| Pixel 9 Pro Fold inner (tall by 31) | 851.69 x 882.87 | immersive | 44.2 / 46.0 / 70.1 | draft upright 1.067 (text 12.81, touch 51.2), BF ipad 0.832 (text 13.31, touch 39.9) | draft upright 1.067 (text 12.81, touch 51.2), BF ipad 0.832 (text 13.31, touch 39.9) | draft upright 1.067 (text 12.81, touch 51.2), BF ipad 0.832 (text 13.31, touch 39.9) | draft upright 1.067 (text 12.81, touch 51.2), BF ipad 0.832 (text 13.31, touch 39.9) | S13 |
| Galaxy Z Fold7 inner (tall) | 749.71 x 832 | none stated, taken as 0 | 48.7 / 40.2 / 61.3 | draft upright 1.053 (text 12.64, touch 50.6), BF ipad 0.732 (text 11.71, touch 35.1) | draft upright 1.053 (text 12.64, touch 50.6), BF ipad 0.732 (text 11.71, touch 35.1) | - | - | S14 |
| Galaxy Z Fold7 inner (tall) | 749.71 x 832 | immersive | 48.7 / 41.7 / 63.6 | draft upright 1.035 (text 12.42, touch 49.7), BF ipad 0.732 (text 11.71, touch 35.1) | draft upright 1.035 (text 12.42, touch 49.7), BF ipad 0.732 (text 11.71, touch 35.1) | - | - | S14 |
| iPad Pro 13 two thirds window | 917 x 1032 | as listed | 50.7 / 41.8 / 63.7 | draft upright 1.291 (text 15.49, touch 62.0), BF ipad 0.896 (text 14.33, touch 43.0) | draft upright 1.291 (text 15.49, touch 62.0), BF ipad 0.896 (text 14.33, touch 43.0) | draft upright 1.291 (text 15.49, touch 62.0), BF ipad 0.896 (text 14.33, touch 43.0) | draft upright 1.291 (text 15.49, touch 62.0), BF ipad 0.896 (text 14.33, touch 43.0) | S15 |

On the other 87 touch lines BF and the draft rule give the same family at all four T.

### 7.5 Lines where the winner's share beats the second by under 5 points (6 lines; these flap on a live resize)

A cell: winner, then the second, then the gap in points of share. A dash: the gap is 5 points or more at that T.

| Window | Size | Inset line | Shares upright / sideways / ipad | T 0.6875 | T 0.70 | T 0.75 | T 0.80 |
|---|---|---|---|---|---|---|---|
| Android test fold 1:1 inner | 802 x 802 | none stated, taken as 0 | 43.8 / 44.7 / 68.1 | - | - | - | sideways over upright by 0.8 |
| Pixel Tablet sideways | 1280 x 800 | bars as listed | 27.6 / 76.8 / 80.1 | ipad over sideways by 3.3 | ipad over sideways by 3.3 | ipad over sideways by 3.3 | ipad over sideways by 3.3 |
| Pixel Tablet sideways | 1280 x 800 | immersive | 27.6 / 73.7 / 78.0 | ipad over sideways by 4.3 | ipad over sideways by 4.3 | ipad over sideways by 4.3 | ipad over sideways by 4.3 |
| Safari iPhone Duo inner | 951 x 589 | none stated, taken as 0 | 27.2 / 72.1 / 75.0 | ipad over sideways by 2.9 | ipad over sideways by 2.9 | ipad over sideways by 2.9 | - |
| ADDED 7 inch Android tablet sideways | 960 x 600 | bars, as Pixel Tablet | 26.9 / 78.8 / 79.9 | ipad over sideways by 1.1 | ipad over sideways by 1.1 | ipad over sideways by 1.1 | - |
| ADDED 7 inch Android tablet sideways | 960 x 600 | immersive | 27.3 / 74.4 / 78.8 | ipad over sideways by 4.4 | ipad over sideways by 4.4 | ipad over sideways by 4.4 | - |

A second way to flap, which the 5 points do not catch: the iPad family comes on offer or goes off it when s_ipad crosses T, and the family then jumps however far apart the shares are. Lines whose s_ipad is within 0.03 of a T and whose iPad block is the largest of the three:

- Pixel Fold inner (wide) 841.14 x 700.95, bars as listed: s_ipad 0.8214, near T 0.80; shares upright / sideways / ipad 36.2 / 58.6 / 89.4
- Pixel Fold inner (wide) 841.14 x 700.95, immersive: s_ipad 0.8214, near T 0.80; shares upright / sideways / ipad 36.4 / 55.8 / 85.1
- Pixel Fold inner turned (tall) 700.95 x 841.14, bars as listed: s_ipad 0.6845, near T 0.6875; shares upright / sideways / ipad 52.9 / 40.1 / 61.1
- Pixel Fold inner turned (tall) 700.95 x 841.14, bars as listed: s_ipad 0.6845, near T 0.70; shares upright / sideways / ipad 52.9 / 40.1 / 61.1
- Pixel Fold inner turned (tall) 700.95 x 841.14, immersive: s_ipad 0.6845, near T 0.6875; shares upright / sideways / ipad 52.8 / 38.5 / 58.7
- Pixel Fold inner turned (tall) 700.95 x 841.14, immersive: s_ipad 0.6845, near T 0.70; shares upright / sideways / ipad 52.8 / 38.5 / 58.7
- Galaxy Z Fold7 inner (tall) 749.71 x 832, none stated, taken as 0: s_ipad 0.7321, near T 0.75; shares upright / sideways / ipad 48.7 / 40.2 / 61.3
- Galaxy Z Fold7 inner (tall) 749.71 x 832, immersive: s_ipad 0.7321, near T 0.75; shares upright / sideways / ipad 48.7 / 41.7 / 63.6
- Galaxy Z Fold7 inner turned 832 x 749.71, none stated, taken as 0: s_ipad 0.8125, near T 0.80; shares upright / sideways / ipad 39.5 / 49.6 / 75.5
- Android test fold 1:1 inner 802 x 802, none stated, taken as 0: s_ipad 0.7832, near T 0.80; shares upright / sideways / ipad 43.8 / 44.7 / 68.1
- Safari iPhone Duo inner 951 x 589, none stated, taken as 0: s_ipad 0.7669, near T 0.75; shares upright / sideways / ipad 27.2 / 72.1 / 75.0
- ADDED 7 inch Android tablet sideways 960 x 600, bars, as Pixel Tablet: s_ipad 0.7645, near T 0.75; shares upright / sideways / ipad 26.9 / 78.8 / 79.9
- ADDED 7 inch Android tablet sideways 960 x 600, immersive: s_ipad 0.7812, near T 0.80; shares upright / sideways / ipad 27.3 / 74.4 / 78.8
