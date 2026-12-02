# NOTES: elites (group L) and bosses and giants (group B)

Written by elite_boss_sound_reader for Project Planner, 12:11 PM Mountain Time, Wed Dec 2, 2026 (clock read by make_notes.py). Labels: MEASURED (a script or a grep read it), STATED (the plan says it, place given), PROPOSAL (mine), UNKNOWN. Words from the plan are in code marks. No ElevenLabs call was made.

## 1. What I read and what I skipped

MEASURED, bytes by make_notes.py:

- `game-plan/ENEMIES-elites.md`, 166673 bytes, 641 lines. Read whole. Two long lines were cut in my print (the end of decision row E3, part of the Judicator painter brief); neither is a move card.
- `game-plan/ENEMIES-bosses.md`, 164469 bytes, 1277 lines. Read lines 1 to 18, 51 to 1000 and 1135 to 1240. NOT read: the research intro (lines 19 to 50), the fight orders of lands 4 to 7 (lines 1001 to 1134), the decision records (from line 1241).
- `game-plan/BOSS-CARD-FORMAT.md`, 6968 bytes. Read the card sketch (lines 40 to 66).
- `game-plan/boss-cards/LA1-borderland-keep.md`, 43886 bytes. Read by script: the `Sounds needed` line of each card, the `Signature:` lines and the headings.
- `game-plan/boss-cards/LA2-blackwood-weald.md`, 49024 bytes. Read by script: the `Sounds needed` line of each card, the `Signature:` lines and the headings.
- `game-plan/boss-cards/LA3-blighted-mire.md`, 50786 bytes. Read by script: the `Sounds needed` line of each card, the `Signature:` lines and the headings.
- `game-plan/boss-cards/LA4-scorched-wastes.md`, 78686 bytes. Read by script: the `Sounds needed` line of each card, the `Signature:` lines and the headings.
- `game-plan/boss-cards/LA5-frostpeak-pass.md`, 80473 bytes. Read by script: the `Sounds needed` line of each card, the `Signature:` lines and the headings.
- `game-plan/boss-cards/LA6-ashen-citadel.md`, 90352 bytes. Read by script: the `Sounds needed` line of each card, the `Signature:` lines and the headings.
- `game-plan/boss-cards/LA7-gloaming-glade.md`, 66982 bytes. Read by script: the `Sounds needed` line of each card, the `Signature:` lines and the headings.
- `game-plan/boss-cards/LA8-dawnreach-terrace.md`, 65846 bytes. Read by script: the `Sounds needed` line of each card, the `Signature:` lines and the headings.
- Read by eye in the cards: the whole Siege-Breaker Ogre card (LA1 lines 18 to 44) and the `Sees` and `Happens` bullets of 14 signatures (Fox, Hollow Sentinel, Sporemother, Owl, Wolfmother, Hart, Toadback, Ettin, Frostbow, Mortarman, Sled-Robber, Arbalester, Forge-Wardens, Boggart). NOT read line by line: the pose tables and the other bullets of the other 71 cards. So in group B the slot I give each item (which attack it belongs to) is a PROPOSAL from the cue name, said so in every note.
- `/home/user/workspace/dk_decisions/round7/lord_sound_reader/boss_cards_sounds_needed.tsv` (lord_sound_reader): used for card names, heading lines and picture codes. My own extract `card_cues.json` (script `extract_card_cues.py`) gives the same total: 72 cards, 545 items.
- `/tmp/dk_integrate/research/round2/sound_asset_list.md` (the Nov 27 list), 44292 bytes: read the tables for cue IDs B01 to B18, P05 to P12, R06 to R08, for the `old_cue` column.

## 2. Sound rules in my files

