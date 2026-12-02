# Dusk Knight: Enemy Rosters Across All Eight Lands

Prepared Nov 28, 2026 (Mountain Time) for Project Planner. Everything in this document that is not explicitly quoted in Brandon Church's own words is Project Planner's recommendation (PROPOSAL) and can be changed by Brandon at any review. Labels follow the spine: STATED means Brandon or a cited source said it; MEASURED means read directly from a drawn reference sheet or repo file; UNKNOWN means no source settled it; PROPOSAL means Project Planner's recommendation.

Status note, Nov 29, 2026: where a line below says `to be drawn`, read it with the note under the heading Art count table. Round 5 drew those bodies; `references/SHEETS-PLAN.md`, sections 10 and 11, say which pictures stand and which go back in Round 6.

## Grounding in Brandon's words

- STATED (Nov 28, 2026, `PLAN.md`): "All the enemies look really good, as well as the land areas"
- STATED (Nov 28, 2026, `PLAN.md` (his words of about 5:20 PM MT, Nov 28, 2026)): "can we do LA7 and LA8? of course we would have to make some new enemies/bosse for those areas"
- STATED (Nov 28, 2026, `PLAN.md` (his words of about 5:20 PM MT, Nov 28, 2026)): "Another big aspect of this game are the enemies, and we have yet to find what all the enemy attacks are going to look like"
- STATED (Nov 28, 2026, `PLAN.md`): "I definitely want the beast to hell every enemy in the game that's been slaying with some base information about them. That is interesting and fun to read. Not just boring game stats." [the beast to hell = the Bestiary to hold; slaying = slain]
- STATED (Nov 28, 2026, `PLAN.md` (his words of about 5:42 PM MT, Nov 28, 2026)): "Make sure if you have to make a decision you really think about it. You do research and do what our competitors do. I think I explained the bar last time that I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually." [in his great visually = and is great visually]

## Shared roster rules (PROPOSAL)

All player-visible choices below trace to the Decision records table at the end of this file (DR-1 through DR-8).

