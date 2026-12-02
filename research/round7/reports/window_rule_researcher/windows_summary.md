# Window table (made by windows.py; do not edit by hand)

80 windows. Units: pt (iOS), dp (Android), CSS px (web), px (computer). INS = top/bottom/left/right system insets as a page states them, none = not stated, taken as 0.
Fit = min(safe width / box width, safe height / box height) for each touch family. Text and touch are the smallest text (12, 12, 16, 26) and the smallest touch side (48; computer click side 67 px) times the scale.
Flags: TEXT = under the plan floor (12 phone layouts, 16 on a tablet, 26 px computer); TOUCH = under 48 pt; UNDER-APPLE = text under 11 pt or touch under 44 pt; NOFIT = the layout box does not fit; UNDER-LEAST = under the proposed least scale.

## 1. Which layout each window gets, and how each layout would fit

| Window | Size | INS | fit upright | fit sideways | fit ipad | by shape (PROPOSAL) | by size class (840 x 600) | by device | by nearest aspect | by best fit |
|---|---|---|---|---|---|---|---|---|---|---|
| iPhone SE 3 / iPhone 8 upright | 375 x 667 | 20/0/0/0 | 0.83 | 0.47 | 0.35 | upright | upright | upright | upright | upright |
| iPhone SE 3 / iPhone 8 sideways | 667 x 375 | 0/0/0/0 | 0.45 | 0.87 | 0.45 | sideways | sideways | sideways | sideways | sideways |
| iPhone 8 Plus upright | 414 x 736 | none | 0.93 | 0.52 | 0.39 | upright | upright | upright | upright | upright |
| iPhone 13 mini upright | 375 x 812 | none | 0.95 | 0.47 | 0.35 | upright | upright | upright | upright | upright |
| iPhone 16e / 17e upright | 390 x 844 | 47/34/0/0 | 0.99 | 0.49 | 0.37 | upright | upright | upright | upright | upright |
| iPhone 16e / 17e sideways | 844 x 390 | 0/20/47/47 | 0.47 | 0.99 | 0.47 | sideways | sideways | sideways | sideways | sideways |
| iPhone 16 upright (reference) | 393 x 852 | 59/34/0/0 | 1.00 | 0.49 | 0.37 | upright | upright | upright | upright | upright |
| iPhone 16 sideways (reference) | 852 x 393 | 0/20/59/59 | 0.47 | 1.00 | 0.47 | sideways | sideways | sideways | sideways | sideways |
| iPhone 17 / 18 Pro upright | 402 x 874 | 62/34/0/0 | 1.02 | 0.50 | 0.38 | upright | upright | upright | upright | upright |
| iPhone 17 / 18 Pro sideways | 874 x 402 | 20/20/62/62 | 0.48 | 1.00 | 0.49 | sideways | sideways | sideways | sideways | sideways |
| iPhone Air upright | 420 x 912 | 68/34/0/0 | 1.07 | 0.53 | 0.40 | upright | upright | upright | upright | upright |
| iPhone Air sideways | 912 x 420 | 0/20/68/68 | 0.51 | 1.06 | 0.51 | sideways | sideways | sideways | sideways | sideways |
| iPhone 16 Plus upright | 430 x 932 | 59/34/0/0 | 1.10 | 0.54 | 0.41 | upright | upright | upright | upright | upright |
| iPhone 17 / 18 Pro Max upright | 440 x 956 | 62/34/0/0 | 1.13 | 0.56 | 0.42 | upright | upright | upright | upright | upright |
| iPhone 17 / 18 Pro Max sideways | 956 x 440 | 0/20/62/62 | 0.53 | 1.13 | 0.54 | sideways | sideways | sideways | sideways | sideways |
| iPhone 11 / XR upright | 414 x 896 | none | 1.06 | 0.52 | 0.39 | upright | upright | upright | upright | upright |
| iPhone 16, Larger Text zoom, upright | 320 x 694 | none | 0.80 | 0.39 | 0.30 | upright | upright | upright | upright | upright |
| iPhone Duo cover upright | 466 x 678 | 0/34/0/84 | 0.83 | 0.50 | 0.37 | upright | upright | upright | upright | upright |
| iPhone Duo cover sideways | 678 x 466 | 0/34/84/0 | 0.55 | 0.79 | 0.56 | sideways | sideways | sideways | ipad | sideways |
| iPhone Duo inner upright | 669 x 951 | 82/34/0/0 | 1.10 | 0.87 | 0.65 | upright | upright | upright | upright | upright |
| iPhone Duo inner sideways | 951 x 669 | 0/34/0/84 | 0.82 | 1.16 | 0.85 | sideways | ipad | sideways | ipad | sideways |
| Android 360x800 upright | 360 x 800 | none | 0.91 | 0.45 | 0.34 | upright | upright | upright | upright | upright |
| Android 360x800 sideways | 800 x 360 | none | 0.43 | 0.91 | 0.43 | sideways | sideways | sideways | sideways | sideways |
| Android 360x780 upright | 360 x 780 | 45.33/24/0/0 | 0.91 | 0.45 | 0.34 | upright | upright | upright | upright | upright |
| Android 360x780 sideways | 780 x 360 | 24/24/45.33/0 | 0.41 | 0.87 | 0.43 | sideways | sideways | sideways | sideways | sideways |
| Android 384x832 upright | 384 x 832 | none | 0.98 | 0.48 | 0.36 | upright | upright | upright | upright | upright |
| Android 384x854 upright | 384 x 854 | none | 0.98 | 0.48 | 0.36 | upright | upright | upright | upright | upright |
| Android 393x873 upright | 393 x 873 | none | 1.00 | 0.49 | 0.37 | upright | upright | upright | upright | upright |
| Pixel 8 (412x915) upright | 411.43 x 914.29 | 50.29/24/0/0 | 1.05 | 0.52 | 0.39 | upright | upright | upright | upright | upright |
| Pixel 8 (412x915) sideways | 914.29 x 411.43 | 28.19/24/50.29/0 | 0.47 | 1.01 | 0.50 | sideways | sideways | sideways | sideways | sideways |
| Phone 412x915 in 50/50 split, upright | 412 x 457 | none | 0.56 | 0.52 | 0.39 | upright | upright | upright | ipad | upright |
| Pixel Fold cover upright | 411.43 x 796.95 | 41.9/24/0/0 | 0.96 | 0.52 | 0.39 | upright | upright | upright | upright | upright |
| Pixel Fold inner (wide) | 841.14 x 700.95 | 28.19/32/0/0 | 0.84 | 1.10 | 0.82 | sideways | ipad | sideways | ipad | sideways |
| Pixel Fold inner turned (tall) | 700.95 x 841.14 | 28.19/32/0/0 | 1.03 | 0.91 | 0.68 | upright | upright | upright | ipad | upright |
| Pixel 9 Pro Fold cover upright | 443.08 x 994.46 | 62.36/24.21/0/0 | 1.14 | 0.56 | 0.42 | upright | upright | upright | upright | upright |
| Pixel 9 Pro Fold inner (tall by 31) | 851.69 x 882.87 | 55.79/32/0/0 | 1.05 | 1.12 | 0.83 | upright | upright | upright | ipad | sideways |
| Pixel 9 Pro Fold inner turned | 882.87 x 851.69 | 55.79/32/0/0 | 1.01 | 1.16 | 0.86 | sideways | ipad | sideways | ipad | sideways |
| Galaxy Z Fold7 cover upright | 411.43 x 960 | none | 1.05 | 0.52 | 0.39 | upright | upright | upright | upright | upright |
| Galaxy Z Fold7 inner (tall) | 749.71 x 832 | none | 1.06 | 0.98 | 0.73 | upright | upright | upright | ipad | upright |
| Galaxy Z Fold7 inner turned | 832 x 749.71 | none | 0.95 | 1.09 | 0.81 | sideways | sideways | sideways | ipad | sideways |
| Galaxy Z Fold8 cover upright | 475 x 751 | none | 0.95 | 0.60 | 0.45 | upright | upright | upright | upright | upright |
| Galaxy Z Fold8 cover sideways | 751 x 475 | none | 0.58 | 0.98 | 0.59 | sideways | sideways | sideways | ipad | sideways |
| Galaxy Z Fold8 inner (wide) | 932 x 704 | none | 0.89 | 1.23 | 0.91 | sideways | ipad | sideways | ipad | sideways |
| Galaxy Z Fold8 inner turned | 704 x 932 | none | 1.19 | 0.92 | 0.68 | upright | upright | upright | upright | upright |
| Android test fold 1:1 inner | 802 x 802 | none | 1.02 | 1.05 | 0.78 | sideways | sideways | sideways | ipad | sideways |
| 1:1 fold in 50/50 split | 401 x 802 | none | 1.02 | 0.50 | 0.38 | upright | upright | upright | upright | upright |
| iPad mini (A17 Pro) sideways | 1133 x 744 | 32/20/0/0 | 0.91 | 1.50 | 0.97 | sideways | ipad | ipad | ipad | sideways |
| iPad mini (A17 Pro) upright | 744 x 1133 | 32/20/0/0 | 1.42 | 0.97 | 0.72 | upright | upright | ipad | upright | upright |
| iPad 9.7 sideways (reference) | 1024 x 768 | none | 0.97 | 1.35 | 1.00 | ipad | ipad | ipad | ipad | sideways |
| iPad 9.7 upright | 768 x 1024 | none | 1.31 | 1.00 | 0.75 | upright | upright | ipad | upright | upright |
| iPad (A16) / Air 11 sideways | 1180 x 820 | 32/20/0/0 | 1.01 | 1.56 | 1.07 | ipad | ipad | ipad | ipad | sideways |
| iPad (A16) / Air 11 upright | 820 x 1180 | 32/20/0/0 | 1.49 | 1.07 | 0.80 | upright | upright | ipad | upright | upright |
| iPad Pro 11 (M5) sideways | 1210 x 834 | 32/20/0/0 | 1.03 | 1.60 | 1.09 | ipad | ipad | ipad | ipad | sideways |
| iPad Pro 13 (M5) sideways | 1376 x 1032 | 32/20/0/0 | 1.29 | 1.83 | 1.35 | ipad | ipad | ipad | ipad | sideways |
| iPad Pro 13 (M5) upright | 1032 x 1376 | 32/20/0/0 | 1.75 | 1.36 | 1.01 | upright | upright | ipad | upright | upright |
| iPad Pro 13 half window (sideways device) | 688 x 1032 | 32/20/0/0 | 1.29 | 0.89 | 0.67 | upright | upright | ipad | upright | upright |
| iPad Pro 13 third window | 459 x 1032 | 32/20/0/0 | 1.18 | 0.58 | 0.44 | upright | upright | ipad | upright | upright |
| iPad Pro 13 two thirds window | 917 x 1032 | 32/20/0/0 | 1.29 | 1.21 | 0.89 | upright | upright | ipad | ipad | upright |
| iPad Air 11 half window (sideways device) | 590 x 820 | 32/20/0/0 | 1.01 | 0.76 | 0.57 | upright | upright | ipad | upright | upright |
| iPad window 500 wide (Apple example least) | 500 x 820 | 32/20/0/0 | 1.01 | 0.64 | 0.48 | upright | upright | ipad | upright | upright |
| Pixel Tablet sideways | 1280 x 800 | 24/32/0/0 | 0.98 | 1.70 | 1.04 | ipad | ipad | ipad | ipad | sideways |
| Pixel Tablet / Galaxy Tab S9 upright | 800 x 1280 | 24/32/0/0 | 1.61 | 1.05 | 0.78 | upright | upright | ipad | upright | upright |
| Pixel Tablet 50/50 split (sideways device) | 640 x 800 | 24/32/0/0 | 0.98 | 0.83 | 0.62 | upright | upright | ipad | upright | upright |
| Safari iPhone 16, bars shown | 393 x 699 | none | 0.88 | 0.49 | 0.37 | upright | upright | upright | upright | upright |
| Browser iPhone 15, Playwright viewport | 393 x 659 | none | 0.83 | 0.49 | 0.37 | upright | upright | upright | upright | upright |
| Safari iPhone 16 Pro, toolbar shown | 402 x 718 | none | 0.91 | 0.50 | 0.38 | upright | upright | upright | upright | upright |
| Safari iPhone Duo inner | 951 x 589 | none | 0.73 | 1.25 | 0.75 | sideways | sideways | sideways | ipad | sideways |
| Computer 800x600 | 800 x 600 | none |  |  |  | computer | computer | computer | computer | computer |
| Computer 1024x768 | 1024 x 768 | none |  |  |  | computer | computer | computer | computer | computer |
| Computer 1280x720 | 1280 x 720 | none |  |  |  | computer | computer | computer | computer | computer |
| Steam Deck 1280x800 | 1280 x 800 | none |  |  |  | computer | computer | computer | computer | computer |
| Computer 1366x768 | 1366 x 768 | none |  |  |  | computer | computer | computer | computer | computer |
| Computer 1440x900 | 1440 x 900 | none |  |  |  | computer | computer | computer | computer | computer |
| Computer 1536x864 | 1536 x 864 | none |  |  |  | computer | computer | computer | computer | computer |
| Computer 1280x1200 | 1280 x 1200 | none |  |  |  | computer | computer | computer | computer | computer |
| Computer 1920x1080 (reference) | 1920 x 1080 | none |  |  |  | computer | computer | computer | computer | computer |
| Computer 2560x1440 | 2560 x 1440 | none |  |  |  | computer | computer | computer | computer | computer |
| Computer 2560x1600 | 2560 x 1600 | none |  |  |  | computer | computer | computer | computer | computer |
| Computer 3440x1440 | 3440 x 1440 | none |  |  |  | computer | computer | computer | computer | computer |
| Computer 3840x2160 | 3840 x 2160 | none |  |  |  | computer | computer | computer | computer | computer |

