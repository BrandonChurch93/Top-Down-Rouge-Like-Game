# NOTES of land_sound_reader (the eight lands: groups A and S)

Written Dec 2, 2026, Mountain Time. Start 11:01 AM. Files beside this one: events.tsv (the sheet), gen_events.py (builds it), counts.py and COUNTS.txt (the counts), check_quotes.py (checks every plan word in code marks against the plan copy).

No ElevenLabs call was made. No credit was spent. Nothing was written outside this folder. The plan copy was not edited.

Labels: MEASURED (I ran a script or read the bytes), STATED (the plan says it, place given), UNKNOWN, PROPOSAL (mine or the lead's, not his), HIS (Brandon's own words, in double quotes). Words in code marks are the plan's words, letter for letter; check_quotes.py found every one of those in events.tsv in the plan copy (MEASURED: 0 not found); in this file the one string it does not find is the line quoted from the Nov 27 research in section 5, which is not a plan file.

## 1. What I read

All under /tmp/lead_cite/tree/. Sizes in bytes, MEASURED with wc and ls. I read by search and by section, not whole: I searched every file of the tree (but not game-plan/LEAD-RULINGS.md) for the eight land names, the keys LA1 to LA8 and the words sound, music, horn, hear, chime, bell, choir, howl, rain, snow, wind, mist; then I read the sections those searches led to.

| File | Bytes | What I read in it |
|---|---|---|
| PLAN.md | 114877 | Brandon's words on the lands (lines 77, 81, 307) and on music and ElevenLabs (lines 119, 152); searched for sound and music |
| game-plan/SPINE.md | 21757 | the land table under `### Shape` (lines 63 to 70) |
| game-plan/GAME-PLAN-systems.md | 122141 | `## 2. One run, start to finish`, `## 9. Lands and levels` with `### How the ten levels differ (PROPOSAL, D33)`, `## 13. Sound in brief` |
| game-plan/ENEMIES-bosses.md | 164469 | `## 1. The rules of a boss fight` (`### The 3 second warning`, `### The arena ring`, `### What the HUD shows`); the eight land headers with theme and arena wall (lines 688 to 807) |
| game-plan/ENEMIES-lords.md | 190739 | `### Fight, space and warnings`; the eight Arena lines (53, 132, 210, 288, 377, 466, 555, 655); lines 43, 846, 847 |
| game-plan/ENEMIES-behaviours.md | 199012 | `### Land rule caps and frequency (D36)` and the seven land rule cards, lines 521 to 613 |
| game-plan/ENEMIES-rosters.md | 178338 | the land headers only |
| game-plan/SCREENS-run.md | 300607 | Screen 17 Boss warning (line 937 on); headings of Screens 4, 5, 13, 14, 19, 23; searched for sound and music words (none that names a sound of mine) |
| game-plan/SCREENS-menus.md | 174093 | lines 39 to 41 only (Map opening, Campaign ending, Credits) |
| game-plan/GAME-PLAN-settings.md | 83037 | the four Sound rows (lines 28 to 31); line 98 (chest reveal) |
| game-plan/GAME-PLAN-exact-rules.md | 84916 | sections F and G (run end, death, revive) |
| game-plan/BALANCE-feel.md | 102618 | map shapes: lines 296 to 307, 323 |
| game-plan/STORES.md | 183323 | lines 296 to 300 only (ElevenLabs licence) |
| game-plan/boss-cards/LA1 to LA8 (eight files) | 43886, 49024, 50786, 78686, 80473, 90352, 66982, 65846 | the top of each card (the land as drawn); LA8 line 11 (Dawn Compass). The LA8 file is still named LA8-dawnreach-terrace.md |
| references/SHEETS-PLAN.md | 392305 | `### Landscapes` (lines 90 to 95) and the prop sheets PR1 to PR6 (lines 188 to 193) |
| references/ROUND6-plates.md | 27514 | the floor crop names only |
| game-plan/GAME-PLAN-catalogue.md | 65156 | search hits only |

Skipped: game-plan/LEAD-RULINGS.md (1268047 bytes; no search led me into it); the bodies of the boss cards, the elites file and the rosters (the enemy, elite and boss readers have them); BALANCE.md (search for sound words gave nothing of mine); every picture.

Old lists read for the old_cue column: /tmp/dk_integrate/research/round2/sound_asset_list.md (44292 bytes) and /tmp/dk_integrate/research/systems/sound_plan_researcher.md (47183 bytes).

