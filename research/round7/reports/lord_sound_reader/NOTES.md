# Lords sound reader: notes (group D)

Reader: lord_sound_reader. Sheet: `events.tsv` (178 rows, MEASURED by `counts.py`, see `COUNTS.txt`). Labels: MEASURED, STATED, UNKNOWN, PROPOSAL, HIS. Words of a plan page stand in code marks.

## 1. What I read

All sizes MEASURED (bytes, by `counts.py` or `wc -c`).

| File | Bytes | How read |
|---|---:|---|
| `ENEMIES-lords.md` | 190739 | Lines 1 to 204 whole. Lines 205 to 749 (the Baron to the Archon): the bullets Tell, Strike, When, What changes, Arena, Fight order, Helpers, Death and reward whole; the bullets Wind-up, Recovery, Keys, Rider answer, Look, Test and the phase pictures cut to about 200 to 260 characters each. Lines 750 to 871 (asks, tempo, drawing list, march, overlays, gate poses, play review) read. Lines 872 to the end (decision records) only by a search for sound words; row D06 read. |
| `BOSS-CARD-FORMAT.md` | 6968 | Whole. |
| `boss-cards/` (8 files, LA1 to LA8) | 43886, 49024, 50786, 78686, 80473, 90352, 66982, 65846 | Not read as cards. Only the card headings and the `Sounds needed` lines, by script, for the side file. |
| `ENEMIES-bosses.md` | 164469 | Only the heading `### The field clearing`, because the lords page points to it. |
| `GAME-PLAN-systems.md` | 122141 | Only section 13 (sound), line 608. |
| old list `sound_asset_list.md` (round 2) | 44292 | Only the B and U cue rows, for the `old_cue` column. |

Skipped, and why: the 72 cards in `boss-cards/` are 48 bosses and 24 giants, no lord (MEASURED, side file); they are group B and belong to elite_boss_sound_reader. The lead agreed by mail. The cut bullets (Wind-up, Recovery, Look, Test) were searched by script for sound words: none beyond those in section 2.

Side file for the other reader: `boss_cards_sounds_needed.tsv`, 72 rows, with `make_boss_cards_sounds_needed.py` and `boss_cards_sounds_needed_COUNTS.txt`.

Correction that stands: the lords page has 55 attack cards, not 56 (MEASURED: 55 headings; STATED on the page: `55 complete keyed attack clips`). V 6, W 6, B 6, D 7, F 7, A 7, G 8, R 8.

## 2. Every rule about sound in my files

All STATED, in `ENEMIES-lords.md` unless another file is named.

