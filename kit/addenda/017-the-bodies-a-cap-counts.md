# Addendum 017: the bodies a cap counts

Dec 4, 2026, 1:33 AM MT. Written by the manager (the chat the kit calls Project Planner: addendum 001, The name).

One topic: which bodies a device's cap counts, and so how the kit's measure M6 is read. It reads `game-plan/BALANCE.md`, lines 299 to 301 and line 309, with `game-plan/ENEMIES-bosses.md`, line 107, `game-plan/ENEMIES-lords.md`, line 41, and `kit/07-QUALITY-BAR.md`, line 38. No setting is made. No value of the plan changes and nothing under `game-plan/` changes. The kit's file is read here and is not changed. The lines and the code named here were read on main 43ae4af6.

## The fact

- The plan gives each device a cap and says whose it is. `game-plan/BALANCE.md`, lines 299 to 301: 150, 220 and 300 ordinary, and 220, 300 and 450 during an event, for the phone, the iPad and the computer. Line 309: `When a device's cap stops the director, the budget it could not spawn is turned into toughness`.
- The helpers of a fight have caps of their own. `game-plan/ENEMIES-bosses.md`, line 107, the live limits of a boss's helpers by role: `Breaker 0; Marksman 0; Bombardier 3; Skylord 4; Warlord 6; Runner 2.` `game-plan/ENEMIES-lords.md`, line 41, of a lord's: `Per-phase live caps below include any helper subspawn, but never ordinary waves.`
- The kit's measure. `kit/07-QUALITY-BAR.md`, line 38, M6: `the count of enemies alive never passes the cap of the row the window takes, ordinary or event`. It names no body that is left out.
- As built, read by the manager and not run: the director counts `The bodies the enemies module moves that are on the field` (`src/sim/director/index.ts`, `bodies`), a part left out, and stops the arrivals of the waves and of the elites at the ordinary cap (the same file, `ordinaryCap`). The file marks that as its own PICK, because the plan does not say which bodies a cap counts. READ by the Builder's lead and STATED in the Builder's mail to the manager of Dec 3, 2026, 8:47 PM MT: `the lord's body is the boss module's, so the director's own count read 150 and held`.
- MEASURED by the Builder's riders' table, STATED in the same mail: on level 10 of land 7, on a sideways phone, seed 0, ticks 63,987 to 64,046, `151 bodies stand against cap_phone 150: 150 the director laid and the lord's own body in her warning second`. By the letter of M6 that is one over.
- When a body stands beside a full field. A lord: `game-plan/ENEMIES-lords.md`, line 26, `At that beat the lord appears harmless at the entry gate`, and in the same line `Suspend waves and freeze the level clock at 15:00.`, with the field cleared 1.0 s into her warning. A boss: `game-plan/ENEMIES-bosses.md`, line 57, `The waves stop spawning at the first frame of the warning`; line 67, `At 1.0 s into the warning every ordinary enemy on the screen dies at once`; line 60, at 3.0 s `the boss enters from its marker`. So a lord stands beside a field that may be full for the first second of her warning, and a boss enters after the clearing.
- What the genre's leader does, STATED by its wiki and not measured: when 300 or more enemies are alive the game spawns no more of them periodically, and only bosses and the enemies of map events can spawn ([Vampire Survivors Wiki, Enemies](https://vampire-survivors.fandom.com/wiki/Enemies)). The plan names that game's caps beside its own, `game-plan/BALANCE.md`, line 305: `Vampire Survivors has a soft cap of 300 and a hard cap of 500`.

## The rules

1. A device's cap, ordinary or during an event, is of the bodies the director lays. That is the Builder's PICK as built, and it stands.
2. The body of a boss or of a lord, and the parts of a body, stand beside the cap. They are counted in no row.
3. The helpers a boss or a lord calls are held by their own caps, the two lines above and the cards they point to, and not by the device's row. A helper cap that is not held as built is a fault and is mended red first.
4. M6 is read of the director's count. The gate and the riders' table print both counts, the director's and every body alive, and judge the director's. A count of every body alive that passes the row's cap is no fault of M6 where rules 2 and 3 account for all of what is over.
5. Brandon. These rules are the manager's, made in his place, and his word replaces them. In play they change nothing: the game is left as built.

## What is UNKNOWN

- The most bodies that can be alive at once in each window with a boss's or a lord's body, its parts and its helpers. The manager asked for it on Dec 4, 2026; the lords' numbers are not in. When they are, the manager says by mail whether the densest scene of the budget run is laid anew. The manager ran nothing.
- Whether a boss's count of its helpers sees a helper's child. `game-plan/ENEMIES-behaviours.md`, line 699, names such a child a helper: `including anything those helpers spawn`. Line 41 above counts it for a lord. Line 107 says nothing of it for a boss. The Builder has asked its bosses' agent what is built, and the manager rules by mail when that is in.
- Whether any helper cap is passed as built.