## R1 safe free (family by shape)

| Window | Layout | Scale | Text | Touch | Free W | Free H | Flags |
|---|---|---|---|---|---|---|---|
| iPhone SE 3 / iPhone 8 upright | upright | 0.831 | 10.0 | 39.9 | 43 | 0 | TEXT TOUCH UNDER-APPLE  |
| iPhone SE 3 / iPhone 8 sideways | sideways | 0.865 | 10.4 | 41.5 | 0 | 30 | TEXT TOUCH UNDER-APPLE  |
| iPhone 8 Plus upright | upright | 0.929 | 11.1 | 44.6 | 47 | 0 | TEXT TOUCH  |
| iPhone 13 mini upright | upright | 0.950 | 11.4 | 45.6 | 0 | 60 | TEXT TOUCH  |
| iPhone 16e / 17e upright | upright | 0.992 | 11.9 | 47.6 | 0 | 10 | TEXT TOUCH  |
| iPhone 16e / 17e sideways | sideways | 0.992 | 11.9 | 47.6 | 22 | 0 | TEXT TOUCH  |
| iPhone 16 upright (reference) | upright | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 16 sideways (reference) | sideways | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 17 / 18 Pro upright | upright | 1.025 | 12.3 | 49.2 | 0 | 0 |   |
| iPhone 17 / 18 Pro sideways | sideways | 1.003 | 12.0 | 48.1 | 14 | 0 |   |
| iPhone Air upright | upright | 1.067 | 12.8 | 51.2 | 3 | 0 |   |
| iPhone Air sideways | sideways | 1.057 | 12.7 | 50.7 | 0 | 7 |   |
| iPhone 16 Plus upright | upright | 1.102 | 13.2 | 52.9 | 0 | 2 |   |
| iPhone 17 / 18 Pro Max upright | upright | 1.130 | 13.6 | 54.2 | -0 | 2 |   |
| iPhone 17 / 18 Pro Max sideways | sideways | 1.132 | 13.6 | 54.3 | 1 | 0 |   |
| iPhone 11 / XR upright | upright | 1.058 | 12.7 | 50.8 | -0 | 62 |   |
| iPhone 16, Larger Text zoom, upright | upright | 0.798 | 9.6 | 38.3 | 0 | 57 | TEXT TOUCH UNDER-APPLE  |
| iPhone Duo cover upright | upright | 0.828 | 9.9 | 39.8 | 67 | 0 | TEXT TOUCH UNDER-APPLE  |
| iPhone Duo cover sideways | sideways | 0.787 | 9.4 | 37.8 | 0 | 139 | TEXT TOUCH UNDER-APPLE  |
| iPhone Duo inner upright | upright | 1.100 | 13.2 | 52.8 | 240 | -0 |   |
| iPhone Duo inner sideways | sideways | 1.159 | 13.9 | 55.7 | 0 | 209 |   |
| Android 360x800 upright | upright | 0.909 | 10.9 | 43.6 | 0 | 79 | TEXT TOUCH UNDER-APPLE  |
| Android 360x800 sideways | sideways | 0.908 | 10.9 | 43.6 | 102 | 0 | TEXT TOUCH UNDER-APPLE  |
| Android 360x780 upright | upright | 0.909 | 10.9 | 43.6 | 0 | 21 | TEXT TOUCH UNDER-APPLE  |
| Android 360x780 sideways | sideways | 0.874 | 10.5 | 41.9 | 77 | 0 | TEXT TOUCH UNDER-APPLE  |
| Android 384x832 upright | upright | 0.975 | 11.7 | 46.8 | 0 | 61 | TEXT TOUCH  |
| Android 384x854 upright | upright | 0.975 | 11.7 | 46.8 | 0 | 83 | TEXT TOUCH  |
| Android 393x873 upright | upright | 1.000 | 12.0 | 48.0 | 0 | 83 |   |
| Pixel 8 (412x915) upright | upright | 1.051 | 12.6 | 50.5 | 0 | 42 |   |
| Pixel 8 (412x915) sideways | sideways | 1.006 | 12.1 | 48.3 | 109 | 0 |   |
| Phone 412x915 in 50/50 split, upright | upright | 0.561 | 6.7 | 26.9 | 178 | 0 | TEXT TOUCH UNDER-APPLE  |
| Pixel Fold cover upright | upright | 0.963 | 11.6 | 46.2 | 32 | 0 | TEXT TOUCH  |
| Pixel Fold inner (wide) | sideways | 1.102 | 13.2 | 52.9 | 0 | 247 |   |
| Pixel Fold inner turned (tall) | upright | 1.029 | 12.3 | 49.4 | 297 | 0 |   |
| Pixel 9 Pro Fold cover upright | upright | 1.139 | 13.7 | 54.7 | -0 | 44 |   |
| Pixel 9 Pro Fold inner (tall by 31) | upright | 1.048 | 12.6 | 50.3 | 442 | 0 |   |
| Pixel 9 Pro Fold inner turned | sideways | 1.159 | 13.9 | 55.6 | 0 | 350 |   |
| Galaxy Z Fold7 cover upright | upright | 1.051 | 12.6 | 50.5 | 0 | 131 |   |
| Galaxy Z Fold7 inner (tall) | upright | 1.055 | 12.7 | 50.7 | 337 | 0 |   |
| Galaxy Z Fold7 inner turned | sideways | 1.090 | 13.1 | 52.3 | -0 | 325 |   |
| Galaxy Z Fold8 cover upright | upright | 0.949 | 11.4 | 45.5 | 101 | 0 | TEXT TOUCH  |
| Galaxy Z Fold8 cover sideways | sideways | 0.980 | 11.8 | 47.0 | 0 | 89 | TEXT TOUCH  |
| Galaxy Z Fold8 inner (wide) | sideways | 1.226 | 14.7 | 58.9 | 0 | 230 |   |
| Galaxy Z Fold8 inner turned | upright | 1.187 | 14.2 | 57.0 | 243 | -0 |   |
| Android test fold 1:1 inner | sideways | 1.049 | 12.6 | 50.4 | 0 | 391 |   |
| 1:1 fold in 50/50 split | upright | 1.016 | 12.2 | 48.8 | 2 | 0 |   |
| iPad mini (A17 Pro) sideways | sideways | 1.500 | 18.0 | 72.0 | 0 | 152 |   |
| iPad mini (A17 Pro) upright | upright | 1.425 | 17.1 | 68.4 | 198 | 0 |   |
| iPad 9.7 sideways (reference) | ipad | 1.000 | 16.0 | 48.0 | 0 | 0 |   |
| iPad 9.7 upright | upright | 1.309 | 15.7 | 62.8 | 264 | 0 | TEXT  |
| iPad (A16) / Air 11 sideways | ipad | 1.073 | 17.2 | 51.5 | 83 | 0 |   |
| iPad (A16) / Air 11 upright | upright | 1.487 | 17.8 | 71.4 | 251 | 0 |   |
| iPad Pro 11 (M5) sideways | ipad | 1.093 | 17.5 | 52.5 | 93 | 0 |   |
| iPad Pro 13 (M5) sideways | ipad | 1.351 | 21.6 | 64.8 | 0 | 15 |   |
| iPad Pro 13 (M5) upright | upright | 1.745 | 20.9 | 83.8 | 370 | 0 |   |
| iPad Pro 13 half window (sideways device) | upright | 1.292 | 15.5 | 62.0 | 190 | 0 | TEXT  |
| iPad Pro 13 third window | upright | 1.183 | 14.2 | 56.8 | 0 | 82 | TEXT  |
| iPad Pro 13 two thirds window | upright | 1.292 | 15.5 | 62.0 | 419 | 0 | TEXT  |
| iPad Air 11 half window (sideways device) | upright | 1.012 | 12.1 | 48.6 | 193 | 0 | TEXT  |
| iPad window 500 wide (Apple example least) | upright | 1.012 | 12.1 | 48.6 | 103 | 0 | TEXT  |
| Pixel Tablet sideways | ipad | 1.035 | 16.6 | 49.7 | 221 | -0 |   |
| Pixel Tablet / Galaxy Tab S9 upright | upright | 1.613 | 19.4 | 77.4 | 186 | 0 |   |
| Pixel Tablet 50/50 split (sideways device) | upright | 0.980 | 11.8 | 47.1 | 254 | 0 | TEXT TOUCH  |
| Safari iPhone 16, bars shown | upright | 0.880 | 10.6 | 42.2 | 43 | 0 | TEXT TOUCH UNDER-APPLE  |
| Browser iPhone 15, Playwright viewport | upright | 0.827 | 9.9 | 39.7 | 62 | 0 | TEXT TOUCH UNDER-APPLE  |
| Safari iPhone 16 Pro, toolbar shown | upright | 0.905 | 10.9 | 43.4 | 43 | 0 | TEXT TOUCH UNDER-APPLE  |
| Safari iPhone Duo inner | sideways | 1.252 | 15.0 | 60.1 | 0 | 106 |   |
| Computer 800x600 | computer | 0.417 | 10.8 | 27.9 | 0 | 150 | TEXT  |
| Computer 1024x768 | computer | 0.533 | 13.9 | 35.7 | 0 | 192 | TEXT  |
| Computer 1280x720 | computer | 0.667 | 17.3 | 44.7 | 0 | 0 | TEXT  |
| Steam Deck 1280x800 | computer | 0.667 | 17.3 | 44.7 | 0 | 80 | TEXT  |
| Computer 1366x768 | computer | 0.711 | 18.5 | 47.6 | 1 | 0 | TEXT  |
| Computer 1440x900 | computer | 0.750 | 19.5 | 50.2 | 0 | 90 | TEXT  |
| Computer 1536x864 | computer | 0.800 | 20.8 | 53.6 | 0 | 0 | TEXT  |
| Computer 1280x1200 | computer | 0.667 | 17.3 | 44.7 | 0 | 480 | TEXT  |
| Computer 1920x1080 (reference) | computer | 1.000 | 26.0 | 67.0 | 0 | 0 |   |
| Computer 2560x1440 | computer | 1.333 | 34.7 | 89.3 | 0 | 0 |   |
| Computer 2560x1600 | computer | 1.333 | 34.7 | 89.3 | 0 | 160 |   |
| Computer 3440x1440 | computer | 1.333 | 34.7 | 89.3 | 880 | 0 |   |
| Computer 3840x2160 | computer | 2.000 | 52.0 | 134.0 | 0 | 0 |   |

## R1 full free (family by shape)

