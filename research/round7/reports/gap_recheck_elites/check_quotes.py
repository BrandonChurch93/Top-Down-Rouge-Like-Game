#!/usr/bin/env python3
"""Checks that every 'exact old words' quote in REPORT.md stands on the line named.
Reads the plan read-only with git show. Run: python3 check_quotes.py"""
import re, subprocess
REPO = "/home/user/workspace/tdr_r6"
def show(p):
    return subprocess.run(["git", "-C", REPO, "show", "origin/main:" + p], capture_output=True, text=True, check=True).stdout.split("\n")
E = show("game-plan/ENEMIES-elites.md")
R = show("game-plan/ENEMIES-rosters.md")
Q = [
 (E,339,"(at 3.00 L range, clear gap between 0.18 L disks is 1.37 L >= 1.25 L `EscapeGap`, widening to 2.51 L at 5.20 L)"),
 (E,339,"spanning 120 degrees total at equal 30-degree intervals (centre 0 degrees aimed at rider, plus 30 and 60 degrees left and right)"),
 (E,339,"wide 30-degree navigable wedges"),
 (E,344,"From 3.00 L onward the 30-degree wedges exceed `EscapeGap` 1.25 L: align into an open wedge and charge straight inward (at point-blank under 2.80 L, circle outside the outer 60-degree ray)."),
 (E,332,"align into one of its 30-degree open wedges at mid-range"),
 (E,600,"align into one of its 30-degree open wedges at mid-range"),
 (E,338,"Rider within 2.20 to 5.00 L"),
 (E,345,"always verifying a clean step between waves"),
 (E,483,"Rider within 2.20 to 5.00 L"),
 (E,484,"framing a deliberate 36-degree open central archway pointed straight at the rider's locked bearing (18 degrees and 30 degrees left; 18 degrees and 30 degrees right; zero centre ray)"),
 (E,489,"the wide 36-degree central archway"),
 (E,489,"Resist the reflex to swerve blindly sideways into the tight outer pairs"),
 (E,581,"36-deg safe centre"), (E,610,"36-degree safe centre archway"), (R,811,"safe 36-degree centre archway"),
 (E,472,"Rider within 3.20 to 5.00 L"), (E,472,"0.65 L ahead of her gown hem"),
 (E,451,"harmless safe centre from 0.00 L to 1.80 L around his boots (giving 1.37 L clear radial width outside his 0.43 L body radius, exceeding `EscapeGap` 1.25 L and more than twice the 0.64 L rider diameter), harmful outer crimson band from 1.80 L to 3.10 L radius"),
 (E,453,"harmful outer crimson band from 1.80 L to 3.10 L radius (inner 0.00 to 1.80 L circle around his boots deals zero attack damage, leaving a 1.37 L radial melee counter-pocket"),
 (E,455,"clipped strictly between 1.80 L and 3.10 L"),
 (E,456,"dive inside 1.80 L beside his boots"), (E,456,"Either ride clean past 3.10 L"),
 (E,457,"inside the 1.80 L hollow centre"), (E,435,"inside the 1.80 L hollow centre"),
 (E,433,"the wide 1.80 L hollow centre"), (E,603,"the wide 1.80 L hollow centre"),
 (E,580,"Hollow Donut ring 1.80 to 3.10 L, safe inside 1.80 L"),
 (E,613,"a wide 1.80 L melee-safe inner pocket giving 1.37 L radial clearance"),
 (E,623,"the hollow 1.80 L melee pocket"),
 (R,803,"(1.80 to 3.10 L hollow donut ring with a wide 1.80 L safe inner melee pocket)"),
 (E,457,"a clean outward exit past 1.60 L passes `EscapeGap` 1.25 L"),
 (E,519,"leaving all four diagonal quadrants completely clear"),
 (E,524,"Step a half-length diagonally into any of the four wide-open corner quadrants before the prongs strike stone"),
 (E,525,"teaching one crisp step from diagonal back onto cardinal"),
 (E,312,"step diagonally off the three sequential Frost-Splinter lines once the wave finishes"),
 (E,541,"leaving a wide **120-degree unfilled open entrance wedge**"),
 (E,546,"ride straight down the wide 120-degree open notch to shatter the planted Chime-Staff"),
 (E,540,"at least 1.50 L from rider"),
 (E,547,"always verifying `EscapeGap` 1.25 L outside 2.60 L"),
 (E,384,"leaving a clear 90-degree rear safe pocket directly behind his heels"),
 (E,384,"and a narrow nose notch"),
 (E,290,"leaving all four diagonal corners wide open"),
 (E,146,"Ride diagonally outside the X before the bolts cross"),
 (E,479,"safe inside 1.40 L or outside 2.10 L"),
 (E,192,"on opposite flanks of the 2.00 L ring edge (left and right of rider bearing)"),
 (E,20,"no attack's only escape gap is ever behind a pillar"),
 (E,17,"`EscapeGap` 1.25 L route check"), (E,23,"preserves `EscapeGap` 1.25 L"), (E,24,"the 1.25 L `EscapeGap`"),
 (E,26,"and `EscapeGap` 1.25 L, never consuming"), (E,108,"clear lane and `EscapeGap` 1.25 L from real landed feet"),
 (E,115,"safe `EscapeGap` 1.25 L"), (E,177,"no overlap and `EscapeGap` 1.25 L"), (E,192,"no overlap and `EscapeGap` 1.25 L"),
 (E,284,"open ground and `EscapeGap` 1.25 L"), (E,286,"clear floor and `EscapeGap` 1.25 L"), (E,290,"re-probing `EscapeGap` 1.25 L"),
 (E,309,"re-checking `EscapeGap` 1.25 L"), (E,313,"always verifying `EscapeGap` 1.25 L"), (E,390,"verifying `EscapeGap` 1.25 L"),
 (E,404,"range and `EscapeGap` 1.25 L"), (E,411,"passing `EscapeGap` 1.25 L"), (E,440,"plus `EscapeGap` 1.25 L from the copy's spot"),
 (E,457,"passes `EscapeGap` 1.25 L"), (E,479,"verifying `EscapeGap` 1.25 L"), (E,507,"obeying `EscapeGap` 1.25 L"),
 (E,540,"passing `EscapeGap` 1.25 L"),
 (E,636,"0.70 s elite / 0.80 s Heavy floors and 1.25 L escape checks"), (E,636,"0.70 s / 0.80 s floors or 1.25 L escape checks"),
 (E,636,"and `EscapeGap` 1.25 L (`ENEMIES-behaviours.md`)"),
 (E,218,"ensuring 1.25 L `EscapeGap` sideways"), (E,224,"a clean 1.25 L sideways exit"),
 (E,243,"and `EscapeGap` 1.25 L around a tip"), (E,254,"open-floor tip clearance and `EscapeGap` 1.25 L"),
 (E,111,"and `EscapeGap` 1.25 L"), (E,143,"no overlap and `EscapeGap` 1.25 L"),
 (R,585,"120-degree spread at 30-degree gaps"),
 (E,577,"120-deg Bolt fan at 30-deg gaps"),
]
bad = 0
for f, n, q in Q:
    ok = q in f[n - 1]
    if not ok:
        bad += 1
        print("NOT FOUND line %d: %s" % (n, q))
print("%d quotes checked, %d not found" % (len(Q), bad))
n125 = [(i, len(re.findall(r"1\.25 L", l))) for i, l in enumerate(E, 1) if "1.25 L" in l]
print("lines with '1.25 L': %d, places: %d" % (len(n125), sum(c for _, c in n125)))
print([i for i, _ in n125])