- STATED, `ENEMIES-bosses.md` line 59: `one war horn of the land, low and long, then two drum beats at 1.0 s and 2.0 s. The horn is the boss cue; no attack uses it.`. The warning sound of every boss fight, and a ban: no attack may use the horn.
- STATED, `ENEMIES-bosses.md` line 99: `The player never has to read the HUD to know which attack is coming; the marks and sounds say it.`. Every attack needs a tell sound as well as a mark.
- STATED, `ENEMIES-bosses.md` line 84: `short rasp sound`. Riding into the ring wall makes a sound and does no harm.
- STATED, `ENEMIES-bosses.md` line 370: `each with the keg clink`. Bombardier re-supply: one clink for each keg that comes back.
- STATED, `ENEMIES-bosses.md` line 1230: `Sound event keys are the sound plan's`. The review table hands the naming of sound event keys to the sound plan.
- STATED, `ENEMIES-bosses.md` line 228: `A flinch never moves the body and never restarts, retargets or delays a tell, a strike or a recovery.`. A flinch sound must not cut or restart a tell sound.
- STATED, `ENEMIES-bosses.md` line 223: `A boss's death plays 0.12 s of hitstop (a tiny freeze) and a shockwave of dust`. The shared start of every boss death.
- STATED, `ENEMIES-elites.md` line 18: `never danger crimson, never the boss horn`. The elite arrival cue must not be the horn.
- STATED, `ENEMIES-elites.md` line 19: `withdraws cleanly off the nearest edge with a gold departure cue (LR70)`. Elites leave with a cue when a boss warning starts.
- STATED, `ENEMIES-elites.md` line 23: `Every elite tell is identical in every land`. LR50: one tell sound for each elite move, never changed by land.
- MEASURED: 32 lines of `ENEMIES-elites.md` hold `Sound:`, one on the Tell line of each of the 32 elite moves (lines 43, 54, 75, 86, 109, 120, 141, 152, 175, 186, 207, 218, 241, 252, 273, 284, 307, 318, 339, 350, 373, 384, 405, 416, 440, 451, 473, 484, 508, 519, 541, 552). Each stands in `plan_says_sound` of its tell row.
- MEASURED: 28 lines of `ENEMIES-bosses.md` hold `Sound:`, one on each kit card (table in section 3 below).
- STATED, `BOSS-CARD-FORMAT.md` line 50: `- Sounds needed: short list of cue names.` MEASURED: all 72 cards have that line.
- MEASURED: 6 sentences in the cards start with `Hear` inside a signature `Sees` bullet (the cards name a sound outside the `Sounds needed` line there):
  `LA2-blackwood-weald.md` line 32: `Hear two different creaks during sentinel.graft.tell_s = 1.4 s, with the (cut)`
  `LA2-blackwood-weald.md` line 86: `Hear a two-note sigh at blast. Grey cloud spins inside the stripes. (cut)`
  `LA2-blackwood-weald.md` line 113: `Hear a feather rattle for owl.feather.tell_s = 0.9 s plus the first-loop (cut)`
  `LA3-blighted-mire.md` line 32: `Hear a low suck under the full 1.0 s kit tell plus first-loop extension. Th (cut)`
  `LA3-blighted-mire.md` line 58: `Hear its spit hiss and a lower continuing fizz from live acid. (cut)`
  `LA3-blighted-mire.md` line 112: `Hear a wet pumping note. Keys: abdomen swells, legs brace under it, needle (cut)`
- MEASURED: 10 card lines hold `Sound:` on a giant-only move Tell line:
  `LA2-blackwood-weald.md` line 59: `Sound: string creak over M1's full 0.`
  `LA4-scorched-wastes.md` line 41: `Sound: wet pressurized hiss rising to a sharp spit.`
  `LA4-scorched-wastes.md` line 70: `Sound: taut horn creak, bright metallic mirror ping, then either sharp twang or shattered bronze clang.`
  `LA4-scorched-wastes.md` line 99: `Sound: high chitin hiss rising for 0.`
  `LA4-scorched-wastes.md` line 128: `Sound: two thunderous hollow wing-booms rushing sand across the stone, then a panicked hawk screech and heavy wing-stall if disrupted.`
  `LA4-scorched-wastes.md` line 157: `Sound: double sand hiss, bronze horn call, taut ribbon hum, and a resonant snapped bronze chime when an Outrider falls.`
  `LA4-scorched-wastes.md` line 186: `Sound: frantic claw-rasping sand, hollow subterranean collapse thump if rushed, or muffled sand-swim hiss if it gets under.`
  `LA4-scorched-wastes.md` line 215: `Sound: loud hollow drumming of chitin legs rising into a shrill metallic chitter.`
  `LA4-scorched-wastes.md` line 236: `Sound: low guttural snarl followed by three sharp panting breaths and rasping blades.`
  `LA4-scorched-wastes.md` line 257: `Sound: heavy grinding of sandstone plates, iron straps groaning, deep resonant stone rumble.`