| Window | Layout | Scale | Text | Touch | Free W | Free H | Flags |
|---|---|---|---|---|---|---|---|
| iPhone SE 3 / iPhone 8 upright | upright | 0.783 | 9.4 | 37.6 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 3 inside the unsafe band |
| iPhone SE 3 / iPhone 8 sideways | sideways | 0.783 | 9.4 | 37.6 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 5 inside the unsafe band |
| iPhone 8 Plus upright | upright | 0.864 | 10.4 | 41.5 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 2 inside the unsafe band |
| iPhone 13 mini upright | upright | 0.953 | 11.4 | 45.7 |  |  | TEXT TOUCH NOFIT box edge 1 inside the unsafe band |
| iPhone 16e / 17e upright | upright | 0.991 | 11.9 | 47.5 |  |  | TEXT TOUCH  |
| iPhone 16e / 17e sideways | sideways | 0.991 | 11.9 | 47.5 |  |  | TEXT TOUCH  |
| iPhone 16 upright (reference) | upright | 1.000 | 12.0 | 48.0 |  |  |   |
| iPhone 16 sideways (reference) | sideways | 1.000 | 12.0 | 48.0 |  |  |   |
| iPhone 17 / 18 Pro upright | upright | 1.023 | 12.3 | 49.1 |  |  | NOFIT box edge 2 inside the unsafe band |
| iPhone 17 / 18 Pro sideways | sideways | 1.023 | 12.3 | 49.1 |  |  | NOFIT box edge 8 inside the unsafe band |
| iPhone Air upright | upright | 1.069 | 12.8 | 51.3 |  |  | NOFIT box edge 5 inside the unsafe band |
| iPhone Air sideways | sideways | 1.069 | 12.8 | 51.3 |  |  | NOFIT box edge 5 inside the unsafe band |
| iPhone 16 Plus upright | upright | 1.094 | 13.1 | 52.5 |  |  |   |
| iPhone 17 / 18 Pro Max upright | upright | 1.120 | 13.4 | 53.7 |  |  |   |
| iPhone 17 / 18 Pro Max sideways | sideways | 1.120 | 13.4 | 53.7 |  |  |   |
| iPhone 11 / XR upright | upright | 1.052 | 12.6 | 50.5 |  |  |   |
| iPhone 16, Larger Text zoom, upright | upright | 0.814 | 9.8 | 39.1 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 3 inside the unsafe band |
| iPhone Duo cover upright | upright | 0.796 | 9.5 | 38.2 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 71 inside the unsafe band |
| iPhone Duo cover sideways | sideways | 0.796 | 9.5 | 38.2 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 37 inside the unsafe band |
| iPhone Duo inner upright | upright | 1.116 | 13.4 | 53.6 |  |  | NOFIT box edge 16 inside the unsafe band |
| iPhone Duo inner sideways | sideways | 1.116 | 13.4 | 53.6 |  |  | NOFIT box edge 18 inside the unsafe band |
| Android 360x800 upright | upright | 0.916 | 11.0 | 44.0 |  |  | TEXT TOUCH NOFIT box edge 1 inside the unsafe band |
| Android 360x800 sideways | sideways | 0.916 | 11.0 | 44.0 |  |  | TEXT TOUCH NOFIT box edge 2 inside the unsafe band |
| Android 360x780 upright | upright | 0.915 | 11.0 | 43.9 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 1 inside the unsafe band |
| Android 360x780 sideways | sideways | 0.915 | 11.0 | 43.9 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 13 inside the unsafe band |
| Android 384x832 upright | upright | 0.977 | 11.7 | 46.9 |  |  | TEXT TOUCH  |
| Android 384x854 upright | upright | 0.977 | 11.7 | 46.9 |  |  | TEXT TOUCH  |
| Android 393x873 upright | upright | 1.000 | 12.0 | 48.0 |  |  |   |
| Pixel 8 (412x915) upright | upright | 1.047 | 12.6 | 50.3 |  |  |   |
| Pixel 8 (412x915) sideways | sideways | 1.047 | 12.6 | 50.3 |  |  | NOFIT box edge 16 inside the unsafe band |
| Phone 412x915 in 50/50 split, upright | upright | 0.536 | 6.4 | 25.7 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 7 inside the unsafe band |
| Pixel Fold cover upright | upright | 0.935 | 11.2 | 44.9 |  |  | TEXT TOUCH NOFIT box edge 1 inside the unsafe band |
| Pixel Fold inner (wide) | sideways | 0.987 | 11.8 | 47.4 |  |  | TEXT TOUCH NOFIT box edge 16 inside the unsafe band |
| Pixel Fold inner turned (tall) | upright | 0.987 | 11.8 | 47.4 |  |  | TEXT TOUCH  |
| Pixel 9 Pro Fold cover upright | upright | 1.127 | 13.5 | 54.1 |  |  |   |
| Pixel 9 Pro Fold inner (tall by 31) | upright | 1.036 | 12.4 | 49.7 |  |  |   |
| Pixel 9 Pro Fold inner turned | sideways | 1.036 | 12.4 | 49.7 |  |  | NOFIT box edge 43 inside the unsafe band |
| Galaxy Z Fold7 cover upright | upright | 1.047 | 12.6 | 50.3 |  |  |   |
| Galaxy Z Fold7 inner (tall) | upright | 0.977 | 11.7 | 46.9 |  |  | TEXT TOUCH  |
| Galaxy Z Fold7 inner turned | sideways | 0.977 | 11.7 | 46.9 |  |  | TEXT TOUCH NOFIT box edge 1 inside the unsafe band |
| Galaxy Z Fold8 cover upright | upright | 0.881 | 10.6 | 42.3 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 2 inside the unsafe band |
| Galaxy Z Fold8 cover sideways | sideways | 0.881 | 10.6 | 42.3 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 3 inside the unsafe band |
| Galaxy Z Fold8 inner (wide) | sideways | 1.094 | 13.1 | 52.5 |  |  |   |
| Galaxy Z Fold8 inner turned | upright | 1.094 | 13.1 | 52.5 |  |  |   |
| Android test fold 1:1 inner | sideways | 0.941 | 11.3 | 45.2 |  |  | TEXT TOUCH NOFIT box edge 1 inside the unsafe band |
| 1:1 fold in 50/50 split | upright | 0.941 | 11.3 | 45.2 |  |  | TEXT TOUCH NOFIT box edge 1 inside the unsafe band |
| iPad mini (A17 Pro) sideways | sideways | 1.330 | 16.0 | 63.8 |  |  | NOFIT box edge 16 inside the unsafe band |
| iPad mini (A17 Pro) upright | upright | 1.330 | 16.0 | 63.8 |  |  |   |
| iPad 9.7 sideways (reference) | ipad | 1.000 | 16.0 | 48.0 |  |  |   |
| iPad 9.7 upright | upright | 1.202 | 14.4 | 57.7 |  |  | TEXT  |
| iPad (A16) / Air 11 sideways | ipad | 1.068 | 17.1 | 51.2 |  |  |   |
| iPad (A16) / Air 11 upright | upright | 1.385 | 16.6 | 66.5 |  |  |   |
| iPad Pro 11 (M5) sideways | ipad | 1.086 | 17.4 | 52.1 |  |  |   |
| iPad Pro 13 (M5) sideways | ipad | 1.344 | 21.5 | 64.5 |  |  |   |
| iPad Pro 13 (M5) upright | upright | 1.615 | 19.4 | 77.5 |  |  |   |
| iPad Pro 13 half window (sideways device) | upright | 1.211 | 14.5 | 58.1 |  |  | TEXT  |
| iPad Pro 13 third window | upright | 1.168 | 14.0 | 56.1 |  |  | TEXT  |
| iPad Pro 13 two thirds window | upright | 1.211 | 14.5 | 58.1 |  |  | TEXT  |
| iPad Air 11 half window (sideways device) | upright | 0.962 | 11.5 | 46.2 |  |  | TEXT TOUCH NOFIT box edge 1 inside the unsafe band |
| iPad window 500 wide (Apple example least) | upright | 0.962 | 11.5 | 46.2 |  |  | TEXT TOUCH NOFIT box edge 1 inside the unsafe band |
| Pixel Tablet sideways | ipad | 1.042 | 16.7 | 50.0 |  |  | NOFIT box edge 6 inside the unsafe band |
| Pixel Tablet / Galaxy Tab S9 upright | upright | 1.502 | 18.0 | 72.1 |  |  |   |
| Pixel Tablet 50/50 split (sideways device) | upright | 0.939 | 11.3 | 45.1 |  |  | TEXT TOUCH NOFIT box edge 1 inside the unsafe band |
| Safari iPhone 16, bars shown | upright | 0.820 | 9.8 | 39.4 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 3 inside the unsafe band |
| Browser iPhone 15, Playwright viewport | upright | 0.773 | 9.3 | 37.1 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 4 inside the unsafe band |
| Safari iPhone 16 Pro, toolbar shown | upright | 0.843 | 10.1 | 40.5 |  |  | TEXT TOUCH UNDER-APPLE NOFIT box edge 3 inside the unsafe band |
| Safari iPhone Duo inner | sideways | 1.116 | 13.4 | 53.6 |  |  |   |
| Computer 800x600 | computer | 0.417 | 10.8 | 27.9 |  |  | TEXT  |
| Computer 1024x768 | computer | 0.533 | 13.9 | 35.7 |  |  | TEXT  |
| Computer 1280x720 | computer | 0.667 | 17.3 | 44.7 |  |  | TEXT  |
| Steam Deck 1280x800 | computer | 0.667 | 17.3 | 44.7 |  |  | TEXT  |
| Computer 1366x768 | computer | 0.711 | 18.5 | 47.6 |  |  | TEXT  |
| Computer 1440x900 | computer | 0.750 | 19.5 | 50.2 |  |  | TEXT  |
| Computer 1536x864 | computer | 0.800 | 20.8 | 53.6 |  |  | TEXT  |
| Computer 1280x1200 | computer | 0.667 | 17.3 | 44.7 |  |  | TEXT  |
| Computer 1920x1080 (reference) | computer | 1.000 | 26.0 | 67.0 |  |  |   |
| Computer 2560x1440 | computer | 1.333 | 34.7 | 89.3 |  |  |   |
| Computer 2560x1600 | computer | 1.333 | 34.7 | 89.3 |  |  |   |
| Computer 3440x1440 | computer | 1.333 | 34.7 | 89.3 |  |  |   |
| Computer 3840x2160 | computer | 2.000 | 52.0 | 134.0 |  |  |   |

## R1 safe cap 1 on phones (family by shape)

