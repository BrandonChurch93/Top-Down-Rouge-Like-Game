# Blackwood Weald boss and giant body cards

Roots, thorns and moonlight. Arena wall: a hedge of black thorn. Helpers: Briar Thrall, Dire Wolf, Barkskin Treant and Night Owlkin. Boss and giant choices below are PROPOSAL; still art is marked MEASURED.

- Use the role kits and fight rules in [ENEMIES-bosses.md](../ENEMIES-bosses.md), the giant rows in [ENEMIES-behaviours.md](../ENEMIES-behaviours.md) and the opening bonus settings `open_bonus_boss` and `open_bonus_giant` in [BALANCE.md](../BALANCE.md) (LR44). All openings use their matching bonus. Count the LR39 minimum from the kit's own tell. Any keys above that minimum stage the base tell. Ease separated layers and keep every hold alive, never frozen for longer than 0.25 s. All facings are mirrored.
- The first loop of a boss's first fight in a run plays each tell 0.2 s longer (`boss_first_loop_extra_tell_s`, owner: section 1 of [ENEMIES-bosses.md](../ENEMIES-bosses.md)). Later loops, and a second fight with the same boss in the same run, get no extra time. Hold the last wound-up pose with small motion for the extra time; add no painted key (LR79).
- LR29 applies at lock: reserve a path at least as wide as the shared safe gap, reachable at starting speed in the tell minus 0.3 s, through neither walls nor live marks. If placement cannot pass, use the plain kit result or plain role attack. Each damaging beat gets its own full mark; helpers pay no experience, gold or chests. Briar Snags is not active on named bosses or helpers in these fights. Giant Briar Thrall inherits it under LR74.
- On revive, play the boss's rest pose for `revive_boss_rest_s` (LR34, 2.0 s) and restart its loop. Cut live or waiting effect art in line with the shared revive rule; no bespoke signature bypasses the safety window.
- Pictures below use the proposed boss size, 2.5x regular scale, with a mounted knight beside each paint target. L is the mounted knight's length. Relative silhouette spans are paint targets, not hurtboxes.

## Bosses

### Hollow Sentinel (Breaker)

- Picture: EN22-3. MEASURED: forked, skull-like bark crown above an open orange heart cavity; dark knot sockets rather than separately bright eyes; yellow-green foliage; pale plates on shoulder and limbs; long, many-fingered root hands and broad rooted feet. No separate weapon. PROPOSAL size: taller than the mounted knight, hands wider than its crown.
- Body and gait: a split tree walking, right-facing three-quarter. The rear foot pulls out branch by branch as the forward foot grows a grip; wrists trail below the knees.
- Painted apart: crown and sockets, cavity glow, each long arm and claws, knees and roots, shoulder foliage. At rest the ember pushes light through the split and every leaf tips toward it.
- Entry (keys): folded crown and rooted knees; hands peel out and spread; sockets lift as the cavity opens.
- Rest (keys): cavity draws shut, claws hang, sockets level; split breathes outward and leaf tips rock.
- Opening pose: fingers planted out wide, crown sagging, sockets down; heart light throbs through the gap.
- Flinch (keys): plate shoulder jolts and near claws hook in, sockets turn away; fingers open as the head comes back.
- Death (keys): crown drops, roots loosen, fingers curl, chest dims, dry leaf dust folds in, short fading sap spray clears. No pool or broken parts.

| Attack | Kit card | Tell poses | Strike poses | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| Uproot Rush | B1 | 4: crown tips down, wrists hang; near fingers comb back, sockets level; heels pull loose, claws taper aft; body becomes a low wedge, sockets fixed down-lane | Impact: crown drives as forward root knuckles enter the lane; travel: shoulder plates rock, trailing claws furrow, sockets forward | 3: leading roots brake, sockets dip; fingertips rake for purchase, crown tilts; feet root and sockets lift. Wall Stun: grips hedge, crown rebounds, claws slide down as sockets lose focus, then one hand props the tilt | Charge lane FX6-2/3 from feet, capped by the first solid hedge | none |
| Twin Root Hammer | B2 | 4: hands rise past trunk, sockets down; elbows open to a Y, sockets seek the ring; crown arches as fingers curl overhead; claws hold side by side, sockets fixed at centre | Impact: both root fists hit together, crown gives, sockets drop | 3: hooks stick, sockets down; heart pushes against the hold, wrists tremble; claws peel free and sockets lift | Landing ring FX6-7 ahead at kit centre | none |
| Underroot Pulse | B3 | 4: elbows swing forward, crown dips; claws open like roots, sockets down; hips hinge over wide wrists; fingertips hold just above loam, sockets on the open wedge | Impact: both claws bore into soil and sockets jolt; travel: outward ground band buckles while wrists pulse and sockets stay down | 3: elbows slip outward, crown rises; fingers emerge one row at a time; roots steady and ember breathes in the opening | Shockwave ring FX6-8 with full route and LR29 gap | none |
| Split-Trunk Rush | B4 | 4 first: claws rake inward, crown bows; new arm thorns fan, sockets level; rear root tears up, wrists trail; split trunk points at lane as sockets lock. 4 second: toe roots spread, sockets turn; one wrist pivots around a root heel; shoulder pieces cant toward fresh lane; claws trail and sockets lock again | Beat 1 impact: white split lunges with foreknuckles; travel: chest pulses as roots run. Beat 2 impact: near root spears ground; travel: twisted crown and trailing thorn claws pull into line | 3: roots splay, sockets dip; heavy arms drag to sides; chest pulses as sockets settle. Wall Stun keys as B1; first-wall stop cancels second beat before its tell | Separate full Charge lanes; show second only under B4 rule | none |

