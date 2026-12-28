# Tablet first hand: steering through lift

Holding one steering thumb kept the first deal on the fallback layout until lift. The switch was not the unlock itself: the Lance still said Holy at E47, R0 and R2. Lifting changed the card geometry, title, tools, inventory and copy together.

## What changed

The live app still treats steering as mixed input. When neither existing selector supplies a fit and the mixed selector leaves the ordinary layout alone, a sole primary touch that started on the live field can now supply a picture only. It must still own the stick and match the original touch object, contact stamp, core and ride. The native first-run, first-offer, full-motion path checks the live lesson, fixed window, cards, motion and HUD fit. It reuses the existing dense entrance and resting face measurements, not a saved screenshot or simulated idle command.

That picture receives no hand seal, landing or lesson receipt. The second cue becomes visible at rest, but the steering lift itself buys nothing. Lift or cancel retires the tablet witness. The normal idle route must bind and submit again before the tested fresh tap. No changes to simulation, input timing, replay, data, fixtures or existing tests.

## Measurements

The regression drives the clock app with touch events and observes renderer submissions, replacing the graphics boundary. It earns H1 at T1659, not the earlier page observation's T405. The same visible transition occurred on both routes. These are backing pixels at 1024 × 768 CSS, DPR 2, text 100%, full motion.

| Observation | Before, held R2 | Before, lifted | After, held R2 and lifted |
| --- | --- | --- | --- |
| Gear wells / cues | 0 / 1 | 12 / 2 | 12 / 2 |
| Lance box x,y,w,h | 48,627,632,570 | 38,601,648,528 | 38,601,648,528 |
| Lance copy | Holy | Weapon, EVO | Weapon, EVO |
| Title y / reroll y | 301.552 / 1235 | 102 / 1298.876 | 102 / 1298.876 |
| XP track x,y,w,h | 20,64,1864,34 | 20,64,1864,34 | 20,64,1864,34 |

Across E0–47 and R0–2 the test compares the rack and XP to combat, checks the stagger and one New per visible face, and measures tool opacity and lesson timing. E47 still has one cue, third-card y 601.039 and tool alpha 0.556; R0 has two cues, y 601 and alpha 1. The original Lance center works on a new tap after lift. C0–23 grant nothing early; the next step records one pick, one rank-one Lance beside Greatsword, both lessons and unchanged charges.

## Checks and limits

The initial unpublished test incorrectly required an empty replay suffix. An active stick tells neutral off the field; the entrance keeps that change for 48 minus 21 steps. The corrected test verifies the incoming nonzero lean, the exact neutral sample at gate 1659 on E28, and no other new command until the single pick. The initial failure was not counted as the regression. A draft type annotation also narrowed the touch to null; the final code uses the declared touch return type.

Plan check and full single-threaded no-emit TypeScript passed. The same test bytes in b199ff5a failed on the submitted layout before the fix and passed afterward. The five unchanged tablet controls (15069, 11995, 14937, 14958, 11948) passed 13/13; tablet turn invalidation 11180 and landscape ride entry 15000 passed 33/33. No skips, todos, timeouts or as-marked cases.

This is not a new browser, GPU, performance or full-suite result. The adjacent interruption checks exercise existing routes, not every possible tablet multi-contact sequence. To back out, revert the product/report commit, then the test-only commit b199ff5a if restoring the original baseline entirely.