- STATED, `boss-cards/LA3-blighted-mire.md` line 172 (Toadback Smuggler, stronger form): `The lamp gives no hit or distraction cue.` So the lamp gets no sound.
- STATED, `ENEMIES-elites.md` line 543 to 547 (Chime Caller): `silent 1.10 s staff-reform Recovery`. A rule of silence; it has a row so nobody fills it.

## 3. The role kit cards and their Sound lines

The kit cards in `ENEMIES-bosses.md` section 2 are written on the Keep bodies; the cards of all eight lands point at them by ID. The 72 `Sounds needed` lines are the rows; by lead ruling 6 of 11:51 AM a kit slot gets a family row only where a card of that kit has no tell of its own on it (section 10). This table is the key from a slot in my notes to the plan words (MEASURED by grep, IDs in file order):

| Kit card | Line | Plan words |
|---|---|---|
| B1 | 260 | `Sound: a deep snort, a boot rasping stone twice, the rattle of chain.` |
| B2 | 270 | `Sound: the creak of strained timber and a long indrawn grunt.` |
| B3 | 280 | `Sound: a low rumble that rises in pitch.` |
| B4 | 292 | `Sound: as B1, then a second, harsher snort.` |
| M1 | 315 | `Sound: the crank's ratchet, five sharp clicks, and a long creak of the bow.` |
| M2 | 326 | `Sound: one click of the crank before each line.` |
| M3 | 336 | `Sound: a rattle of iron caltrops in a bag, then a hiss of breath.` |
| M4 | 349 | `Sound: the crank wound twice, ten clicks, a deep creak.` |
| Bo1 | 375 | `Sound: a fuse hiss, a grunt per throw, the whistle of each falling keg.` |
| Bo2 | 386 | `Sound: a keg tipped on its side, the rumble of it rolling, a sputtering fuse.` |
| Bo3 | 397 | `Sound: four fuses lit, one after another, and a rising hiss.` |
| Bo4 | 409 | `Sound: three separate fuse hisses and a deep slosh of powder.` |
| S1 | 432 | `Sound: the wingbeats stop; a rising whistle of air.` |
| S2 | 442 | `Sound: stone grinding in claws, then a falling whoosh.` |
| S3 | 453 | `Sound: a cracked shriek that echoes.` |
| S4 | 465 | `Sound: as S1, twice.` |
| W1 | 490 | `Sound: three short horn blasts.` |
| W2 | 500 | `Sound: a long, ragged war cry.` |
| W3 | 510 | `Sound: a blade rasping out of a notch, a snarl.` |
| W4 | 522 | `Sound: a marching drum, six beats.` |
| R1 | 557 | `Sound: a sack torn open, iron pattering.` |
| R2 | 568 | `Sound: three knives drawn, a sharp yip.` |
| R3 | 578 | `Sound: the boar's squeal, hooves skidding.` |
| R4 | 590 | `Sound: a wheel's iron rim grinding, a crate creaking.` |
| G1 | 628 | `Sound: a bellowed war cry answered by distant squeals.` |
| G2 | 638 | `Sound: a snarl, then three panting breaths.` |
| G3 | 649 | `Sound: a growl, a foot stamped three times, the ram's iron cap rasped on stone.` |
| G4 | 659 | `Sound: a shield or bark plate grinding, a deep grunt.` |

## 4. Text meant to be spoken aloud

I found none (read by eye; section 1 says what I did not read). No line in the two files or on the 72 `Sounds needed` lines gives words for a voice to say. These are voice-like sounds with no words; each row says `No words`:

- Ironclad Captain: `deep sergeant's bark` (elites line 43). Elder Briar Witch: `low muttered chant` (line 152). Brimstone Warlock: `hollow whispered cadence` (line 416).
- Warlord kit W2: `a long, ragged war cry` (bosses line 500). Giant kit G1: `a bellowed war cry answered by distant squeals` (line 628).
- Card items that are a voice (MEASURED by name, 19): `ogre_grunt_inhale`, `badger_throw_grunt`, `badger_cough`, `fox_escape_laugh`, `giant_boar_warcry`, `backwash cough`, `dwarf cough and fizz`, `booming undead warcry`, `visor-rasp grunt`, `rasping ash warcry`, `boggart_haul_grunt`, `courtier_caught_gasp`, `duchess_sneeze`, `hob_cackle`, `giant_redcap_cackle`, `distant_cackles`, `chainbearer_fall_grunt`, `chainbearer_cough`, `giant_acolyte_chant`.
- PROPOSAL: keep all of them wordless. If Brandon wants a word in any of them, that is his to add.