| Window | Layout | Scale | Text | Touch | Free W | Free H | Flags |
|---|---|---|---|---|---|---|---|
| iPhone SE 3 / iPhone 8 upright | upright | 0.831 | 10.0 | 39.9 | 43 | 0 | TEXT TOUCH UNDER-APPLE  |
| iPhone SE 3 / iPhone 8 sideways | sideways | 0.865 | 10.4 | 41.5 | 0 | 30 | TEXT TOUCH UNDER-APPLE  |
| iPhone 8 Plus upright | upright | 0.929 | 11.1 | 44.6 | 47 | 0 | TEXT TOUCH  |
| iPhone 13 mini upright | upright | 0.950 | 11.4 | 45.6 | 0 | 60 | TEXT TOUCH  |
| iPhone 16e / 17e upright | upright | 0.992 | 11.9 | 47.6 | 0 | 10 | TEXT TOUCH  |
| iPhone 16e / 17e sideways | sideways | 0.992 | 11.9 | 47.6 | 22 | 0 | TEXT TOUCH  |
| iPhone 16 upright (reference) | upright | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 16 sideways (reference) | sideways | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 17 / 18 Pro upright | upright | 1.000 | 12.0 | 48.0 | 9 | 19 |   |
| iPhone 17 / 18 Pro sideways | sideways | 1.000 | 12.0 | 48.0 | 16 | 1 |   |
| iPhone Air upright | upright | 1.000 | 12.0 | 48.0 | 27 | 51 |   |
| iPhone Air sideways | sideways | 1.000 | 12.0 | 48.0 | 42 | 27 |   |
| iPhone 16 Plus upright | upright | 1.000 | 12.0 | 48.0 | 37 | 80 |   |
| iPhone 17 / 18 Pro Max upright | upright | 1.000 | 12.0 | 48.0 | 47 | 101 |   |
| iPhone 17 / 18 Pro Max sideways | sideways | 1.000 | 12.0 | 48.0 | 98 | 47 |   |
| iPhone 11 / XR upright | upright | 1.000 | 12.0 | 48.0 | 21 | 106 |   |
| iPhone 16, Larger Text zoom, upright | upright | 0.798 | 9.6 | 38.3 | 0 | 57 | TEXT TOUCH UNDER-APPLE  |
| iPhone Duo cover upright | upright | 0.828 | 9.9 | 39.8 | 67 | 0 | TEXT TOUCH UNDER-APPLE  |
| iPhone Duo cover sideways | sideways | 0.787 | 9.4 | 37.8 | 0 | 139 | TEXT TOUCH UNDER-APPLE  |
| iPhone Duo inner upright | upright | 1.000 | 12.0 | 48.0 | 276 | 76 |   |
| iPhone Duo inner sideways | sideways | 1.000 | 12.0 | 48.0 | 117 | 266 |   |
| Android 360x800 upright | upright | 0.909 | 10.9 | 43.6 | 0 | 79 | TEXT TOUCH UNDER-APPLE  |
| Android 360x800 sideways | sideways | 0.908 | 10.9 | 43.6 | 102 | 0 | TEXT TOUCH UNDER-APPLE  |
| Android 360x780 upright | upright | 0.909 | 10.9 | 43.6 | 0 | 21 | TEXT TOUCH UNDER-APPLE  |
| Android 360x780 sideways | sideways | 0.874 | 10.5 | 41.9 | 77 | 0 | TEXT TOUCH UNDER-APPLE  |
| Android 384x832 upright | upright | 0.975 | 11.7 | 46.8 | 0 | 61 | TEXT TOUCH  |
| Android 384x854 upright | upright | 0.975 | 11.7 | 46.8 | 0 | 83 | TEXT TOUCH  |
| Android 393x873 upright | upright | 1.000 | 12.0 | 48.0 | 0 | 83 |   |
| Pixel 8 (412x915) upright | upright | 1.000 | 12.0 | 48.0 | 18 | 81 |   |
| Pixel 8 (412x915) sideways | sideways | 1.000 | 12.0 | 48.0 | 114 | 2 |   |
| Phone 412x915 in 50/50 split, upright | upright | 0.561 | 6.7 | 26.9 | 178 | 0 | TEXT TOUCH UNDER-APPLE  |
| Pixel Fold cover upright | upright | 0.963 | 11.6 | 46.2 | 32 | 0 | TEXT TOUCH  |
| Pixel Fold inner (wide) | sideways | 1.000 | 12.0 | 48.0 | 75 | 284 |   |
| Pixel Fold inner turned (tall) | upright | 1.000 | 12.0 | 48.0 | 308 | 22 |   |
| Pixel 9 Pro Fold cover upright | upright | 1.000 | 12.0 | 48.0 | 50 | 149 |   |
| Pixel 9 Pro Fold inner (tall by 31) | upright | 1.000 | 12.0 | 48.0 | 459 | 36 |   |
| Pixel 9 Pro Fold inner turned | sideways | 1.000 | 12.0 | 48.0 | 117 | 407 |   |
| Galaxy Z Fold7 cover upright | upright | 1.000 | 12.0 | 48.0 | 18 | 170 |   |
| Galaxy Z Fold7 inner (tall) | upright | 1.000 | 12.0 | 48.0 | 357 | 42 |   |
| Galaxy Z Fold7 inner turned | sideways | 1.000 | 12.0 | 48.0 | 66 | 357 |   |
| Galaxy Z Fold8 cover upright | upright | 0.949 | 11.4 | 45.5 | 101 | 0 | TEXT TOUCH  |
| Galaxy Z Fold8 cover sideways | sideways | 0.980 | 11.8 | 47.0 | 0 | 89 | TEXT TOUCH  |
| Galaxy Z Fold8 inner (wide) | sideways | 1.000 | 12.0 | 48.0 | 166 | 311 |   |
| Galaxy Z Fold8 inner turned | upright | 1.000 | 12.0 | 48.0 | 311 | 142 |   |
| Android test fold 1:1 inner | sideways | 1.000 | 12.0 | 48.0 | 36 | 409 |   |
| 1:1 fold in 50/50 split | upright | 1.000 | 12.0 | 48.0 | 8 | 12 |   |
| iPad mini (A17 Pro) sideways | sideways | 1.000 | 12.0 | 48.0 | 367 | 331 | TEXT  |
| iPad mini (A17 Pro) upright | upright | 1.000 | 12.0 | 48.0 | 351 | 322 | TEXT  |
| iPad 9.7 sideways (reference) | ipad | 1.000 | 16.0 | 48.0 | 0 | 0 |   |
| iPad 9.7 upright | upright | 1.000 | 12.0 | 48.0 | 375 | 234 | TEXT  |
| iPad (A16) / Air 11 sideways | ipad | 1.073 | 17.2 | 51.5 | 83 | 0 |   |
| iPad (A16) / Air 11 upright | upright | 1.000 | 12.0 | 48.0 | 427 | 369 | TEXT  |
| iPad Pro 11 (M5) sideways | ipad | 1.093 | 17.5 | 52.5 | 93 | 0 |   |
| iPad Pro 13 (M5) sideways | ipad | 1.351 | 21.6 | 64.8 | 0 | 15 |   |
| iPad Pro 13 (M5) upright | upright | 1.000 | 12.0 | 48.0 | 639 | 565 | TEXT  |
| iPad Pro 13 half window (sideways device) | upright | 1.000 | 12.0 | 48.0 | 295 | 221 | TEXT  |
| iPad Pro 13 third window | upright | 1.000 | 12.0 | 48.0 | 66 | 221 | TEXT  |
| iPad Pro 13 two thirds window | upright | 1.000 | 12.0 | 48.0 | 524 | 221 | TEXT  |
| iPad Air 11 half window (sideways device) | upright | 1.000 | 12.0 | 48.0 | 197 | 9 | TEXT  |
| iPad window 500 wide (Apple example least) | upright | 1.000 | 12.0 | 48.0 | 107 | 9 | TEXT  |
| Pixel Tablet sideways | ipad | 1.035 | 16.6 | 49.7 | 221 | -0 |   |
| Pixel Tablet / Galaxy Tab S9 upright | upright | 1.000 | 12.0 | 48.0 | 407 | 465 | TEXT  |
| Pixel Tablet 50/50 split (sideways device) | upright | 0.980 | 11.8 | 47.1 | 254 | 0 | TEXT TOUCH  |
| Safari iPhone 16, bars shown | upright | 0.880 | 10.6 | 42.2 | 43 | 0 | TEXT TOUCH UNDER-APPLE  |
| Browser iPhone 15, Playwright viewport | upright | 0.827 | 9.9 | 39.7 | 62 | 0 | TEXT TOUCH UNDER-APPLE  |
| Safari iPhone 16 Pro, toolbar shown | upright | 0.905 | 10.9 | 43.4 | 43 | 0 | TEXT TOUCH UNDER-APPLE  |
| Safari iPhone Duo inner | sideways | 1.000 | 12.0 | 48.0 | 185 | 196 |   |
| Computer 800x600 | computer | 0.417 | 10.8 | 27.9 | 0 | 150 | TEXT  |
| Computer 1024x768 | computer | 0.533 | 13.9 | 35.7 | 0 | 192 | TEXT  |
| Computer 1280x720 | computer | 0.667 | 17.3 | 44.7 | 0 | 0 | TEXT  |
| Steam Deck 1280x800 | computer | 0.667 | 17.3 | 44.7 | 0 | 80 | TEXT  |
| Computer 1366x768 | computer | 0.711 | 18.5 | 47.6 | 1 | 0 | TEXT  |
| Computer 1440x900 | computer | 0.750 | 19.5 | 50.2 | 0 | 90 | TEXT  |
| Computer 1536x864 | computer | 0.800 | 20.8 | 53.6 | 0 | 0 | TEXT  |
| Computer 1280x1200 | computer | 0.667 | 17.3 | 44.7 | 0 | 480 | TEXT  |
| Computer 1920x1080 (reference) | computer | 1.000 | 26.0 | 67.0 | 0 | 0 |   |
| Computer 2560x1440 | computer | 1.333 | 34.7 | 89.3 | 0 | 0 |   |
| Computer 2560x1600 | computer | 1.333 | 34.7 | 89.3 | 0 | 160 |   |
| Computer 3440x1440 | computer | 1.333 | 34.7 | 89.3 | 880 | 0 |   |
| Computer 3840x2160 | computer | 2.000 | 52.0 | 134.0 | 0 | 0 |   |

## R1 safe least and most (family by shape)

