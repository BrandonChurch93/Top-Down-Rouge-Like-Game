# Top-Down Roguelike: does making Blender assets make sense?

Prepared Nov 27, 2026, about 6:45 PM Mountain Time, by Project Planner, for Brandon's question of about 6:25 PM: "One thing I need you to look into if creating blender assets for this project makes sense?"

Labels: MEASURED (we ran, counted or looked at it), STATED (a named person or page says it), UNKNOWN (not established), PROPOSAL (mine, not yours until you say so). Three longer reports sit behind this one in the repo under `research/blender/`.

## Short answer

- Yes for a narrow part of the game, and only after a small test. PROPOSAL.
- The part is the knight, the horse and later mounts, the rider looks, and the mutation parts that sit on the mount. Possibly the lords.
- Not for the ground, the crowd of regular enemies, weapon effects or the interface. Those gain little.
- The game itself would not change. Blender would only be where pictures come from: a model is posed and photographed into flat frames, and the game plays those frames exactly as it plays painted ones today. STATED: Halls of Torment works this way. Its developer: "It's 100% 2D. It all works with sprites in 2D space. We create 3D assets in Blender and render them out via scripts as sprites." ([Halls of Torment developer on Steam](https://steamcommunity.com/app/2218750/discussions/0/3803901984159893279/))
- The catch: we have never made a character, an animal or an animation in Blender, and our one Blender project has not yet matched a painted picture. So it is a strong candidate, not a safe bet. One small test would settle it.

## Why the question matters for this game in particular

The base game does not need Blender. What you plan to add after it is what makes the question real.

Your plans, in your words (Nov 27, 2026): "six different animals", "like 20 different cosmetics for the player", and mutations that change the mount and stack.

- MEASURED (arithmetic): in the base plan, five elements each put a part on the horse at three steps. Each element is in one of four states (none, step 1, 2 or 3), so the horse alone has 4 × 4 × 4 × 4 × 4 = 1,024 possible appearances. With the sixth element it is 4,096. Then times six animals, then times about 20 rider looks.
- Nobody paints 1,024 horses. The only way is layers: one body, with parts drawn on top. With painted frames, every part must be painted again for every frame of the gallop, for every animal, and line up with the body each time.
- MEASURED: lining up is where our painted frames are weakest. In the motion test's knight, the cloak emblem changes shape between frames, armour details shift, and the drawn area swings by about 8 percent; the raider by 11 percent, the ogre by 13 percent. Each sheet was one generated picture, one take.
- With a model, a part is attached once and follows the body in every frame, every direction and on every animal that shares the skeleton.

Two studios describe exactly this wall:

- STATED: Hades draws its hero from a 3D model into flat frames. Its developer explains why there are no alternate outfits: one bow attack is "a 104-frame animation rendered at 32 angles. So that's 3,328 frames for that one short animation", and a second outfit "would mean having to multiply our entire already-substantial animation set". Piece-by-piece outfits are "quite feasible in 3D engines because you can just swap out a different 3D mesh/texture while reusing the same animation data" ([Hades developer on Steam](https://steamcommunity.com/app/1145360/discussions/0/1864993755183591660/)).
- STATED: Death Must Die draws its characters by hand. Its developer on showing gear on the character: "it's definitely months of animating" ([Death Must Die developer on Steam](https://steamcommunity.com/app/2334730/discussions/0/845131902478238165/)).
- STATED: the original Diablo II solved it with models. Characters were built in 3D and photographed "from many different angles (eight for all monsters, 16 for player characters)", and "Each part of a character's armor (the head, the torso, the legs, each arm, a weapon, and a shield) was rendered separately" ([Diablo II postmortem](https://www.gamedeveloper.com/design/postmortem-blizzard-s-i-diablo-ii-i-)).

One more driver: directions. MEASURED: today every figure faces one way and is mirrored for the other; there is no view from the front, the back or the diagonals. More directions cost a painted route a new sheet each, and cost a model only render time. Whether this game needs more than left and right is UNKNOWN.

## What our own work shows

All MEASURED from our repos unless marked.

- Blender runs in the cloud with no screen and no one clicking, driven only by scripts. It has run that way all evening on the weapons pack. Your computers are not needed to make assets.
- That pack is our only Blender evidence, and it is hard, rigid objects. By 6:17 PM, 18 of 19 weapons were stored as plain blockouts whose outlines match their pictures by 92.7 to 98.3 percent.
- The look is the hard part. After three rounds on the sample axe, the outline matches but the iron and crystal still do not match the painted picture. No weapon has a quality score yet.
- A free picture-to-3D tool was tried on that axe: right outline, "soft and blobby" detail, "not usable as a final game asset". Paid services have never been run by us.
- Nothing in any repo has built, rigged or animated a character or an animal in Blender.
- STATED by you, Nov 27, 2026, about the weapons pack: "This is just rigged with no animations currently because this is a test at this test is successful then yes we will be building characters and all types of animations." That test is still running.
- STATED by you, Nov 27, 2026, about the roguelike's painted look: "it's looking really good. I'm happy where it is." Anything from Blender has to match that look, not replace it.
- Render time looks affordable. A 1280 by 720 test frame at low quality (32 samples) takes 9.2 seconds on a four-core cloud machine; a weapon frame at the pack's look quality (96 samples, 720 by 1280) took 27.7 seconds on two cores. So 1,000 frames would be about 2.6 hours at the first rate and about 7.7 hours at the second (arithmetic). Game frames are smaller. Their real time is UNKNOWN, and so is the speed of your RTX 5080 desktop and MacBook Pro. (Corrected about 7:05 PM MT: the first version of this line called the 9.2 second frame weapon quality. It was a low-quality test frame.)

## What the tools can do today

All STATED by the pages linked; none tried by us.

- A person-shaped model can be given a skeleton automatically by several services. That part is mature.
- Four-legged animals are new. Meshy added automatic skeletons for four-legged animals to its automated route on Nov 18, 2026, and each comes "with a walking and a running animation" ([Meshy changelog](https://docs.meshy.ai/en/api/changelog)). Its library lists 127 ready motions across 11 animals, including horse, wolf and deer, but no bear, boar or dragon, and motion from a text description is "humanoid motion only" ([Meshy quadruped library](https://www.meshy.ai/animation-library/quadruped)). This matters when you pick the six animals.
- Models made from a picture come out as one fused lump. Tripo's own guide: "Straps, buttons, hair strands, and held props are often welded into the body mesh as one surface", and without rebuilding the surface it "pinches at the elbows and shears at the shoulders no matter how good the weights are" ([Tripo's Blender guide](https://www.tripo3d.ai/blog/ai-model-into-blender-workflow)). Capes, reins, antlers and armour plates are the usual failures.
- Repainting each rendered frame with an image generator to make it look painted does not hold together in motion: it "leads to severe flickering artifacts" ([research paper on frame-by-frame restyling](https://arxiv.org/html/2311.14343)). So the painted look has to be put on the model once, as its surface, not added frame by frame.
- Ready-made free animated packs exist (knights, animals), but they are simple, blocky and cartoon-like ([Cinevva's list of free rigged models](https://app.cinevva.com/guides/free-rigged-3d-character-models)). PROPOSAL: not a fit for your bar.
- Meshy's paid plan is listed at $20 a month ([Meshy pricing](https://www.meshy.ai/pricing)). Which plan the automated route needs is UNKNOWN.

## Four ways to make the moving art

PROPOSAL. A judgement in words, not test results.

| Way | The look | More directions | Looks, mounts, mutation parts | Main risk |
|---|---|---|---|---|
| Painted frames, as now | The look you already like | A new sheet each time; drift between sheets | Each part repainted per frame and per animal | Repeat work grows with every later feature |
| Flat painted parts moved by a 2D skeleton | Keeps the brushwork | Poor: a new set of parts per view | Good in one view only | A gallop seen from above bends the parts badly |
| Blender models photographed into frames | UNKNOWN until tested against the painted look | Cheap once the model exists | Attached once, follows everywhere | The look, and animal motion, made without a 3D artist |
| Models drawn live by the game | Furthest from the current look | Free | Best | A new engine path; phone cost UNKNOWN. STATED: Deep Rock Galactic: Survivor's phone version had to rebuild how its crowd is drawn ([Unity](https://unity.com/blog/optimizing-deep-rock-galactic-survivor-for-mobile)) |

PROPOSAL: the fourth is out for this game. The third is the only one worth testing against what you have.

## Asset by asset

PROPOSAL.

| Asset | Gain from Blender | Chance it works today | Suggested |
|---|---|---|---|
| Knight and horse | High: directions, parts, mounts all hang on it | UNKNOWN. Person skeletons are mature; automatic horse skeletons are new this autumn | Test first |
| About 20 rider looks | High: swap a helmet or cloak on one skeleton | Follows the knight test | Decide after the test |
| Mutation parts on the mount | High for plates, crowns, spurs, masks | Rigid parts are the easiest thing to attach | Decide after the test |
| Mutation effects (fire stream, hoofprints, ring of light) | None | Already work as 2D effects | Keep as they are |
| The other five mounts | High | Depends on the animal; see the Meshy list above | Weigh when you pick the animals |
| Lords and lesser bosses | High value: big on screen, need readable wind-ups. Also the highest risk: flaws show most at that size, and their attacks are not in any ready-made motion library | UNKNOWN | Only after the knight and horse pass |
| Regular enemies | Low: 54 to 165 pixels on screen, four-frame walks already read | Not needed | Keep painted |
| Weapons in play | Low: they are effects 20 to 64 pixels across | Not needed | Keep painted |
| Ground, effects, interface | None | Not needed | Keep painted |

The two researchers disagreed on the bosses, one from how studios work and one from what the tools can do. Both are right, which is why they are last in line.

## The test that would settle it

PROPOSAL. A throwaway, like the motion test. No limit of time or money is assumed here; you set those if you want it run.

1. Make one model of the knight and one of the horse from the existing pictures.
2. Give both skeletons, put the knight in the saddle, play a gallop.
3. Photograph them from the game's camera in eight directions at game size, with a painted surface and an ink outline.
4. Swap one armour shape, and attach two mutation parts at once (for example the iron face plate and the flame mane).
5. Put the result into the existing motion test beside the painted knight, on the same ground, with the same 300 enemies.

How it is judged:

- By your eye, at phone size: does it belong on the painted ground, or does it look like plastic?
- The gallop: do the legs bend like a horse's, and does the knight stay in the saddle?
- The parts: do they stay on through every frame and direction?
- A second edit (a new colour, a moved part): is it quick, or does it need frames fixed by hand?

It stops at step 3 if the look fails; nothing after that would rescue it.

What it would need from you:

- Your go.
- A picture-to-3D service, since the free one we tried on the axe gave a blob. That means an account, and your word that the knight and horse pictures may be sent to it.

The other route is to wait: by your own words the weapons pack is the test for characters, and it will show whether script-built Blender work can reach a painted look at all.

## What this does to the base plan

- Nothing is changed. The base stays on painted frames in the current engine.
- One note is added to the base plan: the knight and horse should be loaded as one swappable sheet (frames, directions, where parts attach), so that if a Blender version wins later it replaces the pictures without touching the game.
- A third catch in the base plan, found here: its mutation table puts 15 attached parts on the horse. Painted, with six gallop frames and one direction, that is 90 aligned overlay pictures (arithmetic), which is the kind of work our painted frames do worst. In the base they could start as effects and simple overlays and gain their attached parts once the art route is decided. PROPOSAL, not a change.

## Still UNKNOWN

- Whether a Blender render can match the painted look at game size. This is the whole question.
- Whether an automatically built horse gallops convincingly with a rider.
- How good the paid picture-to-3D services are on a knight or a horse.
- Render time for a full set of frames, in the cloud or on your machines.
- Whether the game needs more than left and right facing.
- How the weapons pack turns out.

## Open, for you

Only one thing: run the knight and horse test now, wait for the weapons pack to finish first, or leave Blender out.
