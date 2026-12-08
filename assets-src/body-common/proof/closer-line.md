# The cause of the lower outline numbers at the closer cut, measured

The lead's order of Dec 7, 2026, 11:59 PM MT. A measure, no cure, no picture. Made by `closer-line-proof.py`; the figures are in `closer-line.json`; `tests/world/bodies/closer-line.test.ts` holds them.

Old cut: the stills of 4ee5ee4a. Closer cut: the stills of 40dd6fab (the pack of 9a31575d). Each made with the two levers of this sha laid over its tree. Lightness is the judge's: relative luminance, 0 black, 1 white.

## 1. At the three places (old cut, then closer cut)

| Place | Number | Dark line as the judge reads it | Floor the judge reads | That floor with no body laid | Old cut with the closer cut's ink alone / floor alone / contour alone | Closer cut with the old cut's ink alone / floor alone / contour alone |
|---|---|---|---|---|---|---|
| Carrion Crow-Swarm, sideways phone, (1193, 572) of `over-small` | 2.049, 1.796 | 0.0061, 0.0046 | 0.0350, 0.0297 | 0.0352, 0.0299 | 1.985 / 1.746 / 2.055 | 1.752 / 2.046 / 1.756 |
| Siege Sapper, iPad, (1054, 723) of `over-small` | 2.348, 1.900 | 0.0063, 0.0065 | 0.0535, 0.0440 | 0.0700, 0.0542 | 2.474 / 1.947 / 2.345 | 1.957 / 2.461 / 1.900 |
| Warhorn Herald, iPad, (1012, 720) of `over-long` | 2.094, 1.755 | 0.0072, 0.0072 | 0.0504, 0.0293 | 0.0511, 0.0295 | 2.113 / 1.775 / 2.095 | 1.772 / 2.113 / 1.766 |

The dark line itself at these places, old then closer:

| Place | Share of a pixel it hides | Its lightness laid on the still | The still behind it | Pixels of the box left bare | Floor pixel's distance from the contour, whole contour (px) |
|---|---|---|---|---|---|
| Carrion Crow-Swarm, sideways phone | 0.778, 0.815 | 0.0265, 0.0232 | 0.1971, 0.1976 | 10105, 10201 | 3.78, 3.51 |
| Siege Sapper, iPad | 0.796, 0.831 | 0.0245, 0.0214 | 0.1849, 0.1832 | 10766, 10861 | 3.95, 3.65 |
| Warhorn Herald, iPad | 0.792, 0.833 | 0.0256, 0.0216 | 0.2010, 0.2000 | 14780, 14947 | 4.36, 3.74 |

## 2. The eight, mean of the four windows (old cut, then closer cut)

| Body | Pose (key laid) | Share of a pixel the line hides | Line's own colour, mean | Its lightest | As the judge reads it on white, mean | Its lightest |
|---|---|---|---|---|---|---|
| Ogre-Knight | standing (`idle-1`) | 0.7932, 0.8263 | 0.0076, 0.0077 | 0.0116, 0.0130 | 0.0070, 0.0061 | 0.0183, 0.0126 |
| Ogre-Knight | walking (`move-1`) | 0.7995, 0.8406 | 0.0076, 0.0078 | 0.0115, 0.0133 | 0.0072, 0.0061 | 0.0183, 0.0108 |
| Brigand Crossbowman | standing (`idle-1`) | 0.7947, 0.8337 | 0.0076, 0.0078 | 0.0153, 0.0221 | 0.0078, 0.0067 | 0.0180, 0.0155 |
| Brigand Crossbowman | walking (`move-1`) | 0.7946, 0.8344 | 0.0076, 0.0077 | 0.0215, 0.0122 | 0.0078, 0.0065 | 0.0218, 0.0151 |
| Warhorn Herald | standing (`idle-1`) | 0.7917, 0.8324 | 0.0076, 0.0077 | 0.0101, 0.0109 | 0.0078, 0.0066 | 0.0203, 0.0178 |
| Warhorn Herald | walking (`move-1`) | 0.7854, 0.8264 | 0.0076, 0.0077 | 0.0101, 0.0103 | 0.0080, 0.0069 | 0.0275, 0.0182 |
| Battering Rammer | standing (`idle-1`) | 0.8087, 0.8363 | 0.0077, 0.0076 | 0.0112, 0.0123 | 0.0073, 0.0058 | 0.0135, 0.0097 |
| Battering Rammer | walking (`move-1`) | 0.8054, 0.8347 | 0.0076, 0.0076 | 0.0093, 0.0091 | 0.0076, 0.0062 | 0.0154, 0.0090 |
| Siege Sapper | standing (`idle-1`) | 0.7861, 0.8170 | 0.0076, 0.0078 | 0.0167, 0.0177 | 0.0075, 0.0061 | 0.0218, 0.0132 |
| Siege Sapper | walking (`move-1`) | 0.7884, 0.8272 | 0.0079, 0.0081 | 0.0253, 0.0482 | 0.0074, 0.0062 | 0.0158, 0.0130 |
| Rookery Gargoyle | standing (`move-1`) | 0.8010, 0.8392 | 0.0074, 0.0077 | 0.0119, 0.0117 | 0.0079, 0.0072 | 0.0256, 0.0163 |
| Rookery Gargoyle | walking (`move-1`) | 0.7965, 0.8384 | 0.0074, 0.0077 | 0.0121, 0.0135 | 0.0079, 0.0070 | 0.0295, 0.0152 |
| Camp Looter | standing (`idle-1`) | 0.8009, 0.8382 | 0.0076, 0.0077 | 0.0095, 0.0093 | 0.0073, 0.0064 | 0.0143, 0.0103 |
| Camp Looter | walking (`move-1`) | 0.7938, 0.8369 | 0.0076, 0.0077 | 0.0097, 0.0094 | 0.0073, 0.0064 | 0.0253, 0.0167 |
| Carrion Crow-Swarm | standing (`strike-1`) | 0.7726, 0.8135 | 0.0076, 0.0077 | 0.0103, 0.0091 | 0.0068, 0.0057 | 0.0131, 0.0102 |
| Carrion Crow-Swarm | walking (`strike-1`) | 0.7765, 0.8157 | 0.0076, 0.0077 | 0.0104, 0.0096 | 0.0067, 0.0053 | 0.0120, 0.0096 |

The two lightest columns are the lightest of the four windows. Every body, window and pose apart: `closer-line.json`, `eight`.

ONE KEY OF EACH POSE, the key of tick 0, not every key of a clip. The Rookery Gargoyle and the Carrion Crow-Swarm fly: the painter lays the same key for both poses (a flier has no idle of its own).