## 5. How group B was sorted (lead ruling of 11:12 AM)

MEASURED by build_events.py: 545 items on 72 lines; 106 sit in 61 family rows (kind shared), the rest have a row of their own (kind own). COUNTS.txt has the totals.

The rule the script applies (PROPOSAL; the hand-set parts are in `src/overrides.json` and `src/reslot.json`):

- own: a death; any item of the card's signature (a giant's giant-only move counts as its signature); any item that is a voice (words like snort, growl, cry in my description); any prop only that body has.
- shared: steps on one land's floor; an entry through the land 4 sand wall; a flinch by what the body is made of (three rows for all 72 cards, lead ruling 6 of 11:33 AM; they hold the 4 land 4 flinch knocks); a plain swing by material; a Breaker slam by material; the Quake rumble; the Wall Stun crack; a Marksman release; caltrops; a fuse; a falling whistle; a rolling lane; a Skylord dive and block landing; a Runner knife draw and throw; `coin_spill` and `gate_unbar`; worn chain; the three pants of a giant pack beast.
- A family with one member is turned back into an own row.

Family rows and how many items each holds (MEASURED):

- acid_fizz: 2
- block_impact: 2
- bow_release: 6
- caltrop: 9
- chain_body: 5
- coin_spill: 4
- crank: 2
- dive_pass: 4
- drop_land_stone: 2
- entry_LA4: 6
- falling_whistle: 6
- fuse_hiss: 4
- gate_unbar: 3
- ground_rumble: 4
- pant3: 6
- pounce_snarl3: 2
- roll_loop: 6
- slam_stone: 2
- slam_wood: 3
- small_blade_draw: 4
- steps_LA3: 2
- steps_LA4: 8
- steps_LA5: 4
- steps_LA6: 5
- swing_metal: 11
- swing_wood: 5
- thrown_small_blade: 5
- wall_crack: 2
- wing_leather: 2
- boss flinch, flesh and hide: 0 items, and every card of that material
- boss flinch, shell, bone and wood: 2 items, and every card of that material
- boss flinch, stone and metal: 2 items, and every card of that material

The floor (signature tell, signature hit, death are own and must), card by card, MEASURED by the script from my slots:

- Death: 39 of 72 cards name a death item. The other 33 (all of lands 2, 3, 5, 6 but three cards) got an added death row each, 33 rows, written from the body and its other cues.
- Opening (lead ruling 3 of 11:33 AM): one shared cue, `the opening begins` in the lead's words, at must, and the body's own winded sound over it at should. MEASURED: 28 cards name an opening item on the line; the other 44 got an added row each, written from the opening pose words of the card (line number in `plan_ref`).
- Signature tell: cards with no item I could place on the signature tell: none.
- Signature hit: cards with no item I could place on the signature hit: Hollow Sentinel, Hollowmoon Owl, Wolfmother Thane, Reliquary Hart, Avalanche Ettin, Giant Frost Draugr, Giant Ash Thrall. The Owl got an added row; for the others the signature has no hit moment or the hit is a regular enemy's, and the note of each signature row says so with the card's words.

## 6. Where a sound must not be shared, and where it can

Must not be shared (PROPOSAL, from the rules in section 2):

- The land war horn with anything. These body cues are horns or close to one and need care: Warlord kit W1 `three short horn blasts` (bosses line 490, on every Warlord), and the items `warchief_horn_blast`, `la4_sandkhan_entry_horn`, `herald_horn_call`, `herald_horn_long`. The Frost Giant Jarl tell has `deep horn-grunt`, and the Mammoth Bull has `Deep mammoth trumpet`. The lead ruled on it at 11:33 AM (section 9, point 1) and these rows are reworded to the rule: small, thin, high, short blasts; the Jarl grunt and the mammoth call are short voices.
- Each elite tell with any other (LR50), and the count inside a tell: three chimes for three orbs (Warlock), five notes for five shards (Blizzard Caller), two pairs for a split volley (Countess), the bark before each turn (Alpha Dire Wolf).
- The bells: land 3 has the Coven Mire-Witch toll (elite) and the Drowned Bell-Captain tolls and the Drowned Colossus bell (bosses); land 8 has the Judicator toll and the Chime Caller staff (elites) and the Seraph toll, the Hierarch bell and the Arbiter halo (bosses). Each must be a different bell by size and pitch, or the player cannot tell which body rang.
- A boss voice with another boss voice.