| Window | Layout | Scale | Text | Touch | Free W | Free H | Flags |
|---|---|---|---|---|---|---|---|
| iPhone SE 3 / iPhone 8 upright | upright | 0.900 | 10.8 | 43.2 | 18 | -52 | TEXT TOUCH UNDER-APPLE NOFIT UNDER-LEAST  |
| iPhone SE 3 / iPhone 8 sideways | sideways | 0.900 | 10.8 | 43.2 | -26 | 18 | TEXT TOUCH UNDER-APPLE NOFIT UNDER-LEAST  |
| iPhone 8 Plus upright | upright | 0.929 | 11.1 | 44.6 | 47 | 0 | TEXT TOUCH  |
| iPhone 13 mini upright | upright | 0.950 | 11.4 | 45.6 | 0 | 60 | TEXT TOUCH  |
| iPhone 16e / 17e upright | upright | 0.992 | 11.9 | 47.6 | 0 | 10 | TEXT TOUCH  |
| iPhone 16e / 17e sideways | sideways | 0.992 | 11.9 | 47.6 | 22 | 0 | TEXT TOUCH  |
| iPhone 16 upright (reference) | upright | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 16 sideways (reference) | sideways | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 17 / 18 Pro upright | upright | 1.025 | 12.3 | 49.2 | 0 | 0 |   |
| iPhone 17 / 18 Pro sideways | sideways | 1.003 | 12.0 | 48.1 | 14 | 0 |   |
| iPhone Air upright | upright | 1.067 | 12.8 | 51.2 | 3 | 0 |   |
| iPhone Air sideways | sideways | 1.057 | 12.7 | 50.7 | 0 | 7 |   |
| iPhone 16 Plus upright | upright | 1.102 | 13.2 | 52.9 | 0 | 2 |   |
| iPhone 17 / 18 Pro Max upright | upright | 1.130 | 13.6 | 54.2 | -0 | 2 |   |
| iPhone 17 / 18 Pro Max sideways | sideways | 1.132 | 13.6 | 54.3 | 1 | 0 |   |
| iPhone 11 / XR upright | upright | 1.058 | 12.7 | 50.8 | -0 | 62 |   |
| iPhone 16, Larger Text zoom, upright | upright | 0.900 | 10.8 | 43.2 | -37 | -20 | TEXT TOUCH UNDER-APPLE NOFIT UNDER-LEAST  |
| iPhone Duo cover upright | upright | 0.900 | 10.8 | 43.2 | 41 | -54 | TEXT TOUCH UNDER-APPLE NOFIT UNDER-LEAST  |
| iPhone Duo cover sideways | sideways | 0.900 | 10.8 | 43.2 | -83 | 99 | TEXT TOUCH UNDER-APPLE NOFIT UNDER-LEAST  |
| iPhone Duo inner upright | upright | 1.100 | 13.2 | 52.8 | 240 | -0 |   |
| iPhone Duo inner sideways | sideways | 1.159 | 13.9 | 55.7 | 0 | 209 |   |
| Android 360x800 upright | upright | 0.909 | 10.9 | 43.6 | 0 | 79 | TEXT TOUCH UNDER-APPLE  |
| Android 360x800 sideways | sideways | 0.908 | 10.9 | 43.6 | 102 | 0 | TEXT TOUCH UNDER-APPLE  |
| Android 360x780 upright | upright | 0.909 | 10.9 | 43.6 | 0 | 21 | TEXT TOUCH UNDER-APPLE  |
| Android 360x780 sideways | sideways | 0.900 | 10.8 | 43.2 | 58 | -9 | TEXT TOUCH UNDER-APPLE NOFIT UNDER-LEAST  |
| Android 384x832 upright | upright | 0.975 | 11.7 | 46.8 | 0 | 61 | TEXT TOUCH  |
| Android 384x854 upright | upright | 0.975 | 11.7 | 46.8 | 0 | 83 | TEXT TOUCH  |
| Android 393x873 upright | upright | 1.000 | 12.0 | 48.0 | 0 | 83 |   |
| Pixel 8 (412x915) upright | upright | 1.051 | 12.6 | 50.5 | 0 | 42 |   |
| Pixel 8 (412x915) sideways | sideways | 1.006 | 12.1 | 48.3 | 109 | 0 |   |
| Phone 412x915 in 50/50 split, upright | upright | 0.900 | 10.8 | 43.2 | 55 | -257 | TEXT TOUCH UNDER-APPLE NOFIT UNDER-LEAST  |
| Pixel Fold cover upright | upright | 0.963 | 11.6 | 46.2 | 32 | 0 | TEXT TOUCH  |
| Pixel Fold inner (wide) | sideways | 1.102 | 13.2 | 52.9 | 0 | 247 |   |
| Pixel Fold inner turned (tall) | upright | 1.029 | 12.3 | 49.4 | 297 | 0 |   |
| Pixel 9 Pro Fold cover upright | upright | 1.139 | 13.7 | 54.7 | -0 | 44 |   |
| Pixel 9 Pro Fold inner (tall by 31) | upright | 1.048 | 12.6 | 50.3 | 442 | 0 |   |
| Pixel 9 Pro Fold inner turned | sideways | 1.159 | 13.9 | 55.6 | 0 | 350 |   |
| Galaxy Z Fold7 cover upright | upright | 1.051 | 12.6 | 50.5 | 0 | 131 |   |
| Galaxy Z Fold7 inner (tall) | upright | 1.055 | 12.7 | 50.7 | 337 | 0 |   |
| Galaxy Z Fold7 inner turned | sideways | 1.090 | 13.1 | 52.3 | -0 | 325 |   |
| Galaxy Z Fold8 cover upright | upright | 0.949 | 11.4 | 45.5 | 101 | 0 | TEXT TOUCH  |
| Galaxy Z Fold8 cover sideways | sideways | 0.980 | 11.8 | 47.0 | 0 | 89 | TEXT TOUCH  |
| Galaxy Z Fold8 inner (wide) | sideways | 1.226 | 14.7 | 58.9 | 0 | 230 |   |
| Galaxy Z Fold8 inner turned | upright | 1.187 | 14.2 | 57.0 | 243 | -0 |   |
| Android test fold 1:1 inner | sideways | 1.049 | 12.6 | 50.4 | 0 | 391 |   |
| 1:1 fold in 50/50 split | upright | 1.016 | 12.2 | 48.8 | 2 | 0 |   |
| iPad mini (A17 Pro) sideways | sideways | 1.500 | 18.0 | 72.0 | 0 | 152 |   |
| iPad mini (A17 Pro) upright | upright | 1.425 | 17.1 | 68.4 | 198 | 0 |   |
| iPad 9.7 sideways (reference) | ipad | 1.000 | 16.0 | 48.0 | 0 | 0 |   |
| iPad 9.7 upright | upright | 1.309 | 15.7 | 62.8 | 264 | 0 | TEXT  |
| iPad (A16) / Air 11 sideways | ipad | 1.073 | 17.2 | 51.5 | 83 | 0 |   |
| iPad (A16) / Air 11 upright | upright | 1.487 | 17.8 | 71.4 | 251 | 0 |   |
| iPad Pro 11 (M5) sideways | ipad | 1.093 | 17.5 | 52.5 | 93 | 0 |   |
| iPad Pro 13 (M5) sideways | ipad | 1.351 | 21.6 | 64.8 | 0 | 15 |   |
| iPad Pro 13 (M5) upright | upright | 1.745 | 20.9 | 83.8 | 370 | 0 |   |
| iPad Pro 13 half window (sideways device) | upright | 1.292 | 15.5 | 62.0 | 190 | 0 | TEXT  |
| iPad Pro 13 third window | upright | 1.183 | 14.2 | 56.8 | 0 | 82 | TEXT  |
| iPad Pro 13 two thirds window | upright | 1.292 | 15.5 | 62.0 | 419 | 0 | TEXT  |
| iPad Air 11 half window (sideways device) | upright | 1.012 | 12.1 | 48.6 | 193 | 0 | TEXT  |
| iPad window 500 wide (Apple example least) | upright | 1.012 | 12.1 | 48.6 | 103 | 0 | TEXT  |
| Pixel Tablet sideways | ipad | 1.035 | 16.6 | 49.7 | 221 | -0 |   |
| Pixel Tablet / Galaxy Tab S9 upright | upright | 1.613 | 19.4 | 77.4 | 186 | 0 |   |
| Pixel Tablet 50/50 split (sideways device) | upright | 0.980 | 11.8 | 47.1 | 254 | 0 | TEXT TOUCH  |
| Safari iPhone 16, bars shown | upright | 0.900 | 10.8 | 43.2 | 36 | -15 | TEXT TOUCH UNDER-APPLE NOFIT UNDER-LEAST  |
| Browser iPhone 15, Playwright viewport | upright | 0.900 | 10.8 | 43.2 | 36 | -55 | TEXT TOUCH UNDER-APPLE NOFIT UNDER-LEAST  |
| Safari iPhone 16 Pro, toolbar shown | upright | 0.905 | 10.9 | 43.4 | 43 | 0 | TEXT TOUCH UNDER-APPLE  |
| Safari iPhone Duo inner | sideways | 1.252 | 15.0 | 60.1 | 0 | 106 |   |
| Computer 800x600 | computer | 0.500 | 13.0 | 33.5 | -160 | 60 | TEXT NOFIT UNDER-LEAST  |
| Computer 1024x768 | computer | 0.533 | 13.9 | 35.7 | 0 | 192 | TEXT  |
| Computer 1280x720 | computer | 0.667 | 17.3 | 44.7 | 0 | 0 | TEXT  |
| Steam Deck 1280x800 | computer | 0.667 | 17.3 | 44.7 | 0 | 80 | TEXT  |
| Computer 1366x768 | computer | 0.711 | 18.5 | 47.6 | 1 | 0 | TEXT  |
| Computer 1440x900 | computer | 0.750 | 19.5 | 50.2 | 0 | 90 | TEXT  |
| Computer 1536x864 | computer | 0.800 | 20.8 | 53.6 | 0 | 0 | TEXT  |
| Computer 1280x1200 | computer | 0.667 | 17.3 | 44.7 | 0 | 480 | TEXT  |
| Computer 1920x1080 (reference) | computer | 1.000 | 26.0 | 67.0 | 0 | 0 |   |
| Computer 2560x1440 | computer | 1.333 | 34.7 | 89.3 | 0 | 0 |   |
| Computer 2560x1600 | computer | 1.333 | 34.7 | 89.3 | 0 | 160 |   |
| Computer 3440x1440 | computer | 1.333 | 34.7 | 89.3 | 880 | 0 |   |
| Computer 3840x2160 | computer | 2.000 | 52.0 | 134.0 | 0 | 0 |   |

## R2 fixed sizes (family by shape)

