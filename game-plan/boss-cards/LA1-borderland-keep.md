# Borderland Keep (land 1): boss and giant body cards

Written by the boss helper for Project Planner, Nov 28, 2026, Mountain Time. Everything here is Project Planner's recommendation (PROPOSAL) unless marked HIS, MEASURED or STATED. Format: `BOSS-CARD-FORMAT.md` (lead ruling LR30). This file is the model the other seven lands match.

The Keep is the land where every kit is learned plain: no land twist, one signature per boss. Arena wall: sharpened stakes and torn blue banners. Helpers: Boar Raider (Swarmer), Gargoyle Hound (Pack Flanker), Ogre-Knight (Heavy), Rookery Gargoyle (Flier), from section 4.1 of `game-plan/ENEMIES-bosses.md`.

How to read a card:

- The role kits in `game-plan/ENEMIES-bosses.md` section 2 own every number: tell seconds, sizes in L, damage class, setting names. A card restates a number only in the Overrides column, with the setting and the new value.
- Key poses follow LR39: at least one tell pose for every 0.35 s of the kit's tell (never fewer than 3), the last one held as the mark completes; one impact pose per damage beat, landing when that beat's damage starts, plus one travel pose for a strike that travels; 3 or more recovery poses, with the opening pose held and breathing when the recovery is open. No picture is frozen longer than 0.25 s: every hold keeps small motion (breath, cloth, chain, glow).
- The first loop of a boss's first fight in a run plays each tell 0.2 s longer (`boss_first_loop_extra_tell_s`, owner `ENEMIES-bosses.md` section 1). Later loops, a second fight with the same boss in the same run, and the loop after a revive get no extra time. The extra time is spent in the last tell pose, which keeps its small motion; no extra pose is painted.
- The opening bonus is a named setting in `BALANCE.md` (LR44): `open_bonus_boss` for the six bosses, `open_bonus_giant` for the giants. No card states its value. Every open window below takes it.
- Every boss on this sheet is painted facing right in three-quarter view, as on EN4, EN5, EN9 and EN10 (MEASURED), and mirrored for left. Mirroring locks during a tell and a strike (the behaviours file's facing rule).
- Size: every boss and giant is boss size, 2.5 times a regular (the spine), about 1.6 L across the body against the mounted knight's 1 L.
- Deaths follow the house rule: by element, a short fading spray, no pools, no dismemberment. Each death starts with the shared 0.12 s hitstop and dust ring from section 1 of the bosses file.
- On a revive in a fight (LR34) every boss goes to its Rest key poses for 2.0 s and then starts its loop from the first attack.

## Siege-Breaker Ogre (Breaker)

- Picture: EN4-1, drawn. MEASURED: green-grey ogre in a horned iron helm with red eyes; chains crossing the chest; a small iron grate strapped over the heart; a banded, iron-capped log club on the right shoulder held in both hands; a torn red and tan loincloth; heavy boots. Stronger form EN9-1, drawn: a double-headed iron maul bound with chain.
- Body and gait: a hunched brute on two legs. Walks with long heavy steps, club on the shoulder, always facing the rider. It never strafes. Painted facing right.
- Painted apart: the club (swings on its own pivot at the hands); the chains (sway with each step); the head (turns 20 degrees to track the rider at rest). At rest the club bobs on the shoulder with the breath.
- Entry: 1, it shoulders through the ring wall at the edge marker, stakes bending aside; 2, one stamp inside the ring, dust; 3, it rolls its shoulders and the club settles on the right shoulder; 4, head lowers toward the rider, red eyes lit.
- Rest: 1, standing, club on shoulder, chest heaving; 2, a snort, steam from the helm's nose; 3, weight shifts to the other foot. Small motion: chains swing, breath steam.
- Opening pose: the club's head rests on the ground, both hands on the haft, shoulders heaving, breath steaming. Held and breathing: shoulders rise and fall, chains clink, steam puffs from the helm.
- Flinch: 1, head snaps back, helm horns tilt; 2, one step back, club wobbling; 3, recovers the grip.
- Death: 1, drops to one knee, club slipping; 2, the club falls flat with a thud and dust; 3, it topples forward onto its hands; 4, it crumbles into a short dark-red spray and dust that fades over 1.0 s.

| Attack | Kit card | Tell poses | Strike poses | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| Breaker Charge | B1 | 4: club swings down off the shoulder, eyes on the rider; club levelled forward like a ram, head drops behind it; back boot scrapes once, dust; boot scrapes again, body coiled low (held as the lane fills) | 2: travel pose, a charging run with the club levelled and chains flying back; impact pose, the leading club end at the lane's front 1 L as the damage starts | 3: skid with heels dug in; club driven into the ground to stop; straightens and turns to the rider. If it hits the ring wall, Wall Stun instead (the kit's counter) | Charge lane FX6-2 and FX6-3 from its feet along the locked line | none |
| Overhead Smash | B2 | 3: both hands take the haft and the club swings back over the shoulder; club rises high overhead, body arched back, chains swinging; held at the top, eyes on the ring's centre | 1: the downswing lands, the club's head buried in the flagstones as the ring's damage starts, chips flying | 3: club stuck, it hauls with both arms; one boot braced on the haft; club comes free and swings back to the shoulder. Open (`open_bonus_boss`), the opening pose's breathing on the haul | Landing ring FX6-7 centred 1.8 L ahead of its front edge | none |
| Quake Stomp | B3 | 3: club goes back onto the shoulder; right foot lifts high, knee to chest; held on one leg, dust lifting from the ground around it | 1: the foot drops and the band starts at 1 L as the damage starts; the travelling band is the FX, not a pose | 3: both feet planted, swaying; a step forward; club back on the shoulder | Shockwave ring FX6-8 with its gap placed by the LR29 rule (bosses file, section 1) | none |
| Twin Charge (stronger form) | B4 | 4 for the first lane, as B1 but with the maul; 4 for the second lane: plants its feet at the end of the first run; wheels round with the maul swinging wide; lowers the maul toward the new lane; coils low (held) | 2 per run, as B1 with the maul: travel; impact | 3: as B1 after the second run, or Wall Stun | Two Charge lanes, the second drawn only when the first run ends | none |