- Roster shape (DR-1, LR65): Each of the eight lands holds 10 regular enemies and 2 named elites, totaling 80 regulars and 16 named elites (96 Bestiary entries here out of the game's 176 total entries; 24 early giants, 48 bosses, and 8 lords live in their own planning files). Tougher forms from level 6 and veteran elite trims are further pictures inside their body's entry, not separate Bestiary entries (LR65).
- Behaviour spread (DR-2): Every land opens its first five regular slots with Swarmer, Pack Flanker, Heavy Shieldbearer, Skirmisher, and Sapper, then fills slots 6 to 10 from Telegraphed Charger, Splitter, Summoner, War Banner, Flier, Burrower, and Plunderer (always including Flier). Lands 1 to 6 keep every name and behaviour from `research/systems/enemy_spawn_researcher.md` (Proposal 2) and `references/SHEETS-PLAN.md` (`EN1` to `EN3`, `EN12` to `EN26`).
- Picture wins over old text (MEASURED): Every Land 1 to 6 entry was checked against the passed Round 3 sheets on disk (`EN1` take 2, `EN2`, `EN3`, `EN7`, `EN8`, `EN12` to `EN25`, `EN26` take 2). Wherever a drawn figure differs from an older written note, the picture wins and the entry flags it.
- First-met pacing (DR-3): Every land introduces enemies one layer at a time so all 10 regulars are met by level 6. Level 1 always opens with Swarmer, Pack Flanker, and Named Elite 1; Level 2 adds Heavy Shieldbearer, Skirmisher, and Named Elite 2; Levels 3 to 6 add the remaining roles in pairs or singles, matching the behaviour planner's schedule.
- Tougher tier from level 6 (DR-4, PROPOSAL): Every regular enemy gains a tougher tier starting on level 6 of its land (drawn for Borderland Keep on `EN7` and `EN8`; 70 regular tougher tiers for lands 2 to 8). Replacing `blacken the body and add bone-white trim` as the default, each tougher regular scaled to 53 px longest side (0.55 L Fodder drawn length at 96.4 px/L on a 1179x2556 upright phone) in CIE L grey (0 to 100, checked by `research/round6/tools/tougher_check.py`) must pass two gates: (1) at least 34.6% of overlapping silhouette pixels change lightness by more than 12.0 lightness points from its first-form cut-out, anchored on Land 1's weakest pair `EN8-2` Battering Rammer (MEASURED 34.6% between `references/drafts/round-3/clean/Rouge lite Game - Round 3 EN2 - Clean - 1672x941.png` slot 2 and `references/drafts/round-3/clean/Rouge lite Game - Round 3 EN8 - Clean - 1672x941.png` slot 2; Land 1 spans 34.6% to 53.4%), and (2) at least 10.0% of body pixels clear the median CIE lightness of its own land's floor picture (`LA1` to `LA8`; the crop x 25% to 75% and y 28% to 70%) by at least 18.0 lightness points in the counter-value direction (`L >= floor_L + 18.0` on dark floors where `floor_L < 50`; `L <= floor_L - 18.0` on bright floors where `floor_L >= 50`; Land 1 spans 69.1% to 84.1% on `LA1`). When the first form is already dark, the painter either goes pale across broad body plates, hide, or cloth (keeping a bold pitch-black outer rim on bright sand, snow, and marble floors `LA4`, `LA5`, and `LA8` so the silhouette never washes out) or changes the outer outline with one readable added part (>= 12.0% silhouette difference and >= 38.5% combined union grey-or-outline difference, anchored on `EN8-2`'s 38.5%); pose stays locked to the first form and reserved `#CD2449` stays strictly on active projectiles and orbs, never on body trim ([Xbox Accessibility Guideline 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102), [Xbox Accessibility Guideline 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103), [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/)). Named elites appear from levels 1 and 2 and gain veteran trim from level 6 onward: one added part that changes the outline (LR201), a code-drawn second ring (LR202) and paint second (first drawn in Round 5 on `EN92` to `EN94`; the part for each is named in `ENEMIES-elites.md`); the trim pairs its look with one readable combat upgrade in `ENEMIES-elites.md` (a colour change alone is not worth a sheet).
- Early giant bosses (DR-5): `ENEMIES-bosses.md` owns boss and giant rules. Each land promotes three regulars to 2.5x boss size as early-level giant bosses: its Swarmer, its Pack Flanker, and its Telegraphed Charger, or its Heavy Shieldbearer where a land has no regular Charger or where the Charger is already a role boss (per LR3, Scorched Wastes uses Sandstone Golem because `EN24-3` Giant Dune Scorpion is its Breaker boss).
- Land rules and twists (LR42, DR-6): Land 1 teaches the plain 12 core roles. Each land from 2 to 8 carries one unique land rule applied to 3 named regulars taught one at a time across Levels 1, 2, and 3 (Briar Snags in LA2, Lingering Bile in LA3, Sand Ridges in LA4, Shatter Shards in LA5, Cinder Fall in LA6, Fae Glamour in LA7, Geometric Formation in LA8), with full rule cards and settings owned by `ENEMIES-behaviours.md`. No two lands share a rule; other regulars stay pure to their core behaviour (with Fliers crossing ground obstacles and Ring-Weaver keeping its distinct LA7 Level 5 fairy ring).
- Authority split with behaviour and elite cards: `ENEMIES-behaviours.md` owns all exact timing, geometry, damage classes, and move patterns for the 12 core regular behaviours and 7 land rules. `ENEMIES-elites.md` owns full eight-field attack cards, LR39 poses, arrival, withdrawal, and Level 6 veteran-trim combat upgrades for all 16 named elites; this roster keeps their looks, names, Bestiary lines, and a one-line pointer to `ENEMIES-elites.md`.
- Strength, drops, and danger language (LR43): Distances use knight-and-mount lengths (L). Held movement gaits (`Slow`, `Walk`, `Run`, `Sprint`), health classes (`Fodder`, `Light`, `Medium`, `Heavy`, `Elite`), and damage classes (`Graze`, `Hit`, `Heavy`, `Crushing`) use class words only; `BALANCE.md` owns their numbers (travelling attacks like Ram and elite charges use their card's exact distance and duration, not a gait speed, per `ENEMIES-behaviours.md`). Every Plunderer (fielded in Lands 1, 2, 3, and 7) pays its class's ordinary experience gem (`Light`) and its gold pile (`BALANCE.md`), and drops no upgrade chest. Every attack of an elite (scheduled or named), a giant, a boss or a lord, and a regular enemy's attack only when its body cannot show the hit, shows the reserved FX6 enemy danger mark defined in `ENEMIES-behaviours.md` and `ENEMIES-elites.md` (LR467 (1) points 1 and 2). A regular enemy's close strike has no ground mark and a regular enemy's shot has no ground mark before release; the wind-up is the warning (LR467 (1) points 3 and 4, LR467 (2); LR467 rests on his words of about 2:15 PM MT, Nov 30, 2026, in `PLAN.md`: "just a swing in front of them", "aren't projectiles either"). Every attack, marked or not, respects the tell floors (regular 0.60 s, elite 0.70 s, Heavy 0.80 s; LR467 (3)).
- Readability on new lands (DR-7, concept PROPOSAL): Lands 7 and 8 painter briefs were designed against `references/drafts/round-4/Rouge lite Game - Round 4 LA7 - 1672x1033.jpg` (cool teal-green moss floor) and `references/drafts/round-4/Rouge lite Game - Round 4 LA8 - 1672x1033.jpg` (pale blue-grey marble with thin gold lines) so no enemy body uses the reserved magenta-crimson danger colour or pink and every silhouette contrasts sharply against its floor. Because none of these 24 bodies are drawn yet, legibility is an untested concept until art review: before passing any LA7 or LA8 sheet, test all 12 figures in flat black silhouette and grayscale composited onto `LA7` and `LA8` at upright phone width to verify outline separation and value contrast.
- Size on a roster line (LR182): `1x` means the drawn length of the class the Stats name in `BALANCE-feel.md`, `Enemy body and hurt circles per class`: Fodder 0.55 L, Light 0.70 L, Medium 0.78 L. `1.4x` means 1.05 L whatever health class the Stats name (PROPOSAL of Project Planner).
- Bestiary entries (DR-8, LR65): Every slain named body unlocks its entry (80 regulars and 16 named elites here toward the 176-entry Bestiary; tougher tiers and veteran trims live inside their body's entry), showing its painted portrait, its two-sentence Bestiary entry in Dusk Knight's mature medieval tone, its kill count, and its combat numbers last and small. Push, root, Chill and Freeze follow `BALANCE-build.md` (LR67, LR80); no regular or elite hit moves the knight (LR69); field pillars stop grounded bodies and stop no shot, mark or weapon (LR71).

---

## Land 1: Borderland Keep (LA1)

What this land asks of the rider: Learn mounted spacing, wide kiting arcs, flanking shield fronts, reading a wind-up as the warning, and dodging every basic danger mark over open castle ruins (LR467 (2)).

Early giant bosses (2.5x, drawn on `EN3`): Giant Boar Raider (`EN3-3`, oversized cleaver and a belt of four iron skull-helms), Giant Gargoyle Hound (`EN3-4`, mossy stone body, single tall horn, spiked iron collar with broken chain), Giant Battering Rammer (`EN3-5`, iron-bound timber ram log lashed across his back and iron chains wound round both arms).

### Regular enemies (Land 1)

#### 1. Boar Raider
- Land: Borderland Keep | Behaviour: Swarmer | Size: 1x | Stats: Fodder health, Graze damage, Walk speed | First met: Level 1
- Look (MEASURED, `EN1-1` take 2): Upright boar-headed raider in rusty layered iron pauldrons and crimson tunic carrying a blood-streaked square butcher's cleaver and a small round iron-rimmed wooden buckler. Picture wins over `enemy_spawn_researcher.md` (which wrote axes and hides): he wields a cleaver and buckler.
- Attack on this body: Wind-up draws the heavy cleaver back behind his right shoulder while tilting his wooden buckler forward. Strike hacks in a short downward chop across his front across a 0.75 L Cone (Hook per `ENEMIES-behaviours.md`, 0.70 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery drags the cleaver low before raising his guard for the next stride.
- Land twist: None.
- Tougher tier from level 6 (MEASURED, `EN7-1`): Soot-black pauldrons, quilted black armour, dark wooden buckler, bone-white jagged hem edging, and a spiked bone-white iron collar.
- Bestiary entry: Half-man, half-tusker, and wholly convinced that anything left unbolted belongs in his cookpot. Borderland garrisons hang iron bells along the ditch because Boar Raiders never arrive in fewer than twenty.

#### 2. Gargoyle Hound
- Land: Borderland Keep | Behaviour: Pack Flanker | Size: 1x | Stats: Light health, Hit damage on cut-in (Graze on body touch), Run speed | First met: Level 1
- Look (MEASURED, `EN1-2` take 2): Quadruped grey carved-stone hound with small ragged stone bat-wings on its shoulders, swept brow horns, amber eyes, and a whipping tail.
- Attack on this body: Wind-up flattens its stone haunches low to the grass as its stubby wings flare out for balance. Strike springs forward in a snapping low bite ahead of the horse's path along a 1.50 L by 0.52 L lane (Cut-in per `ENEMIES-behaviours.md`, 0.72 s tell, Hit; body touch Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery lands heavy on its forepaws, scraping sparks from the flagstones before bounding wide again.
- Land twist: None.
- Tougher tier from level 6 (MEASURED, `EN7-2`): Dark slate-charcoal stone hide with paler bone-white wing ridges and a spiked iron collar around its neck.
- Bestiary entry: Carved to guard the keep's gutters from trespassers, these stone curs never learned that the garrison fell a century ago. They still hunt in silent flanking packs, grinding their stone teeth on rusted spurs.

#### 3. Ogre-Knight
- Land: Borderland Keep | Behaviour: Heavy Shieldbearer | Size: 1.4x | Stats: Heavy health, Hit damage, Slow speed | First met: Level 2
- Look (MEASURED, `EN1-3` take 2): Towering green-grey tusked ogre in rusted plate pauldrons and open iron cap, wielding a spiked iron morningstar and a tall iron-bound wooden tower shield bearing a yellow-gold chevron (chevron replaced the old cross in take 2).
- Attack on this body: Wind-up braces his iron-bound tower shield back tight against his chest while his spiked morningstar hangs low beside his right hip. Strike lunges the broad shield face straight forward across a 0.90 L Cone (Shield Shove per `ENEMIES-behaviours.md`, 0.85 s tell, Hit; weapon arm stays hanging low; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3) while his 100-degree frontal guard halves direct frontal hits until his 0.55 s unguarded recovery. Recovery pulls the heavy shield upright and settles his boots before advancing.
- Land twist: None.
- Tougher tier from level 6 (MEASURED, `EN7-3`): Blackened plate armour and dark charred tower shield with a stark bone-white chevron and white-trimmed spiked pauldrons.
- Bestiary entry: Some brigand lord once bolted stolen siege plate onto an ogre and lived just long enough to regret teaching it how to hold a shield. Strike its timber front and your blade rings uselessly; ride behind its heels and the bulk turns slow.

#### 4. Brigand Crossbowman
- Land: Borderland Keep | Behaviour: Skirmisher | Size: 1x | Stats: Light health, Hit damage, Walk speed | First met: Level 2
- Look (MEASURED, `EN1-4` take 2): Hooded human outlaw in a dark forest-green cloak and cloth mask, hip quiver of bolts, braced behind a heavy wooden crossbow nocked with a bright magenta-crimson quarrel.
- Attack on this body: Wind-up drops into a wide kneeling brace and sights down the stock (regular 0.6 s floor; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 4). Strike snaps the bowstring, launching a glowing danger-coloured quarrel straight along the locked aim, seen in flight with its dark edge and ground shadow (LR467 (1) point 4). Recovery cranks the windlass back down at his hip while stepping away if the horse closes in.
- Land twist: None.
- Tougher tier from level 6 (MEASURED, `EN7-4`): Charcoal-black cloak and hood bordered with jagged bone-white trim and dark leather quiver straps.
- Bestiary entry: Deserters from three rival baronies who pooled their crossbows and agreed on one rule: never stand within a lance's reach of a warhorse. Their crimson-fletched quarrels are painted bright by old poaching custom so they can retrieve the iron heads after a kill.

#### 5. Siege Sapper
- Land: Borderland Keep | Behaviour: Sapper | Size: 1x | Stats: Light health, Heavy damage, Run speed | First met: Level 3
- Look (MEASURED, `EN1-5` take 2): Stout badger-folk sapper in a riveted leather skullcap and tan work tunic with a miner's pick and rope coil at his belt, hugging a heavy iron-banded black-powder keg with a sparking lit fuse. Picture wins over text (which named no species): he is a badger-folk miner.
- Attack on this body: Wind-up hunches tightly around the sputtering barrel as sparks flare bright and a crimson Landing ring closes inward around his feet (Lit Fuse per `ENEMIES-behaviours.md`, 1.05 s tell, `HeavyTellFloor` 0.80 s). Strike slams the keg down to detonate in a thunderous blast that hurts both the knight and nearby enemies. Recovery does not exist; a lit detonation hurts both rider and nearby enemies, while killing him early triggers Dead Fuse, exploding on nearby enemies only so smart riders clear crowds safely.
- Land twist: None (per `ENEMIES-behaviours.md`, `Lit Fuse` leaves no lingering pool or after-damage).
- Tougher tier from level 6 (MEASURED, `EN7-5`): Blackened charcoal work tunic edged in bone-white trim, darker iron hoops on the powder keg, and brighter white-hot fuse sparks.
- Bestiary entry: Tunnel-bred badger-folk who sold their black-powder craft to whoever held the keep's cellar keys. A sharp rider lets a Sapper jog deep into his own friends before dropping him, turning one bad idea into twenty.

#### 6. Warhorn Herald
- Land: Borderland Keep | Behaviour: War Banner | Size: 1x | Stats: Medium health, Graze damage, Slow speed | First met: Level 4
- Look (MEASURED, `EN2-1`): Kettle-helmed soldier in a tattered mustard-yellow heraldic surcoat with a ragged burnt-orange banner strapped to his back, hoisting a huge curved bone warhorn with both hands.
- Attack on this body: Wind-up leans back, draws a deep breath, and raises the broad bell of the bone horn skyward (no red ground danger mark; displays a non-danger brass-gold broken pulse ring around buffed allies). Strike blasts a resonant war call that speeds up and empowers nearby regulars within his aura. Recovery lowers the horn across his chest while shuffling behind shieldbearers.
- Land twist: None.
- Tougher tier from level 6 (MEASURED, `EN8-1`): Soot-black surcoat and torn black banner stamped with a bone-white star, edged in jagged white trim.
- Bestiary entry: Every rout begins when a herald loses his breath, so the keep's banners are lashed straight to their bearers' backs. Cut the horn-blower down first and the howling raiders around him suddenly remember why they feared cavalry.

#### 7. Battering Rammer
- Land: Borderland Keep | Behaviour: Telegraphed Charger | Size: 1.4x | Stats: Medium health, Heavy damage, Walk gait (Ram uses card travel distance and time) | First met: Level 3
- Look (MEASURED, `EN2-2`): Massive bare-armed scarred brute wearing a riveted wedge-shaped iron ram-plate helmet with coiled ram horns and a studded leather pauldron, charging bare-fisted with head lowered.
- Attack on this body: Wind-up scrapes his boot heel back, drops his iron-plated brow low, and locks a wide crimson Charge lane straight ahead (Ram per `ENEMIES-behaviours.md`, 0.90 s tell, `HeavyTellFloor` 0.80 s). Strike barrels down the locked lane across its authored Ram travel distance and time, iron helm first, shoving through open ground. Recovery skids to a halt, shaking his horned head upright for a brief window where side strikes punish him cleanly.
- Land twist: None.
- Tougher tier from level 6 (MEASURED, `EN8-2`): Soot-black quilted armour, blackened riveted helm, bone-white trim along tunic and boots, and pale spiked pauldrons.
- Bestiary entry: Built for smashing postern gates when timber rams rotted in the rain, these brutes bolt half a stove door to their brows and call it a helmet. They cannot steer once their heels dig in, which is the only mercy they offer a rider.

#### 8. Rookery Gargoyle
- Land: Borderland Keep | Behaviour: Flier | Size: 1x | Stats: Light health, Hit damage, Run speed | First met: Level 4
- Look (MEASURED, `EN2-3`): Moss-flecked grey stone winged beast with a horned beak-like jaw, broad ragged bat-wings, and hooked talons tucked beneath its chest, hovering above a ground shadow.
- Attack on this body: Wind-up banks sharply mid-air and folds its wings back to dive toward the rider and locks a 0.90 L radius crimson Landing ring on the floor (`Dive` per `ENEMIES-behaviours.md`, `FX6-6`, 0.95 s tell). Strike drops straight into the ring, raking with both stone talons at touchdown for Hit damage (only the marked landing disk hurts). Recovery pauses briefly on the stone before beating its ragged wings back into orbit.
- Land twist: Swoops freely over broken courtyard walls and stone ruins.
- Tougher tier from level 6 (MEASURED, `EN8-3`): Dark charred charcoal stone wings with stark bone-white leading wing edges and a spiked white neck collar.
- Bestiary entry: Perched motionless along every ruined parapet until the scent of warm horseflesh drifts upward. Walls that hold back an entire pack of raiders are nothing more than stepping stones to the keep's rookery.

#### 9. Carrion Crow-Swarm
- Land: Borderland Keep | Behaviour: Swarmer (event) | Size: 1x per flock unit | Stats: Fodder health, Graze damage, Run gait (Crow Sweep uses authored sweep travel) | First met: Level 5
- Look (MEASURED, `EN2-4`): Tight arrowhead flock of nine glossy blue-black crows banking together in level flight with loose dark feathers trailing behind.
- Attack on this body: Wind-up forms at the screen edge as a wide crimson Stampede lane sweeps across the battlefield with moving arrowheads (regular 0.6 s floor, edge alert before entry). Strike drives the dense flock straight across the warned Stampede lane in one unbroken rushing column (Crow Sweep deals Graze damage along the sweep, with no separate body-touch hit outside it). Recovery does not pause; surviving flocks fly straight off the far side of the arena.
- Land twist: Arrives only as sweeping Stampede lane events rather than steady trickle waves.
- Tougher tier from level 6 (MEASURED, `EN8-4`): Jet-black plumage tipped with stark bone-white wing feathers and tiny spiked collars at their throats.
- Bestiary entry: After three siege winters without a proper burial detail, the keep's crows grew bold enough to test whether a riding knight is already meat. They fly in arrow-tight murders that strip a distracted rider to the saddle straps.

#### 10. Camp Looter
- Land: Borderland Keep | Behaviour: Plunderer | Size: 1x | Stats: Light health, Graze damage on warned rear Back Kick (once per life), Run speed (Sprint bursts when chased) | Drops: Ordinary Light experience gem and gold pile (`BALANCE.md`), no upgrade chest | First met: Level 6
- Look (MEASURED, `EN2-5`): Red-fox-folk cutpurse in ragged brown tunic and boots sprinting hunched forward with an overflowing iron-bound wooden war chest strapped to his back, spilling gold coins, a chalice, and pearls. Picture wins over text (which named no species): he is a red-fox-folk thief.
- Attack on this body: Wind-up glances back over one furry shoulder as the rider closes within 4 L and bolts away in frantic Sprint zigzags, dropping stray coins. Strike: once per life when pressed tight from behind, he plants one hand (Back Kick, a short rear Cone; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3) before snapping a mud-caked boot backward for Graze damage. Recovery slows briefly as the heavy chest shifts on his shoulders, leaving an opening to run him down.
- Land twist: None.
- Tougher tier from level 6 (MEASURED, `EN8-5`): Silver-grey fox fur (flagged in Round 3 README as grey-and-white), soot-black ragged tunic with jagged bone-white trim, and darkened iron chest bands.
- Bestiary entry: No battle ends before the Camp Looters finish tallying the silver left on the field. Outrun one before it slips past the ruined gate and its spilled silver becomes your own.

### Named elites (Land 1)

How told apart at a glance (MEASURED, `EN3-1`, `EN3-2`): Both stand at 1.8x height with the elite rim, a thin steady gold line round the body with a dark line outside it (LR70, LR202; never danger red), arrive inside live waves, and drop a treasure chest on death.

#### 11. Ironclad Captain (Named Elite 1)
- Land: Borderland Keep | Behaviour: Heavy Shieldbearer + Aura | Size: 1.8x | Stats: Elite health, Heavy damage, Walk speed | First met: Level 1
- Look (MEASURED, `EN3-1`): Towering blackened-plate knight with plumed barrel-visor helm, torn crimson cloak, gold elite rim (drawn in Round 3 as a ring on the ground; LR70 and LR202 set the rim as a line round the body), raised notched curved falchion, and a crimson-rimmed kite shield with a vertical gold rib.
- Attacks: Shield-Wall Rally and Heavy Cleave; full eight-field attack cards, rally settings, LR39 poses, and Level 6 Backhand Follow-Through upgrade live in `ENEMIES-elites.md`.
- Land twist: None beyond his elite rally aura.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Burnished black-iron plate with jagged bone-white cape trim and a brighter double-ringed bone-gold aura.
- Bestiary entry: Once sergeant-at-arms to Castellan Vane, he still drills brigands and boars alike with the flat of his notched falchion. Even dying in the mud, his troops stand taller while that battered kite shield stays upright.

#### 12. Houndmaster (Named Elite 2)
- Land: Borderland Keep | Behaviour: Summoner + Flanker | Size: 1.8x | Stats: Elite health, Hit damage, Run speed | First met: Level 2
- Look (MEASURED, `EN3-2`): Fur-cloaked kennel hunter wearing a pale wolf-head pelt hood, blowing a brass hunting whistle at his mouth, wielding a studded iron rod in his right hand and swinging three spiked iron dog-collars on chains in his raised left hand. Picture wins over text (which omitted his whistle and chain collars).
- Attacks: Kennel Call and Chain-Collar Lash; full eight-field attack cards, LR39 poses, and Level 6 Cross-Snap upgrade live in `ENEMIES-elites.md`.
- Land twist: None beyond his pack summons.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Dark charcoal wolf-pelt mantle with bone-white fur ruff and blackened iron collars trailing pale sparks.
- Bestiary entry: He wears the hide of the last beast that bit back and carries spare collars for everything still breathing. Kill the Houndmaster early or spend the rest of the battle dodging stone jaws from every blind angle.

---

## Land 2: Blackwood Weald (LA2)

Land rule (LR42, full cards in `ENEMIES-behaviours.md`): Briar Snags. Taught L1 Briar Thrall, L2 Thorn Archer, L3 Bramble Pod: Hook, bolt endpoint, and Shell Snap leave one warned neutral amber root patch (0.90 L across, slows movement only, no harm).

What this land asks of the rider: Steer clean of slowing Briar Snags while cutting down backline Summoners, crossing Burrower fissure strips sideways, and riding ahead of Splitters.

Early giant bosses (2.5x, to be drawn): Giant Briar Thrall (Swarmer), Giant Dire Wolf (Pack Flanker), Giant Barkskin Treant (Heavy Shieldbearer, chosen because Blackwood Weald has no regular Charger).

### Regular enemies (Land 2)

#### 13. Briar Thrall
- Land: Blackwood Weald | Behaviour: Swarmer | Size: 1x | Stats: Fodder health, Graze damage, Walk speed | First met: Level 1
- Look (MEASURED, `EN12-1`): Hunched skeletal wood-and-root husk with glowing amber eye sockets, twig crown, tattered autumn leaves, and long knotted claw-hands reaching forward.
- Attack on this body: Wind-up hunches both knotted root-arms wide like grappling branches. Strike rakes forward in a stiff double claw swipe across a 0.75 L Cone (Hook per `ENEMIES-behaviours.md`, 0.70 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery stumbles half a step before lurching upright again.
- Land twist: Briar Snags (LA2 land rule, Level 1, per `ENEMIES-behaviours.md`): Hook leaves one warned neutral amber root patch (0.90 L across, slows movement only, zero damage).
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN78-1`): Bleached pale birch-bone husk and pale ash-grey leaf tatters (pale value flip from dark bark), one added spiked iron-thorn collar at the neck, and soot-black joint crevices with pale amber eye pits.
- Bestiary entry: Wanderers who slept beneath the Weald's elder oaks woke to find the roots had already taken up residence behind their ribs. They march with the slow stubbornness of weeds pushing through flagstones.

#### 14. Dire Wolf
- Land: Blackwood Weald | Behaviour: Pack Flanker | Size: 1x | Stats: Light health, Hit damage on cut-in (Graze on body touch), Run speed | First met: Level 1
- Look (MEASURED, `EN12-2`): Broad tawny-and-brown forest wolf with a pale bristling ruff, dark dorsal fur, glowing amber eyes, and snarling jaws crouched mid-stride.
- Attack on this body: Wind-up drops its shoulders low and angles wide off the knight's flank to intercept ahead. Strike darts inward with a lunging throat-snap along a 1.50 L by 0.52 L lane (Cut-in per `ENEMIES-behaviours.md`, 0.72 s tell, Hit; body touch Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery peels outward in a fluid running arc to circle for another pass.
- Land twist: None.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Deep charcoal-black winter coat with stark silver-white ruff and pale frost-tipped tail.
- Bestiary entry: Bigger than a warhound and twice as patient, Blackwood wolves never chase a horse's tail when they can cut across its nose. A single howl from the treeline usually means four more are already trotting beside your stirrups.

#### 15. Barkskin Treant
- Land: Blackwood Weald | Behaviour: Heavy Shieldbearer | Size: 1.4x | Stats: Heavy health, Hit damage, Slow speed | First met: Level 2
- Look (MEASURED, `EN12-3`): Hulking moss-crusted tree-brute with orange shelf-mushrooms sprouting on its shoulders, glowing amber eyes, club-like knotted right arm, and a thick slab of mushroom-studded bark held upright as a tower shield on its left arm.
- Attack on this body: Wind-up draws the moss-thick bark slab tight across its trunk while its heavy root-club arm hangs low beside its hip. Strike drives the broad bark shield face straight forward across a 0.90 L Cone (Shield Shove per `ENEMIES-behaviours.md`, 0.85 s tell, Hit; weapon arm stays hanging low; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3) while its 100-degree frontal guard halves direct frontal hits until its 0.55 s unguarded recovery. Recovery hauls the thick bark slab back upright to guard.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN78-3`): Bleached pale silver-birch trunk and broad chalk-white bark tower-shield slab (pale value flip from dark moss-bark), one added forked bone-white deadwood crown atop the shoulders, and soot-black iron bark-straps.
- Bestiary entry: Centuries of woodcutters' axes chipped against these walking oaks until the forest decided to swing back. Ride wide of the bark slab, because hacking at it head-on dulls steel faster than it splinters timber.

#### 16. Thorn Archer
- Land: Blackwood Weald | Behaviour: Skirmisher | Size: 1x | Stats: Light health, Hit damage, Walk speed | First met: Level 2
- Look (MEASURED, `EN12-4`): Lean bark-skinned skeletal wood-wight with a spiky crown of long dark thorns jutting from its skull, autumn-leaf kilt, reed quiver, drawing a thorny wooden longbow nocked with a bright crimson-tipped thorn arrow.
- Attack on this body: Wind-up pivots sideways and draws the thorny bowstring to its cheek (regular 0.6 s floor; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 4). Strike looses the barbed crimson arrow straight along the locked aim, seen in flight with its dark edge and ground shadow (LR467 (1) point 4). Recovery reaches smoothly back to its leaf-wrapped quiver while backpedalling from the horse.
- Land twist: Briar Snags (LA2 land rule, Level 2, per `ENEMIES-behaviours.md`): briar bolt endpoint leaves one warned neutral amber root patch (0.90 L across, slows movement only, zero damage).
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN78-4`): Bleached bone-birch limbs and stark chalk-ivory leaf kilt (pale value flip, no warm russet), one added tall barbed bone-antler crest on the skull, soot-black ironwood bow locked to `EN12-4`'s exact stance, and reserved `#CD2449` kept strictly on the nocked thorn arrow tip.
- Bestiary entry: They grow their own bowstrings from sinew-vine and pluck fresh arrows from their own shoulders whenever a quiver runs dry. Stand still beneath the canopy and you will hear the twang a heartbeat too late.

#### 17. Spore Puff
- Land: Blackwood Weald | Behaviour: Sapper | Size: 1x | Stats: Light health, Heavy damage, Run speed | First met: Level 3
- Look (MEASURED, `EN12-5`): Squat round orange-and-cream spotted toadstool walking on two stubby pale fungal legs with two glowing amber eyes peering from beneath yellow-green gills. Picture wins over text (which did not describe its walking-mushroom body).
- Attack on this body: Wind-up squats hard, inflates its spotted cap to cracking pressure, and shows a closing crimson Landing ring around itself (Lit Fuse per `ENEMIES-behaviours.md`, 1.05 s tell, `HeavyTellFloor` 0.80 s). Strike bursts violently into choking spores that deal Heavy damage to both the knight and surrounding forest monsters. Recovery does not exist; a lit detonation hurts both rider and nearby monsters, while killing it early triggers Dead Fuse, bursting on nearby enemies only.
- Land twist: None (per `ENEMIES-behaviours.md`, `Lit Fuse` leaves no lingering pool or after-damage).
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Deep blackened-purple cap with stark pale-ivory spots and sickly bright chartreuse gill glow.
- Bestiary entry: Hunters call them widow's caps because one careless boot heel turns a quiet footpath into a coughing fit you never finish. Smart riders clip them from horseback while a pack of Briar Thralls crowds their flanks.

#### 18. Bramble Pod
- Land: Blackwood Weald | Behaviour: Splitter | Size: 1.4x | Stats: Medium health, Graze damage, Walk speed | First met: Level 3
- Look (MEASURED, `EN13-1`): Spiky olive-and-moss chestnut-like seed pod walking on four gnarled root-legs, its cracked front shell glowing orange inside to reveal three huddled brown seed-creatures crammed within.
- Attack on this body: Wind-up rocks forward on its four root-legs and rams with its thorny outer husk inside a 0.80 L by 0.62 L stationary Clamp box (Shell Snap per `ENEMIES-behaviours.md`, 0.75 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3; elite 1.00 L by 0.80 L, 0.90 s, Hit, keeping its crimson Clamp box mark with two bright inner seams pinching inward). Strike bumps the rider on contact; when slain, its shell splits wide with a sharp crack (no red mark; brief split pop) and spills 3 small Briarling children via neutral broken spawn circles (Split per `ENEMIES-behaviours.md`: Fodder health, Walk speed, touch-only Graze after 0.50 s grace, no independent experience or loot). Recovery does not exist after splitting.
- Land twist: Briar Snags (LA2 land rule, Level 3, per `ENEMIES-behaviours.md`): Shell Snap leaves one warned neutral amber root patch (0.90 L across, slows movement only, zero damage); also splits into 3 Briarling children on death.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Charred black thorny husk with bright pale-gold interior glow and bone-white thorns.
- Bestiary entry: Each swollen husk rattles like a basket of angry wasps long before it breaks open. Never bring your horse to a dead stop while cracking one, or three snapping Briarlings will greet your stirrups.

#### 19. Coven Hexer
- Land: Blackwood Weald | Behaviour: Summoner | Size: 1x | Stats: Light health, Graze damage, Walk speed | First met: Level 4
- Look (MEASURED, `EN13-2`): Tattered dark-bark robed cultist wearing a horned beast-skull mask with glowing amber eye pits, clutching a tall twisted branch staff topped with a thorny wooden ring dangling small bone charms.
- Attack on this body: Wind-up plants the knotted staff into the moss and circles the thorny ring-head overhead, projecting faint broken summoning root circles nearby (non-damaging summon cues). Strike pulls two fresh Briar Thralls up through the forest loam. Recovery steps cautiously back toward the screen edge while chanting for the next call.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN79-2`): Stark bleached ash-ivory and pale bone-grey crow-feather robes over soot-black inner hem creases (pale robe value flip on `EN79-2` so it clears dark `LA2` soil), keeping the stark bone-white horned skull mask and silver-hung ring-staff.
- Bestiary entry: Exiled hedge-witches who traded bread and hearthfire for a pact with the roots beneath the Weald. Leave a Hexer undisturbed at the edge of the clearing and the woods themselves will bury you.

#### 20. Night Owlkin
- Land: Blackwood Weald | Behaviour: Flier | Size: 1x | Stats: Light health, Hit damage, Run speed | First met: Level 4
- Look (MEASURED, `EN13-3`): Large horned brown-and-cream great owl in full silent wingbeat wearing dark leather harness straps across its breast, orange eyes locked forward and hooked talons extended. Picture wins over text (flagged in Round 3 README: drawn as a full flying owl, not a humanoid owl-person).
- Attack on this body: Wind-up tilts its broad barred wings upward to brake slightly above the horse's shoulder. Strike slashes downward in a silent swooping talon rake into a warned 0.90 L radius crimson Landing ring (`Dive` per `ENEMIES-behaviours.md`, `FX6-6`, 0.95 s tell, Hit at touchdown only). Recovery pauses briefly on the moss before sweeping back up over trees and fallen timber.
- Land twist: Glides silently over gnarled trees, shrines, and fallen logs.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Soot-black midnight plumage barred with stark pale silver-white feathers and iron chest straps.
- Bestiary entry: You never hear the wingbeat of a Blackwood owl until its talons click against your pauldron. The leather straps around its breast are the last remnant of falconers who thought they could tame the Weald.

#### 21. Root Creeper
- Land: Blackwood Weald | Behaviour: Burrower | Size: 1x | Stats: Medium health, Hit damage, Walk speed above ground (Run speed underground) | First met: Level 5
- Look (MEASURED, `EN13-4`): Sharp-beaked splinter-wood burrower with glowing amber slit eyes and massive curved digging claws erupting from a churning mound of dark forest earth and tangled roots.
- Attack on this body: Wind-up tunnels invisibly beneath the turf behind a churning line of upturned dirt, then locks a lengthwise 1.90 L by 0.65 L crimson Fissure strip aligned along the dirt trace (Erupt per `ENEMIES-behaviours.md`, 0.95 s tell, Hit; tougher 2.20 L by 0.72 L; elite Double Break 2.40 L by 0.80 L then 1.90 L by 0.65 L crosswise, 1.10 s / 0.90 s). Strike bursts violently upward along the fissure, snapping its splinter-wood beak and slashing with both digging claws so the rider must cross the narrow side. Recovery lingers exposed for a brief beat before diving back under the moss.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN79-4`): Bleached chalk-ivory carapace plates and pale birch-bone digging claws (pale value flip from dark wood), one added row of tall pale bone dorsal spines along the back arch, and dark soot-earth base clumps.
- Bestiary entry: Farmers near the forest edge swear the earth itself has teeth, and one look at a Root Creeper proves them right. Keep your mount moving whenever the moss begins to heave, because waiting invites a jawful of splinters.

#### 22. Relic Stag
- Land: Blackwood Weald | Behaviour: Plunderer | Size: 1.4x | Stats: Light health, Graze damage on warned rear Back Kick (once per life), Run speed (Sprint bursts when chased) | Drops: Ordinary Light experience gem and gold pile (`BALANCE.md`), no upgrade chest | First met: Level 6
- Look (MEASURED, `EN13-5`; coat changed by `EN13-5` edit, PROPOSAL): Tawny fawn stag (warm light golden-brown hide, Lab about 64, 9, 30, cream belly; white stays the ninth mount's) leaping gracefully with moss-draped antlers and an open iron-bound wooden treasure chest brimming with gold coins and a chalice strapped across its back with thick green vines.
- Attack on this body: Wind-up tosses its antlered head when the rider closes within 4 L and bounds away in long Sprint leaps, shedding bright coins. Strike: once per life when crowded directly behind its hindquarters, it winds up (Back Kick, a short rear Cone; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3) and bucks both hind hooves backward for Graze damage. Recovery lands heavy between bounds, giving a fast rider room to cut off its escape angle.
- Land twist: None.
- Tougher tier from level 6 (drawn as `EN79-5`; coat lifted by edit, PROPOSAL): Pale slate-silver ghost-stag coat (Lab about 65, 0, -8, cool grey against the plain form's warm fawn) with blackened ironwood antlers and a dark iron-bound coffer.
- Bestiary entry: Pilgrims who vanish in Blackwood Weald leave their coffers behind, and the forest binds the spoils onto its swiftest fawn stags as bait. Run one down before it clears the bramble line and you earn a lord's ransom without paying the woods its toll.

### Named elites (Land 2)

How told apart at a glance (MEASURED, `EN22-1`, `EN22-2`): Both stand at 1.8x size with the elite rim, a thin steady gold line round the body with a dark line outside it (LR70, LR202), enter inside active waves, and drop a chest on death.

#### 23. Alpha Dire Wolf (Named Elite 1)
- Land: Blackwood Weald | Behaviour: Charger + Flanker | Size: 1.8x | Stats: Elite health, Heavy damage, Run gait | First met: Level 1
- Look (MEASURED, `EN22-1`): Huge grizzled forest wolf wrapped in thick thorny vines dotted with a single yellow briar blossom, dragging a broken rusted iron chain from one foreleg, jaws bared and amber eyes blazing.
- Attacks: Triple Briar Lunge (leaving one LA2 Briar Snag on its final brake) and Pack Snarl; full eight-field attack cards, LR39 poses, and Level 6 Fourth Snapping Lunge upgrade live in `ENEMIES-elites.md`.
- Land twist: Drops one exact LA2 Briar Snag patch strictly at its final completed brake (per LR52); see `ENEMIES-elites.md`.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Midnight-black pelage with bone-white fangs, frost-silver ruff, and blackened iron thorns.
- Bestiary entry: The iron chain still dangling from its foreleg belonged to a royal hunt kennel that tried to cage the king of Blackwood's pack. It hunts in three brutal dashes, daring any knight to guess which way it turns next.

#### 24. Elder Briar Witch (Named Elite 2)
- Land: Blackwood Weald | Behaviour: Summoner + Skirmisher | Size: 1.8x | Stats: Elite health, Hit damage, Slow speed | First met: Level 2
- Look (MEASURED, `EN22-2`): Tall pale-haired crone crowned with spreading dead branches, clad in a sweeping skirt of woven living brambles, holding out two gnarled wooden wands tipped with glowing magenta-crimson hex stones. Picture wins over text: she wields twin crimson-tipped wands rather than a single staff.
- Attacks: Crossed Hex-Wands (converging twin bolts dropping an elite-only Hex-Cross Root Glyph at the X) and Briar Ring Call; full eight-field attack cards, LR39 poses, and Level 6 Double-X Volley upgrade live in `ENEMIES-elites.md`.
- Land twist: Twin hex rays cross to seed an elite-only Hex-Cross Root Glyph (LR52); see `ENEMIES-elites.md`.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Blackened charcoal-bark crown, ash-grey cloak tatters, and darker iron-wrapped wands.
- Bestiary entry: Oldest of the Weald's coven, she stopped walking decades ago and lets a writhing hem of briars carry her through the dark. Break her twin wands quickly, or her crimson hexes will herd you straight into the roots.

---

## Land 3: Blighted Mire (LA3)

Land rule (LR42, full cards in `ENEMIES-behaviours.md`): Lingering Bile. Taught L1 Marsh Leech, L2 Venom Toad, L3 Bloat Corpse: Cut-in endpoint, acid glob endpoint, and Lit Fuse centre leave one separately warned olive-green acid puddle inside a crimson danger rim (1.00 L across, 2.50 s live, Graze once; Dead Fuse leaves none).

What this land asks of the rider: Navigate around Lingering Bile acid puddles left by strikes and live sappers while breaking Swamp Hag buffs and clearing leech splitters.

Early giant bosses (2.5x, to be drawn): Giant Bog Drowned (Swarmer), Giant Marsh Leech (Pack Flanker), Giant Mire Troll (Heavy Shieldbearer, chosen because Blighted Mire has no regular Charger).

### Regular enemies (Land 3)

#### 25. Bog Drowned
- Land: Blighted Mire | Behaviour: Swarmer | Size: 1x | Stats: Fodder health, Graze damage, Walk speed | First met: Level 1
- Look (MEASURED, `EN14-1`): Waterlogged blue-grey corpse draped in mossy yellow-ochre rags with an iron shackle and broken chain on its right wrist, gripping a long rusted iron boat-hook two-handed. Picture wins over text (which named no weapon): it carries a long rusted boat-hook.
- Attack on this body: Wind-up draws the rusted boat-hook back across its soggy hip. Strike jabs and hooks forward in a clumsy two-handed prod across a 0.75 L Cone (Hook per `ENEMIES-behaviours.md`, 0.70 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery hauls the heavy iron pole back through the muck before shuffling on.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN80-1`): Bleached salt-chalk corpse hide and stark pale canvas rags (pale value flip from dark mire rags), one added spiked iron neck-yoke with trailing bone-white shackle links, and a blackened iron boat-hook.
- Bestiary entry: Pole-men who missed the rotten boardwalk by a single step and stayed down long enough to forget why they tried to swim. Their rusted boat-hooks still reach out for any warm boot passing the reeds.

#### 26. Marsh Leech
- Land: Blighted Mire | Behaviour: Pack Flanker | Size: 1x | Stats: Light health, Hit damage on cut-in (Graze on body touch), Run speed | First met: Level 1
- Look (MEASURED, `EN14-2`): Thick dark olive-and-brown segmented giant leech with a bright mustard-yellow lateral stripe and a wide circular mouth lined with pale jagged teeth.
- Attack on this body: Wind-up coils its slick striped flank tightly against the mud to angle ahead of the horse. Strike uncoils forward in a fast lunging latch-bite along a 1.50 L by 0.52 L lane (Cut-in per `ENEMIES-behaviours.md`, 0.72 s tell, Hit; body touch Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery ripples rapidly back onto its flank to slither ahead again.
- Land twist: Lingering Bile (LA3 land rule, Level 1, per `ENEMIES-behaviours.md`): Cut-in endpoint leaves one separately warned olive-green acid puddle inside a crimson danger rim (1.00 L across, 2.50 s live, Graze once).
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Pitch-black slick hide with stark bone-white stripe and gleaming pale fangs.
- Bestiary entry: Fen-dwellers smear tallow on their boots to keep the little leeches off, though nothing short of a heavy lance discourages one the size of a hog. They cut wide through the shallows to strike a horse's soft belly.

#### 27. Mire Troll
- Land: Blighted Mire | Behaviour: Heavy Shieldbearer | Size: 1.4x | Stats: Heavy health, Hit damage, Slow speed | First met: Level 2
- Look (MEASURED, `EN14-3`): Stooped mottled grey-green swamp troll with mossy shoulder reeds and long hooked nose, clutching a heavy rotting timber log club in his right hand and a rope-lashed boardwalk plank tower shield in his left. Picture wins over text (which listed only thick hide): he fights with a log club and plank tower shield.
- Attack on this body: Wind-up braces the lashed boardwalk plank shield tight against his chest while his soggy log club hangs low at his right hip. Strike shoves the broad plank shield face straight forward across a 0.90 L Cone (Shield Shove per `ENEMIES-behaviours.md`, 0.85 s tell, Hit; club arm stays hanging low; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3) while his 100-degree frontal guard halves direct frontal hits until his 0.55 s unguarded recovery. Recovery steadies his knees in the mud and squares his plank shield again.
- Land twist: None.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Dark bog-iron charcoal hide with pale bleached driftwood planks and white braided rope lashings.
- Bestiary entry: Whenever a section of the Mire's old causeway vanishes overnight, you can be sure a Mire Troll has lashed it to his forearm. Circle his blind flank and let his own soggy lumber weigh him down.

#### 28. Venom Toad
- Land: Blighted Mire | Behaviour: Skirmisher | Size: 1x | Stats: Light health, Hit damage, Walk speed | First met: Level 2
- Look (MEASURED, `EN14-4`): Plump warty ochre-and-olive swamp toad with a huge pale inflated throat sac, launching a trailing magenta-crimson glob of spit straight from its wide mouth.
- Attack on this body: Wind-up puffs its pale throat sac wide as its back arches (regular 0.6 s floor; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 4). Strike snaps its jaw open to spit a slow danger-coloured acid glob along the locked aim, seen in flight with its dark edge and ground shadow (LR467 (1) point 4). Recovery deflates with a low hop backward whenever the knight rides close.
- Land twist: Lingering Bile (LA3 land rule, Level 2, per `ENEMIES-behaviours.md`): acid glob endpoint leaves one separately warned olive-green acid puddle inside a crimson danger rim (1.00 L across, 2.50 s live, Graze once).
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Deep slate-black warty skin with pale chalk-ivory throat sac and dark bronze spots.
- Bestiary entry: No bird in the Mire dares peck a Venom Toad twice, and even the trolls step around their puddles. Watch the pale throat swell, sidestep the glob, and never ride through the hiss it leaves behind.

#### 29. Bloat Corpse
- Land: Blighted Mire | Behaviour: Sapper | Size: 1x | Stats: Light health, Heavy damage, Run speed | First met: Level 3
- Look (MEASURED, `EN14-5`): Hugely swollen pale greenish-grey corpse wearing a rusted-orange knit cap, tattered mossy coat, and a straining rope tied around its bulging belly, venting green bog gas wisps.
- Attack on this body: Wind-up lurches forward with arms flung wide as its belly swells taut and a crimson Landing ring closes around its feet (Lit Fuse per `ENEMIES-behaviours.md`, 1.05 s tell, `HeavyTellFloor` 0.80 s). Strike ruptures in a foul concussive blast that damages both the rider and nearby swamp monsters. Recovery does not exist; a lit rupture hurts both rider and nearby monsters, while killing it early triggers Dead Fuse, blasting nearby enemies only.
- Land twist: Lingering Bile (LA3 land rule, Level 3, per `ENEMIES-behaviours.md`): Lit Fuse centre leaves one separately warned olive-green acid puddle inside a crimson danger rim (1.00 L across, 2.50 s live, Graze once); killing it early via Dead Fuse leaves no puddle.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN80-5`): Soot-black waterlogged coat and blackened cap contrasting against a broad stark chalk-white distended belly (high-contrast value split), one added rusted iron hoop-cage straining round the ribs, and pale bone-white rope bindings.
- Bestiary entry: Swamp gas turns a drowned dockhand into a walking powder keg with far worse manners. Lance one while it waddles through a cluster of Bog Drowned and let the mire clean up its own mess.

#### 30. Leech Broodmother
- Land: Blighted Mire | Behaviour: Splitter | Size: 1.4x | Stats: Medium health, Graze damage, Walk speed | First met: Level 3
- Look (MEASURED, `EN15-1`): Towering coiled mound of glistening yellow-olive giant leech rearing its ringed toothy mouth upright, with smaller dark leeches crawling visibly across its wet coils.
- Attack on this body: Wind-up draws its raised toothy head back atop its slimy coils. Strike lunges forward with a snapping downward bite inside a 0.80 L by 0.62 L stationary Clamp box (Shell Snap per `ENEMIES-behaviours.md`, 0.75 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3; elite 1.00 L by 0.80 L, 0.90 s, Hit, keeping its crimson Clamp box mark with two bright inner seams pinching inward); upon death, its coils burst apart and spill 3 Marsh Leech children via neutral broken spawn circles (Split per `ENEMIES-behaviours.md`: Fodder health, Walk speed, touch-only Graze after 0.50 s grace, no independent experience or loot). Recovery does not exist after bursting.
- Land twist: Splits into 3 small Marsh Leech brood children rather than 2 (following Split child rules in `ENEMIES-behaviours.md`).
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Deep pitch-charcoal glossy coils with pale bone-yellow underbelly rings and stark pale teeth.
- Bestiary entry: A single Broodmother weighs more than a cart horse and carries an entire ditch's worth of hungry young tucked into its folds. Strike it on the move so the hatchlings wake up staring at your horse's dust.

#### 31. Swamp Hag
- Land: Blighted Mire | Behaviour: War Banner | Size: 1x | Stats: Medium health, Graze damage, Slow speed | First met: Level 4
- Look (MEASURED, `EN15-2`): Hunched crone hidden under a wide woven-reed conical hat, carrying a feather-tufted wicker pack on her back and leaning on a crooked driftwood staff hung with a glowing iron-caged lantern. Picture wins over text (which did not mention her lantern staff): she channels her chant through the glowing cage lantern.
- Attack on this body: Wind-up lifts the crooked staff high and swings the glowing lantern in a slow circle (no red ground mark; casts a warm sickly-amber broken aura ring around nearby allies). Strike pulses a bog-charm wave that toughens and hastens surrounding drowned and trolls. Recovery lowers the lantern and shuffles back behind heavier monsters.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN81-2`): Bleached pale reed-bone wide conical hat and stark ash-ivory tattered shawl (pale value flip from dark mud robes), one added pair of tall pale heron-skull totems jutting from her wicker pack, and soot-black hem trim with cold white lantern glow.
- Bestiary entry: Travellers mistake her swinging lantern for a ferryman's beacon right up until the Bog Drowned close the path behind them. Snuff the lamp first and the swamp's dead lose their nerve.

#### 32. Plague Mosquito
- Land: Blighted Mire | Behaviour: Flier | Size: 1x | Stats: Light health, Hit damage, Run speed | First met: Level 4
- Look (MEASURED, `EN15-3`): Hound-sized translucent-winged swamp mosquito with a bloated rust-red-brown abdomen, sickly pale-green compound eyes, six spindly legs, and a long needle-sharp proboscis angled down.
- Attack on this body: Wind-up hovers briefly above saddle height, tilting its needle proboscis straight toward the rider. Strike darts straight downward in a stinging jab into a warned 0.90 L radius crimson Landing ring (`Dive` per `ENEMIES-behaviours.md`, `FX6-6`, 0.95 s tell, Hit at touchdown only). Recovery pauses briefly on the mud before buzzing back up over bog pools.
- Land twist: Flies freely over murky pools, boardwalk gaps, and sunken ruins.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN81-3`): Stark milk-ivory veined wings and pale chalk-bone swollen abdomen (pale wing-and-abdomen value flip on `EN81-3` so it clears dark `LA3` mire), paired with a jet-black thorax and ivory-banded legs.
- Bestiary entry: Whatever fever lives in the Blighted Mire grows wings the length of a dagger and hunts anything with a pulse. Neither mud nor broken bridges slow them down, so swing high when the buzzing thickens.

#### 33. Mud Lurker
- Land: Blighted Mire | Behaviour: Burrower | Size: 1x | Stats: Medium health, Hit damage, Walk speed above ground (Run speed underground) | First met: Level 5
- Look (MEASURED, `EN15-4`): Broad mottled blue-grey and yellow-bellied amphibious catfish-beast with four long waving barbels, wide toothy maw, and heavy mud-caked webbed claws surging out of thick mire. Picture wins over text (gives exact catfish-amphibian form).
- Attack on this body: Wind-up glides unseen beneath the mud behind a trail of popping bubbles, then locks a lengthwise 1.90 L by 0.65 L crimson Fissure strip aligned along its mud trace (Erupt per `ENEMIES-behaviours.md`, 0.95 s tell, Hit; tougher 2.20 L by 0.72 L; elite Double Break 2.40 L by 0.80 L then 1.90 L by 0.65 L crosswise, 1.10 s / 0.90 s). Strike erupts upward through the mud strip, jaws snapping wide and both webbed claws raking across the narrow seam. Recovery settles chest-deep in the churned mud for a beat before diving under again.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN81-4`): Bleached chalk-pale albino cave-catfish hide across head, back, and claws (pale value flip from dark slate mud), one added jagged bone dorsal fin-crest, and dark peat-black jaw creases.
- Bestiary entry: Half-catfish, half-nightmare, and entirely patient enough to wait three days beneath a puddle for a passing hoof. When the mud splits along a crimson fissure, cut sideways across the narrow seam before the whiskers break the surface.

#### 34. Sunken Peddler
- Land: Blighted Mire | Behaviour: Plunderer | Size: 1x | Stats: Light health, Graze damage on warned rear Back Kick (once per life), Run speed (Sprint bursts when chased) | Drops: Ordinary Light experience gem and gold pile (`BALANCE.md`), no upgrade chest | First met: Level 6
- Look (MEASURED, `EN15-5`): Stooped mire-wanderer in a dripping mossy conical straw hat and tattered blue-grey coat sprinting under a towering wooden pack frame stacked with an iron-bound chest, rolled crimson-patterned rug, pottery jug, and bursting gold-spilling coin sack.
- Attack on this body: Wind-up ducks his dripping straw brim when the rider closes within 4 L and splashes away in panicked Sprint bursts, spilling bright coins. Strike: once per life when cornered close from behind, he winds up (Back Kick, a short rear Cone; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3) and lashes a soggy boot backward from beneath his creaking pack for Graze damage. Recovery staggers briefly under the towering load, offering a clean mounted chase-down.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN81-5`): Bleached pale canvas duster coat, chalk-white straw hat, and pale bone-washed pack crate (pale value flip from dark coat), one added tall iron lantern-mast rising above the pack frame, and soot-black iron chest straps with zero crimson on the rug.
- Bestiary entry: Nobody knows who buys rugs and brassware in a sunken bog, yet the Peddlers still trudge through waist-deep mire hauling half a market stall on their spines. Cut their pack straps before they vanish into the mist and claim every coin they hoarded.

### Named elites (Land 3)

How told apart at a glance (MEASURED, `EN23-1`, `EN23-2`): Both stand at 1.8x size with the elite rim, a thin steady gold line round the body with a dark line outside it (LR70, LR202), arrive inside active waves, and drop a chest on death.

#### 35. Bile-Belly Troll (Named Elite 1)
- Land: Blighted Mire | Behaviour: Charger + Sapper | Size: 1.8x | Stats: Elite health, Heavy damage, Walk gait | First met: Level 1
- Look (MEASURED, `EN23-1`): Massive unarmed mossy grey-green swamp troll with bright green bile drooling from its tusked jaws, iron-studded belly belt, and splashing crimson-marked mire trailing behind its heavy heel. Picture wins over text: fights unarmed with sheer charging bulk and bile trails, no club or shield.
- Attacks: Acid Stampede (seeding capped elite-only Troll Bile Pools along its wake) and Belly Belch; full eight-field attack cards, LR39 poses, and Level 6 Flank Bile Spill upgrade live in `ENEMIES-elites.md`.
- Land twist: Leaves corrosive puddles along its charge lane.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Peat-black hide crusted in bone-white barnacles and dark iron cuffs with brighter acid drool.
- Bestiary entry: Too stubborn to die from drinking bog poison, this brute simply grew a thicker belt and started spitting it back. Never ride straight behind its heels, because its footprints hiss long after it passes.

#### 36. Coven Mire-Witch (Named Elite 2)
- Land: Blighted Mire | Behaviour: Summoner + Buffer | Size: 1.8x | Stats: Elite health, Hit damage, Slow speed | First met: Level 2
- Look (MEASURED, `EN23-2`): Pale blue-skinned bog witch in tattered slate-blue and mustard robes wearing a rusted anchor-prong crown, gliding atop a lashed-log raft while ringing a tarnished verdigris brass bell hung from a tall driftwood staff as drowned hands claw up beside her. Picture wins over text: rides a lashed-log raft and uses a tolling bell-staff.
- Attacks: Drowned Toll and Mire Grasp (staggered remote rings); full eight-field attack cards, LR39 poses, and Level 6 Three-Ring Snare upgrade live in `ENEMIES-elites.md`.
- Land twist: Glides smoothly over shallow mire pools on her lashed-log raft.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Soot-black dripping robes with bone-white embroidery and a tarnished silver-white bell.
- Bestiary entry: Her salvaged ship's bell tolls for every sailor who never made harbour, and the mire answers with fresh hands. Silence the bell-ringer before her drowned chorus turns the bog into a wall of iron hooks.

---

## Land 4: Scorched Wastes (LA4)

Land rule (LR42, full cards in `ENEMIES-behaviours.md`): Sand Ridges. Taught L1 Jackal Raider, L2 Sandstone Golem, L3 Dune Scorpion: Cut-in, Shield Shove, and Ram can raise a warned, temporary ridge of packed sand crosswise at the strike endpoint; it blocks riding, grounded Rams, and bolts for about 2 s, so go round the tip or put it between you and a shot (no damage, forced motion, or closed exits).

What this land asks of the rider: Ride round temporary Sand Ridges or use them as cover against bolts while dodging Dune Scorpion charges, crossing Dune Wyrmling fissures, and chaining Cinder Scarab Dead Fuses.

Early giant bosses (2.5x, to be drawn): Giant Sand Skitterer (Swarmer), Giant Jackal Raider (Pack Flanker), Giant Sandstone Golem (Heavy Shieldbearer, chosen per LR3 because `EN24-3` Giant Dune Scorpion is Scorched Wastes' Breaker boss, not an early giant).

### Regular enemies (Land 4)

#### 37. Sand Skitterer
- Land: Scorched Wastes | Behaviour: Swarmer | Size: 1x | Stats: Fodder health, Graze damage, Walk speed | First met: Level 1
- Look (MEASURED, `EN16-1`): Glossy dark cobalt-blue desert scarab beetle trimmed with burnished gold shell plates, long sweeping antennae, and sharp twin pincer mandibles.
- Attack on this body: Wind-up rears its front shell slightly and clicks its twin mandibles together. Strike scuttles forward in a sharp pincer nip across a 0.75 L Cone (Hook per `ENEMIES-behaviours.md`, 0.70 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery drops low onto all six legs and resumes skittering toward the mount.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN82-1`): Stark chalk-white central elytra shell framed by a bold pitch-black outer carapace rim and legs (two-tone value flip against bright sand), one added tall barbed bone horn on the pronotum, and dark iron mandibles.
- Bestiary entry: Caravans hang copper bells under their wagon axles because the vibration keeps Sand Skitterers from climbing into the grain sacks. Alone, a boot crushes one; in a hundred, they strip a pack mule to bleached ribs.

#### 38. Jackal Raider
- Land: Scorched Wastes | Behaviour: Pack Flanker | Size: 1x | Stats: Light health, Hit damage on cut-in (Graze on body touch), Run speed | First met: Level 1
- Look (MEASURED, `EN16-2`): Lean pale-furred jackal-headed desert nomad in a tattered indigo waist-wrap and pale bone shoulder trophy, dual-wielding two curved bronze-gold scimitars. Picture wins over text (names exact dual curved scimitars).
- Attack on this body: Wind-up leans hard into a wide flanking stride with both curved scimitars swept back behind his hips. Strike darts inward across the horse's shoulder in a quick scissor-slash along a 1.50 L by 0.52 L lane (Cut-in per `ENEMIES-behaviours.md`, 0.72 s tell, Hit; body touch Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery spins outward cleanly to stay parallel with the knight's pace.
- Land twist: Sand Ridges (LA4 land rule, Level 1, per `ENEMIES-behaviours.md`): Cut-in can raise a warned, temporary ridge of packed sand crosswise at its strike endpoint, blocking riding, grounded Rams, and bolts for about 2 s with no damage, forced motion, or closed exits.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN82-2`): Pitch-black jackal pelt and soot-black outer wraps paired with a stark chalk-white bone chest-cuirass and white-wrapped thighs (high-contrast split), one added spiked bone shoulder-rack, and dark-rimmed pale steel scimitars locked to `EN16-2`'s pose.
- Bestiary entry: Desert outriders who run faster on bare paws than most levies march in boots. They never block a road; they race alongside your stirrups waiting for your horse to stumble in soft sand.

#### 39. Sandstone Golem
- Land: Scorched Wastes | Behaviour: Heavy Shieldbearer | Size: 1.4x | Stats: Heavy health, Hit damage, Slow speed | First met: Level 2
- Look (MEASURED, `EN16-3`): Blocky rose-sandstone temple construct with glowing teal eyes carved into its brow, a massive bare stone right fist, and a thick domed iron-banded sandstone shield bolted across its left arm. Picture wins over text: fights unarmed with a heavy stone right fist behind its domed shield.
- Attack on this body: Wind-up pulls its heavy domed sandstone shield tight across its chest while its blocky right arm hangs low beside its waist. Strike shoves the broad sandstone shield face straight forward across a 0.90 L Cone (Shield Shove per `ENEMIES-behaviours.md`, 0.85 s tell, Hit; right arm stays hanging low; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3) while its 100-degree frontal guard halves direct frontal hits until its 0.55 s unguarded recovery. Recovery pulls the heavy sandstone shield back square before plodding onward.
- Land twist: Sand Ridges (LA4 land rule, Level 2, per `ENEMIES-behaviours.md`): Shield Shove can raise a warned, temporary ridge of packed sand crosswise at its strike endpoint, blocking riding, grounded Rams, and bolts for about 2 s with no damage, forced motion, or closed exits.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Dark burnt-basalt body with pale chalk-sandstone seams, blackened iron shield hoops, and icy-white eye glow.
- Bestiary entry: Masons carved them to hold up tomb roofs, and even after the roofs fell in they never got orders to sit down. Ride around the domed shield and strike the mortar joints at its back.

#### 40. Sun-Cult Archer
- Land: Scorched Wastes | Behaviour: Skirmisher | Size: 1x | Stats: Light health, Hit damage, Walk speed | First met: Level 2
- Look (MEASURED, `EN16-4`): Hooded dark-indigo desert cultist wearing a spiked golden sunburst fan-headdress behind his cowl and a half-mask, drawing a gilded recurve bow nocked with a crimson-tipped arrow.
- Attack on this body: Wind-up anchors both sandals in the dune and draws the recurve bow to full bend (regular 0.6 s floor; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 4). Strike snaps a swift danger-coloured arrow along the locked aim, seen in flight with its dark edge and ground shadow (LR467 (1) point 4). Recovery drops his bow arm while striding backward if the horse presses within 3 L.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN82-4`): Stark chalk-alabaster inner robe and hood framed in a bold pitch-black outer mantle border (value flip from dark indigo), one added wider blackened-iron spiked sunburst halo behind the cowl, silver-white face mask with zero red marks, and reserved `#CD2449` kept strictly on the nocked arrow tip.
- Bestiary entry: They stare straight into the desert noon until their eyes burn clear of pity, then spend the rest of their lives loosing gilded arrows at anyone casting a shadow. Break their stance early before three lines cross your saddle at once.

#### 41. Cinder Scarab
- Land: Scorched Wastes | Behaviour: Sapper | Size: 1x | Stats: Light health, Heavy damage, Run speed | First met: Level 3
- Look (MEASURED, `EN16-5`): Domed jet-black scorched beetle whose thick carapace is split by blazing molten-orange fissures venting trails of dark smoke.
- Attack on this body: Wind-up tucks its legs under its shell as the molten cracks flare blinding bright and a crimson Landing ring snaps inward around it (Lit Fuse per `ENEMIES-behaviours.md`, 1.05 s tell, `HeavyTellFloor` 0.80 s). Strike shatters its shell in a superheated cinder blast that sears both the knight and surrounding monsters. Recovery does not exist; a lit blast sears both rider and nearby monsters, while killing it early triggers Dead Fuse, detonating on nearby enemies only to chain through Skitterer packs.
- Land twist: None (per `ENEMIES-behaviours.md`, `Lit Fuse` leaves no lingering pool or after-damage).
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN82-5`): Bleached chalk-white ash-crust upper shell ringed by a pitch-black scorched lower rim and legs (value flip from jet-black shell), one added crown of jagged black-iron dorsal vents, and stark white-hot fissure seams.
- Bestiary entry: Bred inside sunken braziers beneath the sun temples, these beetles swallow coal dust until their shells crack open from the heat. One arrow into a pack of Cinder Scarabs saves an entire lance charge.

#### 42. Dune Scorpion
- Land: Scorched Wastes | Behaviour: Telegraphed Charger | Size: 1.4x | Stats: Medium health, Heavy damage, Walk gait (Ram uses card travel distance and time) | First met: Level 3
- Look (MEASURED, `EN17-1`): Armoured bronze-and-obsidian giant scorpion with heavy crushing front pincers and a towering curved segmented tail raised over its back, stinger poised forward.
- Attack on this body: Wind-up clamps both heavy pincers wide, lowers its venomous stinger toward the knight, and locks a narrow crimson Charge lane across the sand (Ram per `ENEMIES-behaviours.md`, 0.90 s tell, `HeavyTellFloor` 0.80 s). Strike darts straight down the locked lane across its authored Ram travel distance and time, thrusting pincers and curved tail forward together. Recovery digs its legs into the dune to brake, leaving its soft jointed flanks open while the tail recoils.
- Land twist: Sand Ridges (LA4 land rule, Level 3, per `ENEMIES-behaviours.md`): Ram can raise a warned, temporary ridge of packed sand crosswise at its strike endpoint, blocking riding, grounded Rams, and bolts for about 2 s with no damage, forced motion, or closed exits.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN83-1`): Stark chalk-white calcified dorsal carapace plates and upper tail arch framed inside a bold pitch-black outer shell rim, pincers, and legs (broad dorsal pale block on `EN83-1` against bright `LA4` sand).
- Bestiary entry: Old desert guides say you can outrun a scorpion only if you step sideways the moment its tail dips below its eyes. Ride straight back and its pincers will catch your stirrups before your horse finds solid footing.

#### 43. Sand Wraith
- Land: Scorched Wastes | Behaviour: Splitter | Size: 1x | Stats: Medium health, Graze damage, Walk speed | First met: Level 5
- Look (MEASURED, `EN17-2`): Floating dark-indigo hooded spectre with pinprick white eyes, its lower cloak dissolving into a spinning funnel of pale sand, gripping a curved bone-and-brass khopesh sickle. Picture wins over text: wields a curved khopesh sickle.
- Attack on this body: Wind-up spins its sand-funnel tail fast and draws the curved khopesh wide across its chest. Strike slashes horizontally as it glides past inside a 0.80 L by 0.62 L stationary Clamp box (Shell Snap per `ENEMIES-behaviours.md`, 0.75 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3; elite 1.00 L by 0.80 L, 0.90 s, Hit, keeping its crimson Clamp box mark with two bright inner seams pinching inward); when slain, its cloak bursts into swirling grit that reforms via neutral broken spawn circles into 2 smaller Dust Shade children (Split per `ENEMIES-behaviours.md`: Fodder health, Walk speed, touch-only Graze after 0.50 s grace, no independent experience or loot). Recovery does not exist after splitting.
- Land twist: None beyond its Split brood.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN83-2`): Stark chalk-white inner burial shroud bordered by a heavy pitch-black outer cloak edge and dark soot-ash vortex tail (value flip from dark indigo against bright sand), one added spiked black-iron funerary collar, and a dark-rimmed pale bone khopesh.
- Bestiary entry: Cut a desert wind in two and you only have two winds blowing grit into your visor. Keep riding through the swirl when a Sand Wraith collapses, because its lesser shades strike before the dust settles.

#### 44. Mirage Priest
- Land: Scorched Wastes | Behaviour: Summoner | Size: 1x | Stats: Light health, Graze damage, Walk speed | First met: Level 4
- Look (MEASURED, `EN17-3`): Tall desert priest wearing a ridged cylindrical gold headdress and weathered turquoise-and-gold robes trailing sand mist, gripping a tall dark-crystal-topped staff, with small Sand Skitterers emerging beside his hem.
- Attack on this body: Wind-up raises the dark-crystal staff upright as shimmering broken sand rings spin around his boots (non-damaging summon cues). Strike strikes the butt of the staff into the dune to conjure three Sand Skitterers from the heat haze. Recovery glides back behind Sandstone Golems while his crystal recharges.
- Land twist: None.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Soot-black and bone-white banded robes with a dark iron headdress and pale gleaming crystal.
- Bestiary entry: Sun-bleached priests who forgot the names of their gods but never forgot how to call beetles out of an empty dune. Ride past the beetles and break the crystal staff, or the desert will never stop emptying its pockets.

#### 45. Desert Roc-Chick
- Land: Scorched Wastes | Behaviour: Flier | Size: 1x | Stats: Light health, Hit damage, Run speed | First met: Level 4
- Look (MEASURED, `EN17-4`): Scraggly white-and-brown vulture-like fledgling roc with a bare grey-pink neck, hooked yellow beak, dark-tipped flight feathers, and oversized clutching talons skimming in flight.
- Attack on this body: Wind-up banks sharply over the dunes and drops its oversized talons forward. Strike swoops low to rake the rider's shoulder and snap with its hooked beak into a warned 0.90 L radius crimson Landing ring (`Dive` per `ENEMIES-behaviours.md`, `FX6-6`, 0.95 s tell, Hit at touchdown only). Recovery pauses briefly on the sand before pumping its wings back over sandstone pillars and buried ruins.
- Land twist: Glides unimpeded over fallen obelisks, ruins, and sunken dune bowls.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Charcoal-black ragged feathers tipped in stark bone-white with a pale ivory hooked beak.
- Bestiary entry: Even barely fledged from the cliff eyries, a Roc-Chick stands taller than a mastiff and treats armoured riders like oversized desert tortoises. Be grateful their mothers nest too high to notice a single horseman.

#### 46. Dune Wyrmling
- Land: Scorched Wastes | Behaviour: Burrower | Size: 1x | Stats: Medium health, Hit damage, Walk speed above ground (Run speed underground) | First met: Level 6
- Look (MEASURED, `EN17-5`): Sleek teal-scaled desert drake-serpent with pale cream belly plates, spiked dorsal ridge, and two muscular clawed forelegs erupting upward out of golden sand. Picture wins over text: it is a forelegged teal-scaled drake-serpent, not a legless worm.
- Attack on this body: Wind-up snakes invisibly beneath the dunes behind a fast-moving ridge of displaced gold sand, then locks a lengthwise 1.90 L by 0.65 L crimson Fissure strip aligned along its sand ridge (Erupt per `ENEMIES-behaviours.md`, 0.95 s tell, Hit; tougher 2.20 L by 0.72 L; elite Double Break 2.40 L by 0.80 L then 1.90 L by 0.65 L crosswise, 1.10 s / 0.90 s). Strike rockets upward along the sand fissure, raking with both heavy foreclaws and snapping its horned jaws. Recovery arches back down into the sand after a brief exposed beat.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN83-5`): Stark bleached-bone upper scales and belly plates framed by pitch-black flank stripes and foreclaws (value flip from teal-midtone), one added twin-horned black-iron brow crest, and dark soot-edged dorsal spines.
- Bestiary entry: When a ridge of smooth sand begins racing upwind without a breeze, spur hard and never look down. Dune Wyrmlings hunt from underneath because horse hooves sound like dinner bells through warm grit.

### Named elites (Land 4)

How told apart at a glance (MEASURED, `EN24-1`, `EN24-2`): Both stand at 1.8x size with the elite rim, a thin steady gold line round the body with a dark line outside it (LR70, LR202), enter inside active waves, and drop a chest on death.

#### 47. Obsidian Scarab-Guard (Named Elite 1)
- Land: Scorched Wastes | Behaviour: Heavy + Charger | Size: 1.8x | Stats: Elite health, Heavy damage, Walk gait | First met: Level 1
- Look (MEASURED, `EN24-1`): Hulking quadruped blackened-obsidian and turquoise-inlaid rhinoceros-beetle construct armed with a single massive straight black horn-lance jutting forward from its brow. Picture wins over text: it has no hand-held shield; its thick domed obsidian carapace halves frontal damage directly.
- Attacks: Obsidian Lance-Charge and Horn-Toss Fissure (each able to raise an LA4 Sand Ridge); full eight-field attack cards, LR39 poses, and Level 6 Turnback Lance upgrade live in `ENEMIES-elites.md`.
- Land twist: Thick domed shell halves frontal blows and both horn strikes raise LA4 Sand Ridges; see `ENEMIES-elites.md`.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Burnished pitch-black obsidian inlaid with stark bone-white temple glyphs and pale gilded horn ridges.
- Bestiary entry: Forged from volcanic glass and temple bronze to stand watch outside royal crypts until the desert turns back to sea. Nothing stops its horn-charge head-on, so let it pass and strike the softer bronze joints behind its wing-cases.

#### 48. Sun-Priestess (Named Elite 2)
- Land: Scorched Wastes | Behaviour: War Banner + Skirmisher | Size: 1.8x | Stats: Elite health, Hit damage, Slow speed | First met: Level 2
- Look (MEASURED, `EN24-2`): Tall gold-crowned priestess in navy-blue and gilded robes holding a towering golden sunburst banner-staff trailed by blue ribbons in her right hand while conjuring a bright crimson orb in her left palm.
- Attacks: Solar Standard (planted ground buff zone) and Sunburst Split-Orb (slow orb pausing into a perpendicular T-split); full eight-field attack cards, LR39 poses, and Level 6 Four-Way Solar Cross upgrade live in `ENEMIES-elites.md`.
- Land twist: Plants a fixed ground banner zone while firing a mid-flight T-splitting solar orb; see `ENEMIES-elites.md`.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Soot-black royal robes stitched in pale bone-white trim with a dark iron-and-ivory sunburst standard.
- Bestiary entry: High cantor of the scorched shrines, she turns stray raiders into fanatics simply by lifting her gilded sunburst against the sky. Ride straight through the sand to topple her banner before her splitting solar orb pins you down.

---

## Land 5: Frostpeak Pass (LA5)

Land rule (LR42, full cards in `ENEMIES-behaviours.md`): Shatter Shards. Taught L1 Snow Stalker, L2 Rime Javelineer, L3 Shatter Wisp: Cut-in endpoint, bolt endpoint, and Lit Fuse centre can launch three separately warned outward Graze ice shard lanes (Dead Fuse launches no shards).

What this land asks of the rider: Read outward Shatter Shards flying off endpoints while breaking Runecarver totems, sidestepping Glacial Rams, and crossing Ice Burrower fissures.

Early giant bosses (2.5x, to be drawn): Giant Frost Draugr (Swarmer), Giant Snow Stalker (Pack Flanker), Giant Glacial Ram (Telegraphed Charger).

### Regular enemies (Land 5)

#### 49. Frost Draugr
- Land: Frostpeak Pass | Behaviour: Swarmer | Size: 1x | Stats: Fodder health, Graze damage, Walk speed | First met: Level 1
- Look (MEASURED, `EN18-1`): Blue-skinned frostbitten corpse warrior wearing a dented rusted iron nasal-helm and ragged winter hides, gripping a notched ice-crusted iron broadsword.
- Attack on this body: Wind-up raises the heavy ice-crusted broadsword stiffly past his shoulder. Strike hacks downward in a brittle, rigid sword chop across a 0.75 L Cone (Hook per `ENEMIES-behaviours.md`, 0.70 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery wrenches his frozen elbow back into guard before shuffling onward.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN84-1`): Stark chalk-white rime-bleached cuirass and skull-helm framed by pitch-black outer wolf-hide cloak and boots (value flip from dark blue-brown), one added spiked black-iron shoulder pauldron, and a soot-blackened broadsword.
- Bestiary entry: Soldiers who marched over Frostpeak Pass without winter rations still keep their watch, their fingers frozen permanently round their hilts. Their blades are notched and rusted, yet they never tire and never feel the cold.

#### 50. Snow Stalker
- Land: Frostpeak Pass | Behaviour: Pack Flanker | Size: 1x | Stats: Light health, Hit damage on cut-in (Graze on body touch), Run speed | First met: Level 1
- Look (MEASURED, `EN18-2`): Lean mottled ash-grey mountain wolf with a pale shaggy shoulder ruff, narrow muzzle, and pale amber eyes crouched in an angled flanking sprint.
- Attack on this body: Wind-up drops low against the snowbank and accelerates outside the rider's forward arc. Strike cuts sharply inward with a fast hamstring snap along a 1.50 L by 0.52 L lane (Cut-in per `ENEMIES-behaviours.md`, 0.72 s tell, Hit; body touch Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery kicks up a spray of powder as it curves wide to stalk the next turn.
- Land twist: Shatter Shards (LA5 land rule, Level 1, per `ENEMIES-behaviours.md`): Cut-in endpoint can launch three separately warned outward Graze ice shard lanes.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Pitch-black crag-wolf fur with stark frost-white shoulder mane and pale ivory fangs.
- Bestiary entry: Grey as winter scree and twice as silent, Snow Stalkers herd stray horses toward sheer drops before ever drawing blood. Keep your head turning whenever the pass narrows, because they always attack from the uphill side.

#### 51. Icebound Huskarl
- Land: Frostpeak Pass | Behaviour: Heavy Shieldbearer | Size: 1.4x | Stats: Heavy health, Hit damage, Slow speed | First met: Level 2
- Look (MEASURED, `EN18-3`): Broad-shouldered bearded northman in a domed iron helm and heavy wolf-fur cloak, carrying a frost-rimmed round timber shield in his left hand, a spiked iron flanged mace in his right, and a bearded battleaxe strapped across his back. Picture wins over text: fights with a spiked mace and frost-rimmed round shield, with a backup axe on his back.
- Attack on this body: Wind-up braces his frost-rimmed round shield tight across his chest while his spiked iron mace hangs low beside his furred hip. Strike drives the broad round shield face straight forward across a 0.90 L Cone (Shield Shove per `ENEMIES-behaviours.md`, 0.85 s tell, Hit; mace arm stays hanging low; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3) while his 100-degree frontal guard halves direct frontal hits until his 0.55 s unguarded recovery. Recovery pulls the shield upright and marches steadily forward.
- Land twist: None.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Soot-black fur mantle with stark bone-white edging, charred black shield timber, and blackened spiked steel.
- Bestiary entry: Sworn bodyguards of long-dead jarls who still answer horns blown on the mountain wind. Frontal lances glance off their ice-rimmed timber shields, so wheel round their flanks and strike before they turn.

#### 52. Rime Javelineer
- Land: Frostpeak Pass | Behaviour: Skirmisher | Size: 1x | Stats: Light health, Hit damage, Walk speed | First met: Level 2
- Look (MEASURED, `EN18-4`): Fur-clad mountain hunter wearing a slatted iron snow-visor blindfold over his eyes, rearing back to hurl a long wooden javelin tipped with a bright crimson-crystal spearhead. Picture wins over text: wears a slatted snow-visor and hurls a crimson-tipped ice javelin.
- Attack on this body: Wind-up leans back on his rear boot and levels the long javelin past his ear (regular 0.6 s floor; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 4). Strike whips the crystal-tipped javelin straight along the locked aim, seen in flight with its dark edge and ground shadow (LR467 (1) point 4). Recovery draws a fresh shaft from his fur back-quiver while edging backward from approaching hooves.
- Land twist: Shatter Shards (LA5 land rule, Level 2, per `ENEMIES-behaviours.md`): javelin bolt endpoint can launch three separately warned outward Graze ice shard lanes.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN84-4`): Dark charcoal wolfskin coat with stark bone-white fur trim, blackened iron snow-visor, and pale frosted wooden shaft (coat kept from `EN84-4`), with reserved `#CD2449` danger colour restored strictly on the raised javelin head.
- Bestiary entry: Slatted iron visors save them from snow-blindness and give them a hunter's cold patience on the ridge. A single step off their sightline turns a killing throw into wasted firewood.

#### 53. Shatter Wisp
- Land: Frostpeak Pass | Behaviour: Sapper | Size: 1x | Stats: Light health, Heavy damage, Run speed | First met: Level 3
- Look (MEASURED, `EN18-5`): Hovering dark-iron-banded stone core bristling with jagged pale-cyan ice spikes like a floating frost naval mine. Picture wins over text (Wisp sounds ghostly, but `EN18-5` is unmistakably a hovering spiky iron-and-ice frost mine).
- Attack on this body: Wind-up spins faster in mid-air as its iron bands groan and a crimson Landing ring closes tight beneath it (Lit Fuse per `ENEMIES-behaviours.md`, 1.05 s tell, `HeavyTellFloor` 0.80 s). Strike shatters violently outward in a storm of razor ice shards that deal Heavy damage to both the rider and nearby mountain foes. Recovery does not exist; a lit burst hits both rider and nearby foes, while killing it early triggers Dead Fuse, shattering against nearby enemies only.
- Land twist: Shatter Shards (LA5 land rule, Level 3, per `ENEMIES-behaviours.md`): Lit Fuse centre can launch three separately warned outward Graze ice shard lanes; killing it early via Dead Fuse launches no shards.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Blackened iron bands with stark bone-white crystal spikes and a cold white-glowing core.
- Bestiary entry: Dwarven mine-wardens once hung iron frost-globes across mountain narrows to stop avalanches, though the pass eventually taught the globes how to hunt instead. Break one while a pack of Draugr clusters under its shadow.

#### 54. Glacial Ram
- Land: Frostpeak Pass | Behaviour: Telegraphed Charger | Size: 1.4x | Stats: Medium health, Heavy damage, Walk gait (Ram uses card travel distance and time) | First met: Level 3
- Look (MEASURED, `EN19-1`): Huge shaggy dark-brown mountain war-ram bristling with pale ice-crystal dorsal spikes and massive coiled horns bound in riveted iron bands.
- Attack on this body: Wind-up paws the snow twice, drops its iron-bound curled horns low, and projects a wide crimson Charge lane down the pass (Ram per `ENEMIES-behaviours.md`, 0.90 s tell, `HeavyTellFloor` 0.80 s). Strike rockets straight along the locked lane across its authored Ram travel distance and time, scattering snowdrifts and smashing anything in its path. Recovery skids across the ice with horns tossing high, exposing its flank for a clean counter-pass.
- Land twist: None.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Pitch-black shaggy winter fleece with stark bone-white frosted horns and pale ice dorsal spines.
- Bestiary entry: Mountain shepherds stopped trying to pen Glacial Rams after a single buck knocked down three stone byres in one morning. Step wide the moment its hoof scrapes the crust, and it will carry itself straight past your stirrups.

#### 55. Frost Revenant
- Land: Frostpeak Pass | Behaviour: Splitter | Size: 1x | Stats: Medium health, Graze damage, Walk speed | First met: Level 5
- Look (MEASURED, `EN19-2`): Iron-crowned skeletal wraith wrapped in a tattered midnight cloak with glowing cyan ribs and a swirling frost-mist tail, gripping a long jagged ice greatsword. Picture wins over text: fights with a long jagged ice greatsword.
- Attack on this body: Wind-up sweeps the jagged ice greatsword wide above its iron crown. Strike swings in a cold horizontal slash inside a 0.80 L by 0.62 L stationary Clamp box (Shell Snap per `ENEMIES-behaviours.md`, 0.75 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3; elite 1.00 L by 0.80 L, 0.90 s, Hit, keeping its crimson Clamp box mark with two bright inner seams pinching inward); upon death, its frozen frame shatters cleanly via neutral broken spawn circles into 2 Rime Shard children (Split per `ENEMIES-behaviours.md`: Fodder health, Walk speed, touch-only Graze after 0.50 s grace, no independent experience or loot). Recovery does not exist after splitting.
- Land twist: None beyond its Split brood.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN85-2`): Stark chalk-white burial tabard and rib-plate framed by a bold pitch-black outer shroud hem (value flip from dark midnight cloak), one added tall spiked black-iron crown, and a soot-black obsidian greatsword.
- Bestiary entry: Old oaths sworn in the pass freeze harder than river ice, keeping these crowned dead walking long after their clans vanished. Stay at a canter when the greatsword shatters, because its splintered halves move twice as fast.

#### 56. Runecarver
- Land: Frostpeak Pass | Behaviour: War Banner | Size: 1x | Stats: Medium health, Graze damage, Slow speed | First met: Level 4
- Look (MEASURED, `EN19-3`): Stocky bearded northman in an antlered hide hood carrying a heavy stone-carver's mallet in his right hand and lugging a tall ice-crusted carved rune-pillar glowing cold blue in his left. Picture wins over text: carries a carved glowing rune-totem pillar and stone mallet.
- Attack on this body: Wind-up plants the rune-pillar upright into the snow and strikes its carved face with his iron mallet (no red ground mark; casts a crisp ice-blue non-danger broken rune ring around buffed allies). Strike rings out a resonant mountain chime that hardens and speeds nearby Draugr and Huskarls. Recovery shoulders the heavy pillar and backs behind shield lines.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN85-3`): Stark bleached-white polar-hide coat edged in pitch-black fur borders (value flip from dark brown hides), one added wide black-iron antler rack on the hood, and a pitch-black basalt rune-pillar etched with stark white runes.
- Bestiary entry: Every mallet blow against his rune-pillar puts fresh iron into the frozen dead around him. Ride past the front shields and break the carver's stone before the whole ridge wakes up.

#### 57. Crag Wyvern
- Land: Frostpeak Pass | Behaviour: Flier | Size: 1x | Stats: Light health, Hit damage, Run speed | First met: Level 4
- Look (MEASURED, `EN19-4`): Slate-scaled horned mountain wyvern with warm russet-orange leathery wing membranes, frost-crusted spine ridges, and an ice-tipped tail swooping low with gaping jaws.
- Attack on this body: Wind-up flares its russet wings to stall above the pass and dips its horned snout toward the rider. Strike dives in a swift biting swoop into a warned 0.90 L radius crimson Landing ring (`Dive` per `ENEMIES-behaviours.md`, `FX6-6`, 0.95 s tell, Hit at touchdown only). Recovery pauses briefly on the snow before beating back up over boulders and frozen crags.
- Land twist: Flies freely over ice ridges, crevasses, and fallen pine trunks.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Soot-black slate scales with pale bone-white wing membranes and stark ivory tail spikes.
- Bestiary entry: Smaller than true dragons yet meaner by half, Crag Wyverns nest under glacial overhangs where no archer can reach them. Watch the snow for a gliding wing shadow before their teeth find your shoulder.

#### 58. Ice Burrower
- Land: Frostpeak Pass | Behaviour: Burrower | Size: 1x | Stats: Medium health, Hit damage, Walk speed above ground (Run speed underground) | First met: Level 6
- Look (MEASURED, `EN19-5`): Thick segmented dark-iron-plated frost worm bristling with jagged cyan ice dorsal spines and a circular lamprey maw ringed with pale teeth bursting upward through cracked ice slabs.
- Attack on this body: Wind-up bores unseen under the snowpack behind a splintering line of jagged frost shards, then locks a lengthwise 1.90 L by 0.65 L crimson Fissure strip aligned along its cracked ice trace (Erupt per `ENEMIES-behaviours.md`, 0.95 s tell, Hit; tougher 2.20 L by 0.72 L; elite Double Break 2.40 L by 0.80 L then 1.90 L by 0.65 L crosswise, 1.10 s / 0.90 s). Strike bursts upward along the ice fissure in a shower of broken crust, snapping its circular maw wide. Recovery thrashes above the snow for a beat before diving back under the crust.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN85-5`): Stark bleached-bone dorsal shell segments bordered by pitch-black iron under-rings locked to `EN19-5`'s exact coil pose (value flip without pose drift), one added collar of long black-iron jaw spikes, and stark white-rimmed teeth.
- Bestiary entry: When frost cracks like pistol shot beneath your horse's shoes, do not wait to see whether it is thin ice or an Ice Burrower. They chew straight through granite shelves and consider plate steel a crunchy crust.

### Named elites (Land 5)

How told apart at a glance (MEASURED, `EN25-1`, `EN25-2`): Both stand at 1.8x size with the elite rim, a thin steady gold line round the body with a dark line outside it (LR70, LR202), enter inside active waves, and drop a chest on death.

#### 59. Frost Giant Jarl (Named Elite 1)
- Land: Frostpeak Pass | Behaviour: Heavy + Shockwave | Size: 1.8x | Stats: Elite health, Heavy damage, Slow speed | First met: Level 1
- Look (MEASURED, `EN25-1`): Towering blue-skinned crowned frost giant draped in a massive wolf-fur mantle, gripping a colossal double-headed iron battleaxe high overhead with both hands.
- Attacks: Glacial Cleave (expanding Shockwave plus sequential elite-only Jarl Frost-Splinters) and Frost-Wake Drag; full eight-field attack cards, LR39 poses, and Level 6 Five Frost-Splinters upgrade live in `ENEMIES-elites.md`.
- Land twist: Shockwave slams crack open brief frost-crusted snow beneath him.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Charcoal-black wolf mantle trimmed with bone-white fur, blackened iron crown, and pale frosted steel axe heads.
- Bestiary entry: He ruled three valleys before the endless winter swallowed them, and he still settles every dispute with both hands on the same giant axe. Ride wide the instant the blade rises past his crown, because the snow itself breaks when it lands.

#### 60. Blizzard Caller (Named Elite 2)
- Land: Frostpeak Pass | Behaviour: Summoner + Skirmisher | Size: 1.8x | Stats: Elite health, Hit damage, Slow speed | First met: Level 2
- Look (MEASURED, `EN25-2`): Pale-skinned hooded frost sorceress in dark-blue furred robes clutching a glowing frost-orb staff in her right hand, unleashing a sweeping fan of crimson crystal shards from her left hand while two pale frost-crawlers crouch beside her hem. Picture wins over text: launches a broad fan of crimson crystal shards directly from her left palm alongside crouching frost-thralls.
- Attacks: Crystal Hail Fan (5-ray 180-degree spread at 45-degree gaps, LR471 (13) point 1) and Drift Summon; full eight-field attack cards, LR39 poses, and Level 6 Staggered Twin-Wave upgrade live in `ENEMIES-elites.md`.
- Land twist: None beyond her wide shard fan.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Pitch-black furred vestments edged in stark bone-white embroidery with a pale silver orb-staff.
- Bestiary entry: Mountaineers tell stories of a pale woman who walks barefoot in whiteouts and calls frozen dead out of snowbanks with a whisper. Ride through the gaps in her crimson crystal fan and cut the storm off at its throat.

---

## Land 6: Ashen Citadel (LA6)

Land rule (LR42, full cards in `ENEMIES-behaviours.md`): Cinder Fall. Taught L1 Hellhound, L2 Obsidian Knight, L3 Iron Juggernaut: lethal hits on these three can warn a small fixed crimson Landing ring at their fall point before pulsing Graze once (ordinary death art never hurts without the ring).

What this land asks of the rider: Never linger over Cinder Fall kill spots while juggling heavy chargers, magma imps, chest-splitting husks, summoners, and banners with no Plunderer breather.

Early giant bosses (2.5x, to be drawn): Giant Ash Thrall (Swarmer), Giant Hellhound (Pack Flanker), Giant Iron Juggernaut (Telegraphed Charger).

### Regular enemies (Land 6)

#### 61. Ash Thrall
- Land: Ashen Citadel | Behaviour: Swarmer | Size: 1x | Stats: Fodder health, Graze damage, Walk speed | First met: Level 1
- Look (MEASURED, `EN20-1`): Charred skull-faced undead foot soldier wearing a rusted kettle helm and ash-pale tattered tunic, gripping a notched curved iron cleaver-blade. Picture wins over text: carries a notched curved cleaver-blade.
- Attack on this body: Wind-up draws the notched cleaver low across his charred ribs. Strike swings upward in a ragged chopping arc across a 0.75 L Cone (Hook per `ENEMIES-behaviours.md`, 0.70 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery stumbles half a step in a puff of grey ash before marching on.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN86-1`): Bleached calcified bone-white kettle helm, pale ash-white tunic, and pale rib-plates (pale value flip so it pops off dark `LA6` stone), one added spiked iron-and-bone back rack, and soot-black limb joints with a dark iron cleaver.
- Bestiary entry: When the citadel's outer wall burned, its defenders simply kept marching after their flesh turned to cinders. They weigh half as much as living soldiers and twice as many spill out of every breach.

#### 62. Hellhound
- Land: Ashen Citadel | Behaviour: Pack Flanker | Size: 1x | Stats: Light health, Hit damage on cut-in (Graze on body touch), Run speed | First met: Level 1
- Look (MEASURED, `EN20-2`): Sleek cracked-basalt black hound veined with glowing molten-orange lava cracks along its flanks and topped by a jagged ridge of pale bone-ash dorsal spines.
- Attack on this body: Wind-up flattens its glowing basalt ribs low and sprints outside the rider's turn arc. Strike darts inward with a searing jaw-snap along a 1.50 L by 0.52 L lane (Cut-in per `ENEMIES-behaviours.md`, 0.72 s tell, Hit; body touch Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery skids across the ash flagstones, kicking up pale sparks as it peels wide again.
- Land twist: Cinder Fall (LA6 land rule, Level 1, per `ENEMIES-behaviours.md`): a lethal hit can warn a small fixed crimson Landing ring at its fall point before emitting one Graze ember pulse (no harm from ordinary death art).
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN86-2`): Pale bleached pumice-ivory hide plates across flanks and shoulders (pale value flip from black basalt), one added spiked blackened-iron siege collar at the throat, and stark bone-white dorsal spines over dark soot-charred fissures.
- Bestiary entry: Raised on forge slag and kennel ash, these hounds leave glowing pawprints on cold stone. They flank in silent pairs to force a horse straight into the path of an Iron Juggernaut.

#### 63. Obsidian Knight
- Land: Ashen Citadel | Behaviour: Heavy Shieldbearer | Size: 1.4x | Stats: Heavy health, Hit damage, Slow speed | First met: Level 2
- Look (MEASURED, `EN20-3`): Bulky black-plate knight in a barred-visor helm laced with glowing molten-orange seam cracks, gripping a heavy square-headed iron warhammer in his right hand and a cracked lava-veined obsidian tower shield in his left. Picture wins over text: wields a heavy square warhammer and lava-veined obsidian tower shield.
- Attack on this body: Wind-up braces the cracked obsidian tower shield tight against his chest while his square warhammer hangs low beside his right hip. Strike lunges the broad obsidian shield face straight forward across a 0.90 L Cone (Shield Shove per `ENEMIES-behaviours.md`, 0.85 s tell, Hit; warhammer arm stays hanging low; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3) while his 100-degree frontal guard halves direct frontal hits until his 0.55 s unguarded recovery. Recovery braces his shield edge back toward the mount before advancing.
- Land twist: Cinder Fall (LA6 land rule, Level 2, per `ENEMIES-behaviours.md`): a lethal hit can warn a small fixed crimson Landing ring at its fall point before emitting one Graze ember pulse (no harm from ordinary death art).
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN86-3`): Stark white-washed kiln-ash ceramic plate armour etched with soot-black seam cracks (pale armour value flip on `EN86-3`), paired with his white-rimmed cracked black obsidian tower shield and blackened iron warhammer.
- Bestiary entry: Forged inside the citadel's inner kilns and sealed shut while the steel still glowed red. Strike their lava-veined shield head-on and you only wake the heat; ride behind their heavy boots instead.