| Window | Layout | Scale | Text | Touch | Free W | Free H | Flags |
|---|---|---|---|---|---|---|---|
| iPhone SE 3 / iPhone 8 upright | upright | 1.000 | 12.0 | 48.0 | -18 | -128 | NOFIT  |
| iPhone SE 3 / iPhone 8 sideways | sideways | 1.000 | 12.0 | 48.0 | -99 | -18 | NOFIT  |
| iPhone 8 Plus upright | upright | 1.000 | 12.0 | 48.0 | 21 | -54 | NOFIT  |
| iPhone 13 mini upright | upright | 1.000 | 12.0 | 48.0 | -18 | 22 | NOFIT  |
| iPhone 16e / 17e upright | upright | 1.000 | 12.0 | 48.0 | -3 | 4 | NOFIT  |
| iPhone 16e / 17e sideways | sideways | 1.000 | 12.0 | 48.0 | 16 | -3 | NOFIT  |
| iPhone 16 upright (reference) | upright | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 16 sideways (reference) | sideways | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 17 / 18 Pro upright | upright | 1.000 | 12.0 | 48.0 | 9 | 19 |   |
| iPhone 17 / 18 Pro sideways | sideways | 1.000 | 12.0 | 48.0 | 16 | 1 |   |
| iPhone Air upright | upright | 1.000 | 12.0 | 48.0 | 27 | 51 |   |
| iPhone Air sideways | sideways | 1.000 | 12.0 | 48.0 | 42 | 27 |   |
| iPhone 16 Plus upright | upright | 1.000 | 12.0 | 48.0 | 37 | 80 |   |
| iPhone 17 / 18 Pro Max upright | upright | 1.000 | 12.0 | 48.0 | 47 | 101 |   |
| iPhone 17 / 18 Pro Max sideways | sideways | 1.000 | 12.0 | 48.0 | 98 | 47 |   |
| iPhone 11 / XR upright | upright | 1.000 | 12.0 | 48.0 | 21 | 106 |   |
| iPhone 16, Larger Text zoom, upright | upright | 1.000 | 12.0 | 48.0 | -73 | -96 | NOFIT  |
| iPhone Duo cover upright | upright | 1.000 | 12.0 | 48.0 | 5 | -130 | NOFIT  |
| iPhone Duo cover sideways | sideways | 1.000 | 12.0 | 48.0 | -156 | 63 | NOFIT  |
| iPhone Duo inner upright | upright | 1.000 | 12.0 | 48.0 | 276 | 76 |   |
| iPhone Duo inner sideways | sideways | 1.000 | 12.0 | 48.0 | 117 | 266 |   |
| Android 360x800 upright | upright | 1.000 | 12.0 | 48.0 | -33 | 10 | NOFIT  |
| Android 360x800 sideways | sideways | 1.000 | 12.0 | 48.0 | 34 | -33 | NOFIT  |
| Android 360x780 upright | upright | 1.000 | 12.0 | 48.0 | -33 | -48 | NOFIT  |
| Android 360x780 sideways | sideways | 1.000 | 12.0 | 48.0 | -15 | -45 | NOFIT  |
| Android 384x832 upright | upright | 1.000 | 12.0 | 48.0 | -9 | 42 | NOFIT  |
| Android 384x854 upright | upright | 1.000 | 12.0 | 48.0 | -9 | 64 | NOFIT  |
| Android 393x873 upright | upright | 1.000 | 12.0 | 48.0 | 0 | 83 |   |
| Pixel 8 (412x915) upright | upright | 1.000 | 12.0 | 48.0 | 18 | 81 |   |
| Pixel 8 (412x915) sideways | sideways | 1.000 | 12.0 | 48.0 | 114 | 2 |   |
| Phone 412x915 in 50/50 split, upright | upright | 1.000 | 12.0 | 48.0 | 19 | -333 | NOFIT  |
| Pixel Fold cover upright | upright | 1.000 | 12.0 | 48.0 | 18 | -28 | NOFIT  |
| Pixel Fold inner (wide) | sideways | 1.000 | 12.0 | 48.0 | 75 | 284 |   |
| Pixel Fold inner turned (tall) | upright | 1.000 | 12.0 | 48.0 | 308 | 22 |   |
| Pixel 9 Pro Fold cover upright | upright | 1.000 | 12.0 | 48.0 | 50 | 149 |   |
| Pixel 9 Pro Fold inner (tall by 31) | upright | 1.000 | 12.0 | 48.0 | 459 | 36 |   |
| Pixel 9 Pro Fold inner turned | sideways | 1.000 | 12.0 | 48.0 | 117 | 407 |   |
| Galaxy Z Fold7 cover upright | upright | 1.000 | 12.0 | 48.0 | 18 | 170 |   |
| Galaxy Z Fold7 inner (tall) | upright | 1.000 | 12.0 | 48.0 | 357 | 42 |   |
| Galaxy Z Fold7 inner turned | sideways | 1.000 | 12.0 | 48.0 | 66 | 357 |   |
| Galaxy Z Fold8 cover upright | upright | 1.000 | 12.0 | 48.0 | 82 | -39 | NOFIT  |
| Galaxy Z Fold8 cover sideways | sideways | 1.000 | 12.0 | 48.0 | -15 | 82 | NOFIT  |
| Galaxy Z Fold8 inner (wide) | sideways | 1.000 | 12.0 | 48.0 | 166 | 311 |   |
| Galaxy Z Fold8 inner turned | upright | 1.000 | 12.0 | 48.0 | 311 | 142 |   |
| Android test fold 1:1 inner | sideways | 1.000 | 12.0 | 48.0 | 36 | 409 |   |
| 1:1 fold in 50/50 split | upright | 1.000 | 12.0 | 48.0 | 8 | 12 |   |
| iPad mini (A17 Pro) sideways | sideways | 1.000 | 12.0 | 48.0 | 367 | 331 | TEXT  |
| iPad mini (A17 Pro) upright | upright | 1.000 | 12.0 | 48.0 | 351 | 322 | TEXT  |
| iPad 9.7 sideways (reference) | ipad | 1.000 | 16.0 | 48.0 | 0 | 0 |   |
| iPad 9.7 upright | upright | 1.000 | 12.0 | 48.0 | 375 | 234 | TEXT  |
| iPad (A16) / Air 11 sideways | ipad | 1.000 | 16.0 | 48.0 | 156 | 52 |   |
| iPad (A16) / Air 11 upright | upright | 1.000 | 12.0 | 48.0 | 427 | 369 | TEXT  |
| iPad Pro 11 (M5) sideways | ipad | 1.000 | 16.0 | 48.0 | 186 | 66 |   |
| iPad Pro 13 (M5) sideways | ipad | 1.000 | 16.0 | 48.0 | 352 | 264 |   |
| iPad Pro 13 (M5) upright | upright | 1.000 | 12.0 | 48.0 | 639 | 565 | TEXT  |
| iPad Pro 13 half window (sideways device) | upright | 1.000 | 12.0 | 48.0 | 295 | 221 | TEXT  |
| iPad Pro 13 third window | upright | 1.000 | 12.0 | 48.0 | 66 | 221 | TEXT  |
| iPad Pro 13 two thirds window | upright | 1.000 | 12.0 | 48.0 | 524 | 221 | TEXT  |
| iPad Air 11 half window (sideways device) | upright | 1.000 | 12.0 | 48.0 | 197 | 9 | TEXT  |
| iPad window 500 wide (Apple example least) | upright | 1.000 | 12.0 | 48.0 | 107 | 9 | TEXT  |
| Pixel Tablet sideways | ipad | 1.000 | 16.0 | 48.0 | 256 | 25 |   |
| Pixel Tablet / Galaxy Tab S9 upright | upright | 1.000 | 12.0 | 48.0 | 407 | 465 | TEXT  |
| Pixel Tablet 50/50 split (sideways device) | upright | 1.000 | 12.0 | 48.0 | 247 | -15 | TEXT NOFIT  |
| Safari iPhone 16, bars shown | upright | 1.000 | 12.0 | 48.0 | 0 | -91 | NOFIT  |
| Browser iPhone 15, Playwright viewport | upright | 1.000 | 12.0 | 48.0 | 0 | -131 | NOFIT  |
| Safari iPhone 16 Pro, toolbar shown | upright | 1.000 | 12.0 | 48.0 | 9 | -72 | NOFIT  |
| Safari iPhone Duo inner | sideways | 1.000 | 12.0 | 48.0 | 185 | 196 |   |
| Computer 800x600 | computer | 1.000 | 26.0 | 67.0 | -1120 | -480 | NOFIT  |
| Computer 1024x768 | computer | 1.000 | 26.0 | 67.0 | -896 | -312 | NOFIT  |
| Computer 1280x720 | computer | 1.000 | 26.0 | 67.0 | -640 | -360 | NOFIT  |
| Steam Deck 1280x800 | computer | 1.000 | 26.0 | 67.0 | -640 | -280 | NOFIT  |
| Computer 1366x768 | computer | 1.000 | 26.0 | 67.0 | -554 | -312 | NOFIT  |
| Computer 1440x900 | computer | 1.000 | 26.0 | 67.0 | -480 | -180 | NOFIT  |
| Computer 1536x864 | computer | 1.000 | 26.0 | 67.0 | -384 | -216 | NOFIT  |
| Computer 1280x1200 | computer | 1.000 | 26.0 | 67.0 | -640 | 120 | NOFIT  |
| Computer 1920x1080 (reference) | computer | 1.000 | 26.0 | 67.0 | 0 | 0 |   |
| Computer 2560x1440 | computer | 1.000 | 26.0 | 67.0 | 640 | 360 |   |
| Computer 2560x1600 | computer | 1.000 | 26.0 | 67.0 | 640 | 520 |   |
| Computer 3440x1440 | computer | 1.000 | 26.0 | 67.0 | 1520 | 360 |   |
| Computer 3840x2160 | computer | 1.000 | 26.0 | 67.0 | 1920 | 1080 |   |

## R3 mixed (family by shape)

| Window | Layout | Scale | Text | Touch | Free W | Free H | Flags |
|---|---|---|---|---|---|---|---|
| iPhone SE 3 / iPhone 8 upright | upright | 1.000 | 12.0 | 48.0 | -2 | -128 | NOFIT  |
| iPhone SE 3 / iPhone 8 sideways | sideways | 1.000 | 12.0 | 48.0 | -99 | -18 | NOFIT  |
| iPhone 8 Plus upright | upright | 1.000 | 12.0 | 48.0 | 21 | -54 | NOFIT  |
| iPhone 13 mini upright | upright | 1.000 | 12.0 | 48.0 | -2 | 22 | NOFIT  |
| iPhone 16e / 17e upright | upright | 1.000 | 12.0 | 48.0 | 0 | 4 |   |
| iPhone 16e / 17e sideways | sideways | 1.000 | 12.0 | 48.0 | 16 | -3 | NOFIT  |
| iPhone 16 upright (reference) | upright | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 16 sideways (reference) | sideways | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 17 / 18 Pro upright | upright | 1.000 | 12.0 | 48.0 | 9 | 19 |   |
| iPhone 17 / 18 Pro sideways | sideways | 1.000 | 12.0 | 48.0 | 16 | 1 |   |
| iPhone Air upright | upright | 1.000 | 12.0 | 48.0 | 27 | 51 |   |
| iPhone Air sideways | sideways | 1.000 | 12.0 | 48.0 | 42 | 27 |   |
| iPhone 16 Plus upright | upright | 1.000 | 12.0 | 48.0 | 37 | 80 |   |
| iPhone 17 / 18 Pro Max upright | upright | 1.000 | 12.0 | 48.0 | 47 | 101 |   |
| iPhone 17 / 18 Pro Max sideways | sideways | 1.000 | 12.0 | 48.0 | 98 | 47 |   |
| iPhone 11 / XR upright | upright | 1.000 | 12.0 | 48.0 | 21 | 106 |   |
| iPhone 16, Larger Text zoom, upright | upright | 1.000 | 12.0 | 48.0 | -57 | -96 | NOFIT  |
| iPhone Duo cover upright | upright | 1.000 | 12.0 | 48.0 | 5 | -130 | NOFIT  |
| iPhone Duo cover sideways | sideways | 1.000 | 12.0 | 48.0 | -156 | 63 | NOFIT  |
| iPhone Duo inner upright | upright | 1.000 | 12.0 | 48.0 | 276 | 76 |   |
| iPhone Duo inner sideways | sideways | 1.000 | 12.0 | 48.0 | 117 | 266 |   |
| Android 360x800 upright | upright | 1.000 | 12.0 | 48.0 | -17 | 10 | NOFIT  |
| Android 360x800 sideways | sideways | 1.000 | 12.0 | 48.0 | 34 | -33 | NOFIT  |
| Android 360x780 upright | upright | 1.000 | 12.0 | 48.0 | -17 | -48 | NOFIT  |
| Android 360x780 sideways | sideways | 1.000 | 12.0 | 48.0 | -15 | -45 | NOFIT  |
| Android 384x832 upright | upright | 1.000 | 12.0 | 48.0 | 0 | 42 |   |
| Android 384x854 upright | upright | 1.000 | 12.0 | 48.0 | 0 | 64 |   |
| Android 393x873 upright | upright | 1.000 | 12.0 | 48.0 | 0 | 83 |   |
| Pixel 8 (412x915) upright | upright | 1.000 | 12.0 | 48.0 | 18 | 81 |   |
| Pixel 8 (412x915) sideways | sideways | 1.000 | 12.0 | 48.0 | 114 | 2 |   |
| Phone 412x915 in 50/50 split, upright | upright | 1.000 | 12.0 | 48.0 | 19 | -333 | NOFIT  |
| Pixel Fold cover upright | upright | 1.000 | 12.0 | 48.0 | 18 | -28 | NOFIT  |
| Pixel Fold inner (wide) | sideways | 1.000 | 12.0 | 48.0 | 75 | 284 |   |
| Pixel Fold inner turned (tall) | upright | 1.000 | 12.0 | 48.0 | 308 | 22 |   |
| Pixel 9 Pro Fold cover upright | upright | 1.000 | 12.0 | 48.0 | 50 | 149 |   |
| Pixel 9 Pro Fold inner (tall by 31) | upright | 1.000 | 12.0 | 48.0 | 459 | 36 |   |
| Pixel 9 Pro Fold inner turned | sideways | 1.000 | 12.0 | 48.0 | 117 | 407 |   |
| Galaxy Z Fold7 cover upright | upright | 1.000 | 12.0 | 48.0 | 18 | 170 |   |
| Galaxy Z Fold7 inner (tall) | upright | 1.000 | 12.0 | 48.0 | 357 | 42 |   |
| Galaxy Z Fold7 inner turned | sideways | 1.000 | 12.0 | 48.0 | 66 | 357 |   |
| Galaxy Z Fold8 cover upright | upright | 1.000 | 12.0 | 48.0 | 82 | -39 | NOFIT  |
| Galaxy Z Fold8 cover sideways | sideways | 1.000 | 12.0 | 48.0 | -15 | 82 | NOFIT  |
| Galaxy Z Fold8 inner (wide) | sideways | 1.000 | 12.0 | 48.0 | 166 | 311 |   |
| Galaxy Z Fold8 inner turned | upright | 1.000 | 12.0 | 48.0 | 311 | 142 |   |
| Android test fold 1:1 inner | sideways | 1.000 | 12.0 | 48.0 | 36 | 409 |   |
| 1:1 fold in 50/50 split | upright | 1.000 | 12.0 | 48.0 | 8 | 12 |   |
| iPad mini (A17 Pro) sideways | sideways | 1.000 | 12.0 | 48.0 | 367 | 331 | TEXT  |
| iPad mini (A17 Pro) upright | upright | 1.000 | 12.0 | 48.0 | 351 | 322 | TEXT  |
| iPad 9.7 sideways (reference) | ipad | 1.000 | 16.0 | 48.0 | 0 | 0 |   |
| iPad 9.7 upright | upright | 1.000 | 12.0 | 48.0 | 375 | 234 | TEXT  |
| iPad (A16) / Air 11 sideways | ipad | 1.073 | 17.2 | 51.5 | 83 | 0 |   |
| iPad (A16) / Air 11 upright | upright | 1.000 | 12.0 | 48.0 | 427 | 369 | TEXT  |
| iPad Pro 11 (M5) sideways | ipad | 1.093 | 17.5 | 52.5 | 93 | 0 |   |
| iPad Pro 13 (M5) sideways | ipad | 1.351 | 21.6 | 64.8 | 0 | 15 |   |
| iPad Pro 13 (M5) upright | upright | 1.000 | 12.0 | 48.0 | 639 | 565 | TEXT  |
| iPad Pro 13 half window (sideways device) | upright | 1.000 | 12.0 | 48.0 | 295 | 221 | TEXT  |
| iPad Pro 13 third window | upright | 1.000 | 12.0 | 48.0 | 66 | 221 | TEXT  |
| iPad Pro 13 two thirds window | upright | 1.000 | 12.0 | 48.0 | 524 | 221 | TEXT  |
| iPad Air 11 half window (sideways device) | upright | 1.000 | 12.0 | 48.0 | 197 | 9 | TEXT  |
| iPad window 500 wide (Apple example least) | upright | 1.000 | 12.0 | 48.0 | 107 | 9 | TEXT  |
| Pixel Tablet sideways | ipad | 1.035 | 16.6 | 49.7 | 221 | -0 |   |
| Pixel Tablet / Galaxy Tab S9 upright | upright | 1.000 | 12.0 | 48.0 | 407 | 465 | TEXT  |
| Pixel Tablet 50/50 split (sideways device) | upright | 1.000 | 12.0 | 48.0 | 247 | -15 | TEXT NOFIT  |
| Safari iPhone 16, bars shown | upright | 1.000 | 12.0 | 48.0 | 0 | -91 | NOFIT  |
| Browser iPhone 15, Playwright viewport | upright | 1.000 | 12.0 | 48.0 | 0 | -131 | NOFIT  |
| Safari iPhone 16 Pro, toolbar shown | upright | 1.000 | 12.0 | 48.0 | 9 | -72 | NOFIT  |
| Safari iPhone Duo inner | sideways | 1.000 | 12.0 | 48.0 | 185 | 196 |   |
| Computer 800x600 | computer | 0.417 | 10.8 | 27.9 | 0 | 150 | TEXT  |
| Computer 1024x768 | computer | 0.533 | 13.9 | 35.7 | 0 | 192 | TEXT  |
| Computer 1280x720 | computer | 0.667 | 17.3 | 44.7 | 0 | 0 | TEXT  |
| Steam Deck 1280x800 | computer | 0.667 | 17.3 | 44.7 | 0 | 80 | TEXT  |
| Computer 1366x768 | computer | 0.711 | 18.5 | 47.6 | 1 | 0 | TEXT  |
| Computer 1440x900 | computer | 0.750 | 19.5 | 50.2 | 0 | 90 | TEXT  |
| Computer 1536x864 | computer | 0.800 | 20.8 | 53.6 | 0 | 0 | TEXT  |
| Computer 1280x1200 | computer | 0.667 | 17.3 | 44.7 | 0 | 480 | TEXT  |
| Computer 1920x1080 (reference) | computer | 1.000 | 26.0 | 67.0 | 0 | 0 |   |
| Computer 2560x1440 | computer | 1.333 | 34.7 | 89.3 | 0 | 0 |   |
| Computer 2560x1600 | computer | 1.333 | 34.7 | 89.3 | 0 | 160 |   |
| Computer 3440x1440 | computer | 1.333 | 34.7 | 89.3 | 880 | 0 |   |
| Computer 3840x2160 | computer | 2.000 | 52.0 | 134.0 | 0 | 0 |   |