## 2. Every sound rule in my files

1. STATED, GAME-PLAN-systems.md `## 13. Sound in brief`: `Nothing a player needs is in sound alone, and with flashing Off no cue is a bright flash`. Same as the lead's decision 6.
2. STATED, same section: `The cues that carry meaning (boss warning, hurt, a save that failed, Collect) are the same every time and each also has a picture`. So the boss warning horn gets 1 take, never varied (my rows say so).
3. STATED, same section: `Each weapon, evolution, mutation stage, chest moment and boss warning needs its own sound`.
4. STATED, ENEMIES-bosses.md `### The 3 second warning`: `What the rider hears: one war horn of the land, low and long, then two drum beats at 1.0 s and 2.0 s. The horn is the boss cue; no attack uses it.` So there are eight horns, one per land, and no music track and no attack may use a horn.
5. STATED, ENEMIES-bosses.md `### The arena ring`: `Riding into it stops the horse against it with a short rasp sound and a puff of the wall's material`. Eight wall materials (ENEMIES-bosses.md lines 688 to 807).
6. STATED, ENEMIES-bosses.md `### What the HUD shows`: `The player never has to read the HUD to know which attack is coming; the marks and sounds say it.`
7. STATED, ENEMIES-lords.md `### Fight, space and warnings`: `Show the title and a distinct entrance sound`; `Do not use the entrance sound as an attack cue.`; `Sound says which attack is coming, never where the only safe place is.`
8. STATED, the eight lord Arena lines of ENEMIES-lords.md, one entrance sound each: line 53 `Blue flags snap once at entrance.`; line 132 `A single low answering howl enters with him.`; line 210 `The entrance is a gulp of water followed by iron hitting a stone.`; line 288 `Entrance uses grinding stone and one low gust.`; line 377 `Entrance sound is a wind breath cut suddenly short.`; line 466 `Entrance uses a low furnace bell.`; line 555 `Use two hollow stone chimes for entrance.`; line 655 `Entrance sound: one held chord of a low choir that cuts to stone footfalls.`
9. STATED, the land rule cards of ENEMIES-behaviours.md: Briar Snags `Sound: a light wood creak distinct from the attack.`; Lingering Bile `Sound: low sizzle.`; Sand Ridges `soft dry rattle, distinct from the parent attack`; Shatter Shards `Sound: pause then a distinct brittle crackle.`; Cinder Fall `Sound: dry low hiss then a single raised crack.`; Geometric Formation (LA8) `with a clean one-note chant` for the Cantor. Fae Glamour (LA7) has no sound word.
10. STATED, GAME-PLAN-settings.md lines 28 to 31: `audio_master_pct` 100; `audio_music_pct` 80, `Scales background music; starts below 100 so boss tells and hits stay clear.`; `audio_sfx_pct` 100, `Scales weapon hits, enemy tells, pickups, chests and menu cues.`; `audio_mute_background` on, `Silences all game audio when the tab or app moves to the background.` There is no slider for ambience (question 1).
11. STATED, GAME-PLAN-settings.md line 98: the chest reveal is a `Five-moment animated reveal with spin, glow rise and item fanfare`.
12. STATED, game-plan/STORES.md line 299, on ElevenLabs music: `Music on every plan below Enterprise Music excludes film, TV, radio and Studio Games`. This bears on the lead's decision 2 (music priced two ways): the ElevenLabs price of the music rows is only half the question; the licence is the other half. The store part owns it; I only point at it.
13. HIS, PLAN.md line 119: "I can use royalty, free music". PLAN.md line 152, on ElevenLabs: "we need to have everything documented upfront so we can be sure that we're not wasting credits and getting the actual assets that we need."
14. HIS, on the lands: PLAN.md line 81 "All the enemies look really good, as well as the land areas"; line 307 "kind of very like Faye heavenly vibes"; line 77 "can we do LA7 and LA8?". I found no words of his on what any land should sound like, and none on the mood of the music: UNKNOWN.

## 3. Text meant to be spoken aloud

None in my part (MEASURED by search, in the sections I read). Three voices exist and none speaks a word: the howl of the LA2 lord entrance, the `one-note chant` of the Choir Cantor (enemy reader side) and the `one held chord of a low choir` of the LA8 lord entrance. The lead's decision 5 holds with no change.

## 4. The floors, for the rider_sound_reader