#### 64. Cinder Acolyte
- Land: Ashen Citadel | Behaviour: Skirmisher | Size: 1x | Stats: Light health, Hit damage, Walk speed | First met: Level 2
- Look (MEASURED, `EN20-4`): Hooded ash-grey cultist wearing a barred iron grate-mask, holding a caged-ember ring staff in his right hand while hurling a blazing crimson fire orb from his raised left palm.
- Attack on this body: Wind-up raises the ember-caged staff steady and pulls his left palm back (regular 0.6 s floor; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 4). Strike slings a fast danger-coloured cinder bolt straight along the locked aim, seen in flight with its dark edge and ground shadow (LR467 (1) point 4). Recovery lowers his palm and backs away from closing hooves.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN86-4`): Stark bleached ash-ivory hooded robes edged with soot-black hem trim (pale value flip so it clears dark `LA6` stone), one added tall spiked iron-and-bone shoulder cowl-arch, pale silver grate-mask, and reserved `#CD2449` restored strictly on the raised left-hand fire orb.
- Bestiary entry: They weld iron grates over their own faces so they never blink away from the citadel's furnaces. Step off their aim line and break their stance before they volley in chorus.

#### 65. Magma Imp
- Land: Ashen Citadel | Behaviour: Sapper | Size: 1x | Stats: Light health, Heavy damage, Run speed | First met: Level 3
- Look (MEASURED, `EN20-5`): Horned charcoal goblinoid imp with a glowing molten furnace-belly strapped shut by riveted iron bands and a smoking iron boiler-tank strapped to its back. Picture wins over text: carries an iron-strapped furnace belly and smoking back boiler.
- Attack on this body: Wind-up clutches its swollen furnace-belly as the back boiler belches bright sparks and a crimson Landing ring snaps inward around its feet (Lit Fuse per `ENEMIES-behaviours.md`, 1.05 s tell, `HeavyTellFloor` 0.80 s). Strike blows its boiler apart in a fiery shock blast that hurts both the knight and surrounding citadel troops. Recovery does not exist; a lit boiler blast hits both rider and nearby troops, while killing it early triggers Dead Fuse, detonating on nearby enemies only.
- Land twist: None (per `ENEMIES-behaviours.md`, `Lit Fuse` leaves no lingering pool or after-damage).
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN86-5`): Bleached white-ash hide and pale calcified boiler shell strapped in soot-black iron bands (pale value flip from dark charcoal), one added pair of tall twin bone-white chimney horns on the boiler, and blinding white-hot belly grates.
- Bestiary entry: Half forge-gremlin, half walking furnace, and completely thrilled whenever its boiler pressure climbs past safe limits. Clip one at lance length while it jogs beside Obsidian Knights and watch the plate buckle.

#### 66. Iron Juggernaut
- Land: Ashen Citadel | Behaviour: Telegraphed Charger | Size: 1.4x | Stats: Medium health, Heavy damage, Walk gait (Ram uses card travel distance and time) | First met: Level 3
- Look (MEASURED, `EN21-1`): Hulking hunched brute wearing a massive barred iron furnace-grate wedge helm glowing molten orange inside, oversized riveted iron gauntlets, and heavy chained loin-plates, charging bare-fisted. Picture wins over text: wears a glowing furnace-grate wedge helm and massive iron gauntlets rather than wielding a separate weapon.
- Attack on this body: Wind-up slams both heavy gauntlets together, drops his glowing furnace-grate helm low, and locks a wide crimson Charge lane across the flagstones (Ram per `ENEMIES-behaviours.md`, 0.90 s tell, `HeavyTellFloor` 0.80 s). Strike thunders straight down the locked lane across its authored Ram travel distance and time, slamming everything in its track. Recovery skids hard on iron boots, sparks flying as he heaves his heavy helm upright.
- Land twist: Cinder Fall (LA6 land rule, Level 3, per `ENEMIES-behaviours.md`): a lethal hit can warn a small fixed crimson Landing ring at its fall point before emitting one Graze ember pulse (no harm from ordinary death art).
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN87-1`): Pale white-washed kiln-ceramic plate armour and gauntlets riveted with soot-black iron trims (pale value flip from dark furnace steel), one added row of tall bone-white dorsal furnace-stacks above the shoulders, and a white-hot visor grate.
- Bestiary entry: Built like a walking siege engine with an entire brazier bolted inside his helmet to keep his blood boiling. Give him a wide berth the moment his gauntlets clash, then strike his back while he fights his own weight to turn.

