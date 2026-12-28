# Restart: returning to a ready tablet while a phone file is outstanding

Base: a3ee283bd1662ef77101db977fbd28f7bca0c8e7, tree a5055ed4dee407ac257a2aea5bda3d4364f47b7f. This is a clock-host regression check, not a browser, GPU, network timing or appearance claim.

## Reproduction

At Text 125, start on a 1024 by 768 touch tablet, pause and open Restart. Tap the submitted confirm control, turn to 393 by 852 before the next callback, then give the page one 16.667 ms callback. The former ride ends by Restart and the new one starts on the upright phone, with its own cap and zero ticks. Immediately return to the tablet. Only the phone settings group_display file is held back. The other phone layouts come normally. The test uses the same stage, art and world boundaries as turn-restart-11292, the real layout map, page listeners, core and save logic. It inspects renderer submissions with their transforms. There is no game.draw drain during the hold.

Before the fix, all 40 callbacks left the gate at zero. The backing and CSS were tablet-sized but the HUD was still a 393 by 852 page drawn at scale 0.901408 with x offset 334.873. The relay stayed pending without Pause or Resume. Letting the phone request finish restored a native tablet Pause; Resume worked. The ordinary restart test changes both destinations before the callback, and turn-retry-11220 starts from an already running ride. Neither covers this startup dependency.

## Change and limits

The clock required the original family's complete layouts. Only a step of that clock could settle a later window. In src/app/game.ts the clock can now count the rest when a physical destination is pending and its complete layout set is held at the selected text size. The original debt remains until normal layout handling clears it. A replacement destination must qualify anew. No change to core stepping, loader retries, world readiness, the initial picture, or the normal settled ride.

After the change the same 40 submissions gave gates 0, 0, 0, then 1 through 37. Gates 1 through 12 were frozen. No world tick elapsed. While the file was still absent, the relay finished with one family change, an unborrowed identity-transform tablet Pause and a visible Resume. The late file did not displace it. Tapping Resume returned to the HUD with the same new ride and original phone cap. This checks one callback between turns, not a multi-step restart frame.

## Evidence

Node 20.20.2, npm 10.8.2, Vitest 5.1.2 (engine warning at install), Linux x64. Stock single-worker invocation, file parallelism and FS module cache off, default, JSON and as-marked reporters. No skipped, todo, marked failures or timeouts. Native JSON SHA256:

- tests/app/viewport/restart-return-11422.test.ts, unchanged SHA256 403c989eb06898745126546005e9147f452c08b83384fba2be93ef02ad1bf480. Red: one failure on the pending submission and gates, exit 1, 11014 ms, 3e71524f82087ffcd557550258dde30071901e4abad9b0e8bbb5743c48fc545d.
- Green: one pass, exit 0, 11006 ms, 66345989b2c5cd7f37e70ca5f2bdd59f9e131a0a72ce7c81c731f12862f4ae5d.
- Adjacent viewport tests: turn-restart-11292 (5), turn-retry-11220 (2), first-fit-11227 (6), turn-11169 (3). All 16 passed, exit 0, 32660 ms, 3e9f7e66901bead921dbf2f0e109e8736256aa9f2ff8f0aa345bab28ec9b1b44.
- Plan values check: exit 0, 336 bytes, SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725. TypeScript 7.0.2 --noEmit --singleThreaded: exit 0, both streams empty.