## R4 PROPOSAL (family by shape)

| Window | Layout | Scale | Text | Touch | Free W | Free H | Flags |
|---|---|---|---|---|---|---|---|
| iPhone SE 3 / iPhone 8 upright | upright | 0.831 | 10.0 | 39.9 | 43 | 0 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| iPhone SE 3 / iPhone 8 sideways | sideways | 0.865 | 10.4 | 41.5 | 0 | 30 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| iPhone 8 Plus upright | upright | 0.929 | 11.1 | 44.6 | 47 | 0 | TEXT TOUCH  |
| iPhone 13 mini upright | upright | 0.950 | 11.4 | 45.6 | 0 | 60 | TEXT TOUCH  |
| iPhone 16e / 17e upright | upright | 0.992 | 11.9 | 47.6 | 0 | 10 | TEXT TOUCH  |
| iPhone 16e / 17e sideways | sideways | 0.992 | 11.9 | 47.6 | 22 | 0 | TEXT TOUCH  |
| iPhone 16 upright (reference) | upright | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 16 sideways (reference) | sideways | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 17 / 18 Pro upright | upright | 1.025 | 12.3 | 49.2 | 0 | 0 |   |
| iPhone 17 / 18 Pro sideways | sideways | 1.003 | 12.0 | 48.1 | 14 | 0 |   |
| iPhone Air upright | upright | 1.067 | 12.8 | 51.2 | 3 | 0 |   |
| iPhone Air sideways | sideways | 1.057 | 12.7 | 50.7 | 0 | 7 |   |
| iPhone 16 Plus upright | upright | 1.102 | 13.2 | 52.9 | 0 | 2 |   |
| iPhone 17 / 18 Pro Max upright | upright | 1.130 | 13.6 | 54.2 | -0 | 2 |   |
| iPhone 17 / 18 Pro Max sideways | sideways | 1.132 | 13.6 | 54.3 | 1 | 0 |   |
| iPhone 11 / XR upright | upright | 1.058 | 12.7 | 50.8 | -0 | 62 |   |
| iPhone 16, Larger Text zoom, upright | upright | 0.798 | 9.6 | 38.3 | 0 | 57 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| iPhone Duo cover upright | upright | 0.828 | 9.9 | 39.8 | 67 | 0 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| iPhone Duo cover sideways | sideways | 0.787 | 9.4 | 37.8 | 0 | 139 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| iPhone Duo inner upright | upright | 1.100 | 13.2 | 52.8 | 240 | -0 |   |
| iPhone Duo inner sideways | sideways | 1.159 | 13.9 | 55.7 | 0 | 209 |   |
| Android 360x800 upright | upright | 0.909 | 10.9 | 43.6 | 0 | 79 | TEXT TOUCH UNDER-APPLE  |
| Android 360x800 sideways | sideways | 0.908 | 10.9 | 43.6 | 102 | 0 | TEXT TOUCH UNDER-APPLE  |
| Android 360x780 upright | upright | 0.909 | 10.9 | 43.6 | 0 | 21 | TEXT TOUCH UNDER-APPLE  |
| Android 360x780 sideways | sideways | 0.874 | 10.5 | 41.9 | 77 | 0 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| Android 384x832 upright | upright | 0.975 | 11.7 | 46.8 | 0 | 61 | TEXT TOUCH  |
| Android 384x854 upright | upright | 0.975 | 11.7 | 46.8 | 0 | 83 | TEXT TOUCH  |
| Android 393x873 upright | upright | 1.000 | 12.0 | 48.0 | 0 | 83 |   |
| Pixel 8 (412x915) upright | upright | 1.051 | 12.6 | 50.5 | 0 | 42 |   |
| Pixel 8 (412x915) sideways | sideways | 1.006 | 12.1 | 48.3 | 109 | 0 |   |
| Phone 412x915 in 50/50 split, upright | upright | 0.561 | 6.7 | 26.9 | 178 | 0 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| Pixel Fold cover upright | upright | 0.963 | 11.6 | 46.2 | 32 | 0 | TEXT TOUCH  |
| Pixel Fold inner (wide) | sideways | 1.102 | 13.2 | 52.9 | 0 | 247 |   |
| Pixel Fold inner turned (tall) | upright | 1.029 | 12.3 | 49.4 | 297 | 0 |   |
| Pixel 9 Pro Fold cover upright | upright | 1.139 | 13.7 | 54.7 | -0 | 44 |   |
| Pixel 9 Pro Fold inner (tall by 31) | upright | 1.048 | 12.6 | 50.3 | 442 | 0 |   |
| Pixel 9 Pro Fold inner turned | sideways | 1.159 | 13.9 | 55.6 | 0 | 350 |   |
| Galaxy Z Fold7 cover upright | upright | 1.051 | 12.6 | 50.5 | 0 | 131 |   |
| Galaxy Z Fold7 inner (tall) | upright | 1.055 | 12.7 | 50.7 | 337 | 0 |   |
| Galaxy Z Fold7 inner turned | sideways | 1.090 | 13.1 | 52.3 | -0 | 325 |   |
| Galaxy Z Fold8 cover upright | upright | 0.949 | 11.4 | 45.5 | 101 | 0 | TEXT TOUCH  |
| Galaxy Z Fold8 cover sideways | sideways | 0.980 | 11.8 | 47.0 | 0 | 89 | TEXT TOUCH  |
| Galaxy Z Fold8 inner (wide) | sideways | 1.226 | 14.7 | 58.9 | 0 | 230 |   |
| Galaxy Z Fold8 inner turned | upright | 1.187 | 14.2 | 57.0 | 243 | -0 |   |
| Android test fold 1:1 inner | sideways | 1.049 | 12.6 | 50.4 | 0 | 391 |   |
| 1:1 fold in 50/50 split | upright | 1.016 | 12.2 | 48.8 | 2 | 0 |   |
| iPad mini (A17 Pro) sideways | sideways | 1.500 | 18.0 | 72.0 | 0 | 152 |   |
| iPad mini (A17 Pro) upright | upright | 1.425 | 17.1 | 68.4 | 198 | 0 |   |
| iPad 9.7 sideways (reference) | ipad | 1.000 | 16.0 | 48.0 | 0 | 0 |   |
| iPad 9.7 upright | upright | 1.309 | 15.7 | 62.8 | 264 | 0 | TEXT  |
| iPad (A16) / Air 11 sideways | ipad | 1.073 | 17.2 | 51.5 | 83 | 0 |   |
| iPad (A16) / Air 11 upright | upright | 1.487 | 17.8 | 71.4 | 251 | 0 |   |
| iPad Pro 11 (M5) sideways | ipad | 1.093 | 17.5 | 52.5 | 93 | 0 |   |
| iPad Pro 13 (M5) sideways | ipad | 1.351 | 21.6 | 64.8 | 0 | 15 |   |
| iPad Pro 13 (M5) upright | upright | 1.745 | 20.9 | 83.8 | 370 | 0 |   |
| iPad Pro 13 half window (sideways device) | upright | 1.292 | 15.5 | 62.0 | 190 | 0 | TEXT  |
| iPad Pro 13 third window | upright | 1.183 | 14.2 | 56.8 | 0 | 82 | TEXT  |
| iPad Pro 13 two thirds window | upright | 1.292 | 15.5 | 62.0 | 419 | 0 | TEXT  |
| iPad Air 11 half window (sideways device) | upright | 1.012 | 12.1 | 48.6 | 193 | 0 | TEXT  |
| iPad window 500 wide (Apple example least) | upright | 1.012 | 12.1 | 48.6 | 103 | 0 | TEXT  |
| Pixel Tablet sideways | ipad | 1.035 | 16.6 | 49.7 | 221 | -0 |   |
| Pixel Tablet / Galaxy Tab S9 upright | upright | 1.613 | 19.4 | 77.4 | 186 | 0 |   |
| Pixel Tablet 50/50 split (sideways device) | upright | 0.980 | 11.8 | 47.1 | 254 | 0 | TEXT TOUCH  |
| Safari iPhone 16, bars shown | upright | 0.880 | 10.6 | 42.2 | 43 | 0 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| Browser iPhone 15, Playwright viewport | upright | 0.827 | 9.9 | 39.7 | 62 | 0 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| Safari iPhone 16 Pro, toolbar shown | upright | 0.905 | 10.9 | 43.4 | 43 | 0 | TEXT TOUCH UNDER-APPLE  |
| Safari iPhone Duo inner | sideways | 1.252 | 15.0 | 60.1 | 0 | 106 |   |
| Computer 800x600 | computer | 0.417 | 10.8 | 27.9 | 0 | 150 | TEXT UNDER-LEAST  |
| Computer 1024x768 | computer | 0.533 | 13.9 | 35.7 | 0 | 192 | TEXT  |
| Computer 1280x720 | computer | 0.667 | 17.3 | 44.7 | 0 | 0 | TEXT  |
| Steam Deck 1280x800 | computer | 0.667 | 17.3 | 44.7 | 0 | 80 | TEXT  |
| Computer 1366x768 | computer | 0.711 | 18.5 | 47.6 | 1 | 0 | TEXT  |
| Computer 1440x900 | computer | 0.750 | 19.5 | 50.2 | 0 | 90 | TEXT  |
| Computer 1536x864 | computer | 0.800 | 20.8 | 53.6 | 0 | 0 | TEXT  |
| Computer 1280x1200 | computer | 0.667 | 17.3 | 44.7 | 0 | 480 | TEXT  |
| Computer 1920x1080 (reference) | computer | 1.000 | 26.0 | 67.0 | 0 | 0 |   |
| Computer 2560x1440 | computer | 1.333 | 34.7 | 89.3 | 0 | 0 |   |
| Computer 2560x1600 | computer | 1.333 | 34.7 | 89.3 | 0 | 160 |   |
| Computer 3440x1440 | computer | 1.333 | 34.7 | 89.3 | 880 | 0 |   |
| Computer 3840x2160 | computer | 2.000 | 52.0 | 134.0 | 0 | 0 |   |