#### 67. Ember Husk
- Land: Ashen Citadel | Behaviour: Splitter | Size: 1.4x | Stats: Medium health, Graze damage, Walk speed | First met: Level 5
- Look (MEASURED, `EN21-2`): Towering cracked-ash golem split wide down the chest by a glowing magma fissure with two pale charred Ash Thrall torsos visibly clawing out from inside its ribcage. Picture wins over text: visibly carries two emerging Ash Thralls inside its cracked chest.
- Attack on this body: Wind-up heaves both cracked-stone arms upward as the glowing fissure widens. Strike slams heavily downward inside a 0.80 L by 0.62 L stationary Clamp box (Shell Snap per `ENEMIES-behaviours.md`, 0.75 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3; elite 1.00 L by 0.80 L, 0.90 s, Hit, keeping its crimson Clamp box mark with two bright inner seams pinching inward); upon death, its molten chest breaks completely open and spills 2 Ash Thrall brood children via neutral broken spawn circles (Split per `ENEMIES-behaviours.md`: Fodder health, Walk speed, touch-only Graze after 0.50 s grace, no independent experience or loot). Recovery does not exist after splitting.
- Land twist: None beyond its Split brood.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Jet-black volcanic basalt crust with stark bone-white ash cracks and bright pale-gold interior magma.
- Bestiary entry: When the citadel ran short of siege shells, its smiths packed fallen soldiers into molten slag and sent them walking toward the gates. Break the crust on the move, because whatever climbs out is already swinging.

