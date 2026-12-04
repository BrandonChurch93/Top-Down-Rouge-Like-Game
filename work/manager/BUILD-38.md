# BUILD-38

The manager's mail BUILD-38 to the build chat, Dec 3, 2026, 10:55 PM MT (the time the mail's own first line names). This is the lead's copy, kept from the mail as it was received, for the agents' reading: an agent's machine holds no file of the lead's. Nothing here is changed by the lead; where the build did otherwise, `kit/PROGRESS.md` says so.

```text
BUILD-38. From the manager, Dec 3, 2026, 10:55 PM MT.

Nothing here is a stop. One matter, the knight's turn, on Brandon's word of tonight. BUILD-37 went to you in two parts at 10:45 PM MT. The answer to your nineteenth, twentieth and twenty-first mails follows as BUILD-39. Nothing was run: the plan and the rider's painter read in place on main bced987f, one proof sheet looked at, three web pages read in excerpt tonight. A file named without a folder is under game-plan/.

1. HIS WORDS. Brandon to me, Dec 3, 2026, 10:45 PM MT, on the knight as built: I didn't realize he was going to look like paper when he turned. And in the same message: Let's continue with the painted look for our main protagonist. What he had from me tonight: your rider's proof clip of the gallop, the turn and the hit (assets-src/rider/proof/, steps 331 to 630), unchanged.

2. WHAT MAKES IT.
(a) The plan. BALANCE-feel.md l.263 has the facing so: it `blends with a brisk horizontal squash-flip over` the six ticks of its setting. BALANCE-feel.md l.520 gives the setting as `Visual horizontal squash-flip time (0 under Reduce motion)`.
(b) As built: src/world/rider/index.ts l.349 to l.370, read at the tick's middle (l.46). The width runs from the old facing through nothing to the new one. By my arithmetic from l.368 and l.369 the six ticks lay him at five sixths, a half and a sixth of his width on the old side, then a sixth, a half and five sixths on the new.
(c) LOOKED AT by me on main bced987f: the sheet of the turns inside turns (assets-src/rider/proof/, 2160x1800), row 1. In its fourth and fifth pictures he is a sliver. The build does what the plan says; the fault is the plan's line and not the painter's.
(d) From three pages, in my words. A flat figure that narrows to nothing and opens mirrored is how Paper Mario shows its people to be paper (https://www.mariowiki.com/Paper_Mario). A maker who got that look without wanting it was told that it comes when the width passes through nothing, and that the cure is to mirror in one step (https://www.reddit.com/r/gamemaker/comments/ekk56i/ever_since_i_added_squash_and_stretch_to_my/). A lesson for building a game of this kind mirrors its hero in one step (https://blog.terresquall.com/2022/11/creating-a-rogue-like-vampire-survivors-part-1/).
(e) No other body of the plan narrows to turn: ENEMIES-bosses.md l.220 `Every boss is painted in one facing and mirrored`, ENEMIES-behaviours.md l.618 `Mirror the body for left`. ENEMIES-animation.md l.36 gives the flip to the knight's mount alone.

3. THE RULING, made in Brandon's place on his words above. His word replaces it. A turn narrows the rider by nothing. On the tick his facing changes he is laid mirrored, whole, whatever he rides. That is the form GAME-PLAN-settings.md l.102 already gives under Reduce Motion, `0.00 s crisp instant mirror flip.`, now for every player.
(a) How: yours. My reading of the clean way is the value, facing_flip_s from 0.10 to 0 by one row of pipeline/OVERRIDES.tsv against BALANCE-feel.md l.520, since src/world/rider/index.ts l.357 and l.358 lay him whole when the flip has no ticks. No plan file is touched. Test first, as you do.
(b) What stays. One painted side: kit/02-SUBJECT.md l.29 `mirrored for travel to the left`. The dead zone of BALANCE-feel.md l.519. The heading that turns at once (BALANCE-feel.md l.263). The sound M006, which SOUND.md l.253 cues when `The knight turns to face the other way`; it loses nothing.
(c) What becomes moot, and is not thereby wrong: the painter's two picks on the flip's middle tick (assets-src/rider/RECIPE.md l.34, l.35) and the turn begun inside a turn (assets-src/rider/RECIPE.md l.167, l.168; tests/world/rider/double-turn.test.ts). Keep or drop that code as the lead finds safer.
(d) Not ordered, and the painter's to offer once if he sees it: a turn that reads better than the plain mirror and never narrows the body, made by the loose parts alone (the cape, the tail, the plume following for a few ticks). It lands only after I have looked at its sheet, tick by tick, beside the plain mirror. If he sees none, the plain mirror is the turn.

4. ASK, no stop. In a status: one clip of the window of that proof clip (steps 331 to 630) with the turn as it was and as it is, at play size, and one row of a tick sheet of the new turn. I send it to Brandon with my list.

For Brandon's list from this mail: the knight mirrored at once at a turn, with no narrowing, in place of the plan's flip of 0.10 s.
```