- Signature: Crossed Graft.
- Sees: Once after B3 recovery, each root hand sends a shoot along a neutral ring on the floor. A dashed seam `sentinel.graft.seam_L` = 1.6 L long has hoof ticks on both sides. Hear two different creaks during `sentinel.graft.tell_s` = 1.4 s, with the shared first-loop extension. Lock the seam on clear floor within `sentinel.graft.reach_L` = 1.5 L of the rider; light the nearer side's ticks first. Key the palms flat, fingers burrowing, wrists drawing apart, then crown bowing over the split.
- Happens: No damage, solid wall or slow. At the first crossing through the seam, thin pale roots follow under the horse and the far ticks turn into return arrows. If the horse crosses the same seam back before the fill ends, the second root follows the new hoofbeats and loops across the first. Without the return crossing the two tips meet end to end and settle flat as the Sentinel lifts its fingers normally.
- Can do: Ride across the marked seam, turn on clear ground, and cross it back before the fill closes. The crossed roots pull against one another, splay both arms and tug open the ember cavity. Hold that split for `sentinel.graft.open_s` = 1.8 s with `open_bonus_boss`. Keys: shoulders jerk wide, sockets pitch down, fingers tremble against the crossing, then both hands free with a snap. The rider can approach either flank during the opening.
- Never: Root art never catches the horse or changes the arena boundary. Offer the seam only if both crossings can be reached by one clear out-and-back path at base speed; otherwise stay with the plain loop. Neither Wall Stun nor a hit to the roots can trigger this opening.
- Loop on this body: Resolve the neutral graft after B3 recovery and before any B4 tell. The graft's open hold, when earned, replaces the next plain rest, not a kit opening or Wall Stun.
- Stronger form, levels as the bosses file's table sets: to be drawn, wider white-gold split and black thorns along both arms. Added B4 above, after B3; either wall impact uses B1's Wall Stun, and the second lane never appears after a first-wall stop.
- Sounds needed: root tear, claw rake, twin timber hit, ground rumble, hedge creak, heart hush.

### Briar Huntmistress (Marksman)

