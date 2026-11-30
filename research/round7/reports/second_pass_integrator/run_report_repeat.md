# Run report

Root: `/tmp/dk_try`

## Groups

- lead: LR231 to LR237, 7 rows
- kit: LR238 to LR247, 10 rows
- bodies: LR248 to LR267, 20 rows
- strips: LR268 to LR297, 30 rows
- screens: LR298 to LR320, 23 rows
- later: LR321 to LR332, 12 rows

## Checks

| Check | Result | Detail |
|---|---|---|
| row files are well formed | PASS | 102 rows in 6 groups |
| apply.py of bodies ran | PASS | 0 edits made, 29 already applied |
| apply.py of strips ran | PASS | 0 edits made, 149 already applied |
| apply.py of screens ran | PASS | 0 edits made, 107 already applied |
| pointers on LR226 and LR228 | PASS | 0 written; points to LR272 (LR-S5) |
| pointers at the head of older rows (I13, the fourth and the fifth file of rulings): LR223, LR225, LR104, LR167, LR230, LR222, LR113, LR229, LR213, LR58 | PASS | 0 written |
| caption lines corrected, the correction marked in the line | PASS | 0 written |
| the lead's own plan edits (two notes in game-plan/BALANCE-feel.md, the rows of the text tools builder's list in game-plan/GAME-PLAN-text.md) | PASS | 0 edits made, 13 already applied |
| rows of the sixth group, where they come from | LIST | this folder: LR-T1, LR-T2, LR-T3, LR-T4, LR-T5, LR-T6, LR-T7, LR-T9, LR-T10, LR-T11, LR-T12; strips: LR-T8 |
| the fit of strings by `dk.tests.check_text_real` (the plan's check of text fit from Nov 30, 2026) | PASS | exit 0; ERRORS: none; old against new: 886 fits, verdict differs in 1 |
| the old `game-plan/model/check_text.py`, kept as the record | LIST | refused: line 528 menu.codex.tab_bestiary: 1 lines at 7 chars a line, room 68/13/1: `BESTIARY`. Taken, because the old length model counts a capital as 0.66 of the size and gives 8 capitals at 13 pt 7 characters a line; the real face sets `BESTIARY` at 64.9 pt in the true room of 68 pt (the lead, 3:18 AM MT; L15 (3) as amended) |
| the tell key entries carry final numbers, and the JSON still parses | PASS | no label to replace |
| the lead's files that research/round7/lead/ already holds are the lead's current copies | PASS | 20 already the same |
| no placeholder left in game-plan/, references/, prompts/, PLAN.md | PASS |  |
| the key line kept in each header of references/kit/ (revision 3.2) | LIST | references/kit/CHANGES.md:5, references/kit/KIT-PARTS.md:5, references/kit/build_kit.py:8 |
| paths set right in the new rows (ruling I14); the row files still carry the old ones | LIST | LR248 (research/round7/reports/lead/) x1; LR251 (research/round7/reports/lead/) x1; LR261 (research/round7/reports/lead/) x1; LR262 (research/round7/reports/lead/) x1; LR263 (research/round7/reports/lead/) x1; LR264 (research/round7/reports/lead/) x1; LR265 (research/round7/reports/lead/) x1; LR267 (research/round7/reports/lead/) x1 |
| LR numbers run from LR222 to LR332, no gap, no double | PASS | 111 rows |
| rows stand in the order lead, kit, bodies, strips, screens, later | PASS | lead LR231 to LR237 (7), kit LR238 to LR247 (10), bodies LR248 to LR267 (20), strips LR268 to LR297 (30), screens LR298 to LR320 (23), later LR321 to LR332 (12) |
| every new row has exactly four cells | PASS |  |
| every new row closes with `PROPOSAL of Project Planner.` | PASS |  |
| no long dash in a new row | PASS |  |
| every LR cited in the new rows exists | PASS |  |
| no final number written by hand past the kit rows | PASS |  |
| every game-plan/, references/ or prompts/ path in the new rows exists | PASS |  |
| paths a new ruling brings into being | LIST | game-plan/layouts/: made under LR231; no layout file is in the repo yet |
| paths outside the repo | LIST | dk_compose/dk/tests/check_text_real.py, dk_compose/list/text_file_edits.md, dk_compose/list/text_fit.md |
| paths under research/round7/ (the lead commits them; not failed) | LIST | 61 paths: 36 are in this checkout, 25 are not yet (list in the run report) |
| the three scripts' own stop tests pass on a second run | PASS |  |
| a second run of integrate.py changes nothing | PASS |  |

## Files changed

| File | bodies | strips | screens | this script | lines added | lines removed |
|---|---|---|---|---|---|---|
| `game-plan/BALANCE-feel.md` |  |  |  |  | 17 | 14 |
| `game-plan/ENEMIES-animation.md` |  |  |  |  | 2 | 0 |
| `game-plan/ENEMIES-behaviours.md` |  |  |  |  | 5 | 5 |
| `game-plan/ENEMIES-bosses.md` |  |  |  |  | 10 | 10 |
| `game-plan/ENEMIES-elites.md` |  |  |  |  | 21 | 21 |
| `game-plan/ENEMIES-lords.md` |  |  |  |  | 14 | 14 |
| `game-plan/ENEMIES-rosters.md` |  |  |  |  | 9 | 9 |
| `game-plan/GAME-PLAN-exact-rules.md` |  |  |  |  | 2 | 2 |
| `game-plan/GAME-PLAN-settings.md` |  |  |  |  | 7 | 7 |
| `game-plan/GAME-PLAN-systems.md` |  |  |  |  | 2 | 2 |
| `game-plan/GAME-PLAN-text.md` |  |  |  |  | 31 | 27 |
| `game-plan/LEAD-RULINGS.md` |  |  |  | 102 rows and the opening, 2 pointers on LR226 and LR228, 0 pointers at the head of older rows | 150 | 39 |
| `game-plan/SCREENS-menus.md` |  |  |  |  | 26 | 26 |
| `game-plan/SCREENS-run.md` |  |  |  |  | 27 | 22 |
| `game-plan/SPINE.md` |  |  |  |  | 2 | 2 |
| `game-plan/boss-cards/LA1-borderland-keep.md` |  |  |  |  | 3 | 3 |
| `game-plan/boss-cards/LA2-blackwood-weald.md` |  |  |  |  | 7 | 7 |
| `game-plan/boss-cards/LA3-blighted-mire.md` |  |  |  |  | 5 | 5 |
| `game-plan/boss-cards/LA4-scorched-wastes.md` |  |  |  |  | 6 | 6 |
| `game-plan/boss-cards/LA5-frostpeak-pass.md` |  |  |  |  | 4 | 4 |
| `game-plan/boss-cards/LA6-ashen-citadel.md` |  |  |  |  | 7 | 7 |
| `game-plan/boss-cards/LA7-gloaming-glade.md` |  |  |  |  | 12 | 12 |
| `game-plan/boss-cards/LA8-dawnreach-terrace.md` |  |  |  |  | 4 | 4 |
| `references/ROUND6-tell-keys.json` |  |  |  |  | 15 | 15 |
| `references/ROUND6-tell-keys.md` |  |  |  |  | 17 | 17 |
| `references/SHEETS-PLAN.md` |  |  |  |  | 20 | 17 |
| `research/round6/caption-times-pack7.md` |  |  |  | 1 line | 1 | 1 |
| `research/round6/caption-times.md` |  |  |  | 1 line | 1 | 1 |
| `research/round7/lead/RULINGS-5.md` |  |  |  |  | 4 | 2 |

## Output of apply.py, bodies (exit 0)

```
already applied | game-plan/ENEMIES-elites.md | elites general: body size and made by code (LR248, LR266)
already applied | game-plan/ENEMIES-elites.md | EN144-1 chain: test line
already applied | game-plan/ENEMIES-elites.md | EN144-2 spikes: 0.20 L, roots 0.10 L
already applied | game-plan/ENEMIES-elites.md | EN144-3 forks: roots 0.08 L, stones stay crimson
already applied | game-plan/ENEMIES-elites.md | EN144-4 crossbar: test line
already applied | game-plan/ENEMIES-elites.md | EN145-1 horn: 0.35 L, root 0.14 L
already applied | game-plan/ENEMIES-elites.md | EN145-2 star: 0.40 L on a staff 0.15 L longer
already applied | game-plan/ENEMIES-elites.md | EN145-3 shards: roots 0.10 L
already applied | game-plan/ENEMIES-elites.md | EN145-4 crescents: 0.30 L on a staff 0.10 L longer
already applied | game-plan/ENEMIES-elites.md | EN145-5 chimneys: roots 0.12 L
already applied | game-plan/ENEMIES-elites.md | EN145-6 halo: test line
already applied | game-plan/ENEMIES-elites.md | EN146-1 chain loops: test line
already applied | game-plan/ENEMIES-elites.md | EN146-2 hoop: test line
already applied | game-plan/ENEMIES-elites.md | EN146-3 eight-point head: 0.45 L on a staff 0.15 L longer
already applied | game-plan/ENEMIES-elites.md | EN146-4 bell: on a short arm, 0.30 L (LR254)
already applied | game-plan/ENEMIES-bosses.md | bosses: the core is scaled by code, the figure is written as drawn (LR252)
already applied | game-plan/ENEMIES-bosses.md | bosses value tests: a prop the card paints dark is left out (LR259)
already applied | game-plan/boss-cards/LA2-blackwood-weald.md | LA2 card: the Owl is barred in pale silver-grey, not charcoal (LR259)
already applied | game-plan/ENEMIES-lords.md | lords phase outlines: which picture a phase is tested against (LR250)
already applied | game-plan/boss-cards/LA7-gloaming-glade.md | LA7 card: the slab is one prop (LR263)
already applied | references/SHEETS-PLAN.md | SHEETS-PLAN section 11: a tile waits on a faulted plain (LR256)
already applied | references/SHEETS-PLAN.md | SHEETS-PLAN section 11: what the better take is (LR258)
already applied | game-plan/LEAD-RULINGS.md | pointer on LR104
already applied | game-plan/LEAD-RULINGS.md | pointer on LR170
already applied | game-plan/LEAD-RULINGS.md | pointer on LR183
already applied | game-plan/LEAD-RULINGS.md | pointer on LR184
already applied | game-plan/LEAD-RULINGS.md | pointer on LR191
already applied | game-plan/LEAD-RULINGS.md | pointer on LR194
already applied | game-plan/LEAD-RULINGS.md | pointer on LR201
0 edits made, 29 already applied, 29 in all
```

## Output of apply.py, strips (exit 0)

```
| already applied | Rallying Roar: the neutral band passing guards and their pale gold rim
46 LR328 | game-plan/boss-cards/LA1-borderland-keep.md | already applied | the roar as the neutral band starts
47 LR328 | game-plan/boss-cards/LA1-borderland-keep.md | already applied | Neutral pale ring, never the danger colour; pale gold rim glow on the 
48 LR328 | game-plan/boss-cards/LA7-gloaming-glade.md | already applied | the long horn note as the neutral band starts
49 LR328 | game-plan/boss-cards/LA7-gloaming-glade.md | already applied | Neutral pale ring, never the danger colour; pale gold rim glow on the 
50 LR328 | game-plan/boss-cards/LA8-dawnreach-terrace.md | already applied | a deep bell note as the neutral band starts
51 LR328 | game-plan/boss-cards/LA8-dawnreach-terrace.md | already applied | Neutral pale ring, never the danger colour; pale gold rim glow on the 
52 LR328 | game-plan/boss-cards/LA2-blackwood-weald.md | already applied | Only her own neutral W2 band can cue
53 LR328 | game-plan/boss-cards/LA2-blackwood-weald.md | already applied | travel: neutral band moves while eyes stay half closed
54 LR328 | game-plan/boss-cards/LA2-blackwood-weald.md | already applied | Neutral band centred on standard;
55 LR328 | game-plan/boss-cards/LA2-blackwood-weald.md | already applied | W2's neutral band traces living wolves and their attack order with one
56 LR328 | game-plan/boss-cards/LA3-blighted-mire.md | already applied | travel: neutral band rolls out and living guards get pale rims
57 LR328 | game-plan/boss-cards/LA3-blighted-mire.md | already applied | Neutral haste band as kit;
58 LR328 | game-plan/boss-cards/LA4-scorched-wastes.md | already applied | (held as the neutral ring finishes)
59 LR328 | game-plan/boss-cards/LA4-scorched-wastes.md | already applied | holds banner aloft as the pale-gold ring expands to the wall
60 LR328 | game-plan/boss-cards/LA4-scorched-wastes.md | already applied | Neutral pale broken-rim ring 0 to 6 L (never danger colour), 0.9 s tel
61 LR328 | game-plan/boss-cards/LA5-frostpeak-pass.md | already applied | (0.9 s tell, neutral broken ring 0 to 6 L, 1.0 s wave;
62 LR328 | game-plan/boss-cards/LA6-ashen-citadel.md | already applied | (0.9 s tell, neutral broken ring 0 to 6 L, 1.0 s wave;
63 LR328 | game-plan/boss-cards/LA5-frostpeak-pass.md | already applied | Trunk blasts a visible pale-gold sonic ring outward from 0 to 6 L
64 LR328 | game-plan/boss-cards/LA5-frostpeak-pass.md | already applied | Neutral broken ring expanding 0 to 6 L (no damage).
65 LR328 | game-plan/boss-cards/LA6-ashen-citadel.md | already applied | as a neutral pale-gold command ring races from 0 to 6 L
66 LR328 | game-plan/boss-cards/LA6-ashen-citadel.md | already applied | Neutral broken ring expanding 0 to 6 L (no damage).
67 LR328 | references/SHEETS-PLAN.md | already applied | | 7 | neutral aura ring (`FX9-5`) |
68 LR328 | game-plan/boss-cards/LA2-blackwood-weald.md | already applied | each root hand sends a shoot along a neutral ring on the floor.
69 LR328 | game-plan/boss-cards/LA3-blighted-mire.md | already applied | with neutral sinkhole rim when legal
70 LR328 | game-plan/boss-cards/LA3-blighted-mire.md | already applied | separate clapper, sinkhole rim and trapped bell keys
71 LR328 | game-plan/boss-cards/LA3-blighted-mire.md | already applied | visible neutral mound outline |
72 LR328 | game-plan/boss-cards/LA3-blighted-mire.md | already applied | has a neutral approach circle radius
73 LR328 | game-plan/boss-cards/LA5-frostpeak-pass.md | already applied | a pale-cyan frost lock ring flashes cleanly around his mortar's feet (
74 LR328 | game-plan/boss-cards/LA5-frostpeak-pass.md | already applied | Mortarman frost lock ring,
75 LR328 | game-plan/boss-cards/LA6-ashen-citadel.md | already applied | a bright pale-gold crossfire rim flashes around the overlapping warden
76 LR328 | game-plan/boss-cards/LA6-ashen-citadel.md | already applied | Crossfire pale-gold foot rim,
77 LR328 | game-plan/boss-cards/LA7-gloaming-glade.md | already applied | as a thin neutral silver outline;
78 LR328 | game-plan/boss-cards/LA7-gloaming-glade.md | already applied | a second arch shows as a silver outline 3 L away
79 LR328 | game-plan/ENEMIES-elites.md | already applied | strikes shield boss once as bone-gold aura ring locks at 3.00 L
80 LR328 | game-plan/ENEMIES-elites.md | already applied | plus reusable bone-gold aura ring and ally pennant overlay
81 LR328 | game-plan/ENEMIES-rosters.md | already applied | a non-danger brass-gold pulse ring
82 LR328 | game-plan/ENEMIES-rosters.md | already applied | a warm sickly-amber aura ring
83 LR328 | game-plan/ENEMIES-rosters.md | already applied | ice-blue non-danger rune ring
84 LR328 | game-plan/ENEMIES-rosters.md | already applied | ember-gold non-danger aura ring
85 LR328 | game-plan/ENEMIES-rosters.md | already applied | silver-gold non-danger aura ring
86 LR328 | game-plan/ENEMIES-rosters.md | already applied | geometric gold non-danger aura ring
87 LR328 | game-plan/ENEMIES-rosters.md | already applied | as shimmering sand rings spin
88 LR328 | game-plan/ENEMIES-rosters.md | already applied | faint summoning root circles
89 LR328 | game-plan/ENEMIES-rosters.md | already applied | faint summoning ash circles
90 LR328 | game-plan/ENEMIES-behaviours.md | already applied | S2 spills a low neutral ring,
91 LR328 | game-plan/ENEMIES-behaviours.md | already applied | War Banner's octagonal outline stays neutral
92 LR328 | game-plan/ENEMIES-behaviours.md | already applied | change the neutral outline only;
93 LR328 | game-plan/ENEMIES-lords.md | already applied | Existing pools keep their original remaining lifetime but deal no dama
94 LR328 | game-plan/ENEMIES-lords.md | already applied | A non-damaging future Arena ring of radius 6.25 L, concentric with the
95 LR328 | game-plan/boss-cards/LA5-frostpeak-pass.md | already applied | A pale-blue 120 deg blind-side arc (1.5 to 3.5 L off the bald left hea
96 LR328 | game-plan/boss-cards/LA5-frostpeak-pass.md | already applied | Ettin 120 deg pale-blue blind-side arc,
97 LR328 | game-plan/boss-cards/LA5-frostpeak-pass.md | already applied | glows bright cyan at its base;
98 LR328 | game-plan/boss-cards/LA4-scorched-wastes.md | already applied | by a thin, harmless glowing gold tether-ribbon)
99 LR328 | game-plan/boss-cards/LA4-scorched-wastes.md | already applied | glowing gold tether-ribbon VFX when Outriders are linked
100 LR328 | game-plan/boss-cards/LA6-ashen-citadel.md | already applied | the overlapping section of the 2 L Landing ring flashes pale stone-gre
101 LR328 | game-plan/boss-cards/LA7-gloaming-glade.md | already applied | with a thread of silver light drawn between the two arches
102 LR328 | game-plan/boss-cards/LA8-dawnreach-terrace.md | already applied | the branch it will take glints gold along its length (neutral, never t
103 LR328 | game-plan/boss-cards/LA2-blackwood-weald.md | already applied | Their ends glow pale at lock and the rising stakes pull
104 LR328 | game-plan/boss-cards/LA7-gloaming-glade.md | already applied | round it that fills over `duchess.bud_grow_s` = 2.0 s.
105 LR328 | game-plan/boss-cards/LA7-gloaming-glade.md | already applied | leaves a bud and a neutral growth circle (signature)
106 LR328 | game-plan/boss-cards/LA7-gloaming-glade.md | already applied | its ring stays filled with a soft grey cloud for `deathshead.cloud_lif
107 LR328 | game-plan/boss-cards/LA7-gloaming-glade.md | already applied | afterwards a soft grey dust cloud fills the ring, drawn as drifting ha
108 LR328 | game-plan/boss-cards/LA4-scorched-wastes.md | already applied | A soft, non-damaging dark shadow wedge appears behind the Archer's opp
109 LR328 | game-plan/boss-cards/LA6-ashen-citadel.md | already applied | a faint neutral 20 deg heat-band wedge (`arbalester.overheat_arc_deg` 
110 LR328 | game-plan/boss-cards/LA2-blackwood-weald.md | already applied | use neutral contour rather than damage fill
111 LR328 | game-plan/ENEMIES-lords.md | already applied | Two non-damaging 0.65 L radius Landing rings, 1.10 s. Hollow wedges ro
112 LR328 | game-plan/ENEMIES-lords.md | already applied | The rammers step out within their rings, no damage.
113 LR328 | references/SHEETS-PLAN.md | already applied | neutral aura ring, edge marker | 6 |
114 LR328 | references/SHEETS-PLAN.md | already applied | the neutral aura ring for buffs
115 LR328 | references/SHEETS-PLAN.md | already applied | neutral aura ring, edge marker.
116 LR328 | references/SHEETS-PLAN.md | already applied | - `FX9-5`: Neutral aura ring, three moments
117 LR328 | references/SHEETS-PLAN.md | already applied | | 9 | neutral aura ring (`FX9-5`) |
118 LR328 | references/SHEETS-PLAN.md | already applied | | 11 | neutral aura ring (`FX9-5`) |
119 LR328 | references/SHEETS-PLAN.md | already applied | stretching to 3.0 L with a silver rim)
120 LR328 | references/SHEETS-PLAN.md | already applied | the Marshal's 3.0 L banner ring,
121 LR328 | references/SHEETS-PLAN.md | already applied | 3.0 L Marshal banner aura ring and 0.9 L ember rifts.
122 LR328 | references/SHEETS-PLAN.md | already applied | Ettin 120 degree pale-blue blind-side arc.
123 LR328 | references/SHEETS-PLAN.md | already applied | Mortarman frost lock ring.
124 LR328 | references/SHEETS-PLAN.md | already applied | Crossfire pale-gold foot rim.
125 LR328 | game-plan/BALANCE-feel.md | already applied | | PR16-1 | Ettin blind-side arc |
126 LR328 | game-plan/BALANCE-feel.md | already applied | | PR16-4 | Mortarman frost lock ring |
127 LR328 | game-plan/BALANCE-feel.md | already applied | | PR17-3 | Crossfire pale-gold foot rim |
128 LR272, LR280, LR282, LR284, LR287 | game-plan/LEAD-RULINGS.md | already applied | | LR95 | Attack strips: what a strip is, and three classes of fault |
129 LR271 | game-plan/LEAD-RULINGS.md | already applied | | LR97 | Attack strips: where a caption's time comes from |
130 LR277 | game-plan/LEAD-RULINGS.md | already applied | | LR100 | Dawn Archon, R6 and R8: which axis |
131 LR278 | game-plan/LEAD-RULINGS.md | already applied | | LR160 | Mark paint |
132 LR279 | game-plan/LEAD-RULINGS.md | already applied | | LR161 | Non-colour timing and linger |
133 LR290, LR291 | game-plan/LEAD-RULINGS.md | already applied | | LR162 | Harmless marks |
134 LR283 | game-plan/LEAD-RULINGS.md | already applied | | LR164 | Lord arena geometry |
135 LR275 | game-plan/LEAD-RULINGS.md | already applied | | LR167 | Mark clock |
136 LR270 | game-plan/LEAD-RULINGS.md | already applied | | LR217 | Danger marks, which FX6 way a fight card means |
137 LR294, LR297 | game-plan/LEAD-RULINGS.md | already applied | | LR226 | Old marks on a painted floor (the reference chat's working p
138 LR328 | game-plan/ENEMIES-lords.md | already applied | Two hollow 0.7 L radius Landing rings, 1.10 s. Paw-shaped ticks rotate
139 LR328 | game-plan/ENEMIES-lords.md | already applied | wolves emerge at the ring centers;
140 LR328 | game-plan/ENEMIES-lords.md | already applied | Do not mistake the hollow entrance rings for bites.
141 LR328 | game-plan/ENEMIES-lords.md | already applied | Two hollow 0.7 L Landing rings, 1.10 s. Pale paw marks orbit clockwise
142 LR328 | game-plan/boss-cards/LA5-frostpeak-pass.md | already applied | Sled-Robber neutral trace-release ring
143 LR328 | references/SHEETS-PLAN.md | already applied | - `PR16-5`: Sled-Robber neutral trace-release ring.
144 LR328 | game-plan/BALANCE-feel.md | already applied | | PR16-5 | Sled-Robber trace-release ring |
145 LR328 | game-plan/ENEMIES-elites.md | already applied | as octagonal floor outline completes
146 LR328 | game-plan/ENEMIES-elites.md | already applied | sending a clean bone-gold octagon ripple out to 3.40 L
147 LR328 | game-plan/ENEMIES-elites.md | already applied | 1.50 s refresh ripple
148 LR328 | game-plan/ENEMIES-elites.md | already applied | the octagonal bone-gold outline
149 LR328 | game-plan/LEAD-RULINGS.md | already applied | | LR162 | Harmless marks |
149 edits: 0 applied, 149 already applied
```

## Output of apply.py, screens (exit 0)

```
us.md | | World Map | Full painted realm with locks beside landmarks. | Keep t
09 already applied | LR315 | game-plan/SCREENS-menus.md | | Preview above one picker at a time; fixed Ride Out or Equip at botto
10 already applied | LR317 | game-plan/SCREENS-menus.md | | Stack stall, mount strip and mutation details; pin selected mount na
11 already applied | LR244 | game-plan/SCREENS-menus.md | Use 12 pt tabs and 16 pt item names with room to wrap.
12 already applied | LR239 | game-plan/SCREENS-menus.md | Show a focused, disabled and locked control each. |
13 already applied | LR305 | game-plan/SCREENS-menus.md | its build and boss note need the full panel.
14 already applied | LR243 | game-plan/SCREENS-menus.md | Put the lock tip in a full panel, not inside a footer button.
15 already applied | LR321 | game-plan/SCREENS-menus.md | wrap or stack rather than shrink text when localisation or accessibili
16 already applied | LR242 | game-plan/SCREENS-menus.md | named weapon and relic strip with ranks, `RESUME`, `ABANDON`, `BACK`.
17 already applied | LR242 | game-plan/SCREENS-menus.md | Resume, Abandon and Back. Show boss-restart copy only for that state.
18 already applied | LR302 | game-plan/SCREENS-menus.md | Leave at least 8 pt between neighboring targets.
19 already applied | LR241 | game-plan/SCREENS-menus.md | Text is at least 11 pt nominal (33 px at 3x; about 23 px of cap height
20 already applied | LR241 | game-plan/SCREENS-menus.md | On desktop check 1920 × 1080, the same text hierarchy and visible focu
21 already applied | LR244 | game-plan/SCREENS-menus.md | each 115 × 48, at x 16, 139, 262 and y 116, 172 (eight-point gaps). Pu
22 already applied | LR302 | game-plan/SCREENS-menus.md | No essential control outside x 16 to 377 or y 60 to 818; use the actua
23 already applied | LR302, LR244 | game-plan/SCREENS-menus.md | - PROPOSAL, UI40 sideways fixture: Six tabs in one row x 56 to 796 at 
24 already applied | LR243 | game-plan/SCREENS-menus.md | In the Stable lock proof show the heading Giant Boar (`menu.stable.mou
25 already applied | LR242 | game-plan/SCREENS-menus.md | Escape, controller B, the visible back arrow and the Android back gest
26 already applied | LR243 | game-plan/SCREENS-menus.md | Codex remains a visible lock before the first boss kill; Stable before
27 already applied | LR243 | game-plan/SCREENS-menus.md | Open a land or its lock tooltip;
28 already applied | LR243 | game-plan/SCREENS-menus.md | Lock on an unavailable level shows `Win the level before`.
29 already applied | LR243 | game-plan/SCREENS-menus.md | Store opens Buy or item locks. Stable opens previews or a lord lock; m
30 already applied | LR243 | game-plan/SCREENS-menus.md | Back from a lock tip restores item focus.
31 already applied | LR243 | game-plan/SCREENS-menus.md | Same Buy confirmation for a weapon in Loadout or Store. |
32 already applied | LR302 | game-plan/SCREENS-run.md | Exact zero-collision pixel layout for the redrawn upright phone HUD (
33 already applied | LR302 | game-plan/SCREENS-run.md | Pause `||` at `x = 812` to `927` (`1017` to `1161 px` canonical), `art
34 already applied | LR241 | game-plan/SCREENS-run.md | | Pause button (`||`) | 1834 to 1901 | 61 to 122 | 67 x 61 px; n/a (mo
35 already applied | LR302 | game-plan/SCREENS-run.md | Sideways phone HUD, `UI19-4` (`2556 x 1179 px` @3x;
36 already applied | LR240 | game-plan/SCREENS-run.md | Tool buttons on phones and iPad meet the touch floor (144 x 144 px on 
37 already applied | LR303 | game-plan/SCREENS-run.md | the word `Skip`, bottom left), at least 144 x 144 px on both phone pic
38 already applied | LR234 | game-plan/SCREENS-run.md | Reroll 1, Banish 1 and Hold 1; Skip has no counter.
39 already applied | LR313 | game-plan/SCREENS-run.md | Keep the caption during the skippable reveal and the summary; never ad
40 already applied | LR313 | game-plan/SCREENS-run.md | - First chest opening (`run.teach.first_chest`): `Skip the show any ti
41 already applied | LR313 | game-plan/SCREENS-run.md | The reward is the same. Press Collect to take it.` at the first chest,
42 already applied | LR314 | game-plan/SCREENS-run.md | from the behaviour card) crosswise to the carrier's strike
43 already applied | LR314 | game-plan/SCREENS-run.md | begins at its new, shadowed feet.
44 already applied | LR314 | game-plan/SCREENS-run.md | up to two lines at 12 pt or larger (36 px at 1179 px width).
45 already applied | LR303 | game-plan/SCREENS-run.md | at the bottom left, at least 48 x 48 pt (skippable from chest 1;
46 already applied | LR240 | game-plan/SCREENS-run.md | `Redraw (1)` button (dark iron with gold trim) sitting cleanly beside 
47 already applied | LR318 | game-plan/SCREENS-run.md | by `Your gold can buy MIGHT.` per `LR58`)
48 already applied | LR242 | game-plan/SCREENS-run.md | Inside the Banish confirmation box, Back (`Escape`, controller `B`, Ba
49 already applied | LR242 | game-plan/SCREENS-run.md | Back (`Escape`, controller `B`, Back arrow, Android Back) triggers `Ca
50 already applied | LR321 | game-plan/SCREENS-run.md | - Leave prompt, Back rules, and translation-ready text (`LR27`,
51 already applied | LR240 | game-plan/SCREENS-run.md | place four buttons in one row (or 2 by 2 on upright phone for touch ta
52 already applied | LR234 | game-plan/GAME-PLAN-exact-rules.md | multiplied by `skip_xp_share`, rounded down in the smallest XP unit.
53 already applied | LR313 | game-plan/GAME-PLAN-text.md | | `run.teach.first_chest` | `Skip the show any time. The reward is the
54 already applied | LR234 | game-plan/GAME-PLAN-text.md | Note on `run.teach.first_card_tools`: Skip has no counter; its helper 
55 already applied | LR234 | game-plan/GAME-PLAN-text.md | | 86/11/1 | `skip_xp_share` of this level's experience |
56 already applied | LR318 | game-plan/GAME-PLAN-text.md | | First defeat only, beside `UPGRADES`;
57 already applied | LR242 | game-plan/GAME-PLAN-text.md | | `menu.common.back` | `BACK` | PROPOSAL | 90/16/1 | Visible back cont
58 already applied | LR321 | game-plan/GAME-PLAN-text.md | - At Text size 125% and 150% (settings) a one-line label may wrap to t
59 already applied | LR244 | game-plan/GAME-PLAN-text.md | | `run.pause.tab_build` | `BUILD` | PROPOSAL (SCREENS-run Screen 12) |
60 already applied | LR244 | game-plan/GAME-PLAN-text.md | | `run.pause.tab_stats` | `STATS` | PROPOSAL (SCREENS-run Screen 12) |
61 already applied | LR244 | game-plan/GAME-PLAN-text.md | | `menu.store.tab_weapons` | `WEAPONS` | MEASURED UI16-2 | 100/12/1 | 
62 already applied | LR244 | game-plan/GAME-PLAN-text.md | | `menu.store.tab_armour` | `ARMOUR` | MEASURED UI8-2 | 100/12/1 | |
63 already applied | LR244 | game-plan/GAME-PLAN-text.md | | `menu.store.tab_dyes` | `DYES` | MEASURED UI8-2 | 100/12/1 | |
64 already applied | LR244 | game-plan/GAME-PLAN-text.md | | `menu.store.tab_banners` | `BANNERS` | MEASURED UI8-2 | 100/12/1 | |
65 already applied | LR244 | game-plan/GAME-PLAN-text.md | | `menu.store.tab_card_frames` | `CARD FRAMES` | MEASURED UI8-2 | 100/
66 already applied | LR244 | game-plan/GAME-PLAN-text.md | | `menu.store.tab_horse_cloth` | `HORSE CLOTH` | PROPOSAL (SCREENS-men
67 already applied | LR244 | game-plan/GAME-PLAN-text.md | | `menu.codex.tab_armoury` | `ARMOURY` | MEASURED UI15-1 | 100/14/1 | 
68 already applied | LR244 | game-plan/GAME-PLAN-text.md | | `menu.codex.tab_bestiary` | `BESTIARY` | MEASURED UI15-1 | 100/14/1 
69 already applied | LR244 | game-plan/GAME-PLAN-text.md | | `menu.codex.tab_achievements` | `ACHIEVEMENTS` | MEASURED UI15-1 (dr
70 already applied | LR245 | game-plan/BALANCE-feel.md | - `touch_stick_sensitivity = 1.0` (range `0.6` to `1.6`; divides the s
71 already applied | LR240 | game-plan/GAME-PLAN-settings.md | Every setting takes effect immediately without restarting a run.
72 already applied | LR240 | game-plan/GAME-PLAN-settings.md | Tap category, drag slider, tap toggle, tap Back
73 already applied | LR321 | game-plan/GAME-PLAN-settings.md | Scales live UI body and card text while preserving 48 x 48 pt touch ta
74 already applied | LR247 | game-plan/BALANCE-feel.md | edge arrows for dropped chests, map shrines, and off-screen Elites onl
75 already applied | LR247 | game-plan/BALANCE-feel.md | optional arrows (chests, shrines, elites) only
76 already applied | LR247 | game-plan/ENEMIES-behaviours.md | controls only the informational chest, shrine and elite arrows
77 already applied | LR247 | game-plan/ENEMIES-bosses.md | hides only the arrows that inform (chests, shrines, elites)
78 already applied | LR247 | game-plan/GAME-PLAN-exact-rules.md | switch hides only chest, shrine and elite arrows
79 already applied | LR247 | game-plan/GAME-PLAN-settings.md | edge arrows for off-screen chests, shrines and elites
80 already applied | LR247 | game-plan/GAME-PLAN-settings.md | Arrows at the screen edge to chests, shrines and elites. Danger warnin
81 already applied | LR247 | game-plan/GAME-PLAN-settings.md | only chest, shrine and elite information arrows can be hidden
82 already applied | LR247 | game-plan/GAME-PLAN-systems.md | hides only the arrows that inform (chests, shrines, elites)
83 already applied | LR247 | game-plan/GAME-PLAN-systems.md | the setting hides only chest, shrine and elite arrows
84 already applied | LR247 | game-plan/GAME-PLAN-text.md | `Arrows at the screen edge to chests, shrines and elites. Danger warni
85 already applied | LR247 | game-plan/SCREENS-menus.md | Guide arrows changes chest, shrine and elite arrows only
86 already applied | LR247 | game-plan/SCREENS-menus.md | (`Arrows at the screen edge to chests, shrines and elites. Danger warn
87 already applied | LR247 | game-plan/SCREENS-run.md | PLAN-settings.md` hides **only** chest, shrine, and elite arrows
88 already applied | LR247 | game-plan/SCREENS-run.md |  D23, `DR-6`; per `LR83`, `offscreen_arrows` in `game-plan/GAME-PLAN-s
89 already applied | LR247 | game-plan/SCREENS-run.md | 3, `DR-6`; per `LR83`, `offscreen_arrows` hides only chest, shrine, an
90 already applied | LR247 | game-plan/SCREENS-run.md | udit grid; per `LR83`, `offscreen_arrows` hides only chest, shrine, an
91 already applied | LR247 | game-plan/SCREENS-run.md | ed boss bar). Per `LR83`, `offscreen_arrows` in `game-plan/GAME-PLAN-s
92 already applied | L6 | game-plan/SPINE.md | | 8 | LA8 | Dawnreach Terrace (PP working name) |
93 already applied | L6 | game-plan/SPINE.md | Dawnreach Terrace: a heavenly host that has stood guard too long.
94 already applied | L6 | references/SHEETS-PLAN.md | ### Group 2 in detail: Gloaming Glade and Dawnreach Terrace 
95 already applied | LR247 | game-plan/LEAD-RULINGS.md | | LR83 | Danger warnings at the screen edge stay on | 
96 already applied | LR302 | game-plan/LEAD-RULINGS.md | | LR109 | Upright phone: the row under a lord's bar | 
97 already applied | LR243 | game-plan/LEAD-RULINGS.md | | LR122 | Shared confirmations and lock tips | 
98 already applied | LR242 | game-plan/LEAD-RULINGS.md | | LR124 | Main menu, Back | 
99 already applied | LR298 | game-plan/LEAD-RULINGS.md | | LR125 | Every screen | 
100 already applied | LR300 | game-plan/LEAD-RULINGS.md | | LR126 | Measured fog, lord flags and seal badges on the maps | 
101 already applied | LR316 | game-plan/LEAD-RULINGS.md | | LR127 | Outfitter tabs, catalogue order and two-moment proof | 
102 already applied | LR301 | game-plan/LEAD-RULINGS.md | | LR128 | Import preview values, destructive Delete red and Pause Save
103 already applied | LR302 | game-plan/LEAD-RULINGS.md | | LR140 | Upright phone boss bar | 
104 already applied | LR302 | game-plan/LEAD-RULINGS.md | | LR141 | Touch floor on phones and iPad | 
105 already applied | LR313 | game-plan/LEAD-RULINGS.md | | LR143 | Level-up card design | 
106 already applied | LR303 | game-plan/LEAD-RULINGS.md | | LR144 | Skip cue | 
107 already applied | LR302 | game-plan/LEAD-RULINGS.md | | LR147 | HUD on computer, iPad, sideways phone | 
done: 0 applied, 107 already applied, 107 edits in all
```

## Paths under research/round7/ cited by the new rows that are NOT in this checkout

- `research/round7/lead/proof/tabs_mock.png`
- `research/round7/reports/competitor_buttons_measurer/notes.md`
- `research/round7/reports/competitor_buttons_measurer/notes_controls.md`
- `research/round7/reports/faults_bodies_a/camo_both.jpg`
- `research/round7/reports/faults_bodies_c/veteran_v2.md`
- `research/round7/reports/faults_screens_a/faults_new.jsonl`
- `research/round7/reports/faults_screens_b/faults_new.jsonl`
- `research/round7/reports/faults_strips_a/faults_new.jsonl`
- `research/round7/reports/rulings_drafter_bodies/jitter_veteran.json`
- `research/round7/reports/rulings_drafter_bodies/notes.md`
- `research/round7/reports/rulings_drafter_bodies/proof/camo_exclude.json`
- `research/round7/reports/rulings_drafter_bodies/proof/camo_exclude.py`
- `research/round7/reports/rulings_drafter_bodies/proof/head_dummies.jpg`
- `research/round7/reports/rulings_drafter_bodies/proof/head_dummies.json`
- `research/round7/reports/rulings_drafter_bodies/proof/head_sizes.json`
- `research/round7/reports/rulings_drafter_bodies/proof/head_variants.jpg`
- `research/round7/reports/rulings_drafter_bodies/proof/head_variants.json`
- `research/round7/reports/rulings_drafter_bodies/proof/head_variants.py`
- `research/round7/reports/rulings_drafter_bodies/proof/part_dummies.json`
- `research/round7/reports/rulings_drafter_bodies/proof/ring_scan.json`
- `research/round7/reports/rulings_drafter_screens/test.log`
- `research/round7/reports/screen_compose_pilot/notes.md`
- `research/round7/reports/second_pass_assembler/needs_ruling.md`
- `research/round7/reports/white_hart_judge/six_place_kitbox.py`
- `research/round7/tools/`

## Paths under research/round7/ cited by the new rows that are in this checkout

- `research/round7/`
- `research/round7/compose/`
- `research/round7/compose/dk/measure.py`
- `research/round7/compose/styles.json`
- `research/round7/lead/DECISIONS-SECOND-PASS.md`
- `research/round7/lead/KIT-GAP-RULINGS.md`
- `research/round7/lead/KIT-RULINGS.md`
- `research/round7/lead/RULINGS-3.md`
- `research/round7/lead/RULINGS-4.md`
- `research/round7/lead/RULINGS-5.md`
- `research/round7/lead/RULINGS-ON-REPORTS.md`
- `research/round7/lead/mail/REF-CHAT-0202.md`
- `research/round7/lead/proof/head_targets.jpg`
- `research/round7/reports/faults_bodies_a/notes.md`
- `research/round7/reports/faults_bodies_a/quick.py`
- `research/round7/reports/faults_bodies_b/notes.md`
- `research/round7/reports/faults_bodies_c/notes.md`
- `research/round7/reports/faults_bodies_c/prove_v2.json`
- `research/round7/reports/faults_bodies_c/veteran_check_v2.py`
- `research/round7/reports/faults_plates/notes.md`
- `research/round7/reports/faults_screens_a/notes.md`
- `research/round7/reports/faults_screens_b/`
- `research/round7/reports/faults_screens_b/notes.md`
- `research/round7/reports/faults_strips_a/faults.jsonl`
- `research/round7/reports/faults_strips_b/faults.jsonl`
- `research/round7/reports/ground_view_judge/notes.md`
- `research/round7/reports/kept_controls_judge/notes.md`
- `research/round7/reports/kit_gaps/gaps_menus.md`
- `research/round7/reports/kit_gaps/gaps_run.md`
- `research/round7/reports/plan_gaps_reader_a/gaps.jsonl`
- `research/round7/reports/plan_gaps_reader_b/notes.md`
- `research/round7/reports/typeface_judge/notes.md`
- `research/round7/reports/undrawn_inventory_a/notes.md`
- `research/round7/reports/white_hart_judge/notes.md`
- `research/round7/reports/working_picks_reader_a/notes.md`
- `research/round7/reports/working_picks_reader_b/notes.md`