#### 68. Dread Herald
- Land: Ashen Citadel | Behaviour: Summoner | Size: 1x | Stats: Light health, Graze damage, Walk speed | First met: Level 6
- Look (MEASURED, `EN21-3`): Horned skull-masked cultist in ash-white tattered robes wearing a curved iron halo-brazier of burning coals mounted behind his head, wielding a tall three-pronged ember-tipped iron staff. Picture wins over text: wears a coal-burning iron halo-brazier and wields a three-pronged ember staff.
- Attack on this body: Wind-up thrusts the three-pronged iron staff skyward as his back halo-brazier flares bright, casting faint broken summoning ash circles nearby (non-damaging summon cues). Strike strikes the prongs down to call three Ash Thralls up through the cinder crust. Recovery retreats steadily behind armoured knights.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN87-3`): Stark chalk-white horned skull hood, glowing white-hot back halo-brazier, and broad bleached bone shoulder mantle over soot-black lower tattered vestments (two-tone upper-pale / lower-black split on `EN87-3` clearing dark `LA6` basalt).
- Bestiary entry: He carries a whole hearthfire behind his neck so his dead can find him through the thickest smoke. Cut down the Dread Herald first, or every foot soldier you bury climbs straight back out of the ash.

#### 69. Banner of Ruin
- Land: Ashen Citadel | Behaviour: War Banner | Size: 1x | Stats: Medium health, Graze damage, Slow speed | First met: Level 4
- Look (MEASURED, `EN21-4`): Kettle-helmed charred knight in scorched iron plate hoisting a tall iron-caged fire-brazier pole hung with a long tattered ash-and-blood war standard two-handed. Picture wins over text: banner pole is crowned with an iron fire-brazier.
- Attack on this body: Wind-up plants the brazier-topped pole firmly into the flagstones and shakes the burning embers aloft (no red ground mark; casts a warm ember-gold non-danger broken aura ring around allies). Strike drives a fierce surge of speed and toughness into every citadel soldier within range. Recovery lifts the heavy pole and stays tightly behind Obsidian Knights.
- Land twist: None.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Pitch-black scorched plate and charcoal standard bordered with stark bone-white frayed trim.
- Bestiary entry: Citadel discipline is simple: as long as the brazier-banner burns upright, no soldier is allowed to lie down and die. Snap the pole early and the whole phalanx loses its steel.

#### 70. Ash Drake
- Land: Ashen Citadel | Behaviour: Flier | Size: 1x | Stats: Light health, Hit damage, Run speed | First met: Level 4
- Look (MEASURED, `EN21-5`): Charred grey-and-bone-plated winged drake with ragged charcoal bat-wings, ridged back spines, and hot smoke curling from glowing orange jaws.
- Attack on this body: Wind-up banks sharply through the rising citadel smoke and tucks its ragged wings for a shallow dive. Strike swoops low to snap its glowing jaws across the rider's flank into a warned 0.90 L radius crimson Landing ring (`Dive` per `ENEMIES-behaviours.md`, `FX6-6`, 0.95 s tell, Hit at touchdown only). Recovery pauses briefly on the ash before climbing back above broken battlements and lava cracks.
- Land twist: Glides unimpeded over molten fissures, ruined walls, and iron braziers.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN87-5`): Bleached chalk-white ash hide paired with soot-black charred wing membranes locked strictly to `EN21-5`'s exact wing and neck pose (full tonal swap from `EN21-5`'s dark hide and pale wings), one added hooked bone-white tail-mace, and white-hot jaws.
- Bestiary entry: Hatched in the soot-choked chimneys of the outer keep, Ash Drakes treat molten iron like warm nesting straw. Neither walls nor fire trenches turn them aside, so keep your spear angled high when smoke thickens overhead.

