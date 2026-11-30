# Checks that every "old" string quoted in WD13 stands at the stated line of the plan copy (origin/main a87f0cdc).
import subprocess, sys
E = open('/tmp/ENEMIES-elites.md', encoding='utf-8').read().split('\n')
R = subprocess.run(['git', 'show', 'origin/main:game-plan/ENEMIES-rosters.md'], cwd='/home/user/workspace/tdr_r6', capture_output=True, text=True).stdout.split('\n')
checks = [
 ('E', 339, "spanning 120 degrees total at equal 30-degree intervals (centre 0 degrees aimed at rider, plus 30 and 60 degrees left and right)"),
 ('E', 339, "wide 30-degree navigable wedges"),
 ('E', 339, "(at 3.00 L range, clear gap between 0.18 L disks is 1.37 L >= 1.25 L `EscapeGap`, widening to 2.51 L at 5.20 L)"),
 ('E', 344, "From 3.00 L onward the 30-degree wedges exceed `EscapeGap` 1.25 L: align into an open wedge and charge straight inward (at point-blank under 2.80 L, circle outside the outer 60-degree ray)."),
 ('E', 345, "(-60, 0 and +60 degrees)"),
 ('E', 345, "(-30 and +30 degrees)"),
 ('E', 332, "a wide 120-degree crystal fan, align into one of its 30-degree open wedges"),
 ('E', 600, "a wide 120-degree crystal fan, align into one of its 30-degree open wedges"),
 ('E', 577, "5-ray 120-deg Bolt fan at 30-deg gaps"),
 ('E', 577, "3 rays (-60/0/+60) then 2 gap rays (-30/+30)"),
 ('E', 610, "the sole wide 5-ray 120-degree fan caster (30-degree navigable wedges)"),
 ('R', 585, "5-ray 120-degree spread at 30-degree gaps"),
 ('E', 581, "36-deg safe centre"),
 ('E', 610, "a deliberate 36-degree safe centre archway"),
 ('R', 811, "a safe 36-degree centre archway"),
 ('E', 524, "Step a half-length diagonally into any of the four wide-open corner quadrants"),
 ('E', 384, "leaving a clear 90-degree rear safe pocket directly behind his heels and a narrow nose notch"),
 ('E', 472, "centred 0.65 L ahead of her gown hem"),
 ('E', 192, "(left and right of rider bearing)"),
 ('E', 177, "samples candidate trail spots at 1.80 L and his final stop endpoint"),
 ('E', 111, "and `EscapeGap` 1.25 L"),
 ('E', 143, "no overlap and `EscapeGap` 1.25 L"),
 ('E', 290, "adds 1.80 L forward and backward rays"),
 ('E', 17,  "`EscapeGap` 1.25 L route check in `ENEMIES-behaviours.md`"),
 ('E', 483, "2.20 to 5.00 L"),
 ('E', 472, "3.20 to 5.00 L"),
 ('E', 479, "safe inside 1.40 L or outside 2.10 L"),
]
bad = 0
for f, n, s in checks:
    line = (E if f == 'E' else R)[n-1]
    ok = s in line
    c = line.count(s)
    print(('OK  ' if ok else 'MISS'), f, n, 'count', c, '|', s[:70])
    if not ok:
        bad += 1
        print('     line starts:', line[:400])
print('missing:', bad, 'of', len(checks))