- Signature: Wrong Foot (rewritten under lead ruling LR51: the Wall Stun is the Breaker kit's counter, not a signature; it stays on this body as the kit wrote it).
- Sees: the Ogre never strafes. It turns to face the rider on heavy shuffle steps, one step for every 30 degrees (`ogre.turn_step_deg` = 30). Every step kicks a puff of dust and makes the chains swing, and the third quick step plants a boot across the other.
- Happens: if the Ogre has to turn more than `ogre.wrongfoot_turn_deg` = 90 degrees within `ogre.wrongfoot_window_s` = 1.0 s while it is resting or in a recovery that is not open, its boots cross. It stumbles to one knee, the club's head hits the ground, and it is open for `ogre.wrongfoot_open_s` = 1.8 s (`open_bonus_boss`). It can be staggered. The rest is used up, so the next attack's tell starts as the opening ends. It happens at most once per loop.
- Can do: after a Charge or a Smash, ride a tight pass close past its shoulder, or circle it within about 2 L, so it must spin to keep facing you. Passing at 1.5 L at riding speed sweeps about 106 degrees in 1.0 s, so a close pass works and a wide one does not. Then punish the kneel.
- Never: it never trips during a tell, a strike or an opening, and no harmful area is made by the stumble.
- Wrong Foot key poses: 1, a fast shuffle step, dust under the boot; 2, a second step, chains flung out; 3, the boots cross and it lurches, arms out; 4, down on one knee with the club's head on the flagstones, held and breathing as the opening pose; 5, it pushes up on the club (the opening ends).
- Kit counter kept (Wall Stun, `breaker.wall_stun_s`): if a Charge reaches the ring wall, the club cracks into the stakes and it reels, open. Wall Stun key poses: 1, impact recoil, club bouncing off the stakes and splinters flying; 2, reeling back, helm askew; 3, dazed sway, eyes unfocused, three small birds of dust circling the helm; 4, shakes its head and lifts the club (the stun ends).
- Stronger form, levels as the bosses file's table sets: the log club becomes a double-headed iron maul bound with chain (EN9-1, drawn). Added attack B4 Twin Charge as in the table, slotted after Quake Stomp. If the first run ends in the wall, the Ogre takes Wall Stun and the second run is cancelled before its lane shows; the stun teaches the same lesson twice as hard.
- Sounds needed: `ogre_snort`, `ogre_boot_scrape`, `ogre_chain_rattle`, `ogre_timber_creak`, `ogre_grunt_inhale`, `ogre_club_impact`, `ogre_quake_rumble`, `ogre_wall_crack`, `ogre_dazed_groan`, `ogre_shuffle_step`, `ogre_stumble_thud`, `ogre_death_fall`; stronger form adds `ogre_maul_whirl`.

## Brigand Quarrelmaster (Marksman)

- Picture: EN4-2, drawn. MEASURED: a masked brigand in a ragged green hooded cloak with gold-yellow edges; a heavy wooden repeating crossbow held across the body with five bolt heads showing side by side at its front; a crank handle at its left side; a quiver of red-fletched bolts on the hip; boots and leather bracers. Stronger form EN9-2, drawn: a deeper crossbow bank with a second row of bolts and a wheel at its side.
- Body and gait: a man on foot. Backs off at Run, circles sideways at Walk with the crossbow up. Painted facing right.
- Painted apart: the crossbow (aims on its own pivot at the shoulder); the crank handle (spins on its own); the cloak (sways). At rest the bow is held low across the body and the crank ticks slowly.
- Entry: 1, it vaults the stakes, cloak flaring; 2, lands in a crouch; 3, stands and swings the crossbow up; 4, a quick turn of the crank, a click.
- Rest: 1, crossbow low, head turning to the rider; 2, a half step sideways; 3, a thumb rolls along the bolt heads. Small motion: cloak edges, crank ticking.
- Opening pose (Reload): down on one knee, the crossbow's foot on the ground, cranking hard as five fresh bolts slide in one by one. Held and breathing: the crank turns, the shoulders heave, the bolts click in.
- Flinch: 1, the hood jerks back; 2, the crossbow dips; 3, it steadies.
- Death: 1, the crossbow drops from its hands; 2, it clutches its chest and sinks to its knees; 3, it falls on its side; 4, a short dark-red spray, the cloak fading last.

| Attack | Kit card | Tell poses | Strike poses | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| Fan Volley | M1 | 3: crossbow up to the shoulder; left hand winds the crank one turn; head bent to sight down the bolts, cloak still (held) | 1: release kick, the bow jumping up as the five bolts leave | 3: bow kicks up; half step back; bow lowered with the crank spinning (signature window) | Five Bolt lines FX6-1 from the bow's mouth | none |
| Tracking Burst | M2 | 3 for each line: shoulders twist to the new aim; crank click; sighting (held as that line fills); the bow turns between lines on its pivot | 1 per bolt: a small release kick | 3: as M1 | Three single Bolt lines, each locked from the bow's mouth when it appears | none |
| Fall Back | M3 | 3: left hand flings a bag at its own feet; crouches to spring; held, knees bent, eyes on the rider | 1: travel pose, the leap back with cloak streaming; the caltrops hit the ground as the patch's damage starts | 3: lands in a crouch; crossbow comes up; stands | Four Landing rings FX6-7 where it stood, then the striped caltrop patch | none |
| Bolt Wall (stronger form) | M4 | 4: the doubled bank swings up; crank wound once; crank wound twice; back foot braced (held) | 1: both rows fire together, the recoil rocking it | 3: dragged a step back; bank lowered; breathing hard with the bank resting. Open (`open_bonus_boss`) | Ten Bolt lines from the bow's mouth, as the kit's M4 | none |

- Signature: Crank Wind.
- Sees: after every Fan Volley the crank handle spins by itself with a fast ratchet clatter and a glint on the gear, for `quarrel.crank_wind_s` = 1.0 s. While it spins the Quarrelmaster cannot leap.
- Happens: if the rider comes within 2.5 L while the crank spins, Fall Back cannot fire. The Quarrelmaster fumbles: it grabs at the spinning crank, the bow tips, and it stands open for `quarrel.jam_open_s` = 1.5 s (`open_bonus_boss`).
- Can do: ride out past the edge of the fan and in at the shooter while the bolts fly, and arrive inside 2.5 L before the clatter stops. That turns the chase into a dash past the fan (LR471 (3) point 5).
- Never: the jam never fires a bolt, and a jam never happens during Tracking Burst, so the rule is one thing to learn.
- Crank Wind key poses: 1, the crank spins, its hand reaching for it; 2, the fumble, bow tipping forward, eyes wide; 3, the jam held, both hands on the bow, cloak still swaying; 4, the crank caught and stopped.
- Stronger form, levels as the bosses file's table sets: the doubled ten-bolt crossbow (EN9-2, drawn). Added attack M4 Bolt Wall as in the table, slotted between Tracking Burst and the second Fan Volley. The crank still spins after each Fan Volley, so the signature stays.
- Sounds needed: `quarrel_crank_ratchet`, `quarrel_click`, `quarrel_bow_creak`, `quarrel_release`, `quarrel_caltrop_bag`, `quarrel_leap`, `quarrel_crank_clatter`, `quarrel_fumble`, `quarrel_reload_click`, `quarrel_death`; stronger form adds `quarrel_double_release`.

## Powder-Badger (Bombardier)

- Picture: EN4-3, drawn. MEASURED: a broad badger in a leather cap and an orange-brown apron; a wooden frame with three kegs on its back; a coil of rope and a hooked knife on the belt; a lit match cord with a flame in the right hand; the left paw resting on a keg on the ground. Stronger form EN9-3, drawn: one great barrel on its back with three lit fuses on the lid.
- Body and gait: a stout animal on two legs. Waddles at Walk, scuttles away at Run with its frame bouncing. Painted facing right.
- Painted apart: the keg frame (each keg its own layer so it can be removed); the match cord (flame flickers); the apron. At rest the flame flickers and the kegs clink.
- Supply: the frame, the ground keg and the great barrel are a picture of supply, not a counted store; what an attack takes off the body comes back in the rest or opening that follows, never during a tell (`ENEMIES-bosses.md` 2.3, `LR106`).
- Entry: 1, it shoves through the stakes backside first; 2, turns round, kegs swaying; 3, blows on the match until the flame flares; 4, grins, teeth showing.
- Rest: 1, standing, match held up; 2, it checks a keg strap; 3, it sniffs the air. Small motion: flame, nose twitch.
- Opening pose: it sits on a keg, mops its brow with the apron, and lights a new match from the old. Held and breathing: belly rises and falls, two flames flicker.
- Flinch: 1, it ducks with its paws over its cap; 2, the kegs rattle; 3, it peeks out.
- Death: 1, it drops the match; 2, it sits down hard; 3, it slumps over its keg; 4, a short dark-red spray and a puff of black powder, fading.

| Attack | Kit card | Tell poses | Strike poses | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| Keg Lob | Bo1 | 3 per throw: reaches back over the shoulder to pull a keg; touches the match to its fuse; arm cocked back (held as the ring starts) | 1 per keg: the keg bursts in its ring as the damage starts; the throw follow-through is shown at the throw, not at the burst | 3: pats the empty slot on its frame; looks at the ring; grins | Three Landing rings FX6-6 and FX6-7, one per throw | none |
| Fuse Roll | Bo2 | 3: sets a keg on its side; lights it; crouches with the keg under its paw (held) | 2: travel pose, the rolling keg (its own 3-step roll layer); impact pose, the burst in the end ring as the damage starts | 3: straightens; shades its eyes to watch; claps once | Charge lane and end Landing ring | none |
| Powder Ring | Bo3 | 6: unhooks the first keg; drops it to the left; drops one to the right; drops one in front; drops the last behind; crouches between them, paws over its ears (held) | 1: all four burst together as the damage starts; it cowers in the safe middle | 3: straight into the opening pose, first a cough, then soot shaken off, then the sit | Four Landing rings at the square's corners | none |
| Great Barrel (stronger form) | Bo4 | 7: unshoulders the barrel with both arms; sets it down; slaps the lid; first fuse burning; turns to run; running (walk cycle at Run); looks back over its shoulder (held as the last fuse burns) | 1: the barrel bursts as the damage starts | 3: wherever it stands, into the opening pose; if caught in its own blast, the self-blast stun first | One large Landing ring with three fuse marks burning in turn | none |

- Signature: Hold Still (rewritten under lead ruling LR51: the self-blast is the Bombardier kit's counter, not a signature; it stays on this body as the kit wrote it).
- Sees: the Badger aims Keg Lob by sound (PROPOSAL; its eyes are drawn small, to be shown on its key-pose sheet). Through each throw's tell its nose and whiskers twitch toward the rider's hoofbeats, and a small ring of hoof-dust puffs under the horse with every stride. When the horse stops, the puffs stop and the Badger's ears swing about, hunting.
- Happens: if the rider has stood still for the last `badger.still_s` = 0.6 s before a throw's ring would appear, the Badger loses him. No ring is drawn and no keg flies. It holds the lit keg, sniffing, until the fuse burns its paw: it yelps, drops the keg, and the fuse sputters out with a puff of smoke and no blast. It shakes its singed paw, open for `badger.singed_paw_open_s` = 1.5 s (`open_bonus_boss`), and the rest of that Keg Lob is cancelled.
- Can do: dodge the first keg's ring, then let go of the controls so the horse stops (with no input he stands still, `GAME-PLAN-systems.md` D2), outside every live ring. Stand still through the next throw's tell and punish the yelp. Helpers can still reach a horse that stands still, so it is a choice with a cost.
- Never: a dropped keg never bursts, the play works only on Keg Lob, and a ring already drawn always lands.
- Hold Still key poses: 1, keg raised, nose twitching, ears swinging; 2, sniffing left and right, the fuse burning short; 3, the yelp, paw flung open, the keg falling; 4, shaking the singed paw, held and breathing as the opening pose; 5, it relights the match (the opening ends).
- Kit counter kept (the self-blast, `bombardier.self_blast_share`): a blast that catches the Badger costs it that share of its health and stuns it for 1.5 s, open; Boar Raiders caught in a blast die. Self-blast key poses: 1, blown off its feet, cap flying; 2, sitting in soot with singed fur, eyes spinning; 3, coughing a puff of smoke; 4, picks up its cap (the stun ends).
- Stronger form, levels as the bosses file's table sets: one great barrel with three lit fuses (EN9-3, drawn). Added attack Bo4 Great Barrel as in the table, slotted after Powder Ring. Keep it inside the barrel's ring and the kit's self-blast costs it most of the loop. Hold Still still works on its Keg Lob.
- Sounds needed: `badger_fuse_hiss`, `badger_throw_grunt`, `keg_whistle`, `keg_burst`, `keg_roll`, `badger_four_fuses`, `badger_cough`, `badger_match_strike`, `badger_sniff`, `badger_yelp`, `fuse_sputter`, `badger_death`; stronger form adds `barrel_slosh`, `barrel_burst`.

## Battlement Gargoyle (Skylord)

- Picture: EN5-1, drawn. MEASURED: a moss-covered winged stone gargoyle with curled ram's horns, a hooked beak with teeth, a long barbed tail, and a block of masonry carried in its hind claws with rubble falling from it. Stronger form EN10-1, drawn: a second, smaller pair of wings below the first.
- Body and gait: flies at Run over the ring, always with a ground shadow. Painted facing right, wings spread.
- Painted apart: the wings (beat on their own pivots); the tail; the carried block. At rest the wings beat slowly and grit falls from the block.
- Entry: 1, its shadow crosses the ring before it; 2, it drops over the stakes with wings wide; 3, it beats twice to hover; 4, it screeches, beak open.
- Rest: 1, hovering, slow wingbeats; 2, the tail lashes; 3, the head turns to the rider. Small motion: falling grit, moss tufts.
- Opening pose: landed in the middle of the ring, wings spread flat on the ground, chest heaving. Held and breathing: the wings twitch, grit puffs at each breath.
- Flinch: 1, chips burst from the chest; 2, it rocks back; 3, it snaps its beak.
- Death: 1, its wings crack; 2, it drops to the ground; 3, it breaks into large stones; 4, the stones crumble to dust and moss, fading.

| Attack | Kit card | Tell poses | Strike poses | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| Swoop | S1 | 4: wings up for the climb; climbing steeply out of view (shadow shrinking); shadow slides to the lane's start; shadow small and still, a whistle rising (held) | 2: travel pose, the dive with wings swept back, talons forward; impact pose, the leading 1.8 L as the damage starts | 3: the perch: lands at the far end; wings half folded; head low. Open (the kit's perch, `open_bonus_boss`) | Stampede lane FX6-4 and FX6-5, with an edge marker if the start is off screen | none |
| Block Drop | S2 | 3: flies to above the rider; hovers with heavy wingbeats; lifts the block in both claws (held) | 1: release, the block landing in the ring as the damage starts | 3, during the loop's rest: flies to the ring wall; claws into the stakes; tears a new block free | Landing ring FX6-6 with the block's shadow growing inside it | none |
| Rookery Call | S3 | 3: lands; rears up on its hind legs, wings flung wide; beak open (held) | 1: the shriek as the band's damage starts | 3: crouch; wings beat; takes off | Shockwave ring from its body; dashed grey entry marks for the Rookery Gargoyles | none |
| Cross Swoop (stronger form) | S4 | 4 for the first lane, as S1; 4 for the second: banks out of view at the end of the first lane; shadow swings round; shadow slides to the second lane's start; still (held) | 2 per dive, as S1 | 3: the perch after the second dive | Two Stampede lanes crossing at the rider's position at lock, both outlined from the first frame, the second filling only after the first dive ends | none |

- Signature: Stone on Stone.
- Sees: a fallen block from Block Drop stays on the floor as a solid stone for `skylord.block_life_s`. When a Swoop lane is drawn through a fallen block, the lane mark ends at the block and the block's face shows a bright crack.
- Happens: the gargoyle's dive ends against the block. It crashes into it, the block shatters, and the gargoyle lies stunned on the ground for `gargoyle.block_crash_open_s` = 2.0 s, open (`open_bonus_boss`). The perch is replaced by the crash.
- Can do: after a Block Drop, stand so the fallen block is between you and the gargoyle when the next Swoop locks on you. The lane stops short of you, and the gargoyle lies open at the block.
- Never: the block never moves, the shortened lane always shows where the dive stops, and a shattered block's pieces do no harm.
- Stone on Stone key poses: 1, impact, the block bursting into chunks; 2, the gargoyle tumbling over the rubble, wings tangled; 3, on its back, legs in the air, beak open; 4, rolling over and pushing up (the crash ends).
- Stronger form, levels as the bosses file's table sets: a second, smaller pair of wings below the first (EN10-1, drawn). Added attack S4 Cross Swoop, slotted after the second Swoop's perch. A block can stop either dive of the cross.
- Sounds needed: `gargoyle_wingbeat`, `gargoyle_climb_whistle`, `gargoyle_dive`, `stone_grind_claws`, `block_fall_whoosh`, `block_impact`, `gargoyle_shriek`, `gargoyle_crash`, `gargoyle_death_crumble`; stronger form adds `gargoyle_second_wings`.

## Skull-Banner Warchief (Warlord)

- Picture: EN5-2, drawn. MEASURED: a heavy boar-man with tusks in a white fur mantle over scale mail and a ragged teal cloak with white stripes; a tall standard topped by a horned ox skull, a teal and white banner hanging from a crossbar; a curved scimitar in the right hand. Stronger form EN10-2, drawn: the standard with three crossbars and three banners one above the other.
- Body and gait: a heavy figure on two legs. Paces at Slow near its planted standard. Painted facing right.
- Painted apart: the standard (its own layer, planted or carried); the banner cloth; the scimitar arm; the cloak. At rest the banner ripples and the skull's jaw rattles.
- Entry: 1, the skull standard appears over the stakes; 2, it strides through holding the standard high; 3, it plants the standard with a stamp; 4, it raises the scimitar and snarls.
- Rest: 1, standing by the standard; 2, it taps the scimitar on its boot; 3, it looks over its guards. Small motion: banner ripple, fur mantle.
- Opening pose: it leans on the banner pole with both hands, head bowed, tusks dripping. Held and breathing: the back rises and falls, the banner hangs slack.
- Flinch: 1, it staggers back; 2, the mantle flies up; 3, it plants its boots.
- Death: 1, the scimitar drops; 2, it clutches the pole; 3, the standard tilts and falls with it; 4, a short dark-red spray, the banner settling last.

| Attack | Kit card | Tell poses | Strike poses | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| Call to Arms | W1 | 3: plants the standard's foot with a stamp; raises the scimitar high; mouth open on the first horn blast (held) | 1: the scimitar points at a mark as the first guard steps in (no damage) | 3: lowers the scimitar; points it at the rider; steps back to the standard | Dashed grey entry marks at four points of the ring | none |
| Rallying Roar | W2 | 3: throws its head back; chest swelling; standard shaken overhead (held) | 1: the roar as the gust starts (it never hurts the knight) | 3: slams the standard down; snorts; turns to the rider | Neutral gust from the banner: separated thin pale puffs of road dust and straw, with no ring line, no band edge, no fill, no glow on the floor, never the danger colour; pale gold rim glow on the guards | none |
| Scimitar Reave | W3 | 3: draws the scimitar back across its body to the far hip; crouches; banner held behind (held) | 1: the sweep across the cone as the damage starts | 3: blade low and wide; straightens; steps back toward the standard | Cone in front of it | none |
| Muster Line (stronger form) | W4 | 4: raises the three-tier standard high; swings it back; swings it down to point along the lane; held pointing, six drum beats | 1: the point as the spectral row starts to march | 3: lowers the standard; plants it; snorts | The row's whole path, way B (`FX6-5`): the ring's floor from the wall behind it to the far wall, on both sides of one clear aisle 2.1 L wide (the gap's path, LR471 (5)); the fill sweeps with the march over the 1.2 s tell; edge markers at the start wall (`LR105`) | none |

- Signature: Strike the Standard.
- Sees: the planted standard is a target with its own small bar under the skull. While it stands, guards within 3 L of it glow at the rim and take less damage (`warlord.banner_guard_share`).
- Happens: when the standard has taken `warchief.standard_topple_share` of the boss's health in damage (the value is `BALANCE.md`'s), it topples. Every guard's glow goes out, and the Warchief breaks off what it was doing to run and raise it; nothing leaves its hands for the ground (`LR107`). While it heaves the pole upright it stands with its back to the rider for `warchief.raise_open_s` = 2.0 s, open (`open_bonus_boss`). Then the standard stands again with a full bar. Once per loop.
- Can do: hit the standard, not the guards, and pull the guards away from it. Then punish the Warchief's back while it raises the pole.
- Never: a toppled standard never falls on the rider, and a guard never gains its glow back until the standard stands.
- Strike the Standard key poses: 1, the standard topples, the skull bouncing; 2, the Warchief turns and lunges for the pole, thrusting the scimitar through its belt at the right hip; 3, back to the rider, heaving the pole up with both arms, the scimitar at the hip; 4, the standard upright, the scimitar back in the hand, it plants it with a stamp (the opening ends).
- Stronger form, levels as the bosses file's table sets: the three-tier standard with three banners (EN10-2, drawn). Added attack W4 Muster Line, slotted after Rallying Roar. The taller standard is a larger target.
- Sounds needed: `warchief_horn_blast`, `warchief_stamp`, `warchief_war_cry`, `warchief_blade_scrape`, `warchief_snarl`, `standard_topple`, `warchief_heave`, `warchief_death`; stronger form adds `muster_drum`.

## Fox Plunder-Rider (Runner)

- Picture: EN5-3, drawn. MEASURED: a fox in a teal hooded cloak over gold-trimmed armour riding a tusked brown boar; a treasure chest on the boar's back heaped with crowns, goblets and gems; coins spilling behind. Stronger form EN10-3 take 2, drawn: the boar pulls a wheeled cart heaped with chests and sacks; the fox wears a stolen gold crown.
- Body and gait: a boar at Run with Sprint bursts, the fox riding. Painted facing right.
- Painted apart: the fox (rides on its own layer and twists round); the chest and its spill; the boar's legs. At rest the fox's ears turn and coins glint.
- Entry: 1, it bursts through a gate in a spray of coins; 2, the boar skids; 3, the fox looks round and grins; 4, the boar paws the ground.
- Rest (while running): 1, the run cycle; 2, the fox glancing back; 3, the fox adjusting the chest. Small motion: cloak and tail streaming, coins bouncing.
- Opening pose: the boar skids to a halt, blowing, and the fox looks back over its shoulder with its ears flat. Held and breathing: the boar's flanks heave, the fox's tail flicks.
- Flinch: 1, the fox ducks; 2, the boar squeals; 3, a coin spurt.
- Death: 1, the boar stumbles; 2, the fox tumbles off; 3, the chest bursts open; 4, a short spray and a ring of coins, fading.

| Attack | Kit card | Tell poses | Strike poses | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| Caltrop Spill | R1 | 3: the fox reaches back to a sack on the boar's flank; draws its hooked knife; holds the knife at the sack (held as the rings fill) | 1: the sack slit and caltrops pouring as the patch's damage starts | 3: the fox sheathes the knife; looks ahead; urges the boar on | Five Landing rings behind it, then the striped patch | none |
| Knife Flick | R2 | 3: the fox twists round in the saddle; three knives fanned between its fingers; arm cocked (held) | 1: the throw as the knives fly | 3: turns forward; grabs the reins; leans into the run | Three Bolt lines backward | none |
| Wheel and Gore | R3 | 3: the boar plants its forefeet; wheels round 180 degrees; head down with tusks forward, fox clinging (held) | 2: travel pose, the charge; impact pose, the tusks at the lane's leading edge | 3: into the opening pose | Charge lane from the boar toward the rider | none |
| Cart Fishtail (stronger form) | R4 | 3: the boar swerves hard; the cart begins to slew outward; the cart at the edge of its swing (held) | 1: the cart swings through the cone as the damage starts | 3: the cart rights itself on two wheels; it thumps down, coins spilling; the boar runs on | Cone behind the cart | none |

- Signature: Head Off.
- Sees: a faint dust trail (neutral, not the danger colour) shows the path the Runner will take for the next `fox.path_preview_s` = 1.5 s, curving along the inside of the ring wall.
- Happens: if the rider gets onto that path ahead of the Runner, within `fox.headoff_range_L` = 1.5 L in front of it, the boar shies. It rears, squeals and turns, then stops in the opening pose for `runner.opening_s`, open (`open_bonus_boss`). It also spills a spray of coins (counted in `runner.trail_gold_cap`).
- Can do: cut across the ring's chord to the trail's end instead of chasing from behind. Plant the horse on the trail and wait.
- Never: heading it off never hurts the rider, and the trail is never a lie: the Runner follows it unless it shies.
- Head Off key poses: 1, the boar rears with forefeet up; 2, the fox clutching the chest, eyes wide; 3, the boar lands sideways, coins flying; 4, into the opening pose.
- Stronger form, levels as the bosses file's table sets: the boar pulls a wheeled cart and the fox wears a stolen crown (EN10-3 take 2, drawn). Added attack R4 Cart Fishtail, after Knife Flick. Its chest is always 5 (`runner.dread_chest`).
- Out of reach and spilled gold (lead ruling LR63): the Fox is always hittable. It never burrows or flies, so `fox.unreachable_max_s` = 0 and the escape bar never stops for it. Each kit health spill (every fifth of its health, `runner.spill_every_share`) drops one pouch and five coins (`fox.spill.pouches` = 1, `fox.spill.coins` = 5, 15 gold before the land factor; pickups as `BALANCE.md` names them: coin 1, pouch 10). The Head Off spray and the stronger form's cart thump each drop five coins (`fox.headoff.coins` = 5, `fox.cart_thump.coins` = 5). All of them count toward `runner.trail_gold_cap`; a spill past the cap drops nothing.
- Escape (LR32): the escape bar runs only while the fight is live. At `runner.escape_s` the Runner finishes the attack under way, starts no other, and rides for the gate farthest from the knight. Key poses: 1, the fox points at the gate; 2, the boar's full Sprint; 3, through the gate, the fox waving its tail. Its helpers fade with no reward. The ring breaks into gems worth `runner.escape_payout_levels` (half a middle boss's payment). No chest and no gold pile. Coins it spilled are ordinary coins: those on the ground stay to be picked up, up to `runner.trail_gold_cap` for the fight.
- Sounds needed: `fox_yip`, `boar_squeal`, `boar_hoof_skid`, `sack_tear`, `caltrop_patter`, `knife_draw`, `knife_flick`, `boar_charge`, `coin_spill`, `gate_unbar`, `fox_escape_laugh`, `fox_death`; stronger form adds `cart_wheel_grind`, `cart_thump`.