### Named elites (Land 6)

How told apart at a glance (MEASURED, `EN26-1` take 2, `EN26-2` take 2): Both stand at 1.8x size with the elite rim, a thin steady gold line round the body with a dark line outside it (LR70, LR202), enter inside active waves, and drop a chest on death.

#### 71. Dread Champion (Named Elite 1)
- Land: Ashen Citadel | Behaviour: Heavy + Charger | Size: 1.8x | Stats: Elite health, Heavy damage, Run gait | First met: Level 1
- Look (MEASURED, `EN26-1` take 2): Towering dark-plate knight with a sweeping white-plumed visor helm and tattered charcoal cloak, dual-wielding two glowing magma-edged longswords (helmet updated cleanly in take 2). Picture wins over text: fights with dual glowing magma-edged longswords and no shield.
- Attacks: Twin-Blade Rush (shieldless) and X-Cleave Finish (twin-sided butterfly Cones with a safe rear heel pocket); full eight-field attack cards, LR39 poses, and Level 6 elite-only Ashen Finality upgrade live in `ENEMIES-elites.md`.
- Land twist: None beyond his twin-blade combo.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Pitch-black mirror-steel plate, stark bone-white plume and cape edging, and blinding white-hot blade edges.
- Bestiary entry: He threw away his shield the day he realised a second red-hot sword ended arguments twice as fast. Let his twin-blade rush pass clean by your flank, then punish him while the heavy steel swings wide.

#### 72. Brimstone Warlock (Named Elite 2)
- Land: Ashen Citadel | Behaviour: Summoner + Skirmisher | Size: 1.8x | Stats: Elite health, Hit damage, Slow speed | First met: Level 2
- Look (MEASURED, `EN26-2` take 2): Hovering iron-crowned skeletal lich in tattered white-and-black robes gripping a tall spiked iron sceptre in his right hand while three blazing crimson orbs orbit his raised left palm. Picture wins over text: hovers above ground with three orbiting crimson orbs and a spiked iron sceptre.
- Attacks: Tri-Orb Barrage (three sequential re-aimed orbs) and Cinder Muster; full eight-field attack cards, LR39 poses, and Level 6 Orb 3 Cinder Burst upgrade live in `ENEMIES-elites.md`.
- Land twist: Hovers slightly above low floor embers.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Jet-black tattered shroud with bone-white skull crown and pale silver sceptre spikes.
- Bestiary entry: Once court astrologer to the Ashen Monarch, he burned off everything soft and kept only the crown, the sceptre, and three orbiting stars of malice. Dodge the first two bolts only to meet the third if you turn too soon.

---

## Land 7: Gloaming Glade (LA7, new, drawn in Round 5)

Ground read check (MEASURED, `references/drafts/round-4/Rouge lite Game - Round 4 LA7 - 1672x1033.jpg`): Cool teal-green moss clearing with grey stepping-stone trails, silver-barked birch roots, cobalt and white bluebells, pale-gold-glowing teal toadstools, three grey spiral-carved standing stones, a white-blossom vine arch, a teal lily pool with white lotuses, and warm amber fireflies. Every enemy below avoids the teal-green floor colour, avoids the reserved crimson danger colour and pink, and reads against cool moss using dark iron-brown, blackened bronze, deep plum-charcoal, rust-ochre, and stark ivory-bone silhouettes.

Land rule (LR42, LR55, full cards in `ENEMIES-behaviours.md`): Fae Glamour. Taught L1 Gloam Hound, L2 Will-o'-Wisp, L3 Glamour Changeling: once per life after `arrival_grace_s` (0.40 s, owned by `BALANCE-feel.md`), each forms one shadowless teal-white outline copy beside itself (`GlamourAppear` 0.25 s, offset `max(GlamourOffset 0.75 L, 2 x carrier body radius + GlamourClearance 0.10 L)`, zero mark or damage of its own). When its authored attack comes due while the copy stands, the carrier performs a legal swept `GlamourStep` (0.22 s) into the copy's place and locks its full unshortened warning from that new origin: the parent's full wind-up after the step, with a mark only where LR467 (1) gives one (LR467 (8)). Any swept weapon hit on the copy, a landed hit on the carrier, or riding through the copy pops it cleanly with zero damage, drop or proc (`GlamourDissolve` 0.20 s) so the carrier attacks from its real feet as usual (Ring-Weaver retains its distinct Level 5 snapping fairy ring).

What this land asks of the rider: Pop Fae Glamour copies with a weapon sweep or ride through them (or keep carrier and copy on one side) before carriers step through to strike from the flank, skirt snapping Ring-Weaver fairy rings, and silence Gloom Pipers early.

Early giant bosses (2.5x, to be drawn): Giant Redcap Cutthroat (Swarmer), Giant Gloam Hound (Pack Flanker), Giant Blackthorn Knight (Heavy Shieldbearer, chosen because Gloaming Glade has no regular Charger).

### Regular enemies (Land 7)

#### 73. Redcap Cutthroat
- Land: Gloaming Glade | Behaviour: Swarmer | Size: 1x | Stats: Fodder health, Graze damage, Walk speed | First met: Level 1
- Look (PROPOSAL, to be drawn): Hunched gnarled fae goblin in rust-brown boiled leather and heavy iron-shod boots, wearing a dark iron-oxblood wool cap (dark brown-rust, never bright red or danger colour) and clutching a wicked curved pruning sickle.
- Attack on this body: Wind-up drops low on its iron-shod heels and draws the curved pruning sickle wide across its hip. Strike darts in with a vicious upward hamstring slash across a 0.75 L Cone (Hook per `ENEMIES-behaviours.md`, 0.70 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery clatters half a stride forward before lunging again.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN88-1`): Stark bleached chalk-ivory boiled-leather jerkin and pale bone-washed wool cap (pale value flip from dark leather), one added spiked blackened-iron cap band, soot-black boots and pruning sickle, and pale ash-putty skin with zero `#CD2449` crimson.
- Bestiary entry: Old border ballads warn never to shelter under a moonlit birch where iron boots scrape the moss. Redcaps dip their caps in whatever spills across the roots, and their curved sickles never rust.

#### 74. Gloam Hound
- Land: Gloaming Glade | Behaviour: Pack Flanker | Size: 1x | Stats: Light health, Hit damage on cut-in (Graze on body touch), Run speed | First met: Level 1
- Look (PROPOSAL, to be drawn): Gaunt, long-limbed Wild Hunt hound with stark ivory-bone fur, dark-slate shaded flanks, long swept hare-like ears, pale amber eyes, and a spiked birch-root collar.
- Attack on this body: Wind-up flattens its narrow ivory ribs low and swings wide outside the horse's stirrups. Strike whips inward in a silent leaping throat-snap along a 1.50 L by 0.52 L lane (Cut-in per `ENEMIES-behaviours.md`, 0.72 s tell, Hit; body touch Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery lands lightly on mossy stones and arcs straight back ahead of the rider.
- Land twist: Fae Glamour (LA7 land rule, Level 1, per `ENEMIES-behaviours.md`, LR55): once per life forms one shadowless teal-white outline copy at 0.75 L offset (`GlamourAppear` 0.25 s, zero mark or damage of its own); if unpopped when Cut-in comes due, steps through over `GlamourStep` 0.22 s and locks its full Cut-in tell from the copy's place. Popped harmlessly by any swept weapon hit, rider crossing, or landed hit on the hound.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Deep charcoal-slate pelt with stark pale-ivory spine stripe, bleached bone ears, and blackened iron-root collar.
- Bestiary entry: Hounds of the moonlit glade bark only after the quarry has stopped breathing. Their pale coats flash like birch bark between the ferns right before their jaws close across a horse's path.

#### 75. Blackthorn Knight
- Land: Gloaming Glade | Behaviour: Heavy Shieldbearer | Size: 1.4x | Stats: Heavy health, Hit damage, Slow speed | First met: Level 2
- Look (PROPOSAL, to be drawn): Tall faceless fae sentinel in blackened-bronze bark-plate draped with white-blossom blackthorn vines, carrying a tall spiral-carved pale grey standing-stone slab shield on its left arm and a barbed bronze glaive in its right hand.
- Attack on this body: Wind-up pulls the spiral-carved standing-stone slab tight across its chest while its barbed bronze glaive hangs low beside its thorny hip. Strike shoves the broad standing-stone shield face straight forward across a 0.90 L Cone (Shield Shove per `ENEMIES-behaviours.md`, 0.85 s tell, Hit; glaive arm stays hanging low; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3) while its 100-degree frontal guard halves direct frontal hits until its 0.55 s unguarded recovery. Recovery pulls the stone slab upright and turns slowly on mossy boots.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN88-3`): Bleached silver-birch white plate armour and a stark chalk-white standing-stone slab shield with dark spiral carvings (pale value flip from dark bronze-bark), one added crown of tall bone-white stag-thorn spikes, and a blackened iron glaive.
- Bestiary entry: Nobody remembers whether a man once stood inside that thorny bronze shell or if the glade simply grew armour around a standing stone. Wheel past its carved slab, because iron bends faster than elder-stone chips.

#### 76. Will-o'-Wisp
- Land: Gloaming Glade | Behaviour: Skirmisher | Size: 1x | Stats: Light health, Hit damage, Walk speed | First met: Level 2
- Look (PROPOSAL, to be drawn): Floating wrought-iron cemetery cage-lantern draped in drifting midnight-indigo cloth tatters, housing a cold pale-gold skull-mask core that hovers smoothly above the moss.
- Attack on this body: Wind-up sways its iron cage steady as the pale-gold skull-mask flares bright (regular 0.6 s floor; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 4). Strike fires a sharp danger-coloured lantern bolt along the locked aim, seen in flight with its dark edge and ground shadow (LR467 (1) point 4). Recovery drifts lazily backward whenever the knight presses within 3 L.
- Land twist: Fae Glamour (LA7 land rule, Level 2, per `ENEMIES-behaviours.md`, LR55): once per life forms one shadowless teal-white outline copy at 0.75 L offset (`GlamourAppear` 0.25 s, zero mark or damage of its own); if unpopped when its bolt comes due, steps through over `GlamourStep` 0.22 s and locks its full Bolt tell from the copy's place. Popped harmlessly by any swept weapon hit, rider crossing, or landed hit on the wisp.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN88-4`): Broad stark chalk-ivory shroud tatters and pale silver-washed lantern bars housing a blazing white skull core (pale value flip from dark iron-and-indigo), one added spiked bone-white halo crest atop the lantern roof, and dark soot inner shadows.
- Bestiary entry: Lost riders follow its soft lantern glow hoping for a roadside inn and find only cold iron bars staring back. Never ride straight toward a swaying light in Gloaming Glade; cut sideways as the aim locks.

#### 77. Cap-Blight Toadstool
- Land: Gloaming Glade | Behaviour: Sapper | Size: 1x | Stats: Light health, Heavy damage, Run speed | First met: Level 3
- Look (PROPOSAL, to be drawn): Tall, narrow cluster of three slender swaying ivory stems with steep ochre-amber bell caps, warm gold only on the undersides at rest. Under them sits a broad, solid dark root-basket with four stout scrabbling feet: two hooked forward and two splayed behind, with open notches between the feet and no floor or planted clump. In the crawl the four feet look weight-bearing; in Lit Fuse they plant flat and the three undersides flare together. Keep the body taller than wide. This is not the low blue `PR7-2` scenery cluster or the single low orange dome of `EN12-5` Spore Puff.
- Attack on this body: Wind-up anchors the dark root-basket into the moss as all three swaying bell-caps flare blinding gold from underneath and a crimson Landing ring closes tight around its base (Lit Fuse per `ENEMIES-behaviours.md`, 1.05 s tell). Strike shatters all three lantern bells at once in a concussive burst of stinging fae spores that deals Heavy damage to both the knight and surrounding glade creatures. Recovery does not exist; a lit spore blast hits both rider and nearby fae, while killing it early triggers Dead Fuse, bursting on nearby enemies only.
- Land twist: None (per `ENEMIES-behaviours.md`, `Lit Fuse` leaves no lingering pool or after-damage).
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Pitch-black charred root-basket, dark plum-black slender stems, and stark bleached-ivory narrow bell-caps blazing white-gold inside.
- Bestiary entry: The low blue mushrooms beside the lily pool stay rooted where they belong, unlike these tall, swaying clusters of lantern-bells that stalk the twilight moss on knotted roots. Clip their slender stems at lance reach before all three glowing caps burst together beside your stirrups.

#### 78. Glamour Changeling
- Land: Gloaming Glade | Behaviour: Splitter | Size: 1x | Stats: Medium health, Graze damage, Walk speed | First met: Level 3
- Look (PROPOSAL, to be drawn): Slender silver-masked fae courtier in swirling plum-charcoal tatters clutching a cracked oval bronze hand-mirror; upon death, splits into two jagged, low-crouched Changeling Shards.
- Attack on this body: Wind-up raises the cracked bronze hand-mirror across its face and swipes with a long silver-clawed hand inside a 0.80 L by 0.62 L stationary Clamp box (Shell Snap per `ENEMIES-behaviours.md`, 0.75 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3; elite 1.00 L by 0.80 L, 0.90 s, Hit, keeping its crimson Clamp box mark with two bright inner seams pinching inward). Strike slashes lightly on contact; when slain, its mirror shatters and splits via neutral broken spawn circles into 2 Changeling Shard children (Split per `ENEMIES-behaviours.md`: Fodder health, Walk speed, touch-only Graze after 0.50 s grace, no independent experience or loot). Recovery does not exist after splitting.
- Land twist: Fae Glamour (LA7 land rule, Level 3, per `ENEMIES-behaviours.md`, LR55): once per life forms one shadowless teal-white outline copy at 0.75 L offset (`GlamourAppear` 0.25 s, zero mark or damage of its own); if unpopped when Shell Snap comes due, steps through over `GlamourStep` 0.22 s and locks its full Shell Snap tell from the copy's place. Popped harmlessly by any swept weapon hit, rider crossing, or landed hit on the changeling (never on Split).
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN89-1`): Stark porcelain-white courtier gown across the full torso and sleeves (pale value flip from dark plum-charcoal), one added crescent crown of pale bone mirror-shards on the head, and soot-black hem lace with a blackened mirror frame.
- Bestiary entry: Fae courts never send one spy when a cracked mirror can lend them a twin for free. Watch which figure casts a true shadow on the moss, because only the solid one bleeds when your lance strikes home.

#### 79. Ring-Weaver
- Land: Gloaming Glade | Behaviour: Summoner | Size: 1x | Stats: Light health, Graze damage, Walk speed | First met: Level 5
- Look (PROPOSAL, to be drawn): Bare-headed, pale-faced hovering fae weaver in a narrow sleeveless charcoal-plum shroud, encircled mid-air by three tilted floating woven-willow hoops orbiting its torso like an armillary sphere, pulling thin pale-gold threads directly between bare outstretched hands (no antlers, no hood, no staff; the natural tan willow hoops float aloft on the body, never on the ground and never in the crimson danger colour). Distinct from Coven Hexer (`EN13-2`): Coven Hexer is a grounded antlered skull-masked cultist holding a tall ring-topped staff, whereas Ring-Weaver is a bare-headed hovering figure wrapped in angled willow body-hoops weaving bare-handed.
- Attack on this body: Wind-up spreads both bare hands wide as the three orbiting willow hoops align aloft and thin gold threads pull downward, painting a 1.20 L radius crimson Landing ring centred 0.65 L forward with neutral broken child cues inside it (LA7 `Raise` ritual per `ENEMIES-behaviours.md`, 1.15 s tell). Strike snaps both hands shut to pulse Graze damage once across the 1.20 L disk as two Redcap Cutthroats rise on the interior spots (Fodder, Walk, 0.60 s grace, no independent experience or loot). Recovery draws its bare hands back inside the spinning willow hoops while drifting toward the standing stones.
- Land twist: Its LA7 summoning ritual uses a 1.20 L radius harmful Landing ring (1.40 L radius for its elite version, per `ENEMIES-behaviours.md`) that deals Graze damage once as the adds emerge inside the disk.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN89-2`): Stark chalk-white sleeveless hovering shroud and gleaming bone-white orbiting body-hoops (pale value flip from dark charcoal-plum), one added tall bone-white crescent collar behind the bare head, and soot-black inner hem lining with bright silver hand threads.
- Bestiary entry: Every village elder knows you never step inside a fairy circle after dusk, yet these bare-headed weavers spin fresh ones straight from the floating willow hoops orbiting their ribs. Ride wide of the crimson floor ring and cut through the hovering weaver before its hands snap shut.

