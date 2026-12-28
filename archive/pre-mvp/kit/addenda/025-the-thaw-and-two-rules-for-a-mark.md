# Addendum 025: the thaw, and two rules for a danger mark

Dec 4, 2026, 12:16 PM MT. Written by the manager (the chat the kit calls Project Planner: addendum 001, The name).

Three topics, each ruled in the manager's mail BUILD-56 and written here as its rules. The first: how the ice of a Freeze leaves a body that lives (point 1; `work/manager/BUILD-56.md`, lines 7 to 15). The second: a danger mark under the ice of held bodies (point 2; the same file, line 17). The third: how strong the effects that a mutation line draws in the field are drawn inside a danger mark (point 4 (d); the same file, line 25). The first adds rules where the plan is silent. The second leaves the build's order standing and adds one outcome. The third rules by the like rule a case that the plan's list does not name. No setting is made, no setting of the plan changes and nothing under `game-plan/` changes. This addendum brings no ruling that the mail does not have. What it says of the painted ice under What is UNKNOWN rests on point 3 of the same mail (the same file, line 19). The lines quoted here were read on main 4d1742f0.

## The thaw: the fact

- The plan's look and the plan's rule. `game-plan/GAME-PLAN-systems.md`, line 175: `an ice block over the body for Freeze`. `game-plan/BALANCE-build.md`, line 94 (LR80): `At the thaw the body, clocks and marks resume from the same point`. On how the ice leaves the body the plan says nothing. STATED in the Builder's forty-second mail (received Dec 4, 2026, 9:34 AM MT): `The plan is silent`.
- As built. STATED in the same mail, of the bodies' builder's pick: `the ice is gone at once, no fade and no breaking`.
- Why a thaw is shown. A thing drawn on a body that is gone between two frames reads as a fault of the drawing, and it marks nothing at the moment a held body turns dangerous again.
- What others do, each page read by the manager on Dec 4, 2026, STATED by the pages and not measured in a running game. Games that draw ice on a body break it. Pikmin 4: `When an enemy unfreezes by itself, the ice cracks` ([Pikipedia, Ice](https://www.pikminwiki.com/Ice)). Paper Mario: The Thousand-Year Door: `when the ice breaks` ([Super Mario Wiki, Frozen](https://www.mariowiki.com/Frozen)). Enter the Gungeon marks the end by a sound: `Being completely frozen ends suddenly` ([Enter the Gungeon Wiki, Status Effects](https://enterthegungeon.wiki.gg/wiki/Status_Effects)). And Riot's guide to its effects, read in a third party's transcript since Riot's own link was dead that day: `ALL EFFECTS SHOULD HAVE ANTICIPATION AND DISSIPATION` and `OUTROS SHOULD BE CONSIDERED AS A SECONDARY EFFECT` ([a transcript of Riot's VFX style guide](https://www.slideshare.net/slideshow/vfx_style_guide-aaaaaaaaaaaaaaaaaaaa-pdf/272115497)).
- A death is near a thaw in kind. `game-plan/ENEMIES-behaviours.md`, line 65, of the frost death: `freeze it, then crack that shell into small faceted ice glints, not recognizable anatomy`, with `Flat rime fades in 1.50 s`. Pikmin 4 parts the two: at a thaw `the ice cracks`, and an enemy defeated while frozen `will instantly shatter into chunks of ice without leaving a corpse` (the same page).
- Two more things a thaw must not be taken for. `game-plan/SOUND.md`, line 349, of the Frostfire Maelstrom: `a Frozen foe shatters`. Line 481, of land 5's shards that hurt: `Three shards fly up to 2.30 L in 0.50 s along their lines`.
- How many bodies may thaw on one tick. `game-plan/GAME-PLAN-systems.md`, line 127: the Phial `Freezes ordinary enemies on screen`, for `phial_freeze_s`, 2.0 s (`game-plan/BALANCE-build.md`, line 125). A Winter Crown tries a Freeze on every small foe in its cone at one breath (line 157: `attempt direct Freeze instead of two Chill stacks on small foes`). The Builder's frost sheets, read by the manager, hold 17 and 28 bodies in one cone.
- The pictures' memory. STATED in the Builder's forty-second mail: `land 1's pack with the two giants of land 1 packed is 110.8 MB once loaded`, under `a working ceiling of 115 MB`. The painted ice's first take already holds `four loose shards for the breaking`, by its recipe as the mail BUILD-56 quotes it (`work/manager/BUILD-56.md`, line 15).
- The sound. `game-plan/SOUND.md`, line 342 (W068), has the freeze: `Water freezing solid in an instant`. The plan's list has no thaw, and house rule 17 stands.
- A long hold. On a hold of 2.0 s the player plans by its end. In Pikmin 4 the held enemy `will shake violently` when `there's about one second left` (the same page). In Borderlands: The Pre-Sequel `the ice covering its body will begin to vibrate before disappearing` ([Borderlands Wiki, Cryo](https://borderlands.fandom.com/wiki/Cryo)).
- Reduce Motion. The plan's own table ends such things in a plain fade: `0.20 s opacity fade` (`game-plan/GAME-PLAN-settings.md`, line 98) and `0.15 s opacity fade` (line 100), and lines 101 and 104 are of the same kind.

## The thaw: the rules

1. The ice never leaves a living body in one frame: it breaks and falls away.
2. The rules of the Freeze are not touched. The body is free on the rule's tick, and from that tick it never reads as held: the break begins on that tick, its first picture already broken, and the body moves while the pieces fall. LR80, `status_freeze_s`, the immunity and the elite's half stand as written.
3. The ice alone breaks and the body is whole. A thaw is never taken for a death. It is the lesser of the two in every measure, smaller, weaker and shorter than the plan's frost death. The body stands whole through it and is seen to move. It leaves nothing on the floor, the rime being a death's.
4. Nor is a thaw taken for the Maelstrom's shatter. At a death while held the death's own finish governs, and no thaw is drawn over it. The pieces fall at the body's feet and are gone; none flies like a shot.
5. No flash at a thaw, under any Flashing setting, and never the danger colour (`weapon_mark_colour_rule`, `game-plan/BALANCE-weapons.md`, line 1212). Under Reduce Motion the ice fades plainly and no piece flies.
6. The frame's time holds where every held body on screen thaws on one tick. How it holds is the Builder's: fewer pieces a body in a crowd, the plain fade past a count. The measure that point 6 (d) of the mail BUILD-53 owes, the frame's time with a whole pack frozen at each window's cap, takes the tick of the thaw with it. The breaking costs the pack no picture a body: the pieces are shared by every body.
7. No sound is asked. The thaw is silent until Brandon says otherwise.
8. A long hold tells its end before it comes. That is built with the Phial and not before. The ordinary Freeze of 0.75 s needs none. Under Reduce Motion the telling is a still change and no shake.
9. When: with the painted piece of the ice; if the ice of code stays, with it. Until then the ice goes at once, as built, and nothing waits. It is shown on the strip that point 6 (d) of BUILD-53 owes (the ice coming, its end at the thaw, a death in it) and in the frost's film, a thaw beside a frost death. Of the coming, for that strip: the plan's sound has it `Water freezing solid in an instant`, so a growth of a few ticks is the most that bears.
10. Brandon. These rules are the manager's, made in his place, and his word replaces them. In play they change this: when a Freeze ends on a body that lives, its ice is seen to break and fall away, where the build had it gone at once. No rule and no time of the Freeze changes. A sound for the thaw is his to add.

## A mark under held bodies: the fact

- What a mark is, and where a body stands. `game-plan/GAME-PLAN-settings.md`, line 111: `A ground mark is danger paint on the floor that shows a hit before it lands`. `game-plan/LEAD-RULINGS.md`, line 456 (LR333): `One ground plane`. The crystal is the body's, and a body stands over the floor's paint. The manager found no line of the plan that draws a mark above a body.
- As built, by the Builder's ruling, STATED in its forty-second mail: `the mark is drawn under the bodies, so beside the body the crystal veils it`.
- One crystal on one body hides little of a mark; what it covers it leaves faint or hides. MEASURED on the Builder's sheet and STATED in the same mail, of a Gargoyle Hound in a Heavy Cleave's mark in the wide window: `of the mark's 60,456 px 2,031 lie under the ice (3.4 percent); 1,088 of those still show it at 0.222 of its strength, 943 are hidden`. READ by the manager in that sheet's measures file (`assets-src/body-common/proof/ice-built-measures.json` at e4cff2e3): the same four numbers and the same strength, and of the 1,088 px that still show the mark 36 are seen by more than 15 of 255.
- A held pack is another thing. By the same file the crystal is about a third wider and a third higher than its body: on the upright phone it is 61 by 82 px, drawn over a regular Boar Raider whose box is 47 by 62 px. So in a pack the crystals close the gaps between the bodies, and it is in those gaps that a mark under a pack is read.
- Why it matters at that very moment. A Freeze is the player's opening, in the plan's words `the honest gain is a larger safe opening` (`game-plan/BALANCE-build.md`, line 87). So he rides at a held pack, and a mark under it is one he must read. A Winter Crown tries a Freeze on every small foe in its cone at one breath, and the Phial holds every ordinary enemy on screen.
- The plan's purpose, and a way. `game-plan/BALANCE-weapons.md`, line 1208: `Enemy danger marks must stay readable over every weapon effect`. The approved FX4-6 and FX4-7, moment 2, show a way: their ice is seen through.

## A mark under held bodies: the rules

1. The order stands as built: a danger mark is drawn under the bodies, and so under a held body's ice. A mark need not show whole through one crystal.
2. A danger mark that is seen between the bodies of a free pack is still seen between them when the pack is held.
3. How is the painter's. It is measured on the sheet that point 6 (d) of BUILD-53 owes: the pack half frozen, with a mark laid under it.
4. It is ruled for the ice that is kept. The ice of code is a working look and is not mended for it now.
5. Brandon. These rules are the manager's, made in his place, and his word replaces them. In play they change this: where a pack is frozen over an enemy's danger mark, the mark is still read between its bodies, as it is while the pack is free.

## A mutation's effects inside a mark: the fact

- The plan's rule and its list. `game-plan/BALANCE-weapons.md`, line 1208: `Enemy danger marks must stay readable over every weapon effect`. The weapons that line lists, with `all six fusions`, are drawn inside a mark at `effect_in_mark_alpha`, 0.40 (line 1210), and `the mark itself is never dimmed`. The same line gives a shot the same guard: within `shot_clear_radius_L` `of a drawn enemy missile the listed weapons draw at this share too`. The list names no mutation.
- The plan dims a mutation's effects elsewhere. `game-plan/GAME-PLAN-settings.md`, line 34, of the player's slider: `Dims player weapon, explosion and mutation layers`. `game-plan/GAME-PLAN-systems.md`, line 361: `effect brightness dims mutations too`.
- The manager's fault. In the mail BUILD-55, point 7 (b), the manager named Frost Horn's place on that list for the frost breath. The breath is a mutation line's and is not on the list.
- As drawn on the sheets. On the Builder's sheets the frost breath and the steel pulse's crescents cross a mark's edge at full strength. Those stills are laid by script, so it is named for the build only.

## A mutation's effects inside a mark: the rules

1. Inside an enemy danger mark, and round a drawn enemy shot, the effects a mutation line draws in the field are drawn at `effect_in_mark_alpha` (0.40), as the listed weapons are, and the mark is never dimmed.
2. It holds for the frost breath, the steel pulse and the Rot's splash, and for the like of them in the lines to come.
3. What the mount itself wears is not touched by it.
4. Brandon. These rules are the manager's, made in his place, and his word replaces them. In play they change this: where an effect of a mutation crosses an enemy's danger mark, the effect is drawn fainter there and the mark stays whole.

## What is UNKNOWN

- How the break looks. The painted ice's first take holds four loose shards for it, and the manager has seen no strip and no film of a break. It is built with the painted piece, or with the ice of code if that stays (rule 9 of the first part). Of the painted ice the manager has looked at the first take alone.
- Whether the painted ice is kept. The ice of code holds as the working look until the Builder's word on the painted piece's sheet.
- What a thaw of every held body on one tick costs a frame. The measure of rule 6 of the first part is owed.
- Whether a mark is seen between the bodies of a held pack. The sheet of rule 3 of the second part is owed.
- How a long hold tells its end. It is built with the Phial.
- Whether Brandon wants a sound for the thaw.
