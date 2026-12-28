# Addendum 039: a small health bar lifts over a long raised pose, and eases

Dec 6, 2026, 6:51 AM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: when the small health bar over an enemy is lifted clear of a raised weapon, and how it moves. The scene lifts the bar so that a raised club or blade does not cover it. On the Ironclad Captain's strike that lift lasted a tenth of a second and read as a twitch. The lead ruled two counts on Dec 6, 2026, at 4:21 AM MT; the scene builder built them, named once each in his code, and asked for two settings to read them from. This addendum names the two settings and writes the rule down. It changes no rule of the game: the bar is drawn, and nothing of a ride reads it.

## The settings

Two, both new. Each is a count of steps of the rules (`sim_step_hz` says how many stand in a second: 60 today, so 20 steps are a third of a second and 8 steps about an eighth). The data builder lays the where-file's row for this heading in round T52; until that row stands, the two counts stay named once each in the scene's code, as they are in round T51 (`src/scenes/level/kinds.ts`, `BAR_LIFT_POSE_STEPS` and `BAR_LIFT_EASE_STEPS`), and from that row on the scene reads them from the data and types neither.

- `bar_lift_pose_steps` = 20
- `bar_lift_ease_steps` = 8

What they are: `bar_lift_pose_steps` is the fewest steps a raised pose must stand for the bar to be lifted at all. `bar_lift_ease_steps` is the count of steps over which a lift goes up, and the count over which it comes down.

## The fact

- The lead's ruling of Dec 6, 2026, 4:21 AM MT, on the scene builder's clip of the Ironclad Captain's strike, word for word: "a lift that lasts a tenth of a second is a twitch at the very instant the eye should be on the weapon; the tip over the bar for six frames is no fault. So: (a) NO LIFT for a pose that stands fewer than 20 steps: the bar keeps its place and is drawn over the weapon. (b) A lift for a pose of 20 steps or more is kept (the Ogre's raised club was the fault it cures), and it EASES: up over 8 steps, down over 8 steps, never in one step; the frozen body's lift the same".
- The lift itself is older: it cured the Siege Breaker Ogre's health mark and number standing over his raised club (the finding went to Brandon with a status on Dec 4, 2026).
- Built in round T51 by the scene builder (his rev 4, `1d9475c1`), with a test of the ease (`tests/scenes/level/bar-eases.test.ts`).
- A FAULT OF THAT BUILD, found by the scene builder himself and mailed to the lead on Dec 6, 2026, at 6:30 AM MT, MEASURED by him on the four stored rides at a start value of 0.75: the Ironclad Captain's bar is lifted in 35 raised tells and falls back in one step in 22 of them, by 10 to 16 pixels, first between second 93 and second 104 of land 1's first level. The cause: a hit's recoil ends the pose the lift foresaw. No test was red. The lead ruled at 6:30 AM MT that round T51 lands with it, named in the landing's message and in the status to Brandon, and that its cure is the first rev of round T52.

## The rules

1. No lift for a short pose. Where a raised pose stands fewer than `bar_lift_pose_steps` steps, the bar keeps its place and is drawn over the weapon.
2. A lift for a long pose. Where a raised pose stands `bar_lift_pose_steps` steps or more, the bar is lifted clear of the weapon, as before.
3. A lift eases. It goes up over `bar_lift_ease_steps` steps and comes down over `bar_lift_ease_steps` steps. It never moves its whole way in one step.
4. Whatever ends the pose. Rule 3 holds where the pose ends as foreseen and where it ends early: a hit's recoil, a stun, a freeze, a death. A bar that is lifted comes down by the ease from where it stands. This is the cure of the fault above; the scene builder's way to it (the pose asked with the hit left off his item) is his, red first on a ride whose weapons strike the body in its raised pose.
5. Every body whose bar lifts. Rules 1 to 4 are one clause for every kind of body with a small bar that lifts: an elite, a giant, a regular that raises a weapon. A frozen body's lift obeys them too.
6. Nothing of the game moves. The bar is drawn by the scene; no rule, no hit, no number and no stored ride reads where it stands. Under Reduce motion the ease stays: it is a few pixels over an eighth of a second, and a jump is what would catch the eye.

## What is UNKNOWN

- Whether 20 and 8 are the right counts. They are the lead's, set on one clip; play says.
- How rule 4 rides: nothing of it is built at this addendum's writing.
- Whether a bar drawn over a weapon for a short pose (rule 1) hides a tell a player needs on a body other than the Ironclad Captain. No sheet of it was made.