## R4 with the LR302 cap (family by shape)

| Window | Layout | Scale | Text | Touch | Free W | Free H | Flags |
|---|---|---|---|---|---|---|---|
| iPhone SE 3 / iPhone 8 upright | upright | 0.831 | 10.0 | 39.9 | 43 | 0 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| iPhone SE 3 / iPhone 8 sideways | sideways | 0.865 | 10.4 | 41.5 | 0 | 30 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| iPhone 8 Plus upright | upright | 0.929 | 11.1 | 44.6 | 47 | 0 | TEXT TOUCH  |
| iPhone 13 mini upright | upright | 0.950 | 11.4 | 45.6 | 0 | 60 | TEXT TOUCH  |
| iPhone 16e / 17e upright | upright | 0.992 | 11.9 | 47.6 | 0 | 10 | TEXT TOUCH  |
| iPhone 16e / 17e sideways | sideways | 0.992 | 11.9 | 47.6 | 22 | 0 | TEXT TOUCH  |
| iPhone 16 upright (reference) | upright | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 16 sideways (reference) | sideways | 1.000 | 12.0 | 48.0 | 0 | 0 |   |
| iPhone 17 / 18 Pro upright | upright | 1.000 | 12.0 | 48.0 | 9 | 19 |   |
| iPhone 17 / 18 Pro sideways | sideways | 1.000 | 12.0 | 48.0 | 16 | 1 |   |
| iPhone Air upright | upright | 1.000 | 12.0 | 48.0 | 27 | 51 |   |
| iPhone Air sideways | sideways | 1.000 | 12.0 | 48.0 | 42 | 27 |   |
| iPhone 16 Plus upright | upright | 1.000 | 12.0 | 48.0 | 37 | 80 |   |
| iPhone 17 / 18 Pro Max upright | upright | 1.000 | 12.0 | 48.0 | 47 | 101 |   |
| iPhone 17 / 18 Pro Max sideways | sideways | 1.000 | 12.0 | 48.0 | 98 | 47 |   |
| iPhone 11 / XR upright | upright | 1.000 | 12.0 | 48.0 | 21 | 106 |   |
| iPhone 16, Larger Text zoom, upright | upright | 0.798 | 9.6 | 38.3 | 0 | 57 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| iPhone Duo cover upright | upright | 0.828 | 9.9 | 39.8 | 67 | 0 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| iPhone Duo cover sideways | sideways | 0.787 | 9.4 | 37.8 | 0 | 139 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| iPhone Duo inner upright | upright | 1.100 | 13.2 | 52.8 | 240 | -0 |   |
| iPhone Duo inner sideways | sideways | 1.159 | 13.9 | 55.7 | 0 | 209 |   |
| Android 360x800 upright | upright | 0.909 | 10.9 | 43.6 | 0 | 79 | TEXT TOUCH UNDER-APPLE  |
| Android 360x800 sideways | sideways | 0.908 | 10.9 | 43.6 | 102 | 0 | TEXT TOUCH UNDER-APPLE  |
| Android 360x780 upright | upright | 0.909 | 10.9 | 43.6 | 0 | 21 | TEXT TOUCH UNDER-APPLE  |
| Android 360x780 sideways | sideways | 0.874 | 10.5 | 41.9 | 77 | 0 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| Android 384x832 upright | upright | 0.975 | 11.7 | 46.8 | 0 | 61 | TEXT TOUCH  |
| Android 384x854 upright | upright | 0.975 | 11.7 | 46.8 | 0 | 83 | TEXT TOUCH  |
| Android 393x873 upright | upright | 1.000 | 12.0 | 48.0 | 0 | 83 |   |
| Pixel 8 (412x915) upright | upright | 1.000 | 12.0 | 48.0 | 18 | 81 |   |
| Pixel 8 (412x915) sideways | sideways | 1.000 | 12.0 | 48.0 | 114 | 2 |   |
| Phone 412x915 in 50/50 split, upright | upright | 0.561 | 6.7 | 26.9 | 178 | 0 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| Pixel Fold cover upright | upright | 0.963 | 11.6 | 46.2 | 32 | 0 | TEXT TOUCH  |
| Pixel Fold inner (wide) | sideways | 1.102 | 13.2 | 52.9 | 0 | 247 |   |
| Pixel Fold inner turned (tall) | upright | 1.029 | 12.3 | 49.4 | 297 | 0 |   |
| Pixel 9 Pro Fold cover upright | upright | 1.000 | 12.0 | 48.0 | 50 | 149 |   |
| Pixel 9 Pro Fold inner (tall by 31) | upright | 1.048 | 12.6 | 50.3 | 442 | 0 |   |
| Pixel 9 Pro Fold inner turned | sideways | 1.159 | 13.9 | 55.6 | 0 | 350 |   |
| Galaxy Z Fold7 cover upright | upright | 1.000 | 12.0 | 48.0 | 18 | 170 |   |
| Galaxy Z Fold7 inner (tall) | upright | 1.055 | 12.7 | 50.7 | 337 | 0 |   |
| Galaxy Z Fold7 inner turned | sideways | 1.090 | 13.1 | 52.3 | -0 | 325 |   |
| Galaxy Z Fold8 cover upright | upright | 0.949 | 11.4 | 45.5 | 101 | 0 | TEXT TOUCH  |
| Galaxy Z Fold8 cover sideways | sideways | 0.980 | 11.8 | 47.0 | 0 | 89 | TEXT TOUCH  |
| Galaxy Z Fold8 inner (wide) | sideways | 1.226 | 14.7 | 58.9 | 0 | 230 |   |
| Galaxy Z Fold8 inner turned | upright | 1.187 | 14.2 | 57.0 | 243 | -0 |   |
| Android test fold 1:1 inner | sideways | 1.049 | 12.6 | 50.4 | 0 | 391 |   |
| 1:1 fold in 50/50 split | upright | 1.000 | 12.0 | 48.0 | 8 | 12 |   |
| iPad mini (A17 Pro) sideways | sideways | 1.500 | 18.0 | 72.0 | 0 | 152 |   |
| iPad mini (A17 Pro) upright | upright | 1.425 | 17.1 | 68.4 | 198 | 0 |   |
| iPad 9.7 sideways (reference) | ipad | 1.000 | 16.0 | 48.0 | 0 | 0 |   |
| iPad 9.7 upright | upright | 1.309 | 15.7 | 62.8 | 264 | 0 | TEXT  |
| iPad (A16) / Air 11 sideways | ipad | 1.073 | 17.2 | 51.5 | 83 | 0 |   |
| iPad (A16) / Air 11 upright | upright | 1.487 | 17.8 | 71.4 | 251 | 0 |   |
| iPad Pro 11 (M5) sideways | ipad | 1.093 | 17.5 | 52.5 | 93 | 0 |   |
| iPad Pro 13 (M5) sideways | ipad | 1.351 | 21.6 | 64.8 | 0 | 15 |   |
| iPad Pro 13 (M5) upright | upright | 1.745 | 20.9 | 83.8 | 370 | 0 |   |
| iPad Pro 13 half window (sideways device) | upright | 1.292 | 15.5 | 62.0 | 190 | 0 | TEXT  |
| iPad Pro 13 third window | upright | 1.000 | 12.0 | 48.0 | 66 | 221 | TEXT  |
| iPad Pro 13 two thirds window | upright | 1.292 | 15.5 | 62.0 | 419 | 0 | TEXT  |
| iPad Air 11 half window (sideways device) | upright | 1.000 | 12.0 | 48.0 | 197 | 9 | TEXT  |
| iPad window 500 wide (Apple example least) | upright | 1.000 | 12.0 | 48.0 | 107 | 9 | TEXT  |
| Pixel Tablet sideways | ipad | 1.035 | 16.6 | 49.7 | 221 | -0 |   |
| Pixel Tablet / Galaxy Tab S9 upright | upright | 1.613 | 19.4 | 77.4 | 186 | 0 |   |
| Pixel Tablet 50/50 split (sideways device) | upright | 0.980 | 11.8 | 47.1 | 254 | 0 | TEXT TOUCH  |
| Safari iPhone 16, bars shown | upright | 0.880 | 10.6 | 42.2 | 43 | 0 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| Browser iPhone 15, Playwright viewport | upright | 0.827 | 9.9 | 39.7 | 62 | 0 | TEXT TOUCH UNDER-APPLE UNDER-LEAST  |
| Safari iPhone 16 Pro, toolbar shown | upright | 0.905 | 10.9 | 43.4 | 43 | 0 | TEXT TOUCH UNDER-APPLE  |
| Safari iPhone Duo inner | sideways | 1.000 | 12.0 | 48.0 | 185 | 196 |   |
| Computer 800x600 | computer | 0.417 | 10.8 | 27.9 | 0 | 150 | TEXT UNDER-LEAST  |
| Computer 1024x768 | computer | 0.533 | 13.9 | 35.7 | 0 | 192 | TEXT  |
| Computer 1280x720 | computer | 0.667 | 17.3 | 44.7 | 0 | 0 | TEXT  |
| Steam Deck 1280x800 | computer | 0.667 | 17.3 | 44.7 | 0 | 80 | TEXT  |
| Computer 1366x768 | computer | 0.711 | 18.5 | 47.6 | 1 | 0 | TEXT  |
| Computer 1440x900 | computer | 0.750 | 19.5 | 50.2 | 0 | 90 | TEXT  |
| Computer 1536x864 | computer | 0.800 | 20.8 | 53.6 | 0 | 0 | TEXT  |
| Computer 1280x1200 | computer | 0.667 | 17.3 | 44.7 | 0 | 480 | TEXT  |
| Computer 1920x1080 (reference) | computer | 1.000 | 26.0 | 67.0 | 0 | 0 |   |
| Computer 2560x1440 | computer | 1.333 | 34.7 | 89.3 | 0 | 0 |   |
| Computer 2560x1600 | computer | 1.333 | 34.7 | 89.3 | 0 | 160 |   |
| Computer 3440x1440 | computer | 1.333 | 34.7 | 89.3 | 880 | 0 |   |
| Computer 3840x2160 | computer | 2.000 | 52.0 | 134.0 | 0 | 0 |   |

## Counts

| Rule | TEXT | TOUCH | UNDER-APPLE | NOFIT | UNDER-LEAST | clean windows |
|---|---|---|---|---|---|---|
| R1 safe free | 37 | 23 | 13 | 0 | 0 | 43 of 80 |
| R1 full free | 43 | 31 | 14 | 35 | 0 | 27 of 80 |
| R1 safe cap 1 on phones | 42 | 23 | 13 | 0 | 0 | 38 of 80 |
| R1 safe least and most | 37 | 23 | 13 | 10 | 10 | 43 of 80 |
| R2 fixed sizes | 12 | 0 | 0 | 31 | 0 | 38 of 80 |
| R3 mixed | 20 | 0 | 0 | 20 | 0 | 41 of 80 |
| R4 PROPOSAL | 37 | 23 | 13 | 0 | 10 | 43 of 80 |
| R4 with the LR302 cap | 37 | 23 | 13 | 0 | 10 | 43 of 80 |
| R1 safe free, family by size class | 5 | 5 | 4 | 0 | 0 | 0 of 5 |
| R1 safe free, family by device | 11 | 11 | 10 | 0 | 0 | 1 of 12 |