Can be shared without a player noticing (PROPOSAL):

- Everything in a family row. The rows with one take for each land (horn, wall, entry through the wall) share a recipe, not a take.
- A giant with the regular enemy it is made from: `ENEMIES-bosses.md` line 612 (lead ruling LR74) says a giant `is a regular made large`. Its steps, hit and death base can be the regular family sound of enemy_sound_reader pitched down in code. Only its giant-only move needs a new sound. MEASURED: 157 of my own rows belong to the 24 giant cards; most of them could become reuse this way. I could not put it in `shares_cue_with`, which takes my own rows only.
- The Dread form with its plain form: only the added fourth attack (the items after `stronger form adds` or `Dread adds` on the line) is new.
- Elite summons, rally link, elite hit and elite death: one each for all 16.
- Three L rows can use a B take: Troll Bile Pools (family acid_fizz), the Glamour pop (`glamour_thread_fade`), Sand Ridge and Briar Snag with the regular land rule cue.

## 7. What makes sound that I left out, and why

- The eight lords: lord_sound_reader. The regular enemies, the helpers a boss calls and the adds an elite summons: enemy_sound_reader. My rows hold only the call and the arrival.
- Elite-form regulars (the elite slots filled by a regular in elite form; `ENEMIES-elites.md` line 17 points at `ENEMIES-behaviours.md`): not in my two files. They share the elite arrival, hit, death and reward rows; their attacks are the regular's.
- The chest opening, the chest screen (UI13), gems and coins being picked up, the level-up card, the results screen: reward, pickup and UI readers. My rows stop at the drop.
- The knight's own hits on a boss, his hurt sound and his revive: the player reader. My flinch rows are the body's reaction only.
- Marks on the ground (FX6 lanes, rings, bolt lines) filling up: the plan gives them no sound of their own; the tell sound of the attack covers the fill. A separate tick for a filling mark is not in the plan, so no row.
- A kit slot as a row of its own where every card of the kit has its own tell on it: left out, see sections 3 and 10.
- Boss health bar, twin health bar, escape bar, edge markers, vignette pulses: pictures. One PROPOSAL row (one wooden tick that the bar's clock plays in its last five seconds, tier should by lead ruling 8b) is the only clock sound, and it is not in the plan.
- Music for boss fights: the music reader. The two warning drum beats are a sound effect here, not music.

## 8. Limits of this sheet

- Group B slots are a PROPOSAL from the cue names (see section 1) for every card no checker has read yet; section 11 and COUNTS.txt (`slots rows by land`) say which lands are in. Rows of a checked card carry the verdict of the checker in the note. A cue I placed on the wrong attack keeps a right `sounds_like` in most cases, since the description follows the cue name; the `when` cell is the part to check.
- The 32 elite strike rows, the 32 added death rows and the 44 added opening rows describe a sound the plan does not name: PROPOSAL. The sort of the 72 cards into three flinch materials (`src/flinch_material.json`) is mine, from the card names and lines: PROPOSAL.
- Lengths are my estimate and are a PROPOSAL, outside the rows a checker gave a length and the 72 death rows (1.0 s by lead ruling 1 of 11:51 AM). A tell is often named in parts (a snort, a rasp, a chain), so each part row is shorter than the tell; the note of every kit tell row gives the kit's wind-up time read by script from `ENEMIES-bosses.md` (MEASURED: 28 kit cards), which the parts fill together (lead ruling 5).
- `how_often` is per minute for an attack inside a fight and per run for a once-a-fight moment; with the count of boss fights a land that `ENEMIES-bosses.md` line 1173 gives a per run row can still play many times in a run.

## 9. Questions put to the lead, with the lead's rulings of 11:33 AM

Every ruling below is the lead's PROPOSAL until Brandon reads SOUND.md. The sheet now follows them.

1. The horn. `ENEMIES-bosses.md` line 59 says `The horn is the boss cue; no attack uses it`, and line 490 of the same file gives the Warlord kit `three short horn blasts`; three cards name horn items. Recommendation: rule that line 59 means the low, long land war horn; keep the Warlord call but make it a small, high, cracked horn in three short blasts so it cannot be taken for the warning, and say so in SOUND.md. The other way is to change W1 to a drum or a whistle,  Ruling: yes. Line 59 is read as the low, long war horn of the land being the boss warning's alone. A horn that a body carries stays, small, thin, reedy or cracked, well above the war horn, in short blasts; the Herald's long note wavers and rises. No row but the eight war horns is a low horn note held longer than half a second. The same for drums: the warning drum is one very large low drum in two slow beats; an attack drum is smaller, higher and in a fast run. Rows reworded.
2. One horn or eight. The plan says `one war horn of the land`. Recommendation: eight takes of one recipe (same length and shape, a different horn for each land), so the cue means the same everywhere and still belongs to the land.  Ruling: eight war horns, one recipe, one take each, all must.
3. The size of group B. MEASURED: 660 own rows after the sort. The 72 lines are uneven (MEASURED, items a card, lowest to highest): LA1 6 to 14; LA2 4 to 6; LA3 4 to 7; LA4 7 to 11; LA5 5 to 6; LA6 5 to 6; LA7 6 to 15; LA8 5 to 14. Lands 2, 3, 5 and 6 name a death on 3 cards of 36. Recommendation: give every boss the same floor of five own sounds (voice or tell, signature tell, signature hit, opening, death) at tier must, and put the rest at should; my tiers already do this for strikes and travel. A second cut, if the budget needs it: giants reuse the regular families (section 6),  Ruling: must for every tell, the signature tell, the signature hit where there is one, and the death. The opening is one shared cue at must with the body's own winded sound over it at should, one own row a card. No cut of giants or Dread forms now; SOUND.md names that second cut as the first thing to drop.
4. The uneven card lines. Recommendation: do not rewrite 72 cards now. Let SOUND.md own the cue keys (the review table already says `Sound event keys are the sound plan's`) and hold the full list;  Ruling: yes.
5. Kit tells across lands. The ruling says a warning learned on one boss should mean the same on the next, yet each land's card names its own tell prop (a crank, a vine pull, a throat draw for the same Marksman M1). Recommendation: keep the body's own tell sound, since the mark already means the same on every body, and share only the release and the landing,  Ruling: yes, with a writing rule: where the prop allows it the tell builds and ends on its strongest sound, and its length is the card's tell time.
6. Flinch and entry. Only the land 4 cards name them. Recommendation: one shared flinch in three takes by body material and one entry by wall material for all the other cards (two family rows in the sheet),  Ruling: three shared flinch sounds by material (flesh and hide; shell, bone and wood; stone and metal), three takes each; the land 4 flinch voices stay own at should. Entry: no new voice; the land's wall, and a prop of the Entry line that is already on the Sounds needed line plays at its entry key. The first voice is the first tell.
7. The bells of lands 3 and 8 (section 6). Recommendation: the writer sets a pitch and size order for them in SOUND.md  Ruling: yes, the writer orders them.
8. Three PROPOSAL rows are not in the plan: the Dread second horn, the escape bar tick, the veteran arrival note. Recommendation: keep them at tier could  Ruling: the Dread second horn stays at could as a layer (the second, lower horn alone, one take for all lands); the escape bar becomes one wooden tick in two takes at should, played by the bar's clock; the veteran note stays at could as a layer.
9. File name: `boss-cards/LA8-dawnreach-terrace.md` is the card file of the land the elites file calls Highdawn Terrace. Recommendation: note it for the plan keeper;  Ruling: on the lead's list for Brandon.

Still open after the rulings (each with my recommendation):

- Entry props that are also a tell: the ruling of 11:42 AM was turned back at 11:51 AM (section 10): all 47 props I matched on Entry lines now play at entry, 20 of them a tell later.
- The flinch material of each card is my sort. Recommendation: the checkers confirm it while they read the cards.
- Slots in group B: the four checkers have read all eight lands (section 11).

## 10. The rulings of the lead of 11:51 AM and 11:59 AM, as applied

Every ruling is the lead's PROPOSAL until Brandon reads SOUND.md. Counts are MEASURED by script at this build.

1. Deaths. All 72 own death rows are 1.0 s (0 at another length). `ENEMIES-bosses.md` line 231: the four keys take 0.25 s each of the 1.0 s fall and fade. What rings on after the fall belongs to the one shared layer under every boss death.
2. Entry props. The ruling of 11:42 AM is turned back: every item of a card that its Entry line draws plays at its entry key, whether or not it is a tell later. 47 props (`src/entry_props.txt`, matched by eye, each with its key and line) stand in the members cells of the entry rows; 20 of them are also a tell. Played once, at the key pose, at the level of a body sound; no new cue.
3. Checker gap rows. A tell is must, a signature moment the card names is must, every other added moment is should. A gap row that can reuse a family row reuses it and makes no new sound: 23 rows reuse a family row, 12 reuse another take the checker names.
4. The way in. I read the 72 Entry lines and classed each card (`src/entry_class.txt`, by eye, the words that decide it kept beside each card and checked by script to be on its Entry line): through the wall 46, from above 8, out of the ground 8, its own 10. The entry cue has the takes of the land walls, one take from above and one take out of the ground. A card of class its own gets no shared take; its entry props carry it. A flyer's own flight sound plays over the take from above.
   - from above: Battlement Gargoyle (LA1); Hollowmoon Owl (LA2); Bloodfen Mosquito Queen (LA3); Great Roc (LA4); Crag Wyvern Matriarch (LA5); Ember Wyrm (LA6); Death's-Head Moth (LA7); Seraph of the Long Watch (LA8)
   - out of the ground: Rotcap Sporemother (LA2); Giant Briar Thrall (LA2); Drowned Colossus (LA3); Fen Hydra-Spawn (LA3); Giant Marsh Leech (LA3); Giant Frost Draugr (LA5); Basalt Behemoth (LA6); Spore Duchess (LA7)
   - its own: Brigand Quarrelmaster (LA1); Giant Gargoyle Hound (LA1); Hollow Sentinel (LA2); Reliquary Hart (LA2); Giant Snow Stalker (LA5); Lantern Courtier (LA7); Hollow Herald (LA7); Giant Redcap Cutthroat (LA7); Giant Gloam Hound (LA7); Arbiter of Rays (LA8)
   - its own, with no entry prop among the card's items (a silent entry as the sheet stands): Hollow Sentinel (LA2); Giant Snow Stalker (LA5)
5. Flinch. The three shared flinch sounds stay the sound of every flinch. I read the 72 Flinch lines (`src/flinch_named.txt`, by eye, the plan words checked by script to be on the line): outside land 4, 18 cards have a Flinch pose that names a sound. For 8 the prop is an item of the card and is layered with no new cue (it stands after the card's name in the flinch row); 10 get one own row each at should, 0.3 s, 2 takes. Each plays over the shared flinch and not on every flinch; the build sets the shortest gap between two and tunes it at the play stop. Land 4 already had flinch items of its own.
   - layered: Arbiter of Rays (arbiter_halo_click); Ashen Tithe-Rider (rattling brass coin chests); Death's-Head Moth (moth_wing_drone); Draugr Sled-Robber (coin-chest rattle and spill); Ember Wyrm (clinking collar chains); Fox Plunder-Rider (boar_squeal); Giant Hellhound (claws rasping basalt); Mammoth Bull (rattled wood clatter)
   - own rows: Powder-Badger; Giant Gargoyle Hound; Giant Battering Rammer; Crag Wyvern Matriarch; Giant Glacial Ram; Basalt Behemoth; Briar Boggart; Spore Duchess; Giant Dawn Lancer; Reliquary Hart
6. Kit sounds. An attack a card inherits from its kit sounds as the kit says where the card names no sound of its own; one family row serves every card of that kit. `src/kit_tells.txt` holds the 28 kit tells of `ENEMIES-bosses.md` and the four inherited giant moves of `ENEMIES-behaviours.md` (lines 104, 153, 191, 228), each with its plan words. The script puts a card in a kit row when it has no row on that tell: no own row, no family row and no row a checker found. MEASURED: 29 kit rows with 97 member names; for 15 of the 32 tells every card of the kit already has a tell. The marching drum of W4 (`ENEMIES-bosses.md` line 522) also sounds under the W4 rows of: Mammoth Bull (LA5); Marshal of Ruin (LA6).
   - PROPOSAL, my reading of rulings 3 and 6 together: where a checker wrote a tell for a kit attack from the card's own pose words, that row stays the card's own tell (lead ruling 5 of 11:33 AM: each body keeps its own tell) and the kit row serves only the cards left with no tell. The other reading, every tell the `Sounds needed` line leaves out sounds as the kit says, would fold most of the checkers' tell rows into the kit rows.
7. Three points of the la1_la2 checker, ruled at 11:59 AM (`src/lead_1159.json`): `sap hiss` of the Giant Briar Thrall and `chest thump` of the Reliquary Hart are each the card's own death sound, and my added death row for the Thrall is removed; the Hart's `chest knocks` is a flinch row of its own; `warchief_horn_blast` is the muster horn of the guards the Warchief calls, three short blasts of a small rough horn inside one second, heard from beyond the ring. Applied: 3.

8. Rulings of 12:08 PM, the last change for the list of today.
   - Strikes. MEASURED by the script on the list of sound_coverage_checker (192 kit attack rows of the 48 boss cards, copied to `src/boss_attacks_list.tsv`): 65 had no strike, landing, release or travel row. I named 10 kinds of blow from the Strike lines of the kit cards in `ENEMIES-bosses.md` (`src/kit_strikes.txt`, the line of each checked by script): charge, smash, stomp, volley, leap, spill, burst, swing, swoop, gust. 9 kind rows are in the sheet at should with 2 takes each (18 takes, 13.0 s); a kind with no member gets no row (smash). Of the 65: 40 are served by a kind row, 10 are B4 or S4 and take the strike of B1 or S1 at 0 takes, 15 are helper calls (W1, W4, S3) with no strike sound and one row that says so, 0 are left.
   - STATED, for the writer: the W4 row of guards does hurt (`ENEMIES-bosses.md` line 524, Hit along the row) and the S3 band gives a Graze (line 455); their sounds are the W4 tell of the card (its own row, or the marching drum of the kit W4 row) and the shriek of the S3 tell. The match is by words in the `when` cell and by kit code, not by a read of every card, and the giants are not on that list.
   - Rulings 3 and 6 together: my reading stands. A tell that a checker wrote from the pose words of the card is the own row of the card; the kit row serves only a card left with no tell. One tell to a body.
   - The take out of the ground: a second take for land 3, a thick wet heave of mud and water (row `boss enters out of the mire`).
   - The two cards of class its own with no entry prop get an entry row of their own, should, 1 take: Giant Snow Stalker; Hollow Sentinel. Nothing plays on the bound of the Giant Snow Stalker (`Bounds silently`).


## 11. The four checkers (they read the 72 cards whole, pose tables too)

`build_events.py` reads each checker's `slots.tsv` at build time and applies it by the `event` cell. MEASURED at this build:

- la1_la2_boss_sound_checker: 190 rows
- la3_la4_boss_sound_checker: 171 rows
- la5_la6_boss_sound_checker: 154 rows
- la7_la8_boss_sound_checker: 200 rows
- family members kept with a checker note: 9
- family members moved to a row of their own: 24
- family members ok: 97
- gap rows added: 136
- gap rows that reuse a family row: 23
- gap rows that reuse another take (no new sound): 12
- own rows changed: 266
- own rows ok: 183
- own rows: length: 119
- own rows: move: 127
- own rows: reword: 135
- slots rows not matched to a row of mine: 0

How a verdict is applied (PROPOSAL):

- move, reword, length on an own row: the checker's `right_when`, `right_sounds_like` and `right_length_s` replace mine; the note keeps the verdict, the card lines and the reason (cut at about 380 characters; the whole text is in the checker file). A row moved onto a tell or a signature moment becomes must; a row moved off a tell becomes should.
- a family member with words of its own from the checker leaves the family and gets an own row; a member with a new moment only stays, with a sentence in the family note.
- a gap row becomes an added own row (`added row, checker` in the event cell). Tier by lead ruling 3 of 11:51 AM: must if it is a tell or a signature moment the card names, should if not. Where the checker names a family take for it, or says no new sound is needed, the row reuses that take: `shares_cue_with` holds the family row and counts.py counts no take for it.
- a rewording of a horn row that has long and low in one description is not taken (horn rule).
- an item the checkers put on the opening pose is that card's own opening sound; my added opening row for that card is removed: Drowned Colossus (LA3) <- clapper rattle; Toadback Smuggler (LA3) <- throat pulse; Draugr Sled-Robber (LA5) <- heavy snow skid; Twin Forge-Wardens (LA6) <- double iron stagger groan.

## 12. Files in this folder

- `events.tsv`: the sheet. `build_events.py` makes it from `src/` (row texts), `card_cues.json` and the plan. `validate.py` checks it. `counts.py` writes `COUNTS.txt`. `make_notes.py` writes this file. `extract_card_cues.py` made `card_cues.json`. `build_report.json` holds the coverage the build measured.
