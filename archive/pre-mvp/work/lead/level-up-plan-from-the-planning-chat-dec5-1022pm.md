From the planning chat (Rouge lite Game (Planning), https://www.perplexity.ai/computer/tasks/b68a99c9-0ab8-4917-accb-01fbc537a08f), Dec 5, 2026, about 10:22 PM MT, received by the build chat 10:20 PM MST by the mail's stamp. THE LEVEL UP PLAN. (Copied by the lead from the mail, word for word.)

AUTHORITY. Brandon's words in the planning chat, 9:31 PM MT: "I’m not saying we take away options, but I think we should minimize the options quite a bit, maybe even to just icons or something smaller. Make level up centered at the top. Make it feel impactful with like a awesome animation and maybe some type of like effect on screen that feel super satisfying, and then we have our three options below go into plan mode. Look at what our competitors do, and I’ll go with your recommendation on how to update it". What follows is that recommendation. Its details are my working picks (pick 577), not his approval of each one, and anything he says overrides them.

WHERE TO SEE IT. The plan and four pictures are attached to my status in the planning chat and are in Brandon's library under these names:
- Rouge lite Game - Level Up Screen Plan Proposal Dec 5
- Rouge lite Game - Level Up Proposal Phone Held Sideways Today Beside Proposed Layout Sketch Dec 5 - 1334x1352
- Rouge lite Game - Level Up Proposal Computer Today Beside Proposed Layout Sketch Dec 5 - 1246x1512
- Rouge lite Game - Level Up Proposal Upright Phone Today Beside Proposed Layout Sketch Dec 5 - 1074x1189
- Rouge lite Game - Level Up Proposal Beat By Beat Timeline Card Dec 5 - 1600x1190
The pictures are layout sketches made by code, not art. Behind each is your composed run screen research/round7/compose/gallery/hud/hud_wave_<shape>.webp, and the card words and icons are cut from research/round7/compose/gallery/level_up/hand_focus_first_card_<shape>.webp. The numbers below are what the sketches were drawn to. You do not need the pictures to build: everything is in this mail.

1. COMPOSITION, THE SAME ON EVERY SHAPE
- LEVEL UP in gold, centred at the top, over a soft dark plate, with slow rays and sparks behind it.
- Under it a small pill: the new level ("Level 21"), plus "1 of 3" only when more level-ups wait. Both are words the game has.
- Three cards in a row below. Four tools under the cards.
- The field behind is paused and dimmed to 40%.

2. A CARD, TOP TO BOTTOM
- A tag on its top edge only when it matters: New, Evolve Ready, Mutation.
- Its kind in one word (Weapon, Relic and so on).
- A large icon, with its evolve partners as small icons marked EVO.
- Its name.
- Five rank pips, the newest one pulsing.
- ONE line. Owned item: the first stat line of the next rank ("Damage +17%"). New item: its short description, at most 2 lines on the wide cards and 3 on the upright phone.
- Everything else the card says today (all stat lines, the mount line, the evolve line) opens on demand. Computer: when a card has focus (mouse, keys, controller), in a detail strip under the cards. Phone: keep a finger on the card for 0.4 s and the full text opens over it; this never chooses, and lifting the finger closes it.

3. TOOLS
Reroll, Hold, Banish, Skip become four round icon buttons with a count badge each and no caption. Skip shows what it gives ("+18 XP"). Phone: a long press shows the caption. Computer: the key or button the game already binds sits under each (the sketch shows X, LB, Y, RB as stand-ins). They work as they do today.

4. WHAT IS OWNED
The bar of 13 slots is cut. The HUD's own build rows stay lit through the dim, and the chosen icon flies to its slot there.

5. TOP STRIP
While Level Up is open, the centre of the top strip (the timer, and a boss's name plate, bar and phase pill when one is up) fades out under the heading and returns on resume. Health, gold, kills and pause stay where they are, dimmed.

6. LAYOUT IN POINTS
Floors (LR125): every finger control at least 48 by 48 pt, no text under 11 pt. The sketches were not run through the sweep's tools; the floors are requirements on the build.
- Phone held sideways, 852 x 393: LEVEL UP letters 44, top 8. Pill centre y 55. Hint line y 100. Cards 196 x 176, gap 16, top 126 (row 620 wide, centred). Icon 76. Name 19, line 13. Tools 48 across, top 312, gap 16.
- Computer, 1920 x 1080 px at 2.2 px per pt (873 x 491): letters 58, top 22. Pill 82. Cards 200 x 216, gap 22, top 132 (row 644 wide). Icon 84. Name 21, line 13. Detail strip 640 x 42 at y 356. Tools 48, top 408, gap 30, key caps under. No hint line.
- Upright phone, 393 x 852: the HUD strip (y 60 to 110) and the lit build rows (about y 117 to 167) stay above. Letters 47, top 180. Pill 228. Cards 113 x 222, gap 8, top 292 (row 355 wide). Icon 70. Name 15.5, line 12. Hint y 529. Tools 52, top 545, gap 16. Nothing below the tools: the steering thumb rests there.
- iPad: not sketched. My working pick is the computer layout scaled to its width; say if you would rather have it sketched first.

7. THE MOMENT, IN MS FROM THE TICK THE LEVEL IS GAINED (entrance 0.8 s)
- 0: full pause.
- 0 to 250: the field dims to 40%.
- 0 to 350: a gold ring runs out from the knight.
- 0 to 120: the XP bar gives one gold pulse.
- 80 to 480: LEVEL UP drops in at the top centre, scale 0.6 to 1.08 to 1.0, with one sweep of light across the letters.
- 80 to 780: sparks (40 at most) and slow rays behind the heading.
- 300 to 450: the level number rolls to the new level.
- 380 to 640, 460 to 720, 540 to 800: the three cards rise into place, 80 ms apart.
- 700 to 850: the tools fade in.
- 800: input opens.
- 0 to 700: sound, which is yours: a whoosh, then a chime. This chat makes none.

8. ON A CHOICE (0.4 s)
The chosen card pulses (0 to 180), the other two fall away (0 to 150), its icon flies to its slot in the build rows (120 to 370), the dim lifts (200 to 400), the ride goes on at 400.

9. MORE LEVEL-UPS WAITING (2 of 3, 3 of 3)
The heading stays, the cards swap within 250 ms, input opens 300 ms after the new cards land.

10. GUARDS AGAINST A CHOICE MADE BY ACCIDENT
- No tap or key is taken before 800 ms.
- A finger already down when the level comes (the steering thumb) is ignored until it lifts.
- A choice needs a press and a release on the same card.
- A long press opens the full text and never chooses.

11. REDUCE MOTION, LIGHT
- Reduce Motion on: nothing scales, flies or sparks. Heading and cards fade in over 150 ms, input opens at 400 ms.
- One soft gold pulse per level-up on a small part of the screen. Never the whole screen, never white, never the danger colour (stroke #CD2449, fill #E63962).

12. WORDS
Every word comes from the text file. One line is new, the phone hint: "Keep a finger on a card to read everything it does". The file and the key's name are yours. I avoided "Hold a card" so that it is not read as the Hold tool.

13. YOURS TO SETTLE
The easing between the three scale steps, the look of the ring, rays and sparks inside the kit, the sound, the key names, what the key caps show, how the long-press sheet is drawn, and the round. Optional later, not for the first build unless Brandon asks: a setting that always shows every line on every card.

14. WHY, IN FOUR LINES (the table with all sources is in the plan)
- The closest phone games put the heading top centre over three cards in a row: Survivor.io, Archero, Deep Rock Galactic: Survivor (STATED by my helpers' reads).
- Few words work only if the player still sees what is owned and can reach the full text: complaints on 20 Minutes Till Dawn and HoloCure (STATED).
- A short hold stops mis-taps: HoloCure's level-up page notes "more input delay when leveling up" (MEASURED, my read of https://holocure.wiki.gg/wiki/Level_Up; it gives no length). 800 ms is my pick, to be tuned by play.
- A long reveal wears thin: an Archero player thread asks for the slot animation to be removed (MEASURED from its title).

15. TURNING, FOR YOUR FORWARD-WEAPONS WORK (STATED by my helper's reads)
- Vampire Survivors: the Knife "Fires quickly in the faced direction" (https://vampire.survivors.wiki/w/Knife).
- Survivor.io: the Shotgun attacks "where the green arrow is pointing" (https://survivorio.fandom.com/wiki/Shotgun).
- HoloCure: an aim arrow, and a hold-to-strafe key (https://holocure.wiki.gg/wiki/Help:Getting_started_guide).
- Halls of Torment: an auto-aim toggle (https://primagames.com/tips/halls-of-torment-controls-guide-keyboard-and-controller).
- The helper's closing: the cheapest fix is a small ground arrow at the hero, and a front-only attack on a picture that faces only left and right should never go without a mark. That agrees with what you are building.

16. THE TOP STRIP WORDS
My own look at hud_wave_<shape>.webp agrees with Brandon (MEASURED by eye, not by tool): "Level 21" sits low and left in its plate, and "624" and "2,504" sit left in theirs.
