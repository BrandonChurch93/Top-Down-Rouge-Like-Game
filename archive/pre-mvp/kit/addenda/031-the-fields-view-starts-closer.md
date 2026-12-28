# Addendum 031: the field's view starts closer and widens

Dec 5, 2026, 12:48 PM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: how much of the field is shown outside a ring fight. The plan shows one view through a whole level, the same from its first second to its last (`game-plan/BALANCE-feel.md`, the four windows of equal area, 324 square L), and the camera widens only at a ring. Brandon asked on Dec 5, 2026, that a level start closer, so that the pictures are seen, and widen slowly as the level goes on and the crowd grows. This addendum makes the rule and its settings. It lands in two steps: the rule first with its start value at 1.00, where it changes nothing, then the start value alone, in a round that records the stored rides anew.

## The settings

They are new and are written in the form of the plan's own cards. Every value is a start value of the lead, to be judged by play; none is typed in code: the data reads each from its line here by a row of `pipeline/addenda.where.tsv`. A zoom is a share of today's view: 1.00 shows what the game shows today, 0.75 shows three quarters of its width and of its height.

- `field_zoom_start` = 1.00
- `field_zoom_hold_s` = 20 s
- `field_zoom_full_share` = 0.60
- `field_zoom_crowd_lo` = 20
- `field_zoom_crowd_hi` = 90
- `field_zoom_crowd_smooth_s` = 3 s
- `field_zoom_rate_per_s` = 0.004

`field_zoom_start` stands at 1.00 on purpose (rule 12): at 1.00 the rule is off. The lead's working pick for it is 0.75; it comes by a later addendum, with the rides recorded anew.

## The fact