#### 80. Gloom Piper
- Land: Gloaming Glade | Behaviour: War Banner | Size: 1x | Stats: Medium health, Graze damage, Slow speed | First met: Level 4
- Look (PROPOSAL): Stooped fae musician in a heavy charcoal-slate cloak and tarnished brass half-mask. On a low pivot behind one shoulder, three broad, staggered, pale silver chime bars stand clear of the hood with daylight between its edge and the raised crest. Hold the crooked bone panpipes out ahead of the mantle, with their bottom ends visible against open floor, not across the front folds. The crest stays attached, then spins on its pivot only for the War Banner trill; the silver-gold aura is neutral, never a damage mark.
- Attack on this body: Wind-up tilts his brass-masked chin up to blow a shrill trill across the bone pipes as the back chime-crest spins (no red ground mark; casts a crisp silver-gold non-danger broken aura ring around nearby fae). Strike sweeps a quickening melody over nearby monsters, boosting their stride and ferocity. Recovery lowers the pipes briefly while edging behind Blackthorn Knights.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN89-3`): Stark chalk-ivory velvet cloak bordered with soot-black iron embroidery (pale value flip from dark slate cloak, drawn from the new picked `EN31-3` cut-out), retaining `EN31-3`'s updated neutral back crest and panpipes in blackened iron and bleached bone.
- Bestiary entry: Those who dance to the glade's pipes do not stop until their boots wear through to the bone. Silence the piper before his reel turns slow Blackthorn Knights into charging timber.

#### 81. Gorget Moth
- Land: Gloaming Glade | Behaviour: Flier | Size: 1x | Stats: Light health, Hit damage, Run speed | First met: Level 4
- Look (PROPOSAL, to be drawn): Hawk-sized velvety charcoal-black death's-head moth with stark cream-ivory skull markings across its thorax, pale-gold wing eye-spots, feathery antennae, and hooked forelegs hovering above the moss.
- Attack on this body: Wind-up flares its wide skull-marked wings flat to pause slightly above the rider's helmet. Strike dives swiftly downward to rake with hooked forelegs and scatter stinging wing-dust into a warned 0.90 L radius crimson Landing ring (`Dive` per `ENEMIES-behaviours.md`, `FX6-6`, 0.95 s tell, Hit at touchdown only). Recovery pauses briefly on the moss before gliding back up over pools and standing stones.
- Land twist: Skims smoothly over the teal lily pools, mossy birch roots, and carved standing stones.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN89-4`): Broad stark chalk-white velvet wing surfaces marked with soot-black death's-head patterns and dark wing-margin borders (pale value flip from charcoal-black wings), one added pair of long bone-white tail-streamers on the hindwings, and pale silver antennae.
- Bestiary entry: Drawn not to hearth-candles but to the glint of polished gorgets beneath the birch canopy. Its soft wingbeat carries across the lily pool without a ripple until its hooked legs strike your visor.