## Giant Boar Raider (giant of the Swarmer)

- Picture: EN3, drawn (top right of the sheet). MEASURED: a tusked boar-man in riveted plate pauldrons and a mail shirt, a broad cleaver in the right hand, a round wooden shield with an iron boss on the left arm, a belt hung with trophies including small iron helms. Size: boss size, 2.5 times the regular. Painted facing right.
- Body and gait: a heavy walker on two legs. Walks at the rider. Painted apart: the cleaver arm; the shield arm; the belt trophies (sway).
- Entry: 1, it shoulders through the stakes, shield first; 2, it bangs the cleaver on the shield once; 3, it snorts, tusks up.
- Rest: 1, shield up; 2, cleaver resting on the shoulder; 3, it snorts. Small motion: trophies swinging, breath.
- Opening pose: leans on its cleaver, snout down, sides heaving, shield dragging on the ground. Held and breathing.
- Flinch: 1, the shield knocked aside; 2, a step back; 3, the shield back up.
- Death: 1, drops the cleaver; 2, sinks to its knees; 3, falls forward on its shield; 4, a short spray, fading.
- Attacks inherited: Hook (the Swarmer's attack card in `ENEMIES-behaviours.md`, giant row: Cone 1.9 L, 55 degrees). Tell 3: cleaver drawn back; shield tucked; weight on the back foot (held). Strike 3 (the regular's three strike poses repainted at boss size, `ENEMIES-behaviours.md` Giant Hook, 3/3/3): S1, the impact pose, the hooking cut, exactly as the damage starts; S2, the follow-through across the body; S3, the overshoot and settle, shield coming back. Recovery 3: cleaver low; step forward; shield up.
- Giant-only move: Warcry Rally (card G1 in the bosses file, all numbers there). Tell 3: bangs the cleaver against the shield; bangs again; throws back its head (held). Strike 1: the bellow as the band starts. Recovery 3: lowers the shield; snorts; lumbers on. Mark: Shockwave ring from its body and six dashed grey entry marks. What the rider does: be outside the band, then reap the six Boar Raiders with area weapons.
- Sounds needed: `giant_boar_snort`, `cleaver_on_shield`, `giant_boar_warcry`, `distant_squeals`, `cleaver_hook`, `giant_boar_death`.