- Brandon's words, written by him in the reference chat, Rouge lite Game (Planning), on Dec 5, 2026, 11:53 AM MST (https://www.perplexity.ai/computer/tasks/b68a99c9-0ab8-4917-accb-01fbc537a08f), relayed to the build chat by that chat's mail of 12:33 PM: "Everything is looking great so far I say keep on working until it's finished. One thing that think we need to improve on is the zoom level at the start of the game we're too far zoomed out. You really don't get to see the beautiful quality of the assets. I'd like for the game to start more zoomed in and then slowly zoom out as you progress, and it gets more crazier with more enemies on screen. Pretty sure that's already baked into survivor and vampire survivors. Go ahead and plan that out add to the current workload and get that fixed. Also when you get a chance output me a playable link so I can play the game."
- What is his and what is not. His: a level starts closer; it widens slowly as the level goes on and as more enemies are on the screen. The reference chat's proposal, taken by the lead as working picks: every number below, the two drivers, that the view never comes back in while in the field, and that it ends at today's view.
- The plan today. `game-plan/BALANCE-feel.md`: the four windows show 324 square L each (the computer 24.00 by 13.50 L at 80.0 px a L; the iPad 20.78 by 15.59 L at 98.5; the upright phone 12.23 by 26.50 L at 96.4; the sideways phone 26.50 by 12.23 L at 96.4); lines 170 to 178, the camera: the rest place, the lead (`camera_lead_s`, capped at `camera_lead_max_L`), the catch-up, the wall, the ring (`boss_camera_fit`, `boss_camera_ease_s`, `boss_camera_max_zoom_out` 1.25, `boss_camera_phone_portrait_max_zoom_out` 1.00), the shake and Reduce motion. Line 404: the logical camera rectangle is what is shown. No line gives the field a zoom.
- As built. `work/CAMERA.md`: the rules write `State.view` (`x, y, w, h, zoom, base`) every tick in the rider's step 5 (`src/sim/rider/`); `base` is the window at 1.00; outside a ring the zoom is `ZOOM_NONE`, and a zoom of `ZOOM_NONE` is hashed as if not there. STATED by the rider field builder on a reading of 12:44 PM MT (nothing run): the ring's `need` is never under 1; every reader of the director, the enemies, the elites and the field reads the rectangle shown; the weapons' radial cap reads `base` (`shapes.ts`, line 17); under Reduce motion the scene takes any change of the zoom over 1e-9 for a cut (`src/scenes/level/model.ts`, line 662); 22 test files lay a field zoom of 1.
- The pack. `pipeline/art/PACK.md`, line 386: the pack is cut at 98.53 px a L, the sharpest judged window, `and never up`, since `the camera only zooms out`. At a start value of 0.75 the windows show 106.7 (the computer), 131.4 (the iPad), 128.6 (the upright phone) px a L: the pack is then drawn 1.08, 1.33 and 1.31 times larger than it is cut (the reference chat's arithmetic, checked by the lead: 80.0, 98.5 and 96.4 divided by 0.75). The picture memory stands at a peak of 287.0 megabytes of the danger line of 300 (MEASURED by the prober on the round of Dec 5, 12:40 PM MT), so nothing may be cut denser without its megabytes counted first.
- What other games do, read by the reference chat on Dec 5, 2026, and not checked by the lead: a player's review of Survivor.io faults a camera that goes out and in around crowds (https://justuseapp.com/en/app/1528941310/survivor-io/reviews); no sign was found that Vampire Survivors widens a lone player's view by itself (https://steamcommunity.com/app/1794680/discussions/0/3734079120356946488/).

## The rules

1. The field value. The rules hold one number more, the field value: the zoom of the view outside a ring fight. It starts every level at `field_zoom_start` (a retry and the next level start there again; a rise after a death keeps what stood) and it ends at 1.00, today's view. It is never under `field_zoom_start` and never over 1.00. Outside a ring `State.view.zoom` is the field value, and `w` and `h` are the base's times it, as at a ring.
2. It only widens. Within a level the field value never falls.
3. The clock's floor. For the first `field_zoom_hold_s` of the level's clock the floor is the start value. From then it goes to 1.00 by the smooth step `t x t x (3 - 2t)`, reaching 1.00 when the level's clock stands at `field_zoom_full_share` of the level's length (`level_length_s`, in a lord's level `lord_level_length_s`). The floor reads the level's clock alone: where that clock stands still (UNKNOWN to the lead whether it does in a boss's fight; the rider field builder says it in his hand-in), the floor stands with it.
4. The crowd. Each tick the rules count the live enemies whose place on the ground lies inside the BASE rectangle about the camera's centre (the window at 1.00, so that the count does not grow because the view grew); a giant, a boss, a lord and a Runner count as one each. The count is smoothed by a fixed-step filter of one pole with the time `field_zoom_crowd_smooth_s`. A smoothed count at or under `field_zoom_crowd_lo` asks for the start value, one at or over `field_zoom_crowd_hi` asks for 1.00, and between them the same smooth step.
5. The wider wins, slowly. Each tick the field value goes toward the wider of the clock's floor and the crowd's ask, by no more than `field_zoom_rate_per_s` a second (0.004: a quarter of the view in 62.5 s).
6. At a ring. The zoom of a ring fight is the lesser of the cap and the greater of the field value and the ring's need, the need and the cap as they are today; so the table of the windows at a ring does not move. The ease starts from the field value. The way back after the fight goes to the field value, by today's ease. On the upright phone, whose cap is 1.00, a ring fight eases from the field value to 1.00.
7. The lead. `camera_lead_s` and `camera_lead_max_L` are multiplied by the field value (not by the tick's zoom), so the lead keeps its share of the window in the field and a ring's pictures do not move. The rest place and the catch-up are shares and rates and stand as they are.
8. The shake. Where the zoom of the tick is under 1.00, `camera_shake_max_L` is multiplied by it, so a shake keeps its share of the close view; at 1.00 and over it stands as today, so a ring's pictures do not move. The scene's.
9. Who reads what. Spawning, the far removal, the start of an attack, the elite held at the edge, the top-up and the clearing before a boss read the rectangle shown, as rule 1 of `work/CAMERA.md` has it; a body is therefore born and taken away nearer to the knight while the view is close. The weapons' radial cap reads `base` until the weapons builder's answer is ruled on (What is UNKNOWN).
10. Reduce motion. The field's drift is the same with Reduce motion on: it is slower than a step of the eye and a step would be the field's only jump. The scene's test for a cut takes no change of the zoom for a cut that is not faster than the field's rate a tick. A ring's ease is cut as today.
11. The HUD and the marks. The HUD, the edge markers and every size set in points keep their device pixels at every zoom; the edge markers and the HUD-safe border are laid from the rectangle shown. What lies on the ground (danger marks, rings, pickups) is the world's and grows with the view.
12. Two steps. Step 1: the rule is built and lands with `field_zoom_start` at 1.00. There the field value is 1.00 from the first tick, the zoom is `ZOOM_NONE`, no hash moves and no stored ride is recorded anew; the rider field builder proves it on the stored rides. Step 2: the start value is set by a later addendum, in a round that records every stored ride, judged ride and replay anew, once.
13. A start may carry the start value. A run's start may carry a start value for the field (the contract's line); a start that carries none takes the setting, and its hash says which. The game itself sends none. Until Brandon has picked, the review copy may offer 0.67, 0.75, 0.83 and 1.00 on its review door, and no store build holds that choice.
14. No sine, fixed steps. Every piece is counted in the rules' fixed steps with the functions the camera uses today, so that a ride is equal in Node and in every browser.
15. The pack is not cut denser by this addendum. `pipeline/art/PACK.md`, line 386, and the test that holds the density equal to the windows are worded anew at step 2, by the sheets builder, to say what the close view then asks of the pack. Whether a part of the pack is cut denser is ruled on the scene's sheet of the enlarged look and on the megabytes, not here.

## What is UNKNOWN

- Whether 0.75 is the start Brandon wants. The scene's sheet of the four windows at 0.67, 0.75, 0.83 and 1.00 goes to him first; the choice on the review copy lets him pick by playing.
- How the pack reads drawn 1.31 to 1.33 times larger on the iPad and the upright phone. Nothing is measured yet.
- Whether the crowd's two numbers fit the levels. Two stills of the build show 119 bodies at step 9,049 and 139 at step 11,313 on the wide window, about two and a half and three minutes in (which ride and level the lead has not looked up), so the crowd, not the clock, may end the close view early; no ride has measured it.
- Whether an enemy that runs in unmarked from the edge leaves the rider too little time while the view is close. Asked of the enemies builder.
- Whether a weapon at its first ranks strikes past the edge of the close view, and how a hit out of sight looks. Asked of the weapons builder.
- Whether the first seconds grow harder because enemies are born nearer. The riders' table says it at step 2.
- Whether the view coming back in after an early ring fight (by up to a third at 0.75) reads well. It is today's kind of motion (1.25 back to 1.00), no new one.
- Whether Brandon keeps any of it.