#### 82. Gilded Hob
- Land: Gloaming Glade | Behaviour: Plunderer | Size: 1x | Stats: Light health, Graze damage on warned rear Back Kick (once per life), Run speed (Sprint bursts when chased) | Drops: Ordinary Light experience gem and gold pile (`BALANCE.md`), no upgrade chest | First met: Level 6
- Look (PROPOSAL, to be drawn): Wiry silver-haired fae imp in a tarnished gold waistcoat and curling iron-toed shoes sprinting hunched forward beneath an overflowing silver tithe coffer brimming with rings and coins.
- Attack on this body: Wind-up cocks a pointed ear when the rider closes within 4 L and darts away in nimble Sprint zigzags, spilling a silver coin trail. Strike: once per life when pressed right behind his heels, he winds up (Back Kick, a short rear Cone; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3) and snaps a curling iron-toed shoe backward for Graze damage. Recovery stumbles slightly as the heavy silver coffer shifts on his shoulder, offering a clear cut-down window.
- Land twist: None.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN89-5`): Stark bleached-ivory court coat and pale silver-white overflowing tithe coffer (pale value flip from dark waistcoat), one added tall spiked iron tax-banner rising from the coffer, and soot-black shoe and lapel trim.
- Bestiary entry: Hobs collect every lost horseshoe nail, wedding band, and forgotten debt ever dropped in the forest, hauling the lot back to the glade's queen. Catch one before it vaults the birch roots and the whole tithe is yours.

### Named elites (Land 7)

How told apart at a glance (PROPOSAL, to be drawn): Both stand at 1.8x size with the elite rim, a thin steady gold line round the body with a dark line outside it (LR70, LR202), distinct wide silhouettes against the teal moss, enter inside active waves, and drop a chest on death.

#### 83. Huntsman of the Glade (Named Elite 1)
- Land: Gloaming Glade | Behaviour: Charger + Flanker | Size: 1.8x | Stats: Elite health, Heavy damage, Run gait | First met: Level 1
- Look (PROPOSAL, to be drawn): Tall antler-helmed Wild Hunt stalker in dark iron-brown leather and a sweeping raven-feather mantle, gripping a long curved bronze hunting spear with broken hound chains trailing from his left wrist.
- Attacks: Glamour Spear-Vault (single piercing vault paired with LA7's exact LR55 Fae Glamour 0.22 s step copy at 0.96 L) and Chain-Snare Orbit (2.10 to 3.10 L hollow donut ring with a wide 2.10 L safe inner melee pocket, LR471 (13) point 3); full eight-field attack cards, painter brief, LR39 poses, and Level 6 Inward Chain Snap upgrade live in `ENEMIES-elites.md`.
- Land twist: Uses exact LA7 Fae Glamour (LR52, LR55): if his pale outline copy stands when Glamour Spear-Vault comes due, he steps through over 0.22 s and locks his full 0.95 s spear lane from that new origin; any weapon hit or crossing pops the copy harmlessly.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Pitch-black raven mantle with stark bone-white stag antlers and pale silver spearhead.
- Bestiary entry: Master of the moonlit chase, he hunts mounted knights the way barons hunt stags, letting his broken chains rattle just loud enough to spoil your nerve. Pop the pale outline trailing beside his stride before he steps through it and spears you from the flank you left open.

#### 84. Armillary Countess (Named Elite 2)
- Land: Gloaming Glade | Behaviour: Summoner + Skirmisher | Size: 1.8x | Stats: Elite health, Hit damage, Slow speed | First met: Level 2
- Look (PROPOSAL, to be drawn): Tall porcelain-masked fae noblewoman in a sweeping plum-black and silver court gown, crowned with a thin crescent circlet and holding aloft a wide silver-wire armillary hoop between both gloved hands (no antlers, no hood, no staff; silver hoop stays high in her hands, never on the ground or in danger colour).
- Attacks: Fairy Ring Snare and Armillary Ring-Volley (4-ray Split-Arc Gate with a safe 44-degree centre archway, LR471 (13) point 2); full eight-field attack cards, painter brief, LR39 poses, and Level 6 Closing Rim Echo upgrade live in `ENEMIES-elites.md`.
- Land twist: Combines the glade's snapping fairy ring with a central-archway split volley; see `ENEMIES-elites.md`.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Midnight-black court gown stitched with stark bone-white silver filigree and a blackened iron-and-ivory armillary hoop.
- Bestiary entry: Her porcelain smile never cracks, whether she is welcoming a lost duke to supper or ringing him with Redcaps beneath the standing stones. Ride cleanly outside her glowing floor ring and ride straight through her split archway to shatter the silver hoop in her hands.

---

## Land 8: Highdawn Terrace (LA8, new, drawn in Round 5)

Ground read check (MEASURED, `references/drafts/round-4/Rouge lite Game - Round 4 LA8 - 1672x1033.jpg`): Pale blue-grey marble terrace inlaid with thin gold rings, four-point stars, and straight constellation lines, bordered by white marble colonnades, golden-leaved silver birches, rectangular azure water channels, fallen marble columns, and sunlit clouds below. Because the marble floor is pale and cool, every enemy below uses heavy dark value contrast (charcoal-veined obsidian marble, blackened bronze, deep midnight-navy cloth, tarnished gold highlights) with zero white-on-white silhouettes, zero danger-colour bodies, and zero pink.

Land rule (LR42, full cards in `ENEMIES-behaviours.md`): Geometric Formation. Taught L1 Marble Acolyte (straight-file marching columns), L2 Choir Cantor (legal cardinal-axis bolts), L3 Dawn Lancer (independent parallel Charge lanes only with a clear retreat gap).

What this land asks of the rider: Thread disciplined Geometric Formation patterns across open marble, reading Acolyte columns, cardinal Cantor bolts (no line for the Cantor's bolt, LR467 (1) point 4), paired Dawn Lancer lanes, and the Chime Caller's Bell-Arcs with no Plunderer breather.

Early giant bosses (2.5x, to be drawn): Giant Marble Acolyte (Swarmer), Giant Brazen Eye-Wheel (Pack Flanker), Giant Dawn Lancer (Telegraphed Charger).

### Regular enemies (Land 8)

#### 85. Marble Acolyte
- Land: Highdawn Terrace | Behaviour: Swarmer | Size: 1x | Stats: Fodder health, Graze damage, Walk speed | First met: Level 1
- Look (PROPOSAL, to be drawn): Cracked dark-slate and gilded-bronze living votive statue draped in a deep midnight-navy hooded robe, gripping a notched bronze short-sword upright against its chest.
- Attack on this body: Wind-up steps rigidly forward in lockstep and raises the notched bronze short-sword straight overhead. Strike chops cleanly downward in a disciplined vertical cut across a 0.75 L Cone (Hook per `ENEMIES-behaviours.md`, 0.70 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery snaps straight back into upright marching posture.
- Land twist: Geometric Formation (LA8 land rule, Level 1, per `ENEMIES-behaviours.md`): enters and advances in rigid straight-file columns aligned with the marble inlays until disrupted.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Pitch-black obsidian statue stone inlaid with stark bone-white gold-rimmed seams and charred navy hood.
- Bestiary entry: Carved as silent witness statues along the high colonnade, they stepped down from their plinths the hour the terrace gates closed. They march with the terrible neatness of soldiers who never learned how to panic.

#### 86. Brazen Eye-Wheel
- Land: Highdawn Terrace | Behaviour: Pack Flanker | Size: 1x | Stats: Light health, Hit damage on cut-in (Graze on body touch), Run speed | First met: Level 1
- Look (PROPOSAL, to be drawn): Rolling blackened-bronze and burnished-gold bladed wheel construct studded with six sharp outer spokes and an unblinking carved dark-stone eye set inside its central hub.
- Attack on this body: Wind-up tilts its bladed bronze rim sharply along the inlaid gold floor lines to overtake the rider's flank. Strike banks hard inward with a buzzing spoke-slash across the stirrup height along a 1.50 L by 0.52 L lane (Cut-in per `ENEMIES-behaviours.md`, 0.72 s tell, Hit; body touch Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3). Recovery straightens upright on a shower of marble sparks and arcs ahead again.
- Land twist: None.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Soot-black wrought-iron wheel blades with stark bleached-ivory hub eye and pale silver spokes.
- Bestiary entry: No axle holds them and no hand pushes them, yet they roll across the marble terrace with the quiet precision of a clockmaker's saw. Cut their angle short before three wheels box your horse against a balustrade.

#### 87. Marble Praetor
- Land: Highdawn Terrace | Behaviour: Heavy Shieldbearer | Size: 1.4x | Stats: Heavy health, Hit damage, Slow speed | First met: Level 2
- Look (PROPOSAL, to be drawn): Broad-shouldered living statue of charcoal-veined marble plate and tarnished-bronze pauldrons wearing a faceless bronze visor, holding a dark-bronze tower shield etched with a recessed four-point star and a heavy bronze halberd-pike.
- Attack on this body: Wind-up draws the star-etched dark-bronze tower shield tight across its chest while its long halberd-pike hangs low beside its hip. Strike shoves the broad dark-bronze shield face straight forward across a 0.90 L Cone (Shield Shove per `ENEMIES-behaviours.md`, 0.85 s tell, Hit; pike arm stays hanging low; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3) while its 100-degree frontal guard halves direct frontal hits until its 0.55 s unguarded recovery. Recovery squares the bronze tower shield before taking the next measured step.
- Land twist: None.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Jet-black obsidian marble armour with stark bone-white recessed star inlay and dark steel halberd head.
- Bestiary entry: Built to hold the high archway against armies, a Praetor turns only when its counterweight gears allow it. Circle wide behind its star-etched bronze slab and crack the carved knee joints from the rear.

#### 88. Choir Cantor
- Land: Highdawn Terrace | Behaviour: Skirmisher | Size: 1x | Stats: Light health, Hit damage, Walk speed | First met: Level 2
- Look (PROPOSAL, to be drawn): Tall solemn sentinel draped in deep midnight-blue vestments wearing a slatted blackened-bronze blindfold-helm, crowned by a hovering notched bronze tuning-halo and holding a vertical bronze censer-sceptre tight to its chest. Outline contrast against Standard of Dawn and Chime Caller: reads as a narrow, straight needle-column with one open notched halo floating high above its head and no wings or side banner, showing a slender dark-navy pillar capped by one bright burnished-gold ring at top. Halo size (PROPOSAL, round 6, so it does not read as the Marble Acolyte): the halo's outer width is at least 1.1 times the robe's widest width, its gold band thick enough to show as a ring at game size, with clear floor showing between halo and helm; the halo counts inside the 0.70 L body length. Test: at upright-phone game size (96.4 px per L) its outline overlaps the Marble Acolyte's, feet on one line, at an intersection over union of 0.60 or less, the Cantor at 0.70 L and the Marble Acolyte at 0.55 L (`python3 research/round6/tools/terrace_plate.py pair FLOOR 96.4 CANTOR.png:0.70 ACOLYTE.png:0.55`; MEASURED as drawn, EN36-4 against EN36-1: 0.69, a fail).
- Attack on this body: Wind-up raises the bronze censer-sceptre upright as its notched halo chimes once (regular 0.6 s floor; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 4). Strike releases a singing danger-coloured beam-bolt straight along the locked cardinal ray, seen in flight with its dark edge and ground shadow (LR467 (1) point 4). Recovery lowers the sceptre smoothly and glides back away from closing hooves.
- Land twist: Geometric Formation (LA8 land rule, Level 2, per `ENEMIES-behaviours.md`): snaps its aim cleanly to legal cardinal compass bearings aligned with the terrace geometry (no line for the Cantor's bolt, LR467 (1) point 4).
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Pitch-black choir vestments edged in stark bone-white hem trim with a pale ivory tuning-halo of the plain Cantor's size, at least 1.1 times the robe's widest width (LR179).
- Bestiary entry: They need no eyes behind their bronze slats because every hoofbeat rings clear across the stone terrace. Sidestep their chime-line early, because their bolts fly truer than any archer's shaft.

#### 89. Votive Censer
- Land: Highdawn Terrace | Behaviour: Sapper | Size: 1x | Stats: Light health, Heavy damage, Run speed | First met: Level 3
- Look (PROPOSAL, to be drawn): Four-legged blackened-bronze mechanical reliquary-thurible scuttling briskly on four jointed bronze legs, housing a cracked blazing amber-white fire core caged behind dark iron ribs.
- Attack on this body: Wind-up plants all four bronze feet onto the marble as its caged amber-white core shrieks bright and a crimson Landing ring closes tight around it (Lit Fuse per `ENEMIES-behaviours.md`, 1.05 s tell, `HeavyTellFloor` 0.80 s). Strike shatters its dark iron ribs in a brilliant concussive blast that damages both the rider and surrounding marble constructs. Recovery does not exist; a lit blast hits both rider and nearby constructs, while killing it early triggers Dead Fuse, shattering against nearby enemies only.
- Land twist: None (per `ENEMIES-behaviours.md`, `Lit Fuse` leaves no lingering pool or after-damage).
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Soot-black charred bronze cage with stark bone-white filigree bands and a blinding white core.
- Bestiary entry: Meant to swing peacefully above marble altars, these brass censers grew legs when the terrace fell silent and now run straight at any unblessed guest. Clip one while it trots past a Praetor's blind side.

#### 90. Dawn Lancer
- Land: Highdawn Terrace | Behaviour: Telegraphed Charger | Size: 1.4x | Stats: Medium health, Heavy damage, Walk gait (Ram uses card travel distance and time) | First met: Level 3
- Look (PROPOSAL, to be drawn): Rigid faceless living statue of a winged-helm obsidian-and-bronze foot lancer in a deep midnight-navy tabard, bracing a huge squared bronze jousting lance across its chest.
- Attack on this body: Wind-up clicks its marble heels together, couches the massive squared bronze lance level, and locks a crisp straight crimson Charge lane aligned across the terrace (Ram per `ENEMIES-behaviours.md`, 0.90 s tell, `HeavyTellFloor` 0.80 s). Strike surges straight down the locked lane across its authored Ram travel distance and time, lance point first. Recovery locks rigid at the stop, pausing briefly to raise the heavy lance upright before turning.
- Land twist: Geometric Formation (LA8 land rule, Level 3, per `ENEMIES-behaviours.md`): pairs lock independent parallel straight Charge lanes only when a clear retreat gap remains, per `ENEMIES-behaviours.md`.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Pitch-black obsidian helm and lance with stark bone-white winged helm crests and white-trimmed navy tabard.
- Bestiary entry: They joust without horses, crossing twenty paces of polished marble in a single breathless slide of bronze boots. Read the gap between paired crimson lanes and thread cleanly through while their lances stay locked straight.

#### 91. Shattered Idol
- Land: Highdawn Terrace | Behaviour: Splitter | Size: 1.4x | Stats: Medium health, Graze damage, Walk speed | First met: Level 5
- Look (PROPOSAL, to be drawn): Cracked dark-slate marble reliquary statue laced with bright gold repair seams, clutching a hollow ornate bronze picture-frame upright against its torso; splits on death into two small winged bronze Idol Shards.
- Attack on this body: Wind-up leans forward heavily and swings its heavy bronze frame like a blunt ram inside a 0.80 L by 0.62 L stationary Clamp box (Shell Snap per `ENEMIES-behaviours.md`, 0.75 s tell, Graze; no ground mark for a regular, the wind-up is the warning, LR467 (1) point 3; elite 1.00 L by 0.80 L, 0.90 s, Hit, keeping its crimson Clamp box mark with two bright inner seams pinching inward). Strike bumps the rider on contact; when slain, its gold seams fracture apart and loose 2 small winged bronze Idol Shard children via neutral broken spawn circles (Split per `ENEMIES-behaviours.md`: Fodder health, Walk speed, touch-only Graze after 0.50 s grace, no independent experience or loot; their tiny sculpted wings are visual flavour only). Recovery does not exist after splitting.
- Land twist: None beyond its Split brood.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Charcoal-black volcanic marble with stark bone-white repair seams and darkened iron frame.
- Bestiary entry: Priests mended the terrace's broken idols with molten gold rather than sweep them into the clouds below. Shatter one at full gallop, because the gilded pieces refuse to stay on the floor.

#### 92. Gate Prelate
- Land: Highdawn Terrace | Behaviour: Summoner | Size: 1x | Stats: Light health, Graze damage, Walk speed | First met: Level 6
- Look (PROPOSAL, to be drawn): Veiled midnight-indigo marble prelate carrying a heavy arched bronze portal-frame strapped upright behind its shoulders and holding a tall gilded key-staff.
- Attack on this body: Wind-up turns the gilded key-staff horizontally in front of its chest as a crisp square non-damaging summon sigil traces onto the marble nearby. Strike swings the invisible gate open to march three Marble Acolytes onto the floor in a tight straight file. Recovery glides steadily backward toward the colonnades.
- Land twist: None.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Pitch-black veiled robes edged with stark bone-white hem lines and a dark silver portal-arch.
- Bestiary entry: He carries a doorway on his back so reinforcements never need to climb the terrace steps. Snap the gilded key-staff before his silent ranks turn the marble into a chessboard of bronze swords.

#### 93. Standard of Dawn
- Land: Highdawn Terrace | Behaviour: War Banner | Size: 1x | Stats: Medium health, Graze damage, Slow speed | First met: Level 4
- Look (PROPOSAL, to be drawn): Tall rigid dark-bronze statue bearing a towering deep-navy and burnished-gold embroidered sun-standard crowned with a rotating three-ring bronze astrolabe. Outline contrast against Choir Cantor and Chime Caller: reads as an asymmetric L-shaped silhouette with a wide rectangular banner slab hanging far out to one side from a tall mast topped with a spherical astrolabe and no wings or head halo, contrasting a heavy blackened-bronze body against a broad bright-gold-bordered banner field.
- Attack on this body: Wind-up plants the tall standard upright onto an inlaid floor line as the three astrolabe rings align (no red ground mark; projects a crisp geometric gold non-danger broken aura ring around nearby constructs). Strike pulses a disciplined haste-and-resolve aura across surrounding terrace troops. Recovery hoists the pole smoothly and keeps formation behind Marble Praetors.
- Land twist: None.
- Tougher tier from level 6 (drawn in Round 5 and kept; any redraw passes `research/round6/tools/tougher_check.py`, LR198): Soot-black bronze body and dark charcoal standard stitched with stark bone-white sun rays.
- Bestiary entry: While its astrolabe rings spin in step, every living statue on the terrace marches twice as crisp and twice as hard. Ride past the shields and topple the standard to break their clockwork tempo.

#### 94. Winged Sentinel
- Land: Highdawn Terrace | Behaviour: Flier | Size: 1x | Stats: Light health, Hit damage, Run speed | First met: Level 4
- Look (PROPOSAL, to be drawn): Faceless dark-bronze angelic construct with sweeping blackened-feather iron wings, a blindfold iron halo locked across its brow, and a long executioner's spear pointed downward in flight.
- Attack on this body: Wind-up banks silently above the golden birch leaves and angles its downward-pointed spear toward the rider's shoulder. Strike sweeps low in a clean spear-point dive into a warned 0.90 L radius crimson Landing ring (`Dive` per `ENEMIES-behaviours.md`, `FX6-6`, 0.95 s tell, Hit at touchdown only). Recovery pauses briefly on the marble before beating its blackened iron feathers back over water channels and fallen columns.
- Land twist: Glides freely over azure water channels, balustrades, and fallen columns.
- Tougher tier from level 6 (to be drawn, PROPOSAL, follows `EN91-5`): Stark chalk-alabaster inner wing feathers and white marble cuirass framed by a bold pitch-black outer wing-blade rim and dark obsidian greaves (two-tone value flip from dark bronze-and-navy against pale marble), one added spiked black-iron crest above the blindfold halo, and a soot-black spear.
- Bestiary entry: Forged from temple iron to keep trespassers off the high terrace, their blackened feathers ring like knives whenever they bank against the sun. Neither canals nor fallen columns slow their swoop, so keep your flank clear.

### Named elites (Land 8)

How told apart at a glance (PROPOSAL, to be drawn): Both stand at 1.8x size with the elite rim, a thin steady gold line round the body with a dark line outside it (LR70, LR202), bold dark obsidian-and-bronze silhouettes against the pale marble, enter inside active waves, and drop a chest on death.

#### 95. Judicator of the Gate (Named Elite 1)
- Land: Highdawn Terrace | Behaviour: Heavy Shieldbearer + Telegraphed Charger | Size: 1.8x | Stats: Elite health, Heavy damage, Walk gait | First met: Level 1
- Look (PROPOSAL, to be drawn): Hulking obsidian-marble and burnished-bronze paladin statue bearing a towering horned-cross bronze bastion shield on its left arm and a massive twin-pronged bronze halberd in its right hand.
- Attacks: Cardinal Bastion March (strict N/S/E/W shield charge) and Judgment Halberd-Cross (4 cardinal fissure arms leaving safe diagonals); full eight-field attack cards, painter brief, LR39 poses, and Level 6 Star-Turn upgrade live in `ENEMIES-elites.md`.
- Land twist: Locks both shield march and halberd cross to strict LA8 cardinal compass axes; see `ENEMIES-elites.md`.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Pitch-black obsidian plate etched with stark bone-white star borders and dark iron halberd prongs.
- Bestiary entry: First guardian of the high gate and last to yield an inch of marble. Let his cardinal shield-march spend itself on empty stone, then step onto the diagonal before the halberd splits the marble.

#### 96. Chime Caller (Named Elite 2)
- Land: Highdawn Terrace | Behaviour: War Banner + Skirmisher | Size: 1.8x | Stats: Elite health, Hit damage, Slow speed | First met: Level 2
- Look (PROPOSAL, to be drawn): Hovering winged choir-prelate in deep midnight-blue vestments and bright burnished-gold breastplate ringed by a triple notched bronze halo, spreading four wide iron-and-ivory wings horizontally and holding a tall twin-ringed golden chime-staff. Outline contrast against Choir Cantor and Standard of Dawn: reads at 1.8x size as a broad soaring diamond-cross dominated by four outstretched wings and a wide triple shoulder-halo above the elite rim, a thin steady gold line round the body with a dark line outside it (LR70, LR202), breaking its dark midnight-blue torso with a bright gold cuirass and pale bone-ivory inner wing feathers.
- Attacks: Resonant Chime-Staff (plants a breakable Light-health golden chime-staff projecting a 240-degree crimson Bell-Arc with a 120-degree open entrance notch) and Harmonic Cadence (octagonal Marching Rally with a 1.50 s refresh pulse); full eight-field attack cards, painter brief, LR39 poses, and Level 6 Harmonic Echo-Ring upgrade live in `ENEMIES-elites.md`.
- Land twist: Anchors a breakable support chime-staff on the marble terrace that feeds both its 240-degree Bell-Arc and its Harmonic Cadence rally links (LR53); see `ENEMIES-elites.md`.
- Tougher tier from level 6 (paint only; the one added part is on this elite's `Veteran trim from Level 6` line in `ENEMIES-elites.md`, LR201): Jet-black vestments bordered with stark bone-white embroidery and a pale gleaming silver triple halo.
- Bestiary entry: Its three notched halos hum in cool marble silence while its planted chime-staff rings the terrace into a glowing bell-arc. Ride straight through the open wedge to shatter the golden staff before the chime lands, silencing both blast and choir in one blow.

---

## Picture-wins audit summary (Lands 1 to 6, MEASURED)

Checking every drawn Round 3 sheet against older text in `enemy_spawn_researcher.md` caught 16 concrete body or weapon differences where the picture wins and this roster follows the art:

- Boar Raider (`EN1-1` take 2): Carries a blood-streaked square butcher's cleaver and round wooden buckler, not axes and hides.
- Ogre-Knight (`EN1-3` take 2): Carries a spiked iron morningstar and a tower shield with a yellow-gold chevron (chevron replaced the old cross).
- Siege Sapper (`EN1-5` take 2): Drawn as badger-folk with a miner's pick and rope at his hip.
- Camp Looter (`EN2-5`): Drawn as red-fox-folk; tougher tier (`EN8-5`) is silver-grey fox fur.
- Houndmaster (`EN3-2`): Blows a brass whistle, holds a studded rod, and hoists three spiked iron collars on chains.
- Spore Puff (`EN12-5`): Walking orange-and-cream spotted mushroom with glowing eyes under its gills.
- Night Owlkin (`EN13-3`): Drawn as a full flying horned great owl in leather chest-straps, not a humanoid owl-person.
- Elder Briar Witch (`EN22-2`): Wields two crooked crimson-crystal wands and moves on a skirt of writhing thorns.
- Bog Drowned (`EN14-1`): Carries a long rusted iron boat-hook two-handed.
- Mire Troll (`EN14-3`): Wields a heavy rotting log club and a rope-lashed boardwalk plank tower shield.
- Swamp Hag (`EN15-2`): Channels her buff through a glowing iron-caged lantern hung from a driftwood staff.
- Bile-Belly Troll (`EN23-1`) and Coven Mire-Witch (`EN23-2`): Bile-Belly fights unarmed with acid trails; Mire-Witch rides a lashed-log raft and rings a brass bell-staff.
- Sandstone Golem (`EN16-3`), Dune Wyrmling (`EN17-5`), and Obsidian Scarab-Guard (`EN24-1`): Golem punches unarmed behind its domed shield; Wyrmling is a forelegged teal drake-serpent; Scarab-Guard is a horned obsidian rhino-beetle without a separate hand shield.
- Icebound Huskarl (`EN18-3`), Shatter Wisp (`EN18-5`), Runecarver (`EN19-3`), Blizzard Caller (`EN25-2`): Huskarl fights with a spiked mace (backup axe on back); Shatter Wisp is a hovering spiky iron-and-ice frost mine; Runecarver carries a mallet and glowing carved rune-pillar; Blizzard Caller launches a seven-shard fan from her left hand beside two frost crawlers.
- Obsidian Knight (`EN20-3`), Magma Imp (`EN20-5`), Iron Juggernaut (`EN21-1`), Dread Champion (`EN26-1` take 2), Brimstone Warlock (`EN26-2` take 2): Obsidian Knight swings a square warhammer; Magma Imp has an iron-strapped furnace belly and back boiler; Juggernaut charges bare-fisted in a glowing furnace-grate wedge helm; Dread Champion dual-wields two magma longswords (no shield); Brimstone Warlock hovers with three orbiting crimson orbs.

---

## Art count table: drawn vs to be drawn (MEASURED)

Status note, Nov 29, 2026: this table and every `to be drawn` in this file were written before Round 5. Round 5 drew every body of lands 7 and 8, every tougher tier and every early giant of lands 2 to 8. Which pictures stand and which go back is recorded in `references/SHEETS-PLAN.md`, sections 10 and 11; a line here that says `follows` a tile code is drawn again in Round 6.

The primary roster count below tracks the 96 roster enemies (10 regulars plus 2 named elites per land). Companion columns track the tougher level-6 recolour sheets and the 3 early giant bosses per land so art production sees the full picture.

| Land | Roster (12 per land): Drawn | Roster (12 per land): To be drawn | Drawn source sheets | Tougher tier (10 regs/land): Drawn / To be drawn | Early giants (3/land): Drawn / To be drawn |
|---|---|---|---|---|---|
| LA1 Borderland Keep | 12 | 0 | `EN1` (take 2), `EN2`, `EN3` | 10 drawn (`EN7`, `EN8`) / 0 | 3 drawn (`EN3`) / 0 |
| LA2 Blackwood Weald | 12 | 0 | `EN12`, `EN13`, `EN22` | 0 / 10 to be drawn | 0 / 3 to be drawn |
| LA3 Blighted Mire | 12 | 0 | `EN14`, `EN15`, `EN23` | 0 / 10 to be drawn | 0 / 3 to be drawn |
| LA4 Scorched Wastes | 12 | 0 | `EN16`, `EN17`, `EN24` | 0 / 10 to be drawn | 0 / 3 to be drawn |
| LA5 Frostpeak Pass | 12 | 0 | `EN18`, `EN19`, `EN25` | 0 / 10 to be drawn | 0 / 3 to be drawn |
| LA6 Ashen Citadel | 12 | 0 | `EN20`, `EN21`, `EN26` (take 2) | 0 / 10 to be drawn | 0 / 3 to be drawn |
| LA7 Gloaming Glade | 0 | 12 | None (new) | 0 / 10 to be drawn | 0 / 3 to be drawn |
| LA8 Highdawn Terrace | 0 | 12 | None (new) | 0 / 10 to be drawn | 0 / 3 to be drawn |
| Total (8 lands) | 72 | 24 | 18 passed roster sheets | 10 drawn / 70 to be drawn | 3 drawn / 21 to be drawn |

Notes on art counts: Per LR3, `EN24-3` (Giant Dune Scorpion) is Scorched Wastes' Breaker role boss and is not counted as an early giant; Scorched Wastes' third giant is Giant Sandstone Golem, leaving 3 early giants drawn (`EN3` for Borderland Keep) and 21 early giants to be drawn across lands 2 to 8. Per PP's recommendation in DR-4, named elites also receive a Level 6 veteran-trim recolour across all 8 lands (16 veteran-trim sheets to be drawn, tracked separately from the 70 regular tougher-tier recolours above).

---

## Decision records

Every player-visible choice in this document is grounded in Vampire Survivors, Survivor.io, and best-in-class peers below. Where no opened source confirms a competitor's behaviour, it is marked UNKNOWN and no decision leans on it.

| ID | Decision | Vampire Survivors | Survivor.io | Best peer (where needed) | Dusk Knight choice | Why this is better for the player |
|---|---|---|---|---|---|---|
| DR-1 | Per-land roster size (10 regulars + 2 named elites = 12 per land) | Mad Forest's Enemies column lists 19 distinct labels (counting Red-Eyed Pipeestrello 1 and 2 separately plus Flower Wall and Venus Flower Wall), 18 merging those two bat IDs, or 16 excluding both Flower Wall event labels ([Vampire Survivors Wiki: Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)); most walk directly toward the player (`research/systems/enemy_spawn_researcher.md`). | Chapter 1 (Wild Streets) lists 8 regular enemy labels ([Survivor.io Wiki: Chapter 1](https://survivorio.fandom.com/wiki/Chapter_1_-_Wild_Streets)) alongside 3 separate named bosses: Boucebloom, Devourer, and Steel Ghasher ([AppGamer Ch. 1](https://www.appgamer.com/survivorio/chapter-1-wild-streets)). | Death Must Die runs 8 minions plus 3 elites per act (`research/systems/enemy_spawn_researcher.md`); Deep Rock Galactic: Survivor pairs distinct creature families with Mini Elites and biome champions ([DRG: Survivor Creatures](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)). | 10 distinct regulars plus 2 named elites per land (96 total across 8 lands), every one with its own drawn silhouette and animation pose. | Keeps every land visually richer than Survivor.io's 8-label Chapter 1 set without diluting silhouettes into long lists of near-identical walkers. |
| DR-2 | 12 fixed behaviours shared across lands, led by Swarmer + Pack Flanker + Heavy + Skirmisher + Sapper | Relies mostly on walk-in swarmers and circle formations with narrow role diversity (`research/systems/enemy_spawn_researcher.md`). | Adds ranged shooters and exploders across chapters, keeping base roles narrow (`research/systems/enemy_spawn_researcher.md`). | Brotato enumerates varied enemy behaviours (shooters, chargers, buffers, splitters, loot carriers) without an official 12-role taxonomy (`research/systems/enemy_spawn_researcher.md`); Deep Rock Galactic: Survivor pairs melee Grunts, retreating Acid Spitters, chain-detonating Exploders, flying Mactera, and mind-linking Wardens ([DRG: Survivor Creatures](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)). | Fixed 12-role grammar: every land starts with Swarmer, Pack Flanker, Heavy Shieldbearer, Skirmisher, and Sapper, then mixes 5 more roles suited to that land's identity. | Players learn readable combat rules once in Borderland Keep and immediately feel smart reading new creatures across all eight lands. |
| DR-3 | Level-by-level introduction (all 10 regulars met by Level 6; Elites on Levels 1 and 2) | Escalates wave mixes minute by minute across 30-minute stages ([Vampire Survivors Wiki: Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)). | Introduces new mob families across chapter milestones (`research/systems/enemy_spawn_researcher.md`). | Brotato introduces new enemy types progressively across later waves (`research/systems/enemy_spawn_researcher.md`; developer teaching intent is UNKNOWN). | Every land teaches Swarmer, Pack Flanker, and Elite 1 on Level 1; Heavy, Skirmisher, and Elite 2 on Level 2; and adds 1 to 2 new roles per level until all 10 are live by Level 6. | Prevents Level 1 overload while making every level from 1 to 6 deliver a fresh visual and tactical surprise across each 10-minute level (first boss at 5:00 on Levels 1 and 2; 15 minutes on Level 10, per the spine). |
| DR-4 | Tougher tier starting at Level 6 of each land | Uses darker or recoloured stage variants such as Green and Gray Mudmen and Little, Red-Eyed, Glowing, and Silver Bats across later minutes ([Vampire Survivors Wiki: Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest); `research/round3/bosses.md`). | Chapter 1 lists colour variants (Pink and Green Bugs both Low health; Orange and Blue Spiders both Medium health; whether one colour is a stronger tier than the other is UNKNOWN from [Survivor.io Wiki: Chapter 1](https://survivorio.fandom.com/wiki/Chapter_1_-_Wild_Streets)). | Deep Rock Galactic: Survivor escalates Tier 1 brown, Tier 2 blue, and Tier 3 reddish Grunts plus purple Mini Elites ([DRG: Survivor Creatures](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)); Brotato adds named silhouette parts on harder variants such as Horned Charger and Horned Bruiser ([Brotato Wiki: Enemies](https://brotato.wiki.spellsandguns.com/Enemies)); Xbox Accessibility Guidelines 102 and 103 require value or shape cues rather than colour alone ([XAG 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102), [XAG 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103)). | Value-adaptive tougher tier from Level 6 onward (10 drawn on `EN7` and `EN8`; 70 across lands 2 to 8): checked at 53 px upright-phone size in CIE L grey via `research/round6/tools/tougher_check.py` (>= 34.6% overlapping pixels changing `|dL| > 12.0` anchored on `EN8-2`; >= 10.0% counter-value floor separation of 18.0 lightness points or more against its own land's floor (`LA1` to `LA8`)), going dark-and-bone on lighter first forms and going pale (with pitch-black outer rims on bright floors `LA4`, `LA5`, `LA8`) or adding one readable outline part when the first form is already dark, plus 16 elite veteran-trim variants. | Tells the rider at a glance on an upright phone in both colour and grey that Level 6 enemies hit harder and take more blows, without dark bodies vanishing into dark floors or relying on hue alone. |
| DR-5 | Three regulars promoted to 2.5x Giant bosses per land (Swarmer, Flanker, Charger or Heavy) | Uses oversized Giant regular variants (Giant Bat, Giant Werewolf, Giant Mummy, Giant Mantichana, Giant Blue Venus) as stage bosses ([Vampire Survivors Wiki: Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest); `research/round3/bosses.md`). | Uses separate named bosses such as Boucebloom, Devourer, and Steel Ghasher in Chapter 1 ([AppGamer Ch. 1](https://www.appgamer.com/survivorio/chapter-1-wild-streets); `research/round3/bosses.md`). | Deep Rock Galactic: Survivor includes larger variants where some differ only in health (Big Praetorians) while specific upgraded variants add attacks (Spitter Mini Elites fire three shots and Elite Acid Spitters fire five) ([DRG: Survivor Creatures](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)). | Promotes 3 signature regulars per land to 2.5x Giants for early-level bosses (3 drawn on `EN3` for Borderland Keep; 21 to be drawn across lands 2 to 8; per LR3, Scorched Wastes uses Giant Sandstone Golem because `EN24-3` Giant Dune Scorpion is its Breaker boss) while saving bespoke bosses and lords for later levels. | Gives early bosses instant silhouette recognition and clear weapon upgrades (like the Giant Rammer's strapped log) while focusing custom boss art on landmark fights. |
| DR-6 | Few, small land-specific twists (2 to 3 regulars per land) rather than pure reskins or bloated rules | Most stage enemies share walk AI with few biome-only combat twists (`research/systems/enemy_spawn_researcher.md`). | Some chapter enemies add poison pools or splitters, though many chapters recycle behaviour (`research/systems/enemy_spawn_researcher.md`). | Deep Rock Galactic: Survivor includes named biome-specific examples such as Azure Weald Wardens (damage-reduction mind link), Salt Pits Q'ronar Younglings (wall-bouncing melee), and Mactera in the Hollow Bough that fly passively over walls, vines, and voids ([DRG: Survivor Creatures](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)). | Per LR42, Land 1 teaches the plain 12 core roles, and each land from 2 to 8 carries one unique land rule applied to 3 regulars taught one at a time on Levels 1 to 3 (Briar Snags, Lingering Bile, Sand Ridges, Shatter Shards, Cinder Fall, Fae Glamour, Geometric Formation; full cards in `ENEMIES-behaviours.md`), keeping all other regulars pure to their core role. | Makes every land ask a genuinely new riding skill from the player without burying the game under 96 one-off gimmicks nobody remembers. |
| DR-7 | High-contrast outlines and reserved crimson danger colour on LA7 moss and LA8 marble (concept PROPOSAL, pending art test) | Relies mainly on contact and projectiles without a standardized ground-telegraph system (`research/round4/feel_and_telegraphs.md`). | Uses red ground arrows and markers for boss charges, though overlapping effects can clutter busy fights (`research/round4/feel_and_telegraphs.md`). | Diablo IV mandates damage areas and telegraphs stay readable across lighting conditions; Hades pairs wind-up poses with red ground blast circles and pink/red target crosshairs across varied VFX colours; League of Legends combines red enemy cues with accurate directional and boundary shapes, and XAG 103 requires pairing colour with shape or motion (`research/round4/feel_and_telegraphs.md`). | Concept brief: LA7 enemies use dark iron-brown, plum-charcoal, ochre, and stark ivory against cool teal moss; LA8 enemies use charcoal-obsidian, blackened bronze, and deep navy against pale marble; zero enemy bodies use danger crimson or pink. Validation test once drawn: composite all 24 figures onto `LA7` and `LA8` in flat silhouette and grayscale at upright phone width before passing sheets. | Keeps enemy bodies visually separate from the floor and pairs Dusk Knight's reserved magenta-crimson hue with distinct danger shapes, once verified by the phone-width silhouette and grayscale test. |
| DR-8 | Bestiary unlocks on first kill with mature, fun two-sentence entries plus kill count and small stats | Unlocks Bestiary via the Ars Gouda relic in Dairy Plant; lists every defeated enemy with kill count, images against a stage background, a textual entry describing the enemy, and base stats ([Vampire Survivors Wiki: Bestiary](https://vampire.survivors.wiki/w/Bestiary)). | UNKNOWN (no verified official Survivor.io in-game Bestiary feature was found in opened sources; no decision leans on it). | Vampire Survivors' official Bestiary pairs monster portraits and kill tallies with written descriptive entries rather than bare stat tables ([Vampire Survivors Wiki: Bestiary](https://vampire.survivors.wiki/w/Bestiary)). | Unlock Bestiary from the start (no hidden relic gate), fill each entry on first kill, and pair the painted portrait with a sharp two-sentence medieval entry, kill tally, and subtle strength tags. | Directly fulfils Brandon's Nov 28, 2026 request for an entertaining Bestiary that players actually want to open between runs, while removing Vampire Survivors' hidden unlock friction. |
