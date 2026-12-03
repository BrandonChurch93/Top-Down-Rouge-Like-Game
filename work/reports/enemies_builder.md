# Report of /root/enemies_builder (D), newest on top

## Dec 3, 2026, 12:40 AM MT. WAVE 0: the forms asked of the data (DATA2), card by card

STATED from game-plan/ENEMIES-behaviours.md (EB) as read today; nothing of this list is built yet. Sent to
/root/pipeline_builder at 12:40 AM MT. The ask: on every card of the view `enemyAttacks` one word `form`, and
the card's measures by the names below. A value in brackets is the plan's, given so the data agent can check
his read against the line; the code never types it. `cls` = strikeClass. Every card also carries, where its
line names them: `cooldown_s`, `tell_s`, `strike_s`, `recovery_s`, `range_L`, `rangeFrom_L`, `cap`,
`capLater`, `capLaterFromLand` (the "at most N, M from LAk" of its When), `mark` (the mark's word for a
regular: `none` where the Tell says "No ground mark for a regular", else the mark's kind) and `eliteMark`.

| EB line | Card | form | Measures beyond the common ones |
|---|---|---|---|
| l.78 | Hook, Swarmer | cone | named today; add cap [2], capLater [3], capLaterFromLand [6], mark none, eliteMark cone, tougher_cooldown_s [1.85] |
| l.90 | Raking Pair, elite Swarmer | cone | named today; add mark cone |
| l.112 | Crow Sweep, Carrion Crow-Swarm event only | sweep | laneWidth_L [1.40], frontDepth_L [0.45], settings crow_sweep_travel_rate (L [8.00] per s [1.15]), crow_sweep_limit_per_block [1], ev_stampede_warn_s (there), recovery_s [0.40], cls Graze, mark stampede |
| l.127 | Cut-in, Pack Flanker | lane | named today; add frontDepth_L if the line gives one, cap, mark none |
| l.139 | Crossing Pair, elite Pack Flanker | lane | named today; add mark lane |
| l.165 | Shield Shove, Heavy Shieldbearer | cone | range_L, cooldown_s, tell_s [0.85], strike_s, reach_L, cone_deg, recovery_s, cls, cap [1], capLater [2], capLaterFromLand [6], mark none, eliteMark cone |
| l.177 | Braced Shove, elite Heavy Shieldbearer | cone | the same names |
| l.203 | Ram, Telegraphed Charger | lane | rangeFrom_L [1.10], range_L [3.00], cooldown_s [3.80], tell_s [0.90], strike_s [0.55], reach_L [3.20], laneWidth_L [0.75], frontDepth_L [0.75], recovery_s [0.72], cls Heavy, cap [1], capLater [2], capLaterFromLand [6], mark lane, tougher_reach_L [3.55], tougher_strike_s [0.61] |
| l.214 | Turnback Ram, elite Telegraphed Charger | lane | legs [2], tell_s [1.00], tell2_s [0.90], reach_L [3.50], strike_s [0.60], reach2_L [2.40], strike2_s [0.42], laneWidth_L [0.95], frontDepth_L [0.95], recovery_s [0.72], cooldown_s [3.80], cls Heavy |
| l.240 | Single Bolt, Skirmisher | shot | rangeFrom_L [2.50], range_L [4.80] (FireBand), cooldown_s [3.10], tell_s [0.75], strike_s [0.14], shotReach_L [5.00], shotTravel_s [0.65], shotDiameter_L [0.22], rays [1], recovery_s [0.54], cls Hit, cap [2], capLater [3], capLaterFromLand [6], capInLessons [1], mark none, eliteMark boltLine, tougher_cooldown_s [2.75] |
| l.252 | Fan Shot, elite Skirmisher | shot | as Single Bolt with tell_s [0.92], rays [3], raySpread_deg [18], oneHitForTheGroup |
| l.263 | Acid Glob and Puddle, LA3 Venom Toad | shotPool | the shot's names; poolTell_s [0.60], poolDiameter_L [1.00], poolLive_s [2.50], poolFade_s [0.30], poolClass Graze, cap by LandRule.LingeringBileCap |
| l.278 | Lit Fuse, Sapper | fuse | range_L [1.35], tell_s [1.05], strike_s [0.12], radius_L [1.35], recovery_s [0.35], cls Heavy, hurtsEnemies, oncePerLife, cap [1], capLater [2], capLaterFromLand [6], mark ring, tougher_radius_L [1.50] |
| l.289 | Deep Fuse, elite Sapper | fuse | range_L [1.35], tell_s [1.25], strike_s [0.12], radius_L [1.80], coreRadius_L [0.75], coreClass Heavy, cls Hit, recovery_s [0.35] |
| l.300 | Dead Fuse, Sapper killed ... | deadFuse | strike_s [0.10], radius_L [1.35], chainDelay_s [0.10], recovery_s [0.35], cls Heavy, enemiesOnly, tougher_radius_L [1.50], elite_radius_L [1.80], mark none |
| l.315 | Shell Snap, Splitter | box | range_L [0.75], cooldown_s [2.75], tell_s [0.75], strike_s [0.12], boxLength_L [0.80], boxWidth_L [0.62], recovery_s [0.45], cls Graze, cap [1], capLater [2], capLaterFromLand [6], mark none, eliteMark clamp, tougher_cooldown_s [2.45] |
| l.327 | Elite Shell Snap, elite Splitter | box | range_L [0.95], cooldown_s [2.75], tell_s [0.90], strike_s [0.12], boxLength_L [1.00], boxWidth_L [0.80], recovery_s [0.45], cls Hit |
| l.338 | Split, Splitter on death | split | setting split_child_offset_L [0.85], tell_s [0.60], strike_s [0.20], recovery_s [0.26], childGrace_s [0.50] (ChildGrace), activeBroods [2]; the count is the view splitterChildren (there) |
| l.349 | Backlog Brood, elite Splitter on death | split | the same; secondCueDelay_s [0.55], tell2_s [0.75], secondChildren [1] |
| l.364 | Raise, Summoner | raise | rangeFrom_L [3.20], range_L [5.00] (RitualBand), cooldown_s [6.00], tell_s [1.00], strike_s [0.18], recovery_s [0.52], spotRadius_L [0.35], sideOffset_L [0.90], forwardOffset_L [0.45], thirdForward_L [0.70], spotFromRider_L [1.50], fileSpacing_L [0.55], childGrace_s [0.60], cap [1], capLater [2], capLaterFromLand [7], tougher_cooldown_s [5.40]; LiveAdds = setting summoner_live_adds (there); the count = view summonerRaiseCount (there); the role's retreatInside_L [2.40] |
| l.375 | Rank Raise, elite Summoner | raise | tell_s [1.20], children [3], liveAdds [6], the rest as Raise |
| l.386 | Fairy-ring Raise, LA7 Ring-Weaver | raiseRing | Raise's names; tell_s [1.15], ringRadius_L [1.20], ringAhead_L [0.65], strike_s [0.18], cls Graze, mark ring |
| l.397 | Fairy-ring Rank Raise, LA7 elite Summoner | raiseRing | tell_s [1.20], ringRadius_L [1.40], ringAhead_L [0.65], children [3], liveAdds [6] |
| l.412 | Rally, War Banner | rally | radius_L [2.40], cooldown_s [5.00], tell_s [0.70], strike_s [0.18], recovery_s [0.55], targets (rally_targets [4]), duration_s (rally_duration_s [3.00]), tougher_targets [5], cap [1], capLater [2], capLaterFromLand [7]; the role's groupWithin_L [3.50], riderCircle_L [1.25], mark none |
| l.423 | Marching Rally, elite War Banner | rally | radius_L [3.00], tell_s [0.92], targets [6], duration_s [4.00], refreshAt_s [1.50], cooldown_s [5.00], strike_s [0.18], recovery_s [0.55] |
| l.438 | Dive, Flier | dive | rangeFrom_L [1.25], range_L [3.30], cooldown_s [3.35], tell_s [0.95], strike_s [0.28], harmless_s [0.18], radius_L [0.90], recovery_s [0.60], cls Hit, cap [1], capLater [2], capLaterFromLand [4], mark ring, tougher_radius_L [1.05]; settings dive_lead_s [0.20], dive_lead_cap_L [0.60], flier_orbit_L [3.00] |
| l.449 | Echo Dive, elite Flier | dive | legs [2], tell_s [1.12], tell2_s [1.00], radius_L [1.15], radius2_L [0.90], the rest as Dive |
| l.464 | Erupt, Burrower | erupt | emergeRange_L [3.00], stripBehind_L [0.35], tell_s [0.95], strike_s [0.18], boxLength_L [1.90], boxWidth_L [0.65], recovery_s [0.68], cls Hit, cap [1], capLater [2], capLaterFromLand [6], mark fissure, tougher_boxLength_L [2.20], tougher_boxWidth_L [0.72]; the role's digFrom_L [1.80], digTo_L [4.00], dig_s [0.24], settings burrower_dig_cooldown_s [4.30] (tougher [3.85]), burrower_soil_travel_s [1.20] |
| l.475 | Double Break, elite Burrower | erupt | legs [2], tell_s [1.10], tell2_s [0.90], boxLength_L [2.40], boxWidth_L [0.80], boxLength2_L [1.90], boxWidth2_L [0.65], secondSiteWithin_L [0.65], secondTravel_s [0.45], secondTurn_deg [90] |
| l.490 | Back Kick, Plunderer | backCone | range_L [0.70], tell_s [0.70], strike_s [0.12], reach_L [0.75], cone_deg [60], recovery_s [0.42], cls Graze, oncePerLife, mark none; the role's burstWithin_L [1.20], settings plunderer_burst_s [0.70], plunderer_burst_rest_s [2.80] (tougher [2.40]), gold_runner_escape_s (there) |
| l.537 | Briar Snags, LA2 ... | patchSlow | tell_s [0.60], diameter_L [0.90], live_s [2.00], fade_s [0.30], BriarSpeedShare [0.85]; cap LandRule.BriarSnagsCap (there) |
| l.548 | Lingering Bile, LA3 ... | patchHurt | tell_s [0.60], diameter_L [1.00], live_s [2.50], fade_s [0.30], cls Graze |
| l.559 | Sand Ridges, LA4 ... | ridge | tell_s [0.70], ridgeLength_L [1.50], ridgeThick_L [0.45], live_s [2.00], fade_s [0.30], aheadOfFeet_L [0.05], aheadOfTip_L [0.10] |
| l.570 | Shatter Shards, LA5 ... | shards | tell_s [0.75], rays [3], raySpread_deg [35], shotDiameter_L [0.18], shotReach_L [2.30], shotTravel_s [0.50], fade_s [0.30], cls Graze |
| l.581 | Cinder Fall, LA6 ... | deathPulse | tell_s [0.85], radius_L [0.70], strike_s [0.12], recovery_s [0.35], cls Graze |
| l.592 | Fae Glamour, LA7 ... | copy | GlamourOffset [0.75], GlamourClearance [0.10], GlamourAppear [0.25], GlamourStep [0.22], GlamourDissolve [0.20] |
| l.603 | Geometric Formation, LA8 ... | grid | fileBodies [3], fileSpacing_L [0.80], releaseWithin_L [2.00], cantorSide_L [0.45], lancerSide_L [0.60] |

Also asked: LandRule.SiteRest [1.50] (EB l.523) and StartGap, EscapeGap as settings if they are not; the four
inherited giant moves (EB l.101, l.150, l.188, l.225) are J's to ask.