| Land | Floor under the hooves | Plan place | Label |
|---|---|---|---|
| LA1 Borderland Keep | stone flagstones and dry grass | SHEETS-PLAN.md line 90 `warm stone flagstones, dry grass`; ROUND6-plates.md `LA1 flat flags and grass floor crop` | STATED |
| LA2 Blackwood Weald | forest floor: soil, leaf litter, moss, roots | SHEETS-PLAN.md line 91 `cursed forest floor`; ROUND6-plates.md `LA2 flat Weald floor crop` | STATED (soil and leaf litter are my reading of forest floor) |
| LA3 Blighted Mire | mud and shallow water; rotten wooden boardwalk where drawn | SHEETS-PLAN.md line 92 `sunken bog, murky shallows, rotten boardwalks, mist` | STATED |
| LA4 Scorched Wastes | sand, with sandstone slab | ROUND6-plates.md `LA4 flat sand and stone floor crop` | STATED |
| LA5 Frostpeak Pass | packed snow; ice only at the ring wall | SHEETS-PLAN.md line 94 `packed snow`; the lord arena is `flat and never slick` | STATED |
| LA6 Ashen Citadel | basalt (hard dark stone); iron where drawn | ROUND6-plates.md `LA6 flat basalt floor crop` | STATED |
| LA7 Gloaming Glade | moss; two cobblestone paths | SPINE.md line 69 `teal-green moss floor`; ROUND6-plates.md `LA7 flat moss floor crop`; LA7 boss card line 9 | STATED |
| LA8 Highdawn Terrace | marble paving with thin gold inlay | SPINE.md line 70; ROUND6-plates.md `LA8 flat marble floor crop` | STATED |

Hoof families I would group (PROPOSAL): hard stone (LA1 flags, LA6 basalt, LA8 marble, LA7 cobble), soft earth (LA1 grass, LA2, LA7 moss), wet (LA3), sand (LA4), snow (LA5), wood (LA3 boardwalk). Six floors, not eight.

Map shapes (STATED, GAME-PLAN-systems.md `### How the ten levels differ (PROPOSAL, D33)`; BALANCE-feel.md lines 296 to 306): levels 1, 2, 4, 7, 10 Open Field; 3, 6, 9 Walled Courtyard; 5, 8 Bridge, in every land. What the floor of a Bridge level is made of in each land is UNKNOWN (LA1 has a `stream bridge`, LA6 has `basalt bridges`; the others are not said).

## 5. Clashes I kept out of the ambience (PROPOSAL)

The research of Nov 27 (sound_plan_researcher.md, not the plan) says `Use no call in the ambience that can be mistaken for an enemy warning`. Read against the plan as it stands now, that removes:
- owls and howls from LA2 (Night Owlkin and Dire Wolf are enemies; the lord enters on a howl), and any wood creak (Briar Snags);
- insect whine from LA3 (Plague Mosquito), and any sizzle (Lingering Bile);
- single gusts and rattles from LA4 (lord entrance, Sand Ridges);
- ice crackle from LA5 (Shatter Shards);
- hiss and bell from LA6 (Cinder Fall, lord entrance);
- chimes from LA7 (lord entrance);
- choir and chant from LA8 (lord entrance, Choir Cantor);
- the war horn from every music track (the boss warning owns it);
- bells, chimes, choir, howls and horns from the lord track, and the middle and high range of it left empty: the lord_sound_reader counts 21 lord tell rows that are pitched (its NOTES.md section 6, read at 11:17 AM). My lord track and last-lord track rows were changed to fit at 11:18 AM.
So old cues A02 (distant rook), A09 (far night creature), A12 (distant owl) and A14 (ice strain) have no row. A16 to A18 (catacomb) have no land in the plan now.

## 6. What makes sound that I left out, and why