1. Heading `### Fight, space and warnings`, bullet Arrival (line 26): `Show the title and a distinct entrance sound, then close the Arena ring and open with the first move's full warning. There is no entry hit. Do not use the entrance sound as an attack cue.`
2. Same heading, bullet Danger marks (line 31): `Sound says which attack is coming, never where the only safe place is.` Also: all danger `still reads by edge, shape and movement with sound off and in greyscale`.
3. Same heading, bullet HUD (line 42): `The player never has to read the HUD to know what attack is coming.`
4. Decision record D06 (line 885): `Put a border, lighter fill, motion and distinct sound on every harmful card.` and `Keep exact edges and beats without reliance on hue or sound.`
5. Heading `### Play review for the painter and build agent`, bullet First read (line 867): each phase is tested `with a modest weapon build and sound off`.
6. The Queen's false copies make no sound. G2 (line 576): `No floor art, shadow decal, impact cue or sound comes from either copy`. G5 (line 609): `no wand flash, ground mark or sound on it`. G6 (line 620): `with no glint, mark, shadow decal or sound`. G6, What changes (line 626): `has no collision, targeting, sound, reward or mark`. G8 (line 642): `Unmarked copies bow silently`.
7. A silence is part of one tell. A2 (line 487): `Hear two loose chain links strike, then one silence.`
8. Two notes carry an order. A3 (line 503): `The two furnace notes identify the first and second bands.`
9. Words about place: W4 (line 175) `two distant and separately placed howls`; B3 (line 242) `Wet knocks, near then far`; the Queen's tells `from the true queen` (line 576 and G5).
10. Heading `### Live lord overlays (UI51)` (line 848), Reduce Motion: the gem fly-in becomes a `same-time still settlement cue`.
11. Helpers: V6 Strike (line 123) `Reuse the regular entrance`. So a called helper sounds like the regular enemy.
12. `GAME-PLAN-systems.md`, section 13 (line 608): meaning cues `are the same every time and each also has a picture`, and `Nothing a player needs is in sound alone`.
13. Each lord's Arena bullet names its entrance sound, and each of the 55 Tell bullets names its warning sound. All 63 are in `plan_says_sound` in the plan's words (MEASURED: 55 tell rows and 8 entrance rows start with yes; 66 rows in all, with the Archon's march, row 158, and the deaths of the Sovereign and the Archon, rows 113 and 178, whose Death bullets name a sound).
14. No `Sounds needed` line stands in `ENEMIES-lords.md` (MEASURED: search gives 0).

What follows from these (PROPOSAL): every tell is one take, never pitch-shifted at random, and never the entrance sound; every tell must differ from every other tell of the same lord; a tell must be heard over music and weapon noise, so it is short, dry and in front.

Timing facts that bind the sounds (STATED, line 26 to 43): `lord_arrival_s` = 900, `lord_entry_warning_s` = 3.0, `lord_phase_break_s` = 2.0, `lord_death_s` = 3.0, `lord_helper_lifetime_s` = 9.0, `lord_hit_grace_s` = 0.75. Tell times on the 55 cards run 0.90 s to 2.00 s (MEASURED, `COUNTS.txt`) and stand in the `when` column; the tell sounds themselves are 0.5 s to 1.8 s (`length_s`), each shorter than its tell. The first pass through Phase I holds every tell 0.20 s longer. PROPOSAL: the tell sound starts with the mark and is not stretched; the extra 0.20 s is a silent hold; the strike sound, never the tell sound, marks the landing.

## 3. Text meant to be spoken aloud

None in my files. MEASURED: a search of `ENEMIES-lords.md` for speak, spoken, voice, shout, says and words gives 2 lines (27 and 31), neither a spoken line. The lords are wordless.

To report all the same: the Dawn Archon is given sung sound, without words. Entrance: `Entrance sound: one held chord of a low choir that cuts to stone footfalls.` R2: `Four soft choir notes rise together and stop.` R5: `A rising set of three different choir notes.` R6 and R8 ask for chords (`a low chord`, `a bass chord`) and name no instrument. The Warden has howls (entrance and W4). I wrote these as wordless and added no words. See question 5.

## 4. What makes sound that I left out, and why

1. The rider being hurt by a lord (Graze, Hit, Heavy, Crushing): the rider sheet (group M) holds it. One sound per hit class, the same for all lords.
2. The helpers' own steps, warnings and hits (Battering Rammers, Dire Wolves, Gloam Hounds): they are regular cards; the enemy sheet holds them. My three helper-entry rows (35, 49, 147) say make no new sound.
3. The lord's health bar, title plate, phase badge, the captions `Guarded` and `Level clear`: the run-screen sheet. PROPOSAL: the title needs no sound of its own; the entrance sound carries it.
4. Results, clear bonus, first-clear bonus and the Defeat screen: the run-screen sheet. I kept only three group R rows that the lords page itself creates (mount earned, next land opens, game completed) so that they are not lost; the writer should merge them with the store and run-screen sheets.
5. Revive inside a lord fight (LR34): the rider or run-screen sheet. The lord only rests 2.0 s.
6. The Queen's false copies: the plan forbids sound (rule 6).
7. Weapon hits on a guarded lord in the 2.0 s phase break: UNKNOWN what the plan wants; PROPOSAL: the normal hit sound at lower volume, no new file.
8. Floors that stay live into the next card (D6, F5, A5, G7, R8; MEASURED 5 rows): handled as a held tail in the strike row's note, no row of their own.
9. A rest or presence loop for seven of the lords: left out to save budget and to keep tells clear. Only the Pharaoh has a loop (it floats on a sand vortex; row 74, tier should).
10. The soft shove when the rider touches a lord: no sound, it is a push without damage.
11. Music: land_sound_reader lists it. My notes are in section 6.

## 5. Where lords can share a sound, and where they must not

All PROPOSAL, built on rule 1 and rule 4.

May share across all eight lords, a player will not notice: the arrival (row 1), the field clearing (2), elites withdrawing (3), the ring closing (4), the rim bump (5), the phase gate cue (6), the open cue (7), the three hit families by what the lord is made of (8 to 10), a helper removed (11), the final blow (12), the ring breaking into gems (13), the gems sweeping in (14), the mount reveal (15). Rows 1 to 4 and 12 to 14 are most likely the same sounds as a boss fight uses: count each once (question 2).

May share inside one lord (already in `shares_cue_with`): V5 strike with V1 strike (the same halberd sweep, mirrored); D5 strike with D1 strike (the same beam); R5 strike with R2 strike (the same ray).

Must not share:
- The 8 entrances. The plan gives each its own words and forbids its use as an attack cue.
- The 55 tells. Each lord speaks in its own material: Vane steel, plate and boot; Warden wood, antler and howl; Baron water and iron; Pharaoh dry stone, sand and chimes; Sovereign ice; Monarch furnace, bell and chain; Queen bronze mirror, glass, thorn and wire bells; Archon choir and marble.
- The 8 deaths (3.0 s each, the last thing heard in a land).
- The 8 signature strikes: V4, W6, B5, D7, F7, A7, G8, R6.

Pairs that sit close and must be kept apart on purpose:
- Warden entrance (`A single low answering howl enters with him.`) and W4 (`two distant and separately placed howls`): one low and near, two high and far.
- Monarch entrance (`Entrance uses a low furnace bell.`) and A3 (`two separate furnace bell notes`) and A5 (`one high bell then one low`): the entrance is one long low toll with a roar under it; A3 two short equal notes; A5 high then low.
- Pharaoh D1 (`two dry chimes`), D5 (`low chime then high chime`), D6 (`a chime for each legal disk`), D7 (`paired taps then a low chord`): four tells on one instrument; they differ only by count and pitch order, so pitch must be exact.
- Queen entrance (`two hollow stone chimes`) and the Pharaoh's chimes: make the Queen's hollow and wet, the Pharaoh's dry.
- Queen G2 (`One low note sounds from the true queen.`) and G5 (`A low note comes from the true queen.`): the plan gives both the same words. See question 3.
- Sovereign F5 (`ice sing at two notes`) and the Queen G6 glass note: different lands, low risk.
- Archon R6 (`a low chord, a clear rest, then another chord a step higher`) and R8 (`a bass chord and two heel clicks`) and D7's `low chord`.

If the budget is tight (PROPOSAL, lean option): keep all entrances, tells, deaths and signature strikes; let the other strikes fall back to one sound per element (fire, light, thorn, water, ice, stone, steel). The tier column already marks the three helper entries, marches, voice rows and extras as should or could.

## 6. Notes on music, for land_sound_reader

1. STATED (line 26): at 15:00 the waves stop and the clock holds. PROPOSAL: the land's wave music stops or drops away there; the 3.0 s entrance is carried by the entrance sound alone.
2. STATED (heading `## Fight tempo`, MEASURED by the plan from its schedule, not from play): script clocks of 132.4 s (Vane), 135.6 s (Warden), 132.3 s (Baron), 155.3 s (Pharaoh), 144.2 s (Sovereign), 160.6 s (Monarch), 148.7 s (Queen), 179.8 s (Archon). A real fight is longer with a modest build. So a lord track must loop cleanly and hold for at least three minutes.
3. Three phases with two 2.0 s breaks: PROPOSAL three levels of drive in one track (layers or three loops), stepping up at each gate cue (row 6).
4. PROPOSAL: music stops at the final blow (row 12); the 3.0 s death is unscored; a short win piece at `Level clear` and a short loss piece on defeat belong to the run-screen sheet. The Archon's win is the end of the game and wants its own closing music.
5. The tells are pitched in 21 rows (MEASURED: chime, bell, note, chord, choir, viola, sing in the plan's words). So lord music must be low and drum-led and leave the middle and high range free: no choir in the Archon's track, no bells in the Monarch's, no chimes in the Pharaoh's or the Queen's, no howls or horns in the Warden's. If a track has a key, the Archon's chords and the Pharaoh's chimes should be tuned to it.
6. Choice for the lead: one lord track for all eight lands, or one per land. PROPOSAL: one shared lord track now, with the land's own colour coming from the lord's sounds; HIS, STATED in `RESEARCH-TASK.md` line 51: "I can use royalty, free music", so eight tracks cost no credits if he wants them.

## 7. Questions for the lead, each with my recommendation

1. Is the lord's arrival warning (row 1) the same sound as the boss warning? Recommend yes: one warning for bosses and lords, with the lord's own entrance sound on top.
2. Rows 1 to 4 and 12 to 14 (arrival, field clearing, elites withdraw, ring closes, final blow, ring breaks, gems in) overlap group B, pickups and the run screen. Recommend the writer counts each once.
3. G2 and G5 both ask for a `low note`, yet D06 wants a `distinct sound on every harmful card`. Recommend two different low notes: G2 steady, G5 sinking with a thorn creak. The sheet is written that way.
4. Place in the stereo field (`from the true queen`, `separately placed`, `near then far`): recommend light panning that is never relied on; rule 2 and rule 12 forbid a safe place told by sound alone, and phones are often mono.
5. The Archon's wordless choir: allowed under the no-spoken-words rule? Recommend yes, wordless only. UNKNOWN whether the sound-effect maker gives a clean choir chord; if not, replace with struck marble and bronze tones. Nothing was tried (no ElevenLabs call).
6. Eleven strike rows play one sound more than once in a strike (MEASURED: rows 65, 87, 91, 112, 125, 129, 133, 155, 169, 171, 173). Recommend one short file per beat, triggered by the build at each landing, never one long file with the timing baked in, because timings change at the rim and in the first loop.
7. Mount earned (row 15): recommend one shared reveal sound, then the mount's own call from the rider sheet; no new animal calls here.
8. Vane's entrance: the plan says `Blue flags snap once at entrance.`; the old list (B19) had a cracked bronze bell. Recommend the plan's words.
9. The lead's mail says 56 attack cards. MEASURED 55. Recommend 55 in the sound list.

## 8. Rulings received after the sheet was sent

Added 11:18 AM MT, Wed Dec 2 (clock read). STATED in the lead's mail stamped 11:18 AM MT. The sheet `events.tsv` was not rebuilt, on the lead's word; the writer applies these.

1. Question 1 is ruled otherwise than I recommended: no horn before a lord. The two warning drum beats sound, then the lord's own entrance alone. Effect on my sheet: row 1 (my PROPOSAL of a gate-bar thud, old cue B02) is replaced by those two drum beats, which another sheet holds; make no sound from row 1's `sounds_like`. The note in row 1 that speaks of one shared warning for bosses and lords is overruled; the 8 entrance rows stand as written. MEASURED: no `sounds_like` cell in my sheet asks for a horn.
2. Questions 2 to 8: yes, as recommended.
3. Question 9: the lean option is the line between the tiers. `must` is the 8 entrances, 55 tells, 8 deaths, 8 signature strikes and one fallback strike sound an element; every other strike's own sound is `should`. The tier column in `events.tsv` still shows my first tiers (must 128, should 37, could 13); the writer changes them.
