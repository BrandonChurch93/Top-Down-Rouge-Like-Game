# Addendum 066: which thumb rides and where the aim ring stands

Dec 17, 2026, 11:39 AM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: how two touches on the field take their jobs. This clarifies rules 2, 3, 4 and 7 of addendum 064. It widens one sentence of rule 3: a finger already down above the riding zone can aim when the riding thumb lands. It records the choices of Dec 16 behind the touch work. It does not ask for a new control.

## The words and the reason

Brandon, in the build chat, Dec 15, 2026, 12:11 AM MT, as recorded in 064: "A right thumb control lets you aim wherever you want while you walk with your left thumb." On Dec 16, 2026, 10:36 PM MT, as recorded in 065: "I still notice your attacks only go the way you face? On PC it should follow your mouse cursor, and on touch screen your left thumb should move you and your right thumb should point attacks."

On a phone held on its side, the right thumb can be resting above the riding zone when the left thumb lands. It should not need to lift and land again. Nor should a drag made before the knight could ride point an attack. That is why the aim ring starts at the resting thumb's current place in that case.

## The rules

1. Read the contacts together once per displayed picture, even when no step of the game runs. If several steps run, settle the contacts once before the first. Two new contacts still down at the same reading count as simultaneous. There is no further grace period.
2. A new touch can take movement only in the riding zone of `game-plan/BALANCE-feel.md`, lines 270 and 279 (`touch_stick_zone_pct`). If both land there together, the left one rides. If only one is there, that one rides, whichever side it is on. A thumb already riding keeps its job until it lifts. This is not a fixed split of the screen. If the right thumb lands low a reading earlier, it rides and the left thumb aims.
3. With a riding thumb down and no aim thumb, the earliest eligible other touch still on the field takes aim. It may have landed before, with or after the riding thumb. Pause, live buttons and lists keep their touches. A dimmed button cannot start aim; it does not take away a touch's old right to ride.
4. For a fresh aiming touch, the ring is centred where it landed. For a touch waiting from an earlier reading, centre it where it is when the riding thumb lands. Measure the dead zone and direction from that same point. Until the thumb has dragged beyond the dead zone it gives no direction. The ring stays there, even with the movement stick set to fixed. There is no second fixed pad. Like the movement stick, it is hidden when the ride takes no steering.
5. The aiming thumb can keep aiming while the rider stands still after the movement thumb lifts. It never takes over movement. A new eligible low touch can start movement again. A third finger passed over while the two jobs are taken cannot take either job by staying down. A lift of the aim thumb ends its aim and clears its ring.
6. With Second thumb aim off, the first eligible touch rides as before, even if another lands to its left in the same reading. There is no aiming touch and no second ring. The rule for a single touch is unchanged.
7. Of eligible aim directions, the aiming thumb takes precedence, then the controller's right stick when enabled and deflected, then an active mouse. Addendum 065, rules 3 and 4, still decides when the mouse is active: a touch or use of a controller silences it until the required new mouse movement. That order is not permission to revive an old mouse position on release.
8. For a thumb aiming straight up or down, keep the last side of the rider's picture, or his current side if none was told. The aim is exactly vertical. The side is not a sideways component of the aim.

## What this covers

These are the lead's Dec 16 rulings pr482 (1) to (3), pr506 (2), pr508 (1) and pr530, with the team's choices of no extra grace and no promotion of a passed-over finger. This introduces no setting, text, balance change or new override. Addendum 064 still owns the setting, aim dead zone, release and required checks; 065 still owns the pointer. The two rings are working looks, not approved art.

MEASURED by reading trial T76 at `63d98d3b`: `src/app/inputs/touch.ts` selects the contacts and keeps the anchor. `src/app/thumb-wire.ts` reads them. `src/app/game.ts` passes the anchor to `src/app/stick-look.ts`. The order of eligible directions and the side for a vertical thumb are in `src/app/inputs/face.ts`. See `tests/app/second-thumb.test.ts`, `tests/app/thumb-wire.test.ts`, `tests/app/second-thumb-tells.test.ts` and `tests/app/aim-ring.test.ts`. This is a code reading, not a pass of the combined game or a release. The pointer activation rules of 065 are still owed at this revision. UNKNOWN at writing: how easy the two controls are to use on a physical phone.