## Giant Gargoyle Hound (giant of the Pack Flanker)

- Picture: EN3, drawn (bottom left of the sheet). MEASURED: a moss-flecked stone hound with small wings, curved horns and a snarling mouth, an iron collar with a broken chain trailing, low and stretched forward. Size: boss size. Painted facing right.
- Body and gait: four legs, low; runs at the rider in a crouched lope. Painted apart: the wings (twitch), the chain (drags and swings), the head.
- Entry: 1, it leaps the stakes; 2, lands low, chain clattering; 3, it snarls with its wings up.
- Rest: 1, crouched; 2, panting; 3, the wings shiver. Small motion: chain sway, breath.
- Opening pose: sits back on its haunches, wings drooped, tongue out, chain collar slack. Held and breathing.
- Flinch: 1, it yelps and flattens; 2, it shakes its head; 3, it rises.
- Death: 1, legs buckle; 2, rolls on its side; 3, cracks into stones; 4, dust and moss, fading.
- Attacks inherited: Cut-in (the Pack Flanker's attack card, giant row: Charge lane FX6-2, 1.3 L wide, 2.25 L long). Tell 3: drops low; hind legs bunch; eyes locked on the lane's end (held). Strike 3 (as the behaviours file's Giant Cut-in, 3/3/3): S1, the launch off the hind legs; S2, the travel pose, the lunge with the forelegs reaching; S3, the arrival at the lane's end as movement ends, with no second hit. The leading body can hit once at any point of the travel. Recovery 3: skid; turn; crouch.
- Giant-only move: Pounce Chain (card G2 in the bosses file, timeline there; three Charge lanes FX6-2). Tell 3 for the first lane: drops low; hind legs bunched; chain collar swinging (held). Between lunges, the 0.15 s land crouch is the third pose of each Cut-in strike, held. Strike 2 per lunge: travel; impact. Recovery 3: skids; flanks heaving; tongue out, open (`open_bonus_giant`). What the rider does: turn hard after each lunge.
- Sounds needed: `hound_snarl`, `hound_pant`, `chain_clatter`, `hound_lunge`, `hound_land`, `hound_death_crumble`.

## Giant Battering Rammer (giant of the Telegraphed Charger)

- Picture: EN3, drawn (bottom right of the sheet). MEASURED: a hunched, massively built brute in leather harness and a horned iron helm with a long iron face-plate like a ram's head, a log ram bound with iron straps on its back, bare fists wrapped in cord. Size: boss size. Painted facing right.
- Body and gait: two legs, bent forward under the log. Walks heavily. Painted apart: the log ram (unslings to the front); the helm.
- Entry: 1, it breaks through the stakes with its shoulder; 2, straightens under the log; 3, bangs its fists together.
- Rest: 1, bent under the log; 2, a grunt; 3, a stamp. Small motion: straps creaking, breath steam from the face-plate.
- Opening pose: the ram dropped across its feet, hands on its knees, head hung. Held and breathing.
- Flinch: 1, the helm rings; 2, a step back; 3, settles.
- Death: 1, drops the ram; 2, staggers; 3, falls across the ram; 4, a short spray, fading.
- Attacks inherited: Ram (the Telegraphed Charger's attack card, giant row: lane 1.9 L wide, 4.8 L long, Heavy). Tell 3: swings the log forward under the arm; lowers the head; scrapes a foot (held). Strike 3 (as the behaviours file's Giant Ram, 3/3/3): S1, the launch, first stride; S2, the travel pose, the run with the log levelled; S3, the arrival and brake as movement ends, with no second hit. The log's leading edge can hit once at any point of the travel. Recovery 3: skid; log down; heave up.
- Giant-only move: Wall Breaker (card G3 in the bosses file). Tell 4: swings the log ram off its back; levels it; stamps once; stamps a third time (held). Strike 2: travel pose, the run; impact pose, the ram driven into the ground at the lane's end as the end ring's damage starts. Recovery 3: the ram stuck upright; it heaves at it; it pulls it free, open (`open_bonus_giant`). What the rider does: leave the lane and its end ring, then hit it while the ram is stuck.
- Sounds needed: `rammer_growl`, `rammer_stamp`, `ram_iron_scrape`, `ram_run`, `ram_ground_impact`, `rammer_heave`, `rammer_death`.

## Pictures this land still needs

| Name | What | Drawn code or to be drawn |
|---|---|---|
| All six bosses, plain and stronger | Reference bodies | Drawn: EN4, EN5, EN9, EN10 (EN10-3 take 2) |
| Three giants | Reference bodies | Drawn: EN3 |
| Each boss | Key-pose sheet: entry, rest, opening, flinch, death, and every attack's tell, strike and recovery poses as listed above | To be drawn |
| Each giant | Key-pose sheet as above | To be drawn |
| Signature poses | Ogre Wrong Foot and Wall Stun, Quarrelmaster Crank Wind, Badger Hold Still and self-blast, Gargoyle Stone on Stone, Warchief Strike the Standard, Fox Head Off and escape | To be drawn |
| Props and marks | Ogre shuffle dust, Badger hoof-dust puffs and sputtering fuse, crank-spin glint, block crack glint, standard target bar, neutral dust trail, caltrop patch, falling block, rolling keg, great barrel fuse states | To be drawn |
| Arena wall | Sharpened stakes and torn blue banners, rising and breaking into gems | To be drawn |

## Decision records

| # | Decision | Vampire Survivors | Survivor.io | Dusk Knight | Why it is better for the player |
|---|---|---|---|---|---|
| K1 | Quarrelmaster's Crank Wind: a dash in past the fan earns an opening (LR471 (3) point 5) | UNKNOWN | The Manager boss leaves a second or two to run in after a throw ([AppGamer, Chapter 11](https://www.appgamer.com/survivorio/chapter-11-armory-warning)); a jam like this UNKNOWN | `quarrel.crank_wind_s` = 1.0, `quarrel.jam_open_s` = 1.5 | The rider learns to ride at a shooter past the edge of his fan, not away from it, and is paid for courage with a window he can see coming (LR471 (3) point 5) |
| K2 | Gargoyle's Stone on Stone: a fallen block stops a dive | UNKNOWN | UNKNOWN | `gargoyle.block_crash_open_s` = 2.0 | The Block Drop that threatened him becomes his tool; the shortened lane tells him the play worked before it lands |
| K3 | Warchief's Strike the Standard | Bosses have health and can resist effects; a breakable standard UNKNOWN ([VS Wiki, Enemies](https://vampire.survivors.wiki/w/Enemies)) | UNKNOWN | `warchief.standard_topple_share` (`BALANCE.md`), `warchief.raise_open_s` = 2.0 | Gives a reason to choose a target: the banner, not the crowd, and the guards' glow tells him why |
| K4 | Fox's Head Off: a neutral path trail and a reward for cutting it off | UNKNOWN | UNKNOWN | `fox.path_preview_s` = 1.5, `fox.headoff_range_L` = 1.5 | A chase that only rewards following is dull; reading the curve and cutting across is the skill the Runner exists to teach |
| K5 | Ogre's Wrong Foot: a close pass that makes it turn too fast trips it; the Wall Stun stays as the kit's counter | UNKNOWN: no boss with a turning limit was found in an opened source | STATED: against Corpsehound, move at 90 degrees while it winds up its rush ([The Clashify](https://theclashify.com/survivor-io-chapter-guide)); a trip UNKNOWN | `ogre.turn_step_deg` = 30, `ogre.wrongfoot_turn_deg` = 90, `ogre.wrongfoot_window_s` = 1.0, `ogre.wrongfoot_open_s` = 1.8 | LR51 takes the wall stun away as a signature. A brute that always faces you is beaten by making it turn, which teaches close riding round a Breaker from the first boss of the game; the shuffle steps show it working |
| K6 | Badger's Hold Still: stopping dead makes it lose the rider and burn its paw; the self-blast stays as the kit's counter | UNKNOWN | UNKNOWN | `badger.still_s` = 0.6, `badger.singed_paw_open_s` = 1.5 | LR51 asks for a signature beyond the self-blast. Stopping is the one control no other boss asks for, it costs the rider his safety from helpers, and the hoof-dust shows him why it works |
