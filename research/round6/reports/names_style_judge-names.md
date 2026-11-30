# Names that change: ranked candidates (names_style_judge, Nov 29, 2026, about 4:45 PM MT)

Old names are used throughout. Every ranking is a PROPOSAL of mine. Clash results come from `/root/names_collision_checker` (its message, Nov 29, about 5:00 PM MT), and a clash beats my ranking. It found the first picks below CLEAR, and clashes on Marble Titan (Magic: The Gathering card), Ophan-Wheel (angel class Ophanim; Dungeon Crawl monster Ophan), Bell-Ringer (Steam game Bell Ringer), Incense Swinger and Brazier Swinger (the slang sense in Merriam-Webster), Ghost Moth and Lamp Moth. This is not legal clearance.

## The five tests and how each was run

1. Says the body and what it does. I opened the tiles (EN36-2, EN32-2, EN34-3, EN31-4, EN38-2, EN39-1, EN39-3; side by side in `check_tiles.jpg` and in the first pass's `../../names_style_judge/pairs.jpg`) and read each one's roster line or boss card in `tdr/game-plan/`. This is a judgment (PROPOSAL); I give the reason against the picture for each.
2. Can be said aloud. Each word must be spelt as it sounds, with no Latin, Greek or church loan word (Thurifer failed this). PROPOSAL. There is no dictionary on this machine to count word frequency, so the frequency check is UNKNOWN.
3. Its main word is unused. Whole-word, case-blind counts with `rg -o -w -i` over `tdr/game-plan/`. MEASURED. Separately, `rank.py` (this folder) compares each candidate's words against all 96 old roster, boss, lord and land names minus the eight being renamed, plus Dusk Knight, White Hart and the other slots' first picks. It flags shared words, and spellings with a `difflib` similarity above 0.6. MEASURED.
4. Fits where it prints. The plan's formula (`GAME-PLAN-text.md`, `The length model`): characters per line = floor(0.95 x width / (font size x k)), with k 0.52 mixed case and 0.66 capitals. MEASURED by `rank.py` for each name's longest form (`Dread` for bosses, `Giant` for the Sun-Wheel).
- Warning banner 340/16 in capitals: 30 characters.
- Boss bar 220/10: 40 characters.
- Defeat line 313/11: 51 characters.
- Map 200/14 in capitals: 20 characters.
- Main-menu land line 290/16: 33 characters.
5. Sits with its land. Lands 1 to 6 pattern (first pass, `reports/names_style_judge.md`):
- Land names are one word, or a compound, plus a plain place noun.
- Regulars and elites are a descriptor plus a plain noun, with no `of the` on elites.
- Runner bosses say how they travel (Fox Plunder-Rider, Ashen Tithe-Rider, Draugr Sled-Robber, Gold-Thief on a Sand Strider).
- A lord may share his land's word (Ashen Citadel and The Ashen Monarch; Gloaming Glade and The Gloaming Queen).

Every candidate below fits every room (MEASURED, `rank.py`). The longest form is `Dread Hob on a Water Horse` at 26, against the banner's 30. Fit doesn't separate any two candidates, so the tables leave it out.

## Ranking by slot

### Dawnreach Terrace (land 8)

| Rank | Candidate | Main-word hits in game-plan | Notes |
|---|---|---|---|
| 1 | Highdawn Terrace | 0 | Keeps `Dawn`, matching The Dawn Archon, Dawn Lancer and Standard of Dawn, as lands 6 and 7 share a word with their lords. Map 16 of 20 |
| 2 | Highsun Terrace | 0 | Plain, says a high sunlit place. Loses the link to the lord |
| 3 | Sunvault Terrace | 0 | `Vault` also reads as a strongroom, which pulls toward the Treasury Chariot |
| 4 | Cloudmarble Terrace | 0 | Says the look, but `marble` is already in Marble Acolyte and Marble Praetor (similarity above 0.6 to Marble Praetor). Map 19 of 20, near the limit |

- Reason for the first: it is the only candidate that keeps the land and lord sharing a word, as lands 6 and 7 do. Its words are plain. LA8 (Round 4) is a raised marble terrace in sunlight above clouds, which `High` says.
- Case against: `Highdawn` isn't an English word and could be misread as `High-down`. If the checker finds it taken, Highsun is the plain fallback.

### Sun-Wheel (land 8 regular, Pack Flanker; also Giant Sun-Wheel)

| Rank | Candidate | Main-word hits | Notes |
|---|---|---|---|
| 1 | Brazen Eye-Wheel | Brazen 0, Eye-Wheel 0 | EN36-2 is a blackened-bronze bladed wheel with a carved eye in its hub (roster #86). Descriptor plus noun, like Marble Acolyte or Dawn Lancer. `Giant Brazen Eye-Wheel` is 22 |
| 2 | Eye-Wheel | 0 | Shortest and plainest, but doesn't say bronze. Lands 1 to 6 have only two one-word regulars (Hellhound, Runecarver) |
| 3 | Halo-Blade Wheel | Halo 111, Blade 85 (prose) | Halo is the land 8 motif in many bodies' looks (Arbiter, Seraph, Archon), so it doesn't single this one out |
| 4 | Ophan-Wheel | 0 | An angel class in a living religion (`PACKAGES.md`). It fails test 2 the same way Thurifer did |

- Reason for the first: it names the two things a player sees at game size, a bronze wheel and an eye. It has the land's two-word shape.
- Case against: `Brazen` also means shameless. Some players won't know its old sense of `made of brass`. Eye-Wheel avoids that.

### Lady of the Ring (land 7 named elite)

| Rank | Candidate | Main-word hits | Notes |
|---|---|---|---|
| 1 | Armillary Countess | Armillary 16 (all hers: her look and her attack Armillary Ring-Volley), Countess 0 | EN32-2 holds a silver armillary sphere in both hands (MEASURED by eye on the tile). The name ties to the thing she holds and her attack, with no `of the` |
| 2 | Fae Countess | Countess 0; `Fae` is in the land rule name Fae Glamour | Plain and says a fae noblewoman, but says nothing of the sphere. Shares `Fae` with a rule she doesn't carry |
| 3 | Lady of the Armillary | as above | Keeps the `of the` shape that 0 of 12 earlier elites use |
| 4 | Ring Enchantress | `Ring` is in Ring-Weaver, same land (`rank.py`) | Fails test 3 and keeps the Lord of the Rings echo the report dropped |

- Reason for the first: it is the only candidate that says both what she is and what she fights with. `Countess` is new to the plan.
- Case against: `Armillary` is a rare word, the same kind of objection that removed Thurifer. If plain reading weighs most, Fae Countess is the pick and she loses the link to her sphere.

### Gilded Hob-King (land 7 Runner boss)

| Rank | Candidate | Main-word hits | Notes |
|---|---|---|---|
| 1 | Hob Horse-Thief | Horse-Thief 0; `Thief` is also in Gold-Thief on a Sand Strider (land 4 Runner) | EN34-3 is an imp riding a black horse with a weed mane. Its lore line says `heavy with gold, that makes for the gate`. The name says the horse and the theft |
| 2 | Hob Hoard-Rider | Hoard 0; `Rider` is in Fox Plunder-Rider and Ashen Tithe-Rider | Closest to the Runner pattern, but would be the third `-Rider` |
| 3 | Hob on a Water Horse | `Water Horse` is in 2 files (its own lore lines) | Says the body best (a kelpie), but at 20 it is the longest. Its `on a` shape repeats Gold-Thief on a Sand Strider |

- Reason for the first: it is short (15; Dread form 21), says the horse that dominates the picture, and says the Runner's job.
- Case against: a player might read `Horse-Thief` as a threat to steal their own mount. It shares `Thief` with the land 4 Runner. `Hob` stays shared with the regular Gilded Hob, which I take as a family name, as Frost Draugr and Draugr Sled-Robber are.

### Dusk Moth (land 7 regular, Flier)

Updated after the collision checker's report (Nov 29, about 5:00 PM MT). Both of my first candidates clash, and I sent it two more: Gorget Moth and Hushwing. MEASURED counts: Gorget 0 hits in game-plan (only `gorgets` once, in this moth's own Bestiary line); Hushwing 0; Hush 1.

| Rank | Candidate | Main-word hits | Checker's result (STATED, its message) | Notes |
|---|---|---|---|---|
| 1 | Gorget Moth | Gorget 0 | CLEAR. Nearest are Goth Moth and Gurgamoth on itch.io | Its Bestiary line (roster #81): `Drawn ... to the glint of polished gorgets`. The name says why it dives at the rider. Length 11 |
| 2 | Hushwing | 0 | No exact game. Near: a hiking app Hushwing on Google Play, the Magic: The Gathering card Hushwing Gryff, an itch.io `Hushwing Owl` | Drops `Moth` (no longer shared with Death's-Head Moth) and says the silent wingbeat. It doesn't say moth; land 7's other one-word Flier name would be new to the pattern |
| 3 | Ghost Moth | Ghost 2 (prose) | CLASH: indie studio Ghost Moth, itch.io game GHOST MOTH, a Dungeon Crawl Stone Soup `Ghost moth`, Michele Forbes's novel, and a real moth species | Was my first pick before the search |
| 4 | Lamp Moth | Lamp 4 (prose) | CLASH: itch.io survival game LAMPMOTH (the same kind of game), and the `moth lamp` meme | Also contradicts its own Bestiary line |

- Reason for the first: the only clear candidate that agrees with the moth's written lore. It is two plain-sounding words.
- Case against: `gorget` is a rare word; many players won't know it means throat armour, the same kind of objection as Armillary. `Moth` is still shared with Death's-Head Moth in the same land, and the bodies (EN31-4, EN34-1) are still alike. Hushwing fixes the shared word but has the card-game neighbour.

### Seraph of the Choir (land 8 named elite)

| Rank | Candidate | Main-word hits | Notes |
|---|---|---|---|
| 1 | Chime Caller | Chime 88 (all in her own chime-staff attacks, plus one `chime` cue in the Hierarch's card); `Caller` is in Blizzard Caller (land 5 elite) | EN38-2 carries a two-ringed chime-staff, and her attacks are Resonant Chime-Staff and Harmonic Cadence. `Caller` suits her rally role (War Banner). Same shape as Blizzard Caller |
| 2 | Chime-Staff Bearer | as above | Says the staff exactly, but would share `Bearer` with Smoke-Chain Bearer if both are picked. 18 letters |
| 3 | Bell-Ringer | `Bell` is in Drowned Bell-Captain (land 3) | Plain, but the bell already belongs to land 3 |

- Reason for the first: short and plain. It names the staff that is her weak point (`shatter the golden staff`). It drops both repeats the report named, `Seraph` and `Choir`.
- Case against: nothing in it says wings, and the six-winged look is what a player sees first. Land 8's Hierarch also answers to a chime.

### Colossus of the Gate (land 8 Breaker boss)

| Rank | Candidate | Main-word hits | Notes |
|---|---|---|---|
| 1 | Gold-Seam Titan | Gold-Seam 0, Titan 0; `Gold` is in Gold-Thief on a Sand Strider | EN39-1 is a blue-grey marble warrior with gold veins across every plate, carrying a marble column (MEASURED by eye on the tile). The name says the gold-mended statue |
| 2 | Marble Titan | Titan 0; `Marble` would be the third land 8 name with it (Marble Acolyte, Marble Praetor; similarity above 0.6 to both) | Plain, but adds a third Marble to a land whose floor is marble too |
| 3 | Marble Warder | Warder 0 | `Warder` is uncommon, and it is the same Marble repeat |

- Reason for the first: it says the look that sets this statue apart and adds no third `Marble`.
- Case against: a hyphenated compound is less punchy than the lead's Marble Titan. `Titan` may be read as the Giant class, though no giant is called Titan.

### Thurifer (land 8 Bombardier boss)

| Rank | Candidate | Main-word hits | Notes |
|---|---|---|---|
| 1 | Smoke-Chain Bearer | 0 | EN39-3 is a hooded figure with a chained censer. Its signature is Snag the Chain (cross the chain to yank him down), so the chain is what the rider plays against. Dread form 24 |
| 2 | Incense Swinger | 0 | Says the swing most clearly. CLASH: the checker found the sexual slang sense of `swinger` (Merriam-Webster 1b), a risk in a 13+ app |
| 3 | Brazier Swinger | Brazier 13 (land 6 looks: Cinder Acolyte's halo-brazier) | Brazier belongs to land 6, and it carries the same slang risk |

- Reason for the first: it names the part his whole fight turns on, in two plain words, with no church term and no slang.
- Case against: `Bearer` sounds passive for a Bombardier that swings a blazing censer. Incense Swinger says the motion better if the slang sense is judged harmless.

## The first picks together, and against the kept names

The first picks, together: Highdawn Terrace, Brazen Eye-Wheel, Armillary Countess, Hob Horse-Thief, Gorget Moth, Chime Caller, Gold-Seam Titan, Smoke-Chain Bearer. `rank.py` compared them with each other, with the 29 kept new names, both lords, the 88 kept names of lands 1 to 6, Dusk Knight and White Hart. MEASURED.

- None share a word with each other. The Highdawn `Terrace` overlap the script printed is the slot's own place noun.
- No pair has a spelling similarity above 0.6.
- Shared words with kept names: `Thief` (Gold-Thief on a Sand Strider), `Hob` (Gilded Hob), `Moth` (Death's-Head Moth), `Caller` (Blizzard Caller), `Gold` (Gold-Thief on a Sand Strider), `Dawn` (by design, The Dawn Archon and others). Only `Moth` falls in the same land with a matching body.
- Avoided pairs: Chime-Staff Bearer with Smoke-Chain Bearer; Marble Titan with Marble Acolyte and Marble Praetor; Ring Enchantress with Ring-Weaver; Cloudmarble Terrace with Marble Praetor.

## Unknown

- Clash status: STATED by the collision checker only. Not legal clearance. Unsearched runners-up are Highsun, Sunvault, Cloudmarble, Eye-Wheel, Halo-Blade Wheel, Fae Countess, Lady of the Armillary, Ring Enchantress, Hob Hoard-Rider, Hob on a Water Horse, Chime-Staff Bearer and Marble Warder (I did not get results for these).
- How often each word is used in English (no dictionary on this machine): UNKNOWN.
- How players actually read these names: no play test. UNKNOWN.

Files: `rank.py` (it reads the first pass's `names.py`), `check_tiles.jpg`.
