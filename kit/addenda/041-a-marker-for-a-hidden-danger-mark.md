# Addendum 041: an edge marker for a danger mark that is hidden

Dec 6, 2026, 6:53 AM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: a danger mark on the ground that the player cannot see. An elite's strike paints its warning on the ground. Where the knight rides, a part of that paint can lie outside the window or under the drawn pieces of the top strip, and a warning that is not seen is no warning. The plan's list of the edge markers that are always on (`game-plan/BALANCE-feel.md`, line 127) names the entry chevrons of the lanes, the marker of a boss, a lord or a Runner, and the Runner's gates; it names nothing for a ground mark that is hidden. This addendum widens that list by one marker and names the two settings that say when it shows. It changes no rule of the game: no hit, no tell and no number moves, and nothing of a ride reads the marker.

## The settings

Two, both new: a share of 1 and a length in L. The data builder lays the where-file's row for this heading in round T52; nothing of this addendum is built before that row stands, and from it on the scene reads both from the data and types neither.

- `hidden_hazard_marker_share` = 0.33
- `hidden_hazard_marker_reach_L` = 3.5 L

What they are: `hidden_hazard_marker_share` is the least share of a danger mark's paint that must be hidden for the marker to show: a third. `hidden_hazard_marker_reach_L` is the farthest that the nearest paint of the mark may lie from the knight's place for the marker to show.

## The fact

- The scene builder's measure, mailed to the lead on Dec 6, 2026, at 5:41 AM MT (his `6406dc3a`: a measure and one sheet, no hand-in; every figure of it his own, STATED until a test holds it): how much of an elite's warning is hidden, by the window or by the top strip's depth, on the first step the strike hurts. Where the knight stands still: none. Where he moves, a warning within his ride is hidden by up to 62% on the computer, 54% on the iPad, 52% on the upright phone and 100% on the phone held sideways (there, in the strip's depth). Met on the five stored rides: 15 of 73 marks with some of their paint hidden, one of them wholly. On the computer 34% of the strip's depth is a drawn piece.
- The lead's first ruling, 5:45 AM MT: his pick B, an edge marker for a hazard's mark hidden by half or more, in the gold arrow's place; first the same measure in the three other windows with the strip's drawn pieces counted.
- The lead's second ruling, 6:06 AM MT, on the scene builder's two picks, which CHANGES the first: the marker shows for a warning hidden by a third or more AS DRAWN, and only within a named reach of the knight; the half and the rule without a reach are withdrawn.
- The reach's start value is the scene builder's, from his measure (his mail of 6:20 AM MT): 3.5 L. The farthest paint a rider could still ride into lay 3.155 L away, over 2,876 cases. The reach is read from the knight's place to the paint as it lies; no travel is added. Not measured, in his words to the lead: a shape that travels.

## The rules

1. The list is widened by one. To the markers that are always on (the plan's line 127: never hidden by `offscreen_arrows`) comes one more: the marker of a hidden danger mark. The plan's caption stands as written (`Danger warnings always show.`).
2. Which marks. A danger mark painted on the ground by a strike that hurts, which has no entry chevron of its own. The lanes of the plan's list keep their chevrons and get no second marker.
3. Hidden, as drawn. The hidden share of a mark is the share of its paint that the player is not shown on that step: the paint outside the window, and the paint under a drawn piece of the interface (the top strip's pieces, counted piece by piece as they are drawn; the empty depth between them hides nothing).
4. When it shows. On every step on which the mark's hidden share is `hidden_hazard_marker_share` or more AND the nearest paint of the mark lies within `hidden_hazard_marker_reach_L` of the knight's place. Both are read on the paint as it lies on that step.
5. Where and how. At the HUD-safe edge, on the side where the hidden paint lies, drawn as the plan's entry chevron is drawn (its piece, its danger colour, its pulse; under Reduce motion as that chevron is). Where a gold arrow to the same body would stand at that place, the arrow yields while the marker shows: a threat wins over a guide, as the plan's line 128 has it.
6. It goes when either half of rule 4 fails or the mark goes. What keeps it from flickering at a bound is the scene builder's, said in his hand-in and held by a test.
7. First, the measure. Before the marker is built, the measure of the fact is made in the three other windows with the strip's drawn pieces counted, as the first ruling ordered. If it moves a number of this addendum, a newer addendum says so.
8. Tests hold it. Red first: a ride in which a mark is hidden by a third and no marker shows. Then: the marker on the step rule 4 names and on no other; none for a mark that is seen; none beyond the reach; none for a lane that has its chevron.

## What is UNKNOWN

- How it rides. Nothing of it is built, and no ride has shown it.
- Whether a third and 3.5 L are right. Both are start values from one measure on five stored rides; play says.
- A shape that travels: the measure does not hold it, and the reach adds no travel.
- Whether a marker at the edge is read in time on the phone held sideways, where a whole warning can lie under the strip. A sheet of that window is owed with the hand-in.