- Hoof sounds on each floor: the rider_sound_reader's (floors in section 4).
- The enemies' own attacks that start a land rule, the Cantor chant and the Lancer `rasp/snort` of LA8: the enemy reader's. I kept only the land rule cue itself (9 rows, marked OVERLAP; counted by script).
- The field clear at 1.0 s of the boss warning (enemies crumple to grey ash), boss and lord attacks, the six death keys of a lord, the LA5 lord rim that closes in: the elite and boss reader's and the lord reader's.
- Elite arrivals (five a level): I found no sound rule for them in my sections, and no music change is proposed; the elite reader's.
- The level-up rise, card pick, chest latch and lid, evolution and fusion reveals, the land-rule caption of Screen 19, the found-weapon banner: the run screen reader's. I list only what the music does on those screens, and the `item fanfare` because it is music (marked OVERLAP).
- Mount reveal and the fog lifting on the World Map after a lord: the menu reader's.
- Run events (Stampede lane, Crow Sweep, Ambush, Ring or wall, Gold runner): enemy readers'; no land sound.
- Fireflies, glowing toadstools, drifting seeds (LA7), feathers and falling leaves (LA8), ember haze (LA6), mist (LA3): the plan draws them and they make no sound in life; no row.
- Rain, snowfall, thunder, sandstorm as weather: the plan has none in any land (MEASURED by search; the only hits are enemy names and attack names). No row. The only weather is wind and mist.
- A louder, reverberant bed for Walled Courtyard and Bridge levels: no row; it is a code setting on the same bed, and the plan says nothing of it.
- Music layers that rise with the minute (the Nov 27 research offered them as optional): not in the plan; no row.

## 7. The lead's decisions: where I have a reason against

- Decision 1 (ElevenLabs for every bed): no reason against, one caution. A bed must loop without a seam; whether ElevenLabs can make a seamless loop, and how long one effect may be, is UNKNOWN to me. My 30 s is a PROPOSAL.
- Decision 2 (music priced two ways): no reason against. See rule 12 of section 2 for the licence line of STORES.md.
- Decision 4 (variation): the horn, the drum and the lord entrances have 1 take on purpose (rule 2 of section 2).
- Decisions 3, 5, 6, 7, 8: no reason against. On 8 (beds first): the eight beds are my first eight rows.

## 8. Questions for the lead, each with my recommendation

1. Which slider scales the ambience beds? The plan has Master, Music and Effects only (GAME-PLAN-settings.md lines 28 to 31). Recommendation: Effects, with the bed mixed low; no fourth slider. (The Nov 27 research proposed an Ambience slider; that would be a plan change.)
2. Does the war horn of the land also sound before a lord? UNKNOWN: Screen 17 gives the same 3.0 s warning to a `Land Lord`, and the lords file asks for `a distinct entrance sound`. Recommendation: no horn before a lord; the entrance sound stands alone in silence, and the two drum beats stay at 1.0 s and 2.0 s.
3. One boss track for all lands, or one per land? Recommendation: one shared boss track and one shared lord track now (2 tracks); a boss track per land later if credits or supplied music allow (tier could; not rowed, to keep the count honest). The lord_sound_reader recommends the same for the lord track. The scripted lord fights run 132.3 s to 179.8 s (STATED, ENEMIES-lords.md `## Fight tempo` line 763), so a 120 s lord loop comes round at least once; the drive should step up at the two phase gates, in code (0 credits) or as three loops (2 more tracks, could, not rowed).
4. Should a Fae Glamour copy make a sound when it appears? The plan gives none, and says of the land `The mark is always the truth`. Recommendation: silent appear (row 62 stays at could, or is cut), a soft pop when it bursts (row 63).
5. LA8 music: the plan's theme names `choirs`, yet the lord entrance is a choir chord. Recommendation: no choir in the LA8 run track; keep it for the lord entrance and, if made, the last-lord track.
6. Who owns the campaign ending and credits music, I or the menu reader? They play outside a run. Recommendation: the menu reader; my two rows (110 and 111) are there only so the tracks are not lost, and the writer keeps one.
7. Time of day in LA3 and LA6 is UNKNOWN (mist; ember light). It changes nothing in my rows; I only report it.
8. Who rows the ring wall (rise, rasp, break) and the land rule cues: I or the boss and enemy readers? Recommendation: keep mine, because the sound is the material of the land; the writer drops the others' copies.
9. Length of the land tracks: 120 s is my PROPOSAL for a level of 10 to 15 minutes (the loop comes round 5 to 7 times). If Brandon supplies music, any length does.

## 9. Counts

In COUNTS.txt, made by counts.py. Do not copy numbers from here; read them there.

## 10. The lead's answer (11:18 AM MT, Dec 2, 2026, by mail from Project Planner)

STATED in that mail: yes to my recommendations as they stand, but for the lengths, where the practice researcher's facts decide and my lengths stand until then. The mail numbered the questions as my report did, which differs from section 8 here. By the numbers of section 8: questions 1 to 6, 7 (time of day, nothing to rule) and 8 (the overlap rows stay mine) are answered yes; question 9 (bed 30 s, track 120 s) waits on the researcher. These are the lead's PROPOSALS until Brandon rules; none is his word.
