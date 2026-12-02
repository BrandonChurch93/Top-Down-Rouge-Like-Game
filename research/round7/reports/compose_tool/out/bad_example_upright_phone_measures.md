# bad_example_upright_phone: MISS (16 miss(es))

Screen `Wrong on purpose`, shape `upright_phone`: 393 x 852 pt at 3 px per pt; picture 1179 x 2556 px. Safe area: left 0, top 59, right 0, bottom 34 pt. Touch rectangles checked: yes.

## Misses

| check | element | measured | asked |
|---|---|---|---|
| text inside its box | RESUME | "RESUME THE RUN NOW" is 195.89 pt wide in 84 pt of room; over by 55.95 pt sideways, 0 pt down (1 lines, 1 allowed) | no overflow |
| button label size, pt | RESUME | 14 | >= 15 |
| text size, pt | small print | 10 | >= 11 |
| capital height | small print | 7.14 pt = 21.4 px | >= 7.5 pt = 22.5 px |
| text inside its box | small print | "Evolves Greatsword or Spiked Flail" is 160.11 pt wide in 120 pt of room; over by 20.06 pt sideways, 0 pt down (1 lines, 1 allowed) | no overflow |
| smallest text | small print | 10 pt, capitals 7.14 pt = 21.4 px (NotoSans-var.ttf) | >= 11 pt and capitals >= 7.5 pt |
| inside the safe area | Pause box | [345, 26, 40, 40] | x 0 to 393, y 59 to 818 |
| everything inside the safe area | screen | 1 element(s) outside | x 0 to 393, y 59 to 818 pt |
| drawn size, pt | Pause box | 40.00 x 40.00 | pause: 48 by 48 or more |
| touch rectangle, pt | Pause box | 40.00 x 40.00 | >= 48 x 48 |
| drawn size, pt | RESUME | 100.00 x 50.00 | primary: 56 high or more, 120 wide or more |
| drawn size, pt | tab BUILD | 80.00 x 44.00 | tab: 52 high or more, 88 wide or more |
| touch rectangle, pt | tab BUILD | 80.00 x 44.00 | >= 48 x 48 |
| gap between touch rectangles, pt | RESUME / SETTINGS | 4 | >= 8 |
| touch rectangles overlap | close / info | -18.0 | >= 8 |
| smallest gap between touch rectangles, pt | screen | -18.0 | >= 8 |

## Controls

| control | role | layout box x, y, w, h (pt) | drawn w x h (pt), measured on | asked | touch rectangle x, y, w, h (pt) | nearest control, gap (pt) |
|---|---|---|---|---|---|---|
| Pause box | pause | 345, 26, 40, 40 | 40.00 x 40.00, pixels of the metal render | 48 by 48 or more | 345, 26, 40, 40 | RESUME, 234 |
| RESUME | primary | 30, 300, 100, 50 | 100.00 x 50.00, pixels of the metal render | 56 high or more, 120 wide or more | 30, 300, 100, 50 | SETTINGS, 4 |
| SETTINGS | secondary | 134, 300, 160, 52 | 160.00 x 52.00, pixels of the metal render | 52 high or more | 134, 300, 160, 52 | RESUME, 4 |
| tab BUILD | tab | 30, 380, 80, 44 | 80.00 x 44.00, pixels of the metal render | 52 high or more, 88 wide or more | 30, 380, 80, 44 | SETTINGS, 28 |
| close | icon | 300, 380, 20, 20 | 18.67 x 19.00, pixels of the metal render | no drawn size; touch rectangle only | 286, 366, 48, 48 | info, -18.0 |
| info | icon | 330, 380, 20, 20 | 18.67 x 19.00, pixels of the metal render | no drawn size; touch rectangle only | 316, 366, 48, 48 | close, -18.0 |

## Text

| element | words | style | size (pt) | capital height (pt, px) | typeface file, weight | width used / room (pt) | lines | overflow (pt) |
|---|---|---|---|---|---|---|---|---|
| RESUME | RESUME THE RUN NOW | button_on_gold | 14 | 9.46, 28.4 | Vollkorn-wght.ttf, 700 | 195.89 / 84 | 1 of 1 | 55.95 |
| SETTINGS | SETTINGS | button_on_iron | 17 | 11.49, 34.5 | Vollkorn-wght.ttf, 700 | 117.58 / 144 | 1 of 1 | 0 |
| tab BUILD | BUILD | tab_selected | 19 | 12.84, 38.5 | Vollkorn-wght.ttf, 700 | 60.33 / 64 | 1 of 1 | 0 |
| small print | Evolves Greatsword or Spiked Flail | small | 10 | 7.14, 21.4 | NotoSans-var.ttf, 400 | 160.11 / 120 | 1 of 1 | 20.06 |

## All checks

| check | element | measured | asked | ok |
|---|---|---|---|---|
| picture size, px | screen | [1179, 2556] | [1179, 2556] | yes |
| text inside its box | RESUME | "RESUME THE RUN NOW" is 195.89 pt wide in 84 pt of room; over by 55.95 pt sideways, 0 pt down (1 lines, 1 allowed) | no overflow | NO |
| button label size, pt | RESUME | 14 | >= 15 | NO |
| text size, pt | small print | 10 | >= 11 | NO |
| capital height | small print | 7.14 pt = 21.4 px | >= 7.5 pt = 22.5 px | NO |
| text inside its box | small print | "Evolves Greatsword or Spiked Flail" is 160.11 pt wide in 120 pt of room; over by 20.06 pt sideways, 0 pt down (1 lines, 1 allowed) | no overflow | NO |
| smallest text | small print | 10 pt, capitals 7.14 pt = 21.4 px (NotoSans-var.ttf) | >= 11 pt and capitals >= 7.5 pt | NO |
| typeface loaded | F_display | loaded | loaded | yes |
| typeface loaded | F_text | loaded | loaded | yes |
| inside the safe area | Pause box | [345, 26, 40, 40] | x 0 to 393, y 59 to 818 | NO |
| everything inside the safe area | screen | 1 element(s) outside | x 0 to 393, y 59 to 818 pt | NO |
| drawn size, pt | Pause box | 40.00 x 40.00 | pause: 48 by 48 or more | NO |
| touch rectangle, pt | Pause box | 40.00 x 40.00 | >= 48 x 48 | NO |
| drawn size, pt | RESUME | 100.00 x 50.00 | primary: 56 high or more, 120 wide or more | NO |
| touch rectangle, pt | RESUME | 100.00 x 50.00 | >= 48 x 48 | yes |
| drawn size, pt | SETTINGS | 160.00 x 52.00 | secondary: 52 high or more | yes |
| touch rectangle, pt | SETTINGS | 160.00 x 52.00 | >= 48 x 48 | yes |
| drawn size, pt | tab BUILD | 80.00 x 44.00 | tab: 52 high or more, 88 wide or more | NO |
| touch rectangle, pt | tab BUILD | 80.00 x 44.00 | >= 48 x 48 | NO |
| drawn size, pt | close | 18.67 x 19.00 | icon: no drawn size; touch rectangle only | yes |
| touch rectangle, pt | close | 48.00 x 48.00 | >= 48 x 48 | yes |
| drawn size, pt | info | 18.67 x 19.00 | icon: no drawn size; touch rectangle only | yes |
| touch rectangle, pt | info | 48.00 x 48.00 | >= 48 x 48 | yes |
| gap between touch rectangles, pt | RESUME / SETTINGS | 4 | >= 8 | NO |
| touch rectangles overlap | close / info | -18.0 | >= 8 | NO |
| smallest gap between touch rectangles, pt | screen | -18.0 | >= 8 | NO |