- Picture: to be drawn. A gaunt pale ash-bark woman under a russet leaf hood edged in silver-green moss (`mean body luminance >= 0.40` against `LA2`'s `0.32` floor, PROPOSAL; Round 5 `EN44-1` sank at `0.304` on `0.317`, MEASURED). A living bow rises above her hood on one side with one taut, straight pale vine bowstring drawn cleanly from bow tip to bow tip through her right drawing hand (never bent behind the bicep); amber-brown briar darts (zero `#CD2449` danger crimson) prick out behind the other shoulder. Core body `1.15 L` wide by `1.85 L` tall, taller and narrower than the mounted knight. No antlers or bright armour.
- Body and gait: right-facing three-quarter. Toes find the moss sideways at Walk; she takes long backward steps at Run with the bow horizontal across her hips.
- Painted apart: hood fringe, eyes, bow limbs and string, dart fan, narrow hands, rolling quiver, skirt strips. String quivers against a loose leaf at rest.
- Entry (keys): drawn thin between two trunks, eyes under hood; lead foot slides in, bow low; bow turns upright, eyes rise.
- Rest (keys): canted bow, hood down, eyes across rim; fingers walk the string, hem flicks on each breath.
- Opening pose: one knee down, eyeline below the bow as the upper limb bends; loose string and skirt pulse.
- Flinch (keys): eye turns and hood splits sideways, bow held away; wrist rights the bow as she blinks.
- Death (keys): bow unbends, hand drops, hood falls across eyes, body folds, cut leaves shiver, sap flecks and bark dust fade.

| Attack | Kit card | Tell poses | Strike poses | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| Briar Fan | M1 | 4: bow sweeps up, eye over grip; fingers fan darts, chin sinks; vine draws to cheek, feet split; bow limbs bend, one eye pins centre | Impact: draw hand opens and hood snaps back; travel: five red brambles streak out, eyes along middle ray | 3: limbs recoil, eyes blink; hand leaves cheek, bow cants; heel steps back and eyes switch to rider | Five Bolt lines FX6-1; reserve eligible endpoints at lock if signature is available | none |
| Drawn Thorn Burst | M2 | 4 per bolt: body leans side-on, eye takes new aim; thumb slides a thorn to string; elbow winds behind hood, eye narrows; shoulder locks and eye holds. Stage overlapping draws on wrist layer without sliding any earlier mark | 3 impacts: near wrist releases, ribs pop back, eye follows first shaft; hip twists and eye follows second; last elbow whips back and hood eye stays on third. Travel key per thorn: fletching twists along its line | 3: bow tip dips, eyes check ground; wrist rolls the grip flat; she sights past the vine | Three sequential Bolt lines FX6-1, each with its full kit tell | none |
| Burr Leap | M3 | 4: loose hand dips behind leaf belt, eyes toward feet; she fans burrs, stick bow angles flat; back knee folds, eyes check away; free hand opens with marks still filling | Impact: burr nails hit their disks, bow held high, eyes aft; travel: rear foot springs back as hood flares | 3: back toe lands first, eyes on rider; knees fold and bow heels down; hand retakes string as eyes clear hood | Four Landing rings FX6-7, then striped patches | none |
| Living Bow Wall | M4 | 4: upper limb unfurls, eye peers between branches; second limb opens down, legs brace; two vines pull apart, eye drops into the fork; both limbs quiver under load, eye fixed | Impact: wrist unfurls both strings and ten darts release; travel: straight red thorns stitch along the locked lines | 3: branch tips slap together and eyes blink; knees drop as she leans on grip; eyes stay down while loose strings twitch in the opening | Ten fanned Bolt lines FX6-1 from bow, with two kit slots empty | none |

- Signature: Thorn Stakes.
- Sees: Two marked M1 end points can grow hooked stakes if both darts miss. Their ends glow pale at lock and the rising stakes pull a visible thin vine between them, with a loose pale thread linking back to her bow tip. Sound: string creak over M1's full 0.9 s tell, with the usual first-loop extension. The bow arm stretches toward the tether and her eye follows it.
- Happens: `huntmistress.stake_count` = 2 max, `huntmistress.stake_diameter_L` = 0.35 L, `huntmistress.stake_life_s` = 4.0 s. Stakes are solid; the neutral, passable vine is not. No damage or slow from either. Keep the reachable gap away from the stakes. Only one tether can exist.
- Can do: Circle to the far side of the tether to bait the next M2 shot into cutting it. Leave that shot's line during its own warning. Only offer the tether if it can last into M2's first shot and a legal aiming and exit route fits at lock. If that shot intersects the vine, its recoil yanks the upper bow limb down; she drops a knee and folds her wrists over the bow. `huntmistress.stake_open_s` = 1.4 s, replacing the M2 recovery after it finishes. A shot that cut the thread still travels to its normal endpoint.
- Never: No solid stake without the full endpoint cue. The twisted bow never cuts a warned sequence short or adds damage. If a clean cross-shot cannot be reserved, use plain M1.
- Stronger form, levels as the bosses file's table sets: add a second bow limb set opening away from the first and a small twig crown. The two strings visibly run from their own upper tips through the same right draw hand to their own lower tips. M4 above follows M2 before the second M1; the two strings release the whole warned wall together.
- Sounds needed: vine pull, thorns hiss, burr clatter, stretched stake, taut vine snap, double-limb clap.

### Rotcap Sporemother (Bombardier)

- Picture: to be drawn. Shelf fungi overlap into a bent crone silhouette. Grey rags under the caps, bark fingers longer than her head, one large spore sack. A swollen back above the knight's saddle; body lower than its own sack.
- Body and gait: right-facing three-quarter, soft footfall below a stoop. At Run the sack pulls backward and long hands catch each step.
- Helpers: use Briar Thrall for the kit's opening call each loop. Puffball blasts hurt her own side under the kit rule; only the warned last-lob cloud adds the signature effect.
- Painted apart: overlapping caps and lip eyes, sack mouth and strap, both wrists, loose rag, bulbs with a breath seam. Sack settles with a slow squash.
- Entry (keys): cap rises from leaf mould, eyes behind it; sack wobbles into view, fingers lift the strap; head dips, eyes show under brim.
- Rest (keys): one hand keeps the sack closed, eyes under low cap; the top shelf expands with each breath.
- Opening pose: sits over the slack sack, eyes through the cap rim, both hands limp; the widest shelf slowly rocks.
- Flinch (keys): fingers spread from a swollen bulb, eyes close; cap springs back as the pouch settles.
- Death (keys): straps let go, cap folds, knees sink, shelf overlaps flatten, violet spore dust lifts, short sap spray and dust fade clean.

| Attack | Kit card | Tell poses | Strike poses | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| Spore Lob | Bo1 | 4 per ring: sack mouth yawns, eyes low; fingers lift bulb, cap bends back; elbow tips and eyes fix the ring; wrist lets go and tracks the bulb shadow through the last fill. Stage keys on each throw without moving locked rings | 3 impacts: first bulb splits as head ducks; second bulb ruptures as the near hand braces the cap; last bulb bursts as both fingers spread and eyes follow. Per bulb travel: cap seam tumbles down its shadow | 3: empty palm rolls up, eyes blink; cap stacks bob as she reties one loop; hands and eyes return to sack | Landing rings FX6-6/7, each with its own lock | none |
| Puffball Bowl | Bo2 | 4: cap lifts to reveal eyes, fingers roll ball out; knees and hand lower to seat it, eyes on lane; seam swells, rear wrist cups ball; bent cap makes a flat ledge as eye fixes end | Beat 1 impact: fingers pitch ball with eyes low; travel: ball wobbles down lane as cap peers. Beat 2 impact: end ring pops; her hand fans dust away from eyes | 3: wrists uncurl, eyes blink; sack rolls on shoulder; head nods back into shade. Use signature sack-burst opening only on success | Charge lane FX6-2 plus end Landing ring FX6-6 | none |
| Four-Cap Plot | Bo3 | 7: eyes vanish under cap; sack rises, fingers lift loops; she shows four bulbs tucked under cap shelves; knees lower and eyes look left; one hand sweeps left and right; fingers plant rear bulbs as eyes check front; cap closes over eyes and hands curl over ears | Impact: four bulbs split on one beat; crouched body fans rags while eyes remain under cap | 3 into opening: ears uncup; eyes rise while fingers pat sack; she sits and cap breathes | Four Landing rings FX6-7; no harmful centre | none |
| Bellows Sack | Bo4 | 8: second sack swells as eyes rise; left arm slips the strap; fingers cradle gold bulb, eyes fix disk; bulb settles, eyes widen; seam peels at first rim tick; she cranes back at second tick; sleeves and bulb stretch opposite ways; bulb swells at last tick as she shields her eyes | Impact: bulb breaks outward; cap shuts low and fingers flatten over eyes | 3 into opening: rags float down, face peeks; fingers bundle slack straps; she sits and cap pleats rise and fall | Landing ring FX6-7 with three sequential rim fills | none |

- Signature: Backdraft Bloom.
- Sees: The last Bo1 ring has a second striped rim visible from lock for the full 1.0 s kit tell plus the first-loop extension. The bulb mouth peels while her eyes check that last spot. Hear a two-note sigh at blast. Grey cloud spins inside the stripes.
- Happens: The last Bo1 ring's 1.4 L radius remains a cloud for `sporemother.cloud_life_s` = 3.0 s from impact, Graze at most once per sec under hit grace. The cloud also kills her Briar Thralls on contact. Bo2 stays in its normal slot after Bo1; do not start it early or refresh the cloud.
- Can do: Aim the rolling ball into a cloud, then cross its lane. Its leading edge sucks up cloud harmlessly and pops her sack seam at the existing end blast; she sits, opens empty hands and squints, breathing through `sporemother.backdraft_open_s` = 1.8 s. This opening replaces Bo2 recovery if earned. Only the cloud crossed by the ball ends early; keep all other live rims.
- Never: No extra blast, no cloud outside the warned rings, no stacked damage on shared impact. If no legal rolling path reaches a live cloud or lead rider has no way out, use plain Bo2; the stronger form still gets its Bo4 slot.
- Stronger form, levels as the bosses file's table sets: to be drawn, add the large glowing gold sack. Bo4 above follows Bo3 before the opening; use full mark even if it catches another puffball.
- Sounds needed: bulb hiss, soft throw, puffball thump, cap pop, cloud sigh, sack deflate.

### Hollowmoon Owl (Skylord)

- Picture: to be drawn. Broad moon-pale silver-and-charcoal barred owl (`mean body luminance >= 0.50` and `camo_de12_pct <= 10%` on `LA2`'s `0.32` floor, PROPOSAL; Round 5 `EN44-3` had `24.9%` `ΔE < 12` camo, MEASURED), core body `1.60 L` across with spread wings spanning `2.40 L` (`ENEMIES-bosses.md` section 2). Own-body separation from Night Owlkin (`EN13-3`): carries three role-and-signature parts the regular lacks: (1) a wide concave moon-pale face disc crowned by tall broken-horn ear tufts (`Bare-Wing Volley` forward lock), (2) strapped dark-bark talon guards on both legs (`Bare-Wing Volley` stripped-wing perch), and (3) a heavy `2.0 L` black deadfall log with split pale heartwood ends gripped across both talons (`Deadfall Drop`, `S2`). Pass test: scaled to equal height (`178 px`) by `research/round6/tools/boss_separation.py` (LR190: masks of alpha over 127, feet on one line) beside `EN13-3`, binary silhouette non-overlap `XOR / union >= 0.45` (Round 5 `EN44-3` measured `0.214`, MEASURED), `camo_de12_pct <= 10%` on `LA2`, and reviewer ticks all three parts.
- Body and gait: right-facing three-quarter, flies at role pace. Wingtip stays wide for ordinary flight; its fixed ground shadow remains visible.
- Helpers: S3 admits Night Owlkin, using the regular Flier art and attack with no boss feather darts.
- Painted apart: both wings and outer quills, rotating disc, eyes, paired feet and guards, log and shadow. Tip feathers and toe grip move at rest.
- Entry (keys): wide shadow under hedge; claws trail below descending belly, eyes down; loose forewing recovers and eyes face rider.
- Rest (keys): eyes below brows, talons tuck and log rolls; wings ease up as face disc follows.
- Opening pose: tail fans on the floor, half-folded feathers pant; claws slack and eyes half-lidded.
- Flinch (keys): disc jerks away while one wing drops and claws clutch; disc comes square as toes uncurl.
- Death (keys): claws release log harmlessly, tail fans, head and eyes drop, wings settle, loose feathers lift, dust and short fading spray vanish.

| Attack | Kit card | Tell poses | Strike poses | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| Foldwing Dive | S1 | 4: talons pull to breast, eyes down; wings form a high V, disc rotates into lane; body rises and shadow shrinks, eyes briefly visible; tips knife backward above the start, eyes fixed on path | Impact: bark talons spear into lane first; travel: face flattens between swept wings, both eyes down-lane | 3: tail opens and claws spread, eyes toward ground; claws hook in, wing tips fold unevenly; disc locks forward and wings breathe. Signature piggybacks on this perch | Stampede lane FX6-4/5 and edge marker | none |
| Deadfall Drop | S2 | 4: owl levels log, eyes under it; feet pull bark to breast; one wrist tips log, eyes sink toward ring centre; toes spread to hook it just before release | Impact: shadow meets log and bark splits; travel: log rolls end over end as owl watches | 3 in role rest: toes reach toward loose timber; eyes turn as talons strip it; wings cup its weight and eyes return | Landing ring FX6-6 and footprint preview; solid footprint after blast | `owl.drop.obstacle_length_L` = 2.0; kit life and width stay |
| Rookery Screech | S3 | 4: feet grip earth, disc turns, eyes narrow; body rises, beak parts; wings flare vertical and eyes sink; beak yawns in a wide frame, eyes on rim | Impact: beak snaps wide and feather frame pulses; travel: shriek band runs out, shadow shivers, eyes fixed | 3: beak shuts, eyes blink; toes gather and tail lifts; upper wing hooks air and eyes return forward | Shockwave ring FX6-8/9 and helper edge cues | none |
| Four-Eye Cross Dive | S4 | 4 first: upper eyes lift; wings flare and lower eyes sight; shadow draws to first start; wings fold while both pairs fix. 4 second: far wing pitches up and feet hide; upper eyes bank to second line; disc rights and shadow runs; low eyes lock again under arched brow | Beat 1 impact: feet punch into first lane; travel: tail tucks straight. Beat 2 impact: opposite guard enters lane; travel: broken black wing tips cut a thin shape with four forward eyes | 3: claw hook, disc dips; wings crease around both guards; lower eyes shutter as tail and back breathe | Two outlined Stampede lanes FX6-4/5, full independent fills | none |

- Signature: Bare-Wing Volley.
- Sees: Only at the second S1 perch, folded wing elbows rise into a tent and the disc looks straight out. Six FX6-1 Bolt lines open to the sides with a clear approach from one flank. Hear a feather rattle for `owl.feather.tell_s` = 0.9 s plus the first-loop extension. Quill tips spread, elbows pull back, face locks straight.
- Happens: `owl.feather.count` = 6, three a side, `owl.feather.width_L` = 0.25 L each to wall, `owl.feather.travel_s` = 0.3 s. One hit beat, Hit with shared grace, as wings snap out and a travel key shows quills streaking down the lines.
- Can do: Approach through the clear flank wedge and tag the stripped wing just after the volley while it leans on one bark guard. The wing stays stripped for `owl.feather.counter_s` = 0.60 s after its quills finish; any part after normal perch is plain, not open. A hit on that side in the window makes it sag onto both claws, eyes down; `owl.feather.open_s` = 1.6 s from that hit replaces remaining perch. Then it folds, replants, lifts. First teach with the strip side on screen.
- Never: No dart during lane travel, no hit from unmarked quills, and no volley unless both the full kill-free approach and counter window fit without another warned attack. S4 has no darts.
- Stronger form, levels as the bosses file's table sets: to be drawn, two pairs of eyes in a split pale disc and ragged black wing edges. S4 above follows the second S1 perch. The marks stay fixed even if the target moves during the first dive.
- Sounds needed: disappearing wingbeats, air knife, riven log, owl shriek, quill rattle, claws settling.

### Wolfmother Thane (Warlord)

- Picture: to be drawn. Wolf muzzle with grey jowls, dark bark mail and a short rough pelt cloak. Broad brindled shoulders. A spear-standard with one wolf skull and a sharp hook; taller than the mounted knight with standard above both heads.
- Body and gait: right-facing three-quarter. Slow circling tread near the planted standard; bent hocks keep her low between upright calls.
- Helpers: W1 fills remaining guard slots from the kit's split among Dire Wolves, Briar Thralls and Barkskin Treants. Face each away from an occupied path at entry. Only her own neutral W2 band can cue the ordered wolf signature.
- Painted apart: muzzle and eyes, banner staff and hook, jaw of skull, pelt strips, hands. Fur lifts in waves and skull jaw clicks at rest.
- Entry (keys): pelt slopes out of hedge, eyes low; hooked standard plants upright, mouth parts; shoulders settle as eyes catch rider.
- Rest (keys): spear vertical, free hand close, eyes follow; pelt noses lift and lower.
- Opening pose: throat slopes against staff, eyes half-shut, jaw and pelt breathe independently.
- Flinch (keys): shoulder pulls from staff and eyes narrow; hooked spear re-centres while upper jaw rises.
- Death (keys): muzzle drops, standard tilts, hands empty, knees fold, pelt drapes, short fading blight spray thins into fur-shaped dust.

| Attack | Kit card | Tell poses | Strike poses | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| Gather the Pack | W1 | 4: spear heel lifts, muzzle low; pole plants, eyes on hedge; pelt fans as jaw opens; skull and eyes set toward first entry | Release: throat barks, skull swings, guard shoulders come through marks | 3: muzzle closes, eyes to first guard; wrist turns standard back; spear heel roots and eyes settle | Dashed neutral entry rings at kit points | none |
| Counting Howl | W2 | 4: eyes shut and muzzle tilts; elbows lift pole sideways; pelt spreads as throat fills; muzzle goes vertical and standard teeth show | Release: jaw extends and skull rattles; travel: neutral band moves while eyes stay half closed | 3: chin dips, wrists unwind, eyes reopen. Use the signature continuation only if its full lane can show | Neutral band centred on standard; signature uses separate Charge lanes | none |
| Hook Across the Moss | W3 | 4: nearest hock drops, eyes forward; hook folds across ribs; hands stretch apart as muzzle turns; blade rests under loose pelt, eyes lock | Impact: shoulder uncorks and hook rakes cone, eyes follow blade | 3: staff ends out wide, eyes down; heels shuffle back during kit retreat; right hand scrapes spear into guard and eyes rise | Cone FX6 ahead | none |
| Old Hunt Procession | W4 | 4: knees flex, eyes to near wall; pole rises two-handed; three skulls rotate forward, eyes above hands; pole angles along formation with gaze level | Impact: blade snaps down and spectral row moves off edge; travel: steady pale guards move with open gap, Thane holds bearing | 3: elbows drop, eyes watch far wall; pelt shakes around staff; grip resets and gaze returns | The row's whole path, way B (`FX6-5`): the ring's floor from the wall behind it to the far wall, on both sides of one clear aisle 2 L wide (the gap's path); the fill sweeps with the march over the 1.2 s tell; edge markers at the start wall (`LR105`) | none |

- Signature: Broken Hunt Count.
- Sees: W2's neutral band traces living wolves and their attack order with one, then two pale paw ticks. She puts spear hook aside and points with her eyes and free hand. Tap then bark; the first wolf shows its full Cut-in Charge lane, 0.9 s per `wolfmother.hunt.tell_s`, plus first-loop extension. The successive cue starts only after the previous lane is clear of damage.
- Happens: Up to `wolfmother.hunt.max_wolves` = 2 already living wolves make their plain Cut-in on the shown bearings; use regular Cut-in lane 1.50 L by 0.52 L and 0.26 s travel, Hit; no additive body hit. Each wolf's keys: head low, hind feet gather, jaw levels, eyes lock; bite at release, then stretch; forepaws skid, rump tucks, muzzle turns. Other guards hold off. The Thane's forearm stays out until the count ends. Between lunges, hold the second wolf through the first wolf's whole ordinary recovery so the forearm can be hit before the next tell.
- Can do: Move out of the first lane toward the exposed hand and hit her before the next wolf marks. If she is struck during the first safe help-recovery beat, she drops her hand, folds her muzzle against the spear and blanks the remaining count; open `wolfmother.hunt.open_s` = 1.6 s. Show a reachable flank at lock. The rider may also just dodge and let the count end.
- Never: No guard bite while her own tell runs; no overlap or attack with a clipped warning; no chain when no eligible wolf is alive. A mark already shown runs normally rather than snapping to the rider.
- Stronger form, levels as the bosses file's table sets: to be drawn, three linked wolf skulls with moss-green strips. W4 above follows W2 and any legal signature continuation; spectral figures are effects only, not guard spawns.
- Sounds needed: skull clack, hunting howl, ordered barks, hook scrape, muffled procession beats.

### Reliquary Hart (Runner)

- Picture: to be drawn. A gaunt living stag, tawny fawn hide (warm light golden-brown, Lab about 64, 9, 30, cream belly; not white or pearl-grey, which stay the ninth mount's; PROPOSAL), unhelmeted dark eyes, long black moss on broad antlers with a flat gold chest lashed between them. Antler tips rise above the knight's head, while the hindquarters stay lean.
- Body and gait: right-facing three-quarter. Run and Sprint with weighted nods; high front knees lead its turns and chest stays latched.
- Helpers: use Dire Wolves for the kit's timed reinforcement; ordinary Cut-in only.
- Painted apart: fore and rear legs, neck, eyes, antlers, moss, chest and strap, seed-drop effects. Chest swings a little on the straps between steps. Coat as the mount fit ruling (`MO15-1` owns white). Own-body separation from Relic Stag (`EN13-5`), core body `1.80 L` nose-to-rump by `1.75 L` crown height: carries three role-and-signature parts `EN13-5` lacks: (1) wide, multi-tined royal antlers draped in long hanging black moss and dry briar seed pods (`Scatter Briar Seeds`, `R1`), (2) a flat hammered-gold reliquary chest with a visible side hinge wedged and lashed squarely between the antlers (`Bramble Cutoff` side-hinge counter), and (3) taut leather chest-straps cinching a gaunt, rib-sprung lunging runner frame rather than `EN13-5`'s upright woodland buck stance. Pass test: scaled to equal height (`178 px`) by `research/round6/tools/boss_separation.py` (LR190: masks of alpha over 127, feet on one line) beside `EN13-5`, binary silhouette non-overlap `XOR / union >= 0.45` (Round 5 `EN45-2` measured `0.374`, MEASURED), coat passes the mount fit ruling, and reviewer ticks all three parts.
- Entry (keys): slender forelegs flick in, eyes back; crown clears hedge, shrine swings; rear hoof stamps, eyes find exit side.
- Rest (keys): keeps cantering, chest dips and eyes glance back; legs trade reach, moss lags a beat.
- Opening pose: chest swings past head and pulls it low; forelegs spread, eyes squint, ribs heave.
- Flinch (keys): one eye blinks while neck kinks and chest knocks; toes regroup as eyes look ahead.
- Death (keys): legs gather and fold, neck stretches, eyes close, chest settles as loot, moss drifts, short fading leaf dust and spray clear.

| Attack | Kit card | Tell poses | Strike poses | Recovery poses | Mark | Overrides |
|---|---|---|---|---|---|---|
| Scatter Briar Seeds | R1 | 4: ears tilt back, eye peeks behind; crown nods and shakes pods loose; toes lift over drifting seeds, eye back; moss threads stretch in the marked wake as eye returns ahead | Impact: pods touch five marked disks, hind feet rise and eye stays forward | 3 blend into continuing gait: rear hoof plants, ear tilts; neck catches chest bounce; chest rights and eye returns to chase line | Five Landing rings FX6-6; use neutral contour rather than damage fill only on eligible signature link | none; signature link rules below |
| Flint-Kick Fan | R2 | 4: near eye back, rump twists; one rear hoof scoops gravel, crown tilts; lifted hoof cups three stones; antlers pitch down as eye holds a backward glance | Impact: rear hoof flicks, antlers bow; travel: three flints spin through locked lines | 3: hooves spread and eye turns; chest rocks back; legs gather as gaze leads the run | Three backward Bolt lines FX6-1 | none |
| Antler Wheel | R3 | 4: near foot spears ground, eyes to rider; body rocks round chest, antlers cross tall; hocks bend as crown levels; chest strap taut and eyes fix lane | Impact: crown tips enter lane; travel: all hooves drive and the eye stays down lane | 3 into opening: front hooves brace; neck dips under chest; chest swings across nose and eyes squint | Charge lane FX6-2/3 | none |
| Shrine Swing | R4 | 4: lead hoof stamps, eyes to inside; front legs pivot as shrine strap pulls; crown tips out and golden shrine slews aft; neck and candles hold in a wide fork, eyes fixed | Impact: haunch and low crown sweep aft under the swinging shrine | 3: neck uncants, eyes blink; loss of weight swings shrine forward; antlers settle and gaze returns to escape route | Rear Cone FX6, measured from rear body in place of cart | none |

- Signature: Bramble Cutoff.
- Sees: An eligible R1 uses neutral broken outlines for its five 0.6 L radius circles since they never hurt. Same 0.9 s kit tell plus first-loop extension. Pods swing from the crown, eye peers back, husks unwrap on the last beat. The inside end shows a pale arrow and a dry snap.
- Happens: The linked discs are solid to both riders while live, for `hart.bramble.life_s` = 6.0 s. No damage, slow or contact pull. Keep a gap on the inside of the Hart's bend; it continues its normal outside chase line. An R1 without a legal link uses the normal damage marks and patch behaviour.
- Can do: Stay level with the chest on the inside flank and hit the exposed hinge from within `hart.cutoff.range_L` = 2.0 L while the wall is live. It counts only from the side, not from in front or behind. The lid swings open, the Hart kneels to slip the strap back and its eyes lose the chase line. `hart.cutoff.open_s` = 1.5 s, once per link, starting after any attack already under way. No coin spill beyond the normal Runner rule.
- Never: Never places a solid disc under the knight or in the only exit. No unmarked gore during the hinge opening, and no chase signature window can delay LR32's escape.
- Stronger form, levels as the bosses file's table sets: to be drawn, wider crown holding a gold and bone shrine with short candles; same tawny fawn hide as the plain form. R4 above after R2. Treat the shrine as the swept prop, not a second hitbox after the Cone. LR32 owns the gate and payment.
- Escape and spilled gold: Always targetable, including in the leap of a stride and during Shrine Swing; unreachable time is zero (LR63). Each kit health spill drops fifteen coins and no pouches (`hart.spill.pouches` = 0, `hart.spill.coins` = 15), worth 15 gold before the land factor. Shrine Swing recovery uses the same spill. BALANCE.md owns pickup values and `runner.trail_gold_cap`; count both events against the cap. No signature spill. At `runner.escape_s`, finish the live attack, start no new one and run for the far gate. Keys: ears swivel toward the opening, chest hitches back, antlers tilt through the gate. Leave spilled coins and the LR32 gems, no chest or gold pile.
- Sounds needed: hoofbeats, dry pods, flint tick, antler strain, shrine straps, chest thump.

| Spill setting | Count per spill |
|---|---:|
| `hart.spill.pouches` | 0 |
| `hart.spill.coins` | 15 |

## Giants

All giant bodies and pose sheets below are to be drawn independently at boss size, not upscaled. Parent references were opened; parent art is not a drawn giant. Use the inherited IDs and their base giant-row timings, including the first-loop rule. LR44 owns bonus size.

### Giant Briar Thrall (giant of Swarmer)

- Picture, size, body and gait: to be drawn at 2.5x regular scale, stooped crown above the mounted knight. Parent EN12-1 MEASURED: skeletal root husk, twig crown, amber sockets, root claws and dead leaf apron. Right-facing three-quarter, jerky Walk, narrow hips and elbows bigger than knees.
- Painted apart: twig crown, leaf apron, rooted hips and long claw hands. Root fingers open and close one joint at a time.
- Entry, rest, opening, flinch, death: entry, leaf apron rises, claws uncurl, sockets peer out. Rest, crown sways and fingers fold, eyes level. Opening, both wrists hang below belt, sockets down; ribs pull inward and leaf apron stirs. Flinch, crown slews while free wrist folds, sockets recover. Death, crown drops, claws flatten, apart-painted leaves and brief sap spray fade.
- Inherited Giant Hook: range 2.13 L, tell 0.90 s, Cone 1.90 L by 55 degrees, 0.10 s Hit, 0.50 s recovery. Tell 4: toe roots spread, sockets lower; fingers hook sideways; elbows fan, eyes set; claws form a wide notch. Impact: paired claws snap across the fan on one beat, eyes through gap. Recovery 3: wrists sag; one foot comes under hips; sockets lift as wrists close.
- Briar Snags (LR74): A completed Giant Hook can leave the regular's snag at the giant fan tip. Use the unscaled rule in [ENEMIES-behaviours.md](../ENEMIES-behaviours.md#briar-snags-la2-swarmer-skirmisher-and-splitter), including its timing and `LandRule.BriarSnagsCap`. Shows broken amber rim and uncurling root keys; it slows without damaging, then fades. Ride on clear moss rather than through the patch. No snag from Warcry Rally, its helpers or a cancelled Hook.
- G1 Warcry Rally: any range, once per loop, Shockwave ring 0 to 2.5 L and up to six neutral edge spots, 0.90 s. Tell 4: wrists cross ribs; hooks rake ribs; narrow crown bends back, eyes high; sockets hold as fingers open at chest. Impact: hollow trunk groans, head stretches and band starts; travel: loose apron flares while band grows for 0.50 s, Hit. The knight is not moved. Up to six Briar Thrall helpers enter within cap. Recovery 0.60 s, keys: claws to hips; crown tips down; apron and eyes settle. Ride outside band and choose whether to clear helpers or go in on the shared opening.
- Sounds needed: root claw rake, dry rib grate, answering root groans, sap hiss, light snag creak.

### Giant Dire Wolf (giant of Pack Flanker)

- Picture, size, body and gait: to be drawn at 2.5x regular scale, muzzle below the rider's head, body longer than the mount. Parent EN12-2 MEASURED: tawny and dark brown coat, pale ruff, amber eye, no collar or chains. Right-facing three-quarter, wide Run arcs with head held low.
- Painted apart: long jaws, eye and ear, ruff, paws, tail. One ear turns before the muzzle does.
- Entry, rest, opening, flinch, death: entry, nose through gap, paws flash, ruff rises and eyes fix. Rest, ears pivot and nose twitches. Opening, hindquarters sit and forepaws spread, ears splay and eyes lower; pale ribs pump. Flinch, muzzle turns and near paw lifts, then ruff steadies. Death, legs fold carefully, chin drops, eye shuts, brief blight dust and short fading spray clear.
- Inherited Giant Cut-in: range 1.05 to 2.40 L; 0.90 s Charge lane FX6-2, 2.25 L long by 1.30 L wide, 0.30 s Hit, 0.60 s recovery. Tell 4: eyes across muzzle, forepaw spreads; tail tips inward; hips tuck and ears flatten; teeth level along line. Impact: jaw leads under pale ruff; travel: spine lengthens as legs skim low. Recovery 3: front paws skid; rump steps in and eyes close; muzzle returns to flank.
- G2 Pounce Chain: from 2 to 6 L. Three lanes of inherited size, show at 0, 0.45 and 0.90 s, each with 0.90 s tell and 0.30 s travel, Hit each. Tell 4: ruff fans, eyes narrow; one paw presses, hind feet bunch; neck sweeps toward first lane; long muzzle holds level. Second and third lanes are first read by mark while the body finishes earlier movement; on each landing it plants one paw, compresses and sets muzzle along next already locked lane. Three impacts: first jaw shoots under the ruff, second jaw flares with shoulders canted, third teeth close under low forehead. One travel key each: legs stretch, muzzle fixed. Between lunges 0.15 s kit crouch. Recovery 1.0 s open, keys: paw slide, rump sits, flank pumps. Ride across each lane and turn after the lunge. Cancel unsafe lanes in kit order.
- Sounds needed: claw rasp, one compressed howl, three huffs, dirt skid.

### Giant Barkskin Treant (giant of Heavy Shieldbearer)

- Picture, size, body and gait: to be drawn at 2.5x regular scale, shield rises above the knight's head. Parent EN12-3 MEASURED: blocky mossy tree, orange shelf caps, knotted right arm and tall bark shield on left. Right-facing three-quarter, Slow shuffling square steps.
- Painted apart: rectangular shield, shoulder caps, root club arm, face and fingers. At rest the shield tilts forward and cap lips tremble.
- Entry, rest, opening, flinch, death: entry, bark slab first, rooted toes follow, red-amber eyes peer over edge. Rest, main arm rolls while eyes check sides. Opening, leans over planted slab, eyes low; warm sap breathes in the seams. Flinch, caps shake and eyes dip, then shield returns. Death, knees give, slab drops flat, cap fringe sags, ash and brief sap flecks fade.
- Inherited Giant Shield Shove: 0.90 s frontal Cone, 2.25 L by 70 degrees, 0.16 s Hit, 0.70 s unguarded recovery. Tell 4: slab squares, eyes over rim; club roots fan out; torso turns over anchored foot, gaze narrows; root club holds wide and eyes fix. Impact: club rakes in a backhand, slab stays planted and eyes tip into fan. Recovery 3: hand hangs, shield opens; fingers regain bend; eyes square above bark.
- G4 Bulwark Slam: within 4 L. Shockwave ring from 1 to 4 L, rear gap 90 degrees, 1.0 s warning. Tell 4: club hand grips shield corner, eyes rise; slab tilts up past caps; elbows open into a broad arch; hold slab upright with eyes through the gap. Impact: slab edge gouges the ground; travel: shelf caps bob as warned band grows for 0.80 s, Heavy. Recovery 1.0 s, open from back only: wrists bend over slab, back seam opens, sap breathes and shoulders settle. Take the reachable rear gap and hit the exposed back seam. If rear cannot be reached, use the inherited attack.
- Sounds needed: bark grind, orange caps rustle, root backhand, buried slab thud.

## Pictures still needed

| Name | What | Drawn code or to be drawn |
|---|---|---|
| Hollow Sentinel | Base animation, hoof seam and interlaced roots with splayed hold, Dread and B4 | Base look EN22-3; rest to be drawn |
| Briar Huntmistress | Base and Dread, bowed stake and break, dart release and burr keys | To be drawn |
| Rotcap Sporemother | Base and Dread, sack seams and recoil, bulb tumbles, dust and cloud states | To be drawn |
| Hollowmoon Owl | Base and Dread, log footprint and crumble, separated disc, quill, shadow and perch | To be drawn |
| Wolfmother Thane | Base and Dread, hand and skull layers, ordered paw cue, spectral guard row | To be drawn |
| Reliquary Hart | Base and Dread, kicked stones, chest and strap, pods and wall | To be drawn |
| Giant Briar Thrall | Giant painting and separate Hook and Warcry Rally keys | Parent EN12-1; giant to be drawn |
| Giant Dire Wolf | Giant painting and separate Cut-in and Pounce Chain keys | Parent EN12-2; giant to be drawn |
| Giant Barkskin Treant | Giant painting and separate Shield Shove and Bulwark Slam keys | Parent EN12-3; giant to be drawn |
| Black thorn hedge and shared marks | Arena wall, neutral graft seam, Cone, split reserve icons, striped patches | FX6 drawn shapes as listed; these variants to be drawn |

## Decision records

External examples below are STATED; all Weald choices are PROPOSAL.

| Choice | Vampire Survivors | Survivor.io | Dusk Knight and why |
|---|---|---|---|
| Crossed Graft | Dairy Plant and Gallo Tower pressure plates trigger events on a step; deliberately recrossed root seams are UNKNOWN ([Vampire Survivors Wiki, Enemies](https://vampire.survivors.wiki/w/Enemies)). | Corpsehound is dodged sideways across the charge and the guide recommends square turns ([The Clashify](https://theclashify.com/survivor-io-chapter-guide)). | Use a neutral seam to teach an out-and-back move. Crossing it once changes the cues; returning braids the two shoots and opens the heart. No wall stun or forced movement. |
| Thorn Stakes | Fixed-direction skill travels straight ([Vampire Survivors Wiki, Enemies](https://vampire.survivors.wiki/w/Enemies)). | Yellow Tesla shoots repeating fixed directions and the guide says to find a gap ([The Clashify](https://theclashify.com/survivor-io-chapter-guide)). | Draw the next tracked shot across the bowed vine instead of just running through the fan, and use its warning time to get out. |
| Backdraft Bloom | Self-destruct is an enemy skill; a player-guided roll into lingering clouds is UNKNOWN ([Vampire Survivors Wiki, Enemies](https://vampire.survivors.wiki/w/Enemies)). | Toxinator leaves a damaging trail and Sapper Worm attacks with explosives ([Touch, Tap, Play](https://www.touchtapplay.com/how-to-beat-chapter-3-in-survivor-io-chapter-guide/)). | Mark the cloud before the blast; lure the roll through it later to earn the sack collapse. Holds and exact overlap at the proposed travel pace need play review. |
| Bare-Wing Volley | A wave event can sweep across the screen; wing-specific openings are UNKNOWN ([Vampire Survivors Wiki, Enemies](https://vampire.survivors.wiki/w/Enemies)). | Queen Papillon rushes, sprays and spawns smaller foes ([The Clashify](https://theclashify.com/survivor-io-chapter-guide)). | Take the exposed wing route after the dive and hit the stripped side. Halls of Torment also puts a dodgeable skull pattern next to a charge stop ([Gamepressure](https://www.gamepressure.com/newsroom/halls-of-torment-how-to-beat-lord-of-pain-first-final-boss-explai/zc5acc)). |
| Broken Hunt Count | Waves can be predicted from timing; player-cancelled calls are UNKNOWN ([Vampire Survivors Wiki, Enemies](https://vampire.survivors.wiki/w/Enemies)). | Guide suggests repositioning when Purple Engineer stops to spawn ([The Clashify](https://theclashify.com/survivor-io-chapter-guide)). | The ordered paw ticks give a reliable route to punish the exposed arm instead of only thinning adds. The tell left in progress never changes. |
| Bramble Cutoff | Swarms can reserve ground; chest hinge openings are UNKNOWN ([Vampire Survivors Wiki, Enemies](https://vampire.survivors.wiki/w/Enemies)). | Toxinator's poison trail makes the player steer around its path ([Touch, Tap, Play](https://www.touchtapplay.com/how-to-beat-chapter-3-in-survivor-io-chapter-guide/)). | A neutral bramble line says to attack the hinge from alongside, not to head the Hart off. Escape cannot be paused by this extra opening. |
