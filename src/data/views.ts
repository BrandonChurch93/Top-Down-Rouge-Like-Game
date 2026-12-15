// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import viewsJson from './views.json';
import type { SettingName } from './settings';
import type { TextKey } from './text';
import type { RelicId } from './relics';
import type { SoundTriggerLine, SoundTriggerName } from './sound-triggers';

// The views: values the settings hold only as text, or that stand in the plan's prose, each in a typed shape.
// The setting's own entry stays as it is; the plan file and line of a view are in ./provenance/views.json.
export interface TimesByLevels { label: string; levels: number[]; times_s: number[]; marked: Record<string, number> }
export interface TimesByLength { label: string; levelLength_s: number; times_s: number[] }
/** A value that stands only in the plan's prose: one number (value) or several in the order of the words (values). */
export interface ProseValue { unit: string; raw: string; readFromProse: boolean; value?: number; values?: number[]; overridden?: boolean }
export type ProseValueName =
  | "CaptainBraceKnockback"
  | "CaptainRallyTargets"
  | "GlamourAppear"
  | "GlamourClearance"
  | "GlamourDissolve"
  | "GlamourOffset"
  | "GlamourStep"
  | "GuardMultiplier"
  | "HeavyTellFloor"
  | "HitFlash_lasts_s"
  | "HitFlash_s"
  | "LandRule.SiteRest"
  | "StartGap"
  | "TellFloor"
  | "WarningBudget"
  | "bell_chain_jump_gap_s"
  | "boss_arena_band_L"
  | "boss_arena_band_fades_s"
  | "boss_arena_band_wide_L"
  | "boss_arena_outer_plus_L"
  | "boss_arena_outer_radius_times"
  | "boss_arena_wall_rises_s"
  | "boss_arena_warning_band_strength_share"
  | "boss_entry_keys"
  | "boss_entry_s"
  | "boss_warning_drum_first_at_s"
  | "boss_warning_drum_second_at_s"
  | "boss_warning_field_clears_at_s"
  | "breaker.quake.gap_turn_step_deg"
  | "camera_ring_centre_weight"
  | "camera_ring_knight_min_edge_L"
  | "camera_shake_boss_slam_max_L"
  | "camera_shake_boss_slam_min_L"
  | "camera_shake_light_hit_max_L"
  | "camera_shake_light_hit_min_L"
  | "camera_shake_rider_hit_L"
  | "camera_shake_trauma_max"
  | "cardinal_bastion_march_recovery_push_share_front"
  | "cardinal_bastion_march_recovery_push_share_rear"
  | "cone_arc_side_deg"
  | "cone_front_from"
  | "cone_front_of"
  | "cone_front_run"
  | "core_stroke_strength"
  | "courtier_arch_exit_behind_L_at_the_check"
  | "courtier_arch_exit_behind_L_at_the_pass"
  | "courtier_arch_exit_behind_L_at_the_picture"
  | "cut_in_range_L"
  | "cut_ins_active_max"
  | "danger_border_L"
  | "disk_front_from"
  | "disk_front_of"
  | "disk_front_run"
  | "edge_marker_inset_below_top_hud_L"
  | "edge_marker_inset_sides_bottom_L"
  | "elite_due_in_fight_arrives_after_s"
  | "elite_due_in_fight_arrives_after_s_spine"
  | "elite_return_wait_s"
  | "f_unbroken_couched_lane_L"
  | "f_unbroken_far_past_L"
  | "field_clearing_ash_fade_s"
  | "flank_near_L"
  | "flanker_lead_cap_L"
  | "flanker_lead_time_s"
  | "flanker_side_offset_L"
  | "flanker_tougher_tier_lead_time_s"
  | "flash_hit_pulse_s"
  | "flash_vignette_pulse_max_per_s"
  | "flashes_max_per_s"
  | "front_surround_min_px"
  | "gamepad_outer_saturation"
  | "giant_cut_in_from_L"
  | "giant_cut_in_to_L"
  | "giant_entry_keys"
  | "giant_entry_s"
  | "giant_ram_from_L"
  | "giant_ram_to_L"
  | "ground_enemy_feeler_ahead_L"
  | "ground_enemy_feeler_rays"
  | "heavy_regular_push_share"
  | "heavy_shieldbearer_GuardArc_deg"
  | "heavy_shieldbearer_tougher_tier_GuardArc_deg"
  | "highlight_dark_rim_add_pt"
  | "highlight_mark_fill_add_pct"
  | "land_rule_cap_setting_from_level"
  | "land_rule_cap_setting_to_level"
  | "land_rule_early_cap"
  | "land_rule_early_from_level"
  | "land_rule_early_to_level"
  | "lesson_beat_s"
  | "mark_fill_from_pct"
  | "mark_fill_release_pct"
  | "mutation_carried_stage"
  | "mutation_final_stage"
  | "mutation_ranked_stage"
  | "mutation_ranked_stage_rank"
  | "named_elite_push_share_moving"
  | "named_elite_push_share_named_recovery"
  | "named_elite_push_share_planted"
  | "obsidian_lance_charge_recovery_push_share_flanks_or_rear"
  | "obsidian_lance_charge_recovery_push_share_front"
  | "other_elite_push_share_most"
  | "other_elite_push_share_planted"
  | "pale_edge_dark_share"
  | "pale_edge_min_pt"
  | "pickup_pull_ramp_after_s"
  | "pickup_pull_ramp_speed_L_s"
  | "pickup_pull_ramps_to_L_s"
  | "plinth_turn_deg_per_s"
  | "prop_density_per_100L2_bridge"
  | "prop_long_depth_L"
  | "prop_long_length_L"
  | "reduce_motion_HitFlash_tint_s"
  | "reduce_motion_boss_camera_crossfade_s"
  | "reduce_motion_camera_lead_s"
  | "reduce_motion_card_fade_s"
  | "reduce_motion_chest_fade_s"
  | "reduce_motion_facing_flip_s"
  | "reduce_motion_mark_preview_fade_s"
  | "reduce_motion_mark_step1_pct"
  | "reduce_motion_mark_step2_pct"
  | "reduce_motion_mark_step3_pct"
  | "reduce_motion_plinth_snap_deg"
  | "reduce_motion_rider_hit_jolt_L"
  | "reduce_motion_rider_hit_tint_s"
  | "reduce_motion_screen_shake_pct"
  | "rune_stone_jump_gap_s"
  | "skip_credit_least_xp"
  | "sound_ad_rise_gate_wait_max_s"
  | "sound_attack_once_window_s"
  | "sound_cleared_fade_ms"
  | "sound_effect_voices_max"
  | "sound_gem_ticks_per_s_max"
  | "sound_hit_row_voices_max"
  | "sound_mount_effects_max"
  | "sound_music_drop_dB"
  | "sound_music_drop_recover_s"
  | "sound_music_pause_drop_dB"
  | "sound_purchase_sheet_fade_s"
  | "sound_same_enemy_family_voices_max"
  | "sound_same_interface_voices_max"
  | "sound_same_weapon_voices_max"
  | "sound_skipped_fade_ms"
  | "sound_true_peak_max_dB"
  | "sound_varied_loudness_dB"
  | "sound_varied_rate_max"
  | "sound_varied_rate_min"
  | "stampede_lane_wide_L"
  | "starter_weapon_rank"
  | "status_icon_L"
  | "sunarcher_mirror_offset_L_at_the_entry"
  | "sunarcher_mirror_offset_at_the_prop_footprints"
  | "sunarcher_mirror_thick_L_at_the_look"
  | "sunarcher_mirror_thick_at_the_prop_footprints"
  | "sunarcher_mirror_width_L_at_the_look"
  | "sunarcher_mirror_width_at_the_prop_footprints"
  | "swarmer_hooks_in_progress_max"
  | "swarmer_hooks_in_progress_max_from_land"
  | "tell_key_curve_x1"
  | "tell_key_curve_x2"
  | "tell_key_curve_y1"
  | "tell_key_curve_y2"
  | "tell_last_key_curve_x1"
  | "tell_last_key_curve_x2"
  | "tell_last_key_curve_y1"
  | "tell_last_key_curve_y2"
  | "titan.quake_gap_deg"
  | "titan.quake_gaps"
  | "touch_knob_diameter_large_pt"
  | "touch_knob_diameter_medium_pt"
  | "touch_knob_diameter_small_pt"
  | "touch_knob_disc_pct"
  | "touch_knob_of_ring_pct"
  | "touch_knob_rim_pt"
  | "touch_ring_diameter_large_pt"
  | "touch_ring_diameter_medium_pt"
  | "touch_ring_diameter_small_pt"
  | "touch_ring_inside_pct"
  | "touch_ring_line_pct"
  | "touch_ring_line_pt"
  | "touch_ring_outer_line_pct"
  | "touch_ring_outer_line_pt"
  | "touch_stick_chase_beyond_radii"
  | "travelling_band_thick_L"
  | "w_bell_chain_jump_later_s"
  | "w_bulwark_bleed_stacks_per_hit_evolved"
  | "w_bulwark_wave_from_L"
  | "w_bulwark_wave_grows_from_s"
  | "w_bulwark_wave_grows_to_s"
  | "w_glaive_chill_from_rank"
  | "w_glaive_chill_stacks"
  | "w_greatsword_cut1_arc_minus_deg"
  | "w_greatsword_cut1_hit_from_s"
  | "w_greatsword_cut1_hit_to_s"
  | "w_greatsword_cut1_to_right_deg"
  | "w_greatsword_cut2_hit_from_s"
  | "w_greatsword_cut2_hit_to_s"
  | "w_greatsword_cut3_end_s"
  | "w_greatsword_cut3_hit_from_s"
  | "w_greatsword_cut3_hit_to_s"
  | "w_lance_couched_end_s"
  | "w_lance_couched_hit_from_s"
  | "w_lance_couched_hit_to_s"
  | "w_lance_couched_windup_s"
  | "w_lance_far_past_L_evolved"
  | "w_lance_jab_hit_from_s"
  | "w_lance_jab_hit_to_s"
  | "w_mire_place_gap_radii"
  | "w_pyre_ring_from_L"
  | "w_pyre_second_ring_after_s"
  | "w_snares_armed_after_s"
  | "w_snares_line_first_L"
  | "w_snares_line_gap_L"
  | "w_snares_pull_s_evolved"
  | "w_snares_ring_L_evolved"
  | "w_snares_ring_deg_evolved"
  | "window_rest_ms"
  | "window_side_change_pct";
export type TouchStickSizeWord =
  | "large"
  | "medium"
  | "small";
/** The words of the setting views.hitFlashMostPerS.ofSetting, as its own row of the plan gives them in code marks. */
export type FlashingWord =
  | "off"
  | "on"
  | "reduced";
/** The most times one body begins a flash in a second, by the word of the player's flashing (file, line and how each was read stand in provenance/views.json under hitFlashMostPerS). perS: a number of the plan's words, or 0 where the plan's own words say the word removes every flash. */
export interface HitFlashMostPerS { ofSetting: SettingName; order: FlashingWord[]; perS: Record<FlashingWord, number> }
/** The gaits of a regular's walk, as the cell of views.regularMovePoseRate writes them after its rates. */
export type MoveGait =
  | "Run"
  | "Slow"
  | "Sprint"
  | "Walk";
/** The poses a second of a regular's walk, by its gait: the plan's own name (name; no setting of the data) in code marks in a cell of its table of clips (file, line and how it was read stand in provenance/views.json under regularMovePoseRate). */
export interface RegularMovePoseRate { name: string; unit: string; row: string; column: string; order: MoveGait[]; perS: Record<MoveGait, number> }
/** The name of a land's rule as a key of the text, by the land's code: what fills the blank views.landRuleNames.blank (file, line and how it was read stand in provenance/views.json under landRuleNames). */
export interface LandRuleName { land: string; number: number; key: TextKey }
/** The run of keys the row of a blank gives in the plan's table of blanks (run, as written), a key a land; without: the lands of the plan the run leaves out, which have no rule to name. */
export interface LandRuleNames { blank: string; run: string; order: string[]; byLand: Record<string, LandRuleName>; without: string[] }
/** Where across the design box the fixed touch stick stands, in the words of the where table for the places of the ruling's sentence (pipeline/touch-stick-place.where.tsv). */
export type TouchStickAcross =
  | "left"
  | "middle";
/** The window families the ruling's sentence names for the fixed touch stick (a family with no touch stick is not among them). */
export type TouchStickFamily =
  | "ipad"
  | "sideways_phone"
  | "upright_phone";
/** The place of a family's fixed touch stick: how far its centre stands inside the design box's bottom edge, where across, and how far inside that edge where the sentence gives a distance. */
export interface TouchStickPlaceOf { fromBottom_pt: number; at: TouchStickAcross; fromLeft_pt?: number }
/** Where the touch stick stands when its place is fixed: the one sentence of its ruling (file, line and how it was read stand in provenance/views.json under touchStickPlace). mode: the word of the setting ofSetting the sentence is for. The line's own sum is held by the build: fromBottom_pt is the margin and half the largest ring, and the largest ring is the largest size of views.touchStickSize across, in whole pt. */
export interface TouchStickPlace { ruling: string; mode: string; ofSetting: SettingName; unit: string; fromBottom_pt: number; marginUnderLargestRing_pt: number; largestRingAcross_pt: number; largestSize: TouchStickSizeWord; families: TouchStickFamily[]; across: Partial<Record<FieldNumberFamily, { at: TouchStickAcross; fromLeft_pt?: number }>>; centreMovesWithSize: boolean; raw: string; readFromProse: boolean }
export type AttackSpeedClass =
  | "Breaker Charge"
  | "Crow Sweep"
  | "Event Stampede"
  | "Gait"
  | "Giant Ram"
  | "Lord Vane Last Gate"
  | "Marksman Bolt Wall"
  | "Marksman Fan Volley"
  | "Regular Ram"
  | "Skirmisher Single Bolt"
  | "Skylord Swoop";
/** A row of the feel file's table of attacks and speed classes. labels: the words of its speeds where it holds several. */
export interface AttackSpeed { name: AttackSpeedClass; row: string; speeds_L_s: number[]; tell_s: number; needFromRest_s: number | null; labels?: string[]; inBrackets?: { raw: string; value: number; unit: string; word: string; note?: string }; cells: Record<string, string> }
export interface CountByRoster { setting: SettingName; count: number; whereTheRosterNamesIt: number }
export type WeaponKindName =
  | "wk_burst"
  | "wk_chain"
  | "wk_field"
  | "wk_line"
  | "wk_orbit"
  | "wk_single"
  | "wk_sweep";
export type CardWeightWord =
  | "new weapon"
  | "other relic"
  | "owned weapon rank"
  | "recipe relic";
/** A card of the enemies' attacks that the view reads under one set of names (pipeline/attacks.where.tsv). */
/** A role of a boss, as the plan's list of boss_helper_cap names it. */
export type BossHelperRole =
  | "Bombardier"
  | "Breaker"
  | "Marksman"
  | "Runner"
  | "Skylord"
  | "Warlord";
export type EnemyAttackCard =
  | "Crossing Pair, elite Pack Flanker"
  | "Cut-in, Pack Flanker"
  | "Heavy Cleave, Ironclad Captain"
  | "Hook, Swarmer"
  | "Raking Pair, elite Swarmer"
  | "Shield-Wall Rally, Ironclad Captain";
/** The names of the measures: _L in L, _s in seconds, _deg in degrees; cuts is a count. A name of the plan in code marks keeps its spelling. */
export type EnemyAttackMeasure =
  | "CaptainRallyDuration_s"
  | "GuardArc_deg"
  | "cone_deg"
  | "cooldown_s"
  | "cuts"
  | "laneWidth_L"
  | "rangeFrom_L"
  | "range_L"
  | "reach_L"
  | "recoveryPushShare"
  | "recovery_s"
  | "secondFanTurn_deg"
  | "strike_s"
  | "tell_s"
  | "tougher_cooldown_s";
export interface EnemyAttack { heading: EnemyAttackCard; file: string; numbers: Partial<Record<EnemyAttackMeasure, number>>; strikeClass: string | null }
/** A named elite's card whose numbers the view reads by the keys of pipeline/elite-numbers.where.tsv. */
export type EliteAttackCard =
  | "Acid Stampede, Bile-Belly Troll"
  | "Armillary Ring-Volley, Armillary Countess"
  | "Belly Belch, Bile-Belly Troll"
  | "Briar Ring Call, Elder Briar Witch"
  | "Cardinal Bastion March, Judicator of the Gate"
  | "Chain-Collar Lash, Houndmaster"
  | "Chain-Snare Orbit, Huntsman of the Glade"
  | "Cinder Muster, Brimstone Warlock"
  | "Crossed Hex-Wands, Elder Briar Witch"
  | "Crystal Hail Fan, Blizzard Caller"
  | "Drift Summon, Blizzard Caller"
  | "Drowned Toll, Coven Mire-Witch"
  | "Fairy Ring Snare, Armillary Countess"
  | "Frost-Wake Drag, Frost Giant Jarl"
  | "Glacial Cleave, Frost Giant Jarl"
  | "Glamour Spear-Vault, Huntsman of the Glade"
  | "Harmonic Cadence, Chime Caller"
  | "Horn-Toss Fissure, Obsidian Scarab-Guard"
  | "Judgement Halberd-Cross, Judicator of the Gate"
  | "Kennel Call, Houndmaster"
  | "Mire Grasp, Coven Mire-Witch"
  | "Obsidian Lance-Charge, Obsidian Scarab-Guard"
  | "Pack Snarl, Alpha Dire Wolf"
  | "Resonant Chime-Staff, Chime Caller"
  | "Solar Standard, Sun-Priestess"
  | "Sunburst Split-Orb, Sun-Priestess"
  | "Tri-Orb Barrage, Brimstone Warlock"
  | "Triple Briar Lunge, Alpha Dire Wolf"
  | "Twin-Blade Rush, Dread Champion"
  | "X-Cleave Finish, Dread Champion";
/** The keys of the named elites' numbers: _L in L, _s in seconds, _deg in degrees; a key without a unit is a count. */
export type EliteAttackMeasure =
  | "again_L"
  | "ahead2_L"
  | "ahead_L"
  | "arc_deg"
  | "axis_L"
  | "batch"
  | "boxDeep_L"
  | "boxWide_L"
  | "brokenRecovery_s"
  | "childGrace_s"
  | "clear_L"
  | "cone_deg"
  | "cooldown_s"
  | "core_L"
  | "duration_s"
  | "far_deg"
  | "finalityEscapeGap_L"
  | "finalityFadeKeys"
  | "finalityFade_s"
  | "finalityRadius_L"
  | "finalityStrike_s"
  | "finalityTell_s"
  | "gap_s"
  | "glamourAppear_s"
  | "glamourAt_L"
  | "glamourClearance_L"
  | "glamourDissolve_s"
  | "glamourOffset_L"
  | "glamourPopRadius_L"
  | "glamourStep_s"
  | "glyphAcross_L"
  | "glyphCap"
  | "glyphCapLater"
  | "glyphCapLaterFromLevel"
  | "glyphFade_s"
  | "glyphLive_s"
  | "glyphSiteRest_s"
  | "glyphTell_s"
  | "glyphToDamage_L"
  | "glyphToSolid_L"
  | "grow_s"
  | "headDeep_L"
  | "inner_L"
  | "inner_deg"
  | "laneWidth_L"
  | "link_L"
  | "liveAdds"
  | "mark_L"
  | "near_L"
  | "near_deg"
  | "notch_deg"
  | "outer_deg"
  | "pause_s"
  | "pivot_s"
  | "plant_L"
  | "poolCap"
  | "poolCapLater"
  | "poolCapLaterFromLevel"
  | "poolDiameter_L"
  | "poolEscapeGap_L"
  | "poolLive_s"
  | "poolSiteRest_s"
  | "poolTell_s"
  | "poolTrailSpot_L"
  | "rangeFrom_L"
  | "range_L"
  | "reach_L"
  | "recovery_s"
  | "refresh_s"
  | "ridgeAheadOfBody_L"
  | "ridgeAhead_L"
  | "ridgeCap"
  | "ridgeCapLater"
  | "ridgeCapLaterFromLevel"
  | "ridgeDeep_L"
  | "ridgeLong_L"
  | "ridgeSiteRest_s"
  | "ridgeSolid_s"
  | "ridgeTell_s"
  | "ridgeToDamage_L"
  | "ridgeToSolid_L"
  | "shot_L"
  | "side_L"
  | "snagCap"
  | "snagCapLater"
  | "snagCapLaterFromLevel"
  | "snagDiameter_L"
  | "snagLive_s"
  | "snagSiteRest_s"
  | "snagTell_s"
  | "snagToDamage_L"
  | "snagToSolid_L"
  | "span_deg"
  | "splinterShot_L"
  | "splinterTell_s"
  | "splinter_L"
  | "splinter_deg"
  | "splinter_s"
  | "splitShot_L"
  | "split_L"
  | "split_s"
  | "spot_L"
  | "spot_deg"
  | "step_deg"
  | "strike_s"
  | "targets"
  | "tell2_s"
  | "tell3_s"
  | "tell_s"
  | "tether_L"
  | "thick_L"
  | "travel_L"
  | "travel_s"
  | "wave_s";
export interface EliteAttack { heading: EliteAttackCard; file: string; numbers: Partial<Record<EliteAttackMeasure, number>>; strikeClass: string | null }
/** A behaviour's card whose numbers the view reads by the keys of pipeline/behaviour-numbers.where.tsv. */
export type BehaviourAttackCard =
  | "Acid Glob and Puddle, LA3 Venom Toad"
  | "Back Kick, Plunderer"
  | "Backlog Brood, elite Splitter on death"
  | "Crow Sweep, Carrion Crow-Swarm event only"
  | "Dead Fuse, Sapper killed by the player or by another Sapper before a live blast"
  | "Deep Fuse, elite Sapper"
  | "Dive, Flier"
  | "Double Break, elite Burrower"
  | "Echo Dive, elite Flier"
  | "Elite Shell Snap, elite Splitter"
  | "Erupt, Burrower"
  | "Fairy-ring Raise, LA7 Ring-Weaver"
  | "Fairy-ring Rank Raise, LA7 elite Summoner"
  | "Fan Shot, elite Skirmisher"
  | "Lit Fuse, Sapper"
  | "Marching Rally, elite War Banner"
  | "Raise, Summoner"
  | "Rally, War Banner"
  | "Ram, Telegraphed Charger"
  | "Rank Raise, elite Summoner"
  | "Shell Snap, Splitter"
  | "Shield Shove, Heavy Shieldbearer"
  | "Single Bolt, Skirmisher"
  | "Split, Splitter on death"
  | "Turnback Ram, elite Telegraphed Charger";
/** The keys of the behaviours' numbers: _L in L, _s in seconds, _deg in degrees; a key without a unit is a count. */
export type BehaviourAttackMeasure =
  | "boxLength_L"
  | "boxWidth_L"
  | "broodCap"
  | "burstWithin_L"
  | "cap"
  | "capInLessons"
  | "capLater"
  | "capLaterFromLand"
  | "capThroughLand"
  | "chainDelay_s"
  | "childGrace_s"
  | "childOffset_L"
  | "circleRadius_L"
  | "cone_deg"
  | "cooldown_s"
  | "coreRadius_L"
  | "count"
  | "descent_s"
  | "digCooldown_s"
  | "digFrom_L"
  | "digTo_L"
  | "dig_s"
  | "diskAhead_L"
  | "diskRadius_L"
  | "eliteRadius_L"
  | "fileSpot1_L"
  | "fileSpot2_L"
  | "fileSpot3_L"
  | "frontDepth_L"
  | "laneLength_L"
  | "laneWidth_L"
  | "leadCap_L"
  | "lead_s"
  | "limitPerBlock"
  | "linkDuration_s"
  | "liveAdds"
  | "poolDiameter_L"
  | "poolLive_s"
  | "poolTell_s"
  | "radius_L"
  | "rangeFrom_L"
  | "range_L"
  | "raySpread_deg"
  | "rays"
  | "reach_L"
  | "recovery_s"
  | "refreshAfter_s"
  | "returnLength_L"
  | "returnStrike_s"
  | "returnTell_s"
  | "riderCircle_L"
  | "ringRadius_L"
  | "rise_s"
  | "seamBack_L"
  | "secondChildren"
  | "secondGap_s"
  | "secondRingRadius_L"
  | "secondSite_L"
  | "secondStripLength_L"
  | "secondStripWidth_L"
  | "secondTell_s"
  | "secondTravel_s"
  | "seekWithin_L"
  | "shotDiameter_L"
  | "shotReach_L"
  | "shotTravel_s"
  | "sideSpotAhead_L"
  | "sideSpot_L"
  | "spotFromRider_L"
  | "strike_s"
  | "stripLength_L"
  | "stripWidth_L"
  | "targets"
  | "tell_s"
  | "thirdSpotAhead_L"
  | "tougher_burstRest_s"
  | "tougher_cooldown_s"
  | "tougher_digCooldown_s"
  | "tougher_laneLength_L"
  | "tougher_radius_L"
  | "tougher_ringRadius_L"
  | "tougher_strike_s"
  | "tougher_stripLength_L"
  | "tougher_stripWidth_L"
  | "tougher_targets"
  | "travelReach_L"
  | "travelTime_s"
  | "turn_deg"
  | "windupKeys";
export interface BehaviourAttack { heading: BehaviourAttackCard; file: string; numbers: Partial<Record<BehaviourAttackMeasure, number>>; strikeClass: string | null }
/** A giant's inherited move (a card of the behaviours) whose numbers the view reads by the keys of pipeline/inherited-numbers.where.tsv. */
export type InheritedAttackCard =
  | "Giant Ram, inherited giant Telegraphed Charger move";
/** The keys of the inherited moves' numbers: _L in L, _s in seconds, _deg in degrees; a key without a unit is a count. */
export type InheritedAttackMeasure =
  | "frontDepth_L"
  | "laneLength_L"
  | "laneWidth_L"
  | "strike_s";
export interface InheritedAttack { heading: InheritedAttackCard; file: string; numbers: Partial<Record<InheritedAttackMeasure, number>>; strikeClass: string | null }
/** A land rule's own card (a card of the behaviours) whose numbers the view reads by the keys of pipeline/landrule-numbers.where.tsv. */
export type LandRuleAttackCard =
  | "Briar Snags, LA2 Swarmer, Skirmisher and Splitter"
  | "Fae Glamour, LA7 Flanker, Skirmisher and Splitter"
  | "Geometric Formation, LA8 Swarmer, Skirmisher and Charger";
/** The keys of the land rules' numbers: _L in L, _s in seconds; a key without a unit is a count. */
export type LandRuleAttackMeasure =
  | "appear_s"
  | "boltSide_L"
  | "clearance_L"
  | "diameter_L"
  | "dissolve_s"
  | "fileGap_L"
  | "fileMost"
  | "lessonCap"
  | "live_s"
  | "offset_L"
  | "parallelLancers"
  | "ramSide_L"
  | "recovery_s"
  | "release_L"
  | "step_s"
  | "tell_s";
export interface LandRuleAttack { heading: LandRuleAttackCard; file: string; numbers: Partial<Record<LandRuleAttackMeasure, number>>; strikeClass: string | null }
/** A land rule's own card that holds a word the view reads by a key of pipeline/landrule-words.where.tsv. */
export type LandRuleWordCard =
  | "Geometric Formation, LA8 Swarmer, Skirmisher and Charger"
  | "Lingering Bile, LA3 Flanker, Skirmisher and Sapper";
/** The keys of the land rules' words: each the name of a body of the rosters, as the card writes it. */
export type LandRuleWordName =
  | "boltBody"
  | "fileBody"
  | "ownHandBody"
  | "ramBody";
export interface LandRuleWords { heading: LandRuleWordCard; file: string; words: Partial<Record<LandRuleWordName, string>> }
/** A card of the lords' file (a lord's card, or a shared card above them) whose measures the view names by the keys of pipeline/lord-numbers.where.tsv. */
export type LordNumberCard =
  | "A1. Furnace Lance, The Ashen Monarch"
  | "A2. Iron Thurible, The Ashen Monarch"
  | "A3. Bellows Close, The Ashen Monarch"
  | "A4. Rake the Furnace, The Ashen Monarch"
  | "A5. Ember Litany, The Ashen Monarch"
  | "A6. Hung Chain, The Ashen Monarch"
  | "A7. Last Draught, The Ashen Monarch"
  | "B1. Anchor Fall, The Drowned Baron"
  | "B2. Bog Gates, The Drowned Baron"
  | "B3. Mire Breath, The Drowned Baron"
  | "B4. Undertow Mooring, The Drowned Baron"
  | "B5. The Toll Returns, The Drowned Baron"
  | "B6. Empty Basin, The Drowned Baron"
  | "D1. Twin Pillar Sight, Pharaoh of Dust"
  | "D2. Sandstorm Wall, Pharaoh of Dust"
  | "D3. Beneath the Crown, Pharaoh of Dust"
  | "D4. Sarcophagus Mouth, Pharaoh of Dust"
  | "D5. Crossed Horizons, Pharaoh of Dust"
  | "D6. The Two Sand Glasses, Pharaoh of Dust"
  | "D7. Pillars of the Last Door, Pharaoh of Dust"
  | "F1. Boreal Sweep, The Winter Sovereign"
  | "F2. Needles in the Snow, The Winter Sovereign"
  | "F3. Glacier Draws In, The Winter Sovereign"
  | "F4. Low Diamonds, The Winter Sovereign"
  | "F5. Glass Faults, The Winter Sovereign"
  | "F6. Avalanche Gate, The Winter Sovereign"
  | "F7. Crown of Rime, The Winter Sovereign"
  | "Fight, space and warnings"
  | "G1. Thorn Courtesy, The Gloaming Queen"
  | "G2. Mirror Court, The Gloaming Queen"
  | "G3. Bad Ground for Dancing, The Gloaming Queen"
  | "G5. Kindly Lie, The Gloaming Queen"
  | "G6. Thorn Through Glass, The Gloaming Queen"
  | "G7. Silver Footfall, The Gloaming Queen"
  | "G8. Last Court, The Gloaming Queen"
  | "Phases, loops, helpers and the wall"
  | "R2. Divide the Terrace, The Dawn Archon"
  | "R3. Procession of Blades, The Dawn Archon"
  | "R4. Marble Sentence, The Dawn Archon"
  | "R5. The Three Edicts, The Dawn Archon"
  | "R6. First Light, The Dawn Archon"
  | "R7. Hinge Line, The Dawn Archon"
  | "R8. A Terrace Apart, The Dawn Archon"
  | "V2. Gate Thrust, Castellan Vane"
  | "V3. Pike Wall, Castellan Vane"
  | "V4. Last Gate, Castellan Vane"
  | "V6. To the Gate, Castellan Vane"
  | "W1. Antler Rush, The Horned Warden"
  | "W2. Crooked Axe, The Horned Warden"
  | "W5. Cut Down the Trail, The Horned Warden"
  | "W6. Crown in the Oak, The Horned Warden";
/** The keys of the lords' measures: _L in L, _s in seconds, _deg in degrees. */
export type LordNumberName =
  | "ahead_L"
  | "apart_L"
  | "apart_deg"
  | "approach_s"
  | "arc_deg"
  | "aside_L"
  | "away_L"
  | "backAt_s"
  | "ball_L"
  | "band_L"
  | "barWide_L"
  | "beside_deg"
  | "clearAt_s"
  | "coneR_L"
  | "cone_deg"
  | "corridor_L"
  | "countsFrom_L"
  | "cut_s"
  | "depth_L"
  | "diagonalInPhase"
  | "diskOff_s"
  | "diskR_L"
  | "end_s"
  | "far_L"
  | "firstEnd_s"
  | "firstLoopExtra_s"
  | "firstOff_s"
  | "fork_L"
  | "front_L"
  | "full_deg"
  | "gap_L"
  | "gap_deg"
  | "handover_s"
  | "hit_s"
  | "hold_s"
  | "hub_L"
  | "innerFrom_L"
  | "innerOff_s"
  | "innerOn_s"
  | "innerTo_L"
  | "inner_L"
  | "inside_L"
  | "laneWide_L"
  | "left_deg"
  | "linger_s"
  | "live_s"
  | "long_L"
  | "most_L"
  | "mouth_L"
  | "nearEnd_s"
  | "notch_L"
  | "off_L"
  | "off_s"
  | "on_s"
  | "open_s"
  | "outEnd_s"
  | "outerFrom_L"
  | "outerOff_s"
  | "outerOn_s"
  | "outerTo_L"
  | "outer_L"
  | "over_L"
  | "pace_L"
  | "pace_s"
  | "radius_L"
  | "rays"
  | "reach_L"
  | "refuge_L"
  | "right_deg"
  | "rim_L"
  | "ring_L"
  | "seamFrom_L"
  | "seam_L"
  | "secondAt_s"
  | "secondOff_s"
  | "secondOn_s"
  | "side_L"
  | "sides"
  | "slabs"
  | "span_L"
  | "sparks_s"
  | "split_L"
  | "spread_deg"
  | "stemLong_L"
  | "stepFromKey"
  | "stepToKey"
  | "step_L"
  | "strike_s"
  | "sweepOn_s"
  | "thirdOff_s"
  | "thirdOn_s"
  | "throat_L"
  | "tip_L"
  | "turn1_deg"
  | "turn2_deg"
  | "turn_deg"
  | "turnedInPhase"
  | "turned_deg"
  | "wedge_deg"
  | "wide_L"
  | "windupKeys"
  | "within_L";
export interface LordNumbers { heading: LordNumberCard; file: string; numbers: Partial<Record<LordNumberName, number>>; strikeClass: string | null }
/** A lord's card that holds a word the view reads by a key of pipeline/lord-words.where.tsv. */
export type LordWordCard =
  | "A5. Ember Litany, The Ashen Monarch"
  | "D6. The Two Sand Glasses, Pharaoh of Dust"
  | "G7. Silver Footfall, The Gloaming Queen"
  | "R8. A Terrace Apart, The Dawn Archon";
/** The keys of the lords' words: each the code of another card of the same lord, as the card writes it. */
export type LordWordName =
  | "followUp";
export interface LordWords { heading: LordWordCard; file: string; words: Partial<Record<LordWordName, string>> }
/** A named elite whose own card plants a breakable part, by the name in the heading of its section. */
export type ElitePlanterName =
  | "Chime Caller";
/** A planter: its name, its land, the card that plants the part (the plan's heading) and the plan's words of the part. */
export interface ElitePlanter { name: ElitePlanterName; land: string; file: string; card: string; part: string }
/** An elite's card that lists bodies in brackets the view reads by a key of pipeline/elite-names.where.tsv. */
export type EliteNameCard =
  | "Pack Snarl, Alpha Dire Wolf";
/** The keys of the elites' lists of bodies: each the names a card lists in brackets, in the card's order. */
export type EliteNameKey =
  | "rallyBodies";
export interface EliteNames { heading: EliteNameCard; file: string; caster: string; land: string; lists: Partial<Record<EliteNameKey, string[]>> }
/** A cue of the plan's sound list whose row names a number in its words, read by the keys of pipeline/cue-numbers.where.tsv. */
export type CueNumberCue =
  | "B007"
  | "B020"
  | "B047"
  | "B057"
  | "B064"
  | "B065"
  | "B071"
  | "B108"
  | "B122"
  | "B179"
  | "B219"
  | "B226"
  | "B246"
  | "B262"
  | "B275"
  | "B292"
  | "B293"
  | "B294"
  | "B315"
  | "B317"
  | "B319"
  | "B322"
  | "B323"
  | "B340"
  | "B345"
  | "B346"
  | "B353"
  | "B363"
  | "B373"
  | "B403"
  | "B414"
  | "B417"
  | "B420"
  | "B429"
  | "B430"
  | "B447"
  | "B563"
  | "B612"
  | "B613"
  | "B696";
/** The keys of the cues' numbers: lastSeconds a count of seconds, entryKey and lostInTheDustKey the place of a key pose from one. */
export type CueNumberName =
  | "entryKey"
  | "lastSeconds"
  | "lostInTheDustKey";
/** A cue's numbers: one a key in numbers; byBody, by a body's id, where the plan's map gives the cue a number for each body and so no one number under that key (row O3496). */
export interface CueNumbers { cue: CueNumberCue; file: string; name: string; numbers: Partial<Record<CueNumberName, number>>; byBody?: Record<string, Partial<Record<CueNumberName, number>>> }
/** A kit card whose numbers the view reads by the keys of pipeline/kit-numbers.where.tsv. */
/** A named elite whose body's numbers the view holds, by the name in the heading of its section. */
export type EliteBodyName =
  | "Armillary Countess"
  | "Blizzard Caller"
  | "Elder Briar Witch"
  | "Houndmaster"
  | "Sun-Priestess";
/** The keys of the named elites' bodies: _L in L. bandFrom_L and bandTo_L are the two ends of the band the elite keeps to the rider; retreatInside_L the distance inside which it retreats. */
export type EliteBodyMeasure =
  | "bandFrom_L"
  | "bandTo_L"
  | "retreatInside_L";
/** The keys of the words a named elite's body holds: bandWhen is the plan's own word of when the elite keeps its band (the last word of "when both moves are on cooldown"); an elite whose band the plan "Holds" has none. */
export type EliteBodyWord =
  | "bandWhen";
export interface EliteBody { name: EliteBodyName; heading: string; land: string; file: string; numbers: Partial<Record<EliteBodyMeasure, number>>; words: Partial<Record<EliteBodyWord, string>> }
/** A named elite's veteran trim: the one attack card that bears it (the plan's heading), how the card's Changes word it and the plan's name of the thing. */
export interface EliteTrim { name: string; heading: string; land: string; card: string; verb: string; trim: string }
export interface EliteTrimMeasures { name: string; card: string; trim: string; class: string | null; numbers: Record<string, number> }
/** The three class words of a Bestiary entry in capitals, as the capitals lines menu.codex.health, menu.codex.damage and menu.codex.speed show them. */
export interface BestiaryEntryClasses { health: string; damage: string; speed: string }
/** What the Runner of a land spills and how long it can be out of reach: the settings of the plan's pattern of a role's card (role, then name), and its other spills by the event's own name. */
/** What opens an entry of the store or a mount: the words of the plan's cell and their parts. A part the words do not give is null. */
export interface Unlock { table: string; words: string; kind: string; land: string | null; level: number | null; achievement: string | null; lord: string | null; starter: boolean }
/** A value no line of the plan gives: a word laid by an order, with its source (it opens with the mark of a pick). A pick that is a number the plan lends (the plan's own value of a setting, before any row of the overrides) holds the plan's figures as its value, and beside them the number, its unit and the setting's name. */
export interface PickValue { value: string; source: string; number?: number; unit?: string | null; planValueOf?: string }
/** A boss's signature as its land's table of bosses names it: the land's code, the boss's role and shown name (a mark in capitals the plan sets after the name, or null), the signature's name and the words after it. */
export interface BossSignature { land: string; role: string; shown: string; mark: string | null; name: string; words: string }
/** How many roles a block of a level may hold, as the plan's rule of escalation says it: the numbers of its two sentences, the levels of the capstone blocks, the kinds that take a place while active, and the sentences themselves. */
export interface RoleCaps { lessonRegularRoles: number; ordinaryBlockRoles: number; capstoneBlockRoles: number; capstoneLevels: { from: number; to: number }; eventRolePlaces: number; eventKinds: string[]; words: { caps: string; event: string } }
/** One pair of a boss card's cell "Overrides": the boss's id of the Bestiary, its land and shown name, the row's attack, the code of its kit card, the plan's own name and the card's value (a number where it reads as one, else the cell's words); isSetting says the settings hold the name, inPlaceOfSetting that they hold it with another value (the card's stands for this boss alone). */
export interface CardOverride { body: string; land: string; shown: string; attack: string; kitCard: string; name: string; value: { raw: string; kind: 'number'; value: number; unitInValue?: string } | { raw: string; kind: 'word'; value: string }; isSetting: boolean; inPlaceOfSetting: boolean }
/** The charge a single purchase gives: the setting's name and its number. */
export interface SingleCharge { chargeSetting: string; charges: number }
/** What the stronger Runner's own card spills as it recovers: the names of the settings (a spill's word each); same when it is the kit health spill, the Runner's event when the card names a spill of its own. */
export interface RunnerStrongerSpill { same: boolean; event?: string; attack?: string; settings: { pouches?: SettingName; coins?: SettingName } }
export interface RunnerLand { boss: string; runner: string; unreachable_max_s: number; spill: { pouches: number; coins: number }; events: Record<string, { pouches?: number; coins?: number }> }
/** The two sentences of a Bestiary entry: the body by the catalogue's id, its shown name, land and kind, and which of the plan's three places holds the words (rosters, lords or text). */
export interface BestiaryEntryWords { id: string; name: string; land: string; kind: string; from: 'rosters' | 'lords' | 'text'; lore: string; healthCaps?: string }
/** A gate of a lord's three phases, by the plan's own name. */
export type LordGateShareName =
  | "lord_three_phase_gate_first_share"
  | "lord_three_phase_gate_second_share";
/** A gate's share of the lord's maximum health that remains when the phase ends: the plan's fraction in words, its two numbers, and the one over the other. */
export interface LordGateShare { name: LordGateShareName; words: string; numerator: number; denominator: number; value: number }
/** Keys of a lord's clip, in seconds from its start, inside the time of the named setting. */
export interface LordKeys { times_s: number[]; within: SettingName }
/** The lords' base rest: land n rests start_s less drop_s times (n - 1) over steps (byLand_s, exact); shown_s is the plan's table, rounded for display. */
export interface LordBaseRest { start_s: number; drop_s: number; steps: number; byLand_s: number[]; shown_s: number[] }
/** A lord whose fight the view holds, by the name of its heading in the lords' file. */
export type LordFightName =
  | "Castellan Vane"
  | "Pharaoh of Dust"
  | "The Ashen Monarch"
  | "The Dawn Archon"
  | "The Drowned Baron"
  | "The Gloaming Queen"
  | "The Horned Warden"
  | "The Winter Sovereign";
/** The helpers a lord calls: the body (a Bestiary id), how many a call brings, the most alive at once and the plan's words for that cap, the card that calls them, the rest after a call, and the helper's own attack where the lord's line gives it. */
export interface LordHelpers { body: string; words: string; count: number; cap: number; capBy: string; calledBy: string; postCallRest_s: number; regular?: { attack: string; lane_L: number; tell_s: number; charge_s: number; recovery_s: number } }
/** A lord's fight: the card codes of each phase's loop, the card used once at a phase's entry (or null), the plain fallback, the signature, the helpers (or null) and what the first clear gives. */
export interface LordFight { land: string; name: LordFightName; phases: string[][]; phaseEntry: (string | null)[]; fallback: string; signature: string; reset: string | null; helpers: LordHelpers | null; firstClear: { mount: string; picture: string; opensLand: string | null; words: string } }
/** A per-land factor of the plan's table (BALANCE.md), by the setting's own name. */
export type LandMultName =
  | "boss_hit_land_mult"
  | "crowd_land_mult"
  | "lord_crowd_land_mult"
  | "lord_hit_land_mult"
  | "lord_wave_dmg_land_mult"
  | "wave_dmg_land_mult";
/** One per-land factor by all the lands: byLand[land - 1]; excepted holds the earlier lands the row's own words give a number of their own. */
export interface LandMult { name: LandMultName; byLand: number[]; excepted: Record<string, number> }
/** A ring of the Walled Courtyard's pinned pillars, by the plan's word. */
export type CourtyardPillarRing =
  | "inner"
  | "outer";
/** A point of the Walled Courtyard, in L from its centre, as the plan writes its pairs. */
export interface CourtyardPoint { x_L: number; y_L: number }
/** One ring of pillars: how many, how far each stands from the centre along x and along y, and its points in the plan's order. */
export interface CourtyardRing { count: number; offset_L: number; points: CourtyardPoint[] }
export type KitNumberCard =
  | "B4"
  | "Bo1"
  | "Bo3"
  | "Bo4"
  | "G2"
  | "G3"
  | "M1"
  | "M2"
  | "M3"
  | "M4"
  | "R1"
  | "R2"
  | "R4"
  | "S1"
  | "S2"
  | "S3"
  | "W1"
  | "W3"
  | "W4";
/** The keys of the kit cards' numbers: the field's label, a point, the name (_L in L, _deg in degrees; a name without a unit is a count). */
export type KitNumberKey =
  | "Recovery.back_L"
  | "Recovery.inside_L"
  | "Recovery.skid_s"
  | "Strike.across_L"
  | "Strike.count"
  | "Strike.leading_L"
  | "Strike.leap_L"
  | "Strike.ring_s"
  | "Tell.apart_L"
  | "Tell.away_L"
  | "Tell.clear_L"
  | "Tell.cone_deg"
  | "Tell.count"
  | "Tell.fan_deg"
  | "Tell.gap_L"
  | "Tell.gap_s"
  | "Tell.gap_slots"
  | "Tell.inside_L"
  | "Tell.rider_slot"
  | "Tell.step_L"
  | "When.from_L"
  | "Wind-up.before_s";
export interface KitNumbers { heading: KitNumberCard; file: string; numbers: Partial<Record<KitNumberKey, number>>; strikeClass: string | null }
/** A size of a number in the field, under the field's own name (pipeline/field-numbers.where.tsv names the type role it is read from). */
export type FieldNumberFace =
  | "big"
  | "plain";
/** The window families the sizes are given for: the families of the composed rules' shapes. */
export type FieldNumberFamily =
  | "computer"
  | "ipad"
  | "sideways_phone"
  | "upright_phone";
export interface FieldNumberSize { role: string; growsWithTextSize: boolean; sizes: Record<FieldNumberFamily, number>; raw: string }
/** A body of the rosters whose own lines name the child it leaves when it dies. */
export type RosterChildBody =
  | "Bramble Pod"
  | "Ember Husk"
  | "Frost Revenant"
  | "Glamour Changeling"
  | "Leech Broodmother"
  | "Sand Wraith"
  | "Shattered Idol";
/** The child of a roster body: the land's number, the child's name as the body's line writes it, how many, and the words read (twistWords: the Land twist's, where it says so too). */
export interface RosterChild { land: number; body: RosterChildBody; child: string; count: number; words: string; twistWords: string | null }
/** A land that has a row in the plan's table of first meetings (views.firstMeetings), by its code. */
export type FirstMeetingLand =
  | "LA1"
  | "LA2"
  | "LA3"
  | "LA4"
  | "LA5"
  | "LA6"
  | "LA7"
  | "LA8";
/** The first-meeting entry of a level of a land: the cell's own words (raw), its regular roles in the order the words give them (the minute pattern's Lesson A is the first of them that is new, Lesson B the second: on level 1 minute zero teaches the first, so Lesson A is the one after it, by the clause Lesson slots), and, where the cell is an event of the land, the event's name and the role its bodies bear (then roles is empty: an event fills no regular slot). */
export interface FirstMeeting { level: number; raw: string; roles: MinuteRole[]; event: { name: string; role: MinuteRole } | null }
/** A roster body that raises bodies by the card Raise (views.rosterRaises). */
export type RosterRaiseBody =
  | "Coven Hexer"
  | "Dread Herald"
  | "Gate Prelate"
  | "Mirage Priest"
  | "Ring-Weaver";
/** What a land's Summoner raises in one cast: the swarm body of its own land (raised), how many (count; named when it is the count the card gives where the roster names it) and the words of its own roster line. */
export interface RosterRaise { land: number; body: RosterRaiseBody; raised: string; count: number; named: boolean; words: string }
/** A card of an elite form of a regular's move, by its heading in the plan (views.eliteMoveSounds). */
export type EliteMoveCard =
  | "Backlog Brood, elite Splitter on death"
  | "Braced Shove, elite Heavy Shieldbearer"
  | "Crossing Pair, elite Pack Flanker"
  | "Deep Fuse, elite Sapper"
  | "Double Break, elite Burrower"
  | "Echo Dive, elite Flier"
  | "Elite Shell Snap, elite Splitter"
  | "Fairy-ring Rank Raise, LA7 elite Summoner"
  | "Fan Shot, elite Skirmisher"
  | "Marching Rally, elite War Banner"
  | "Raking Pair, elite Swarmer"
  | "Rank Raise, elite Summoner"
  | "Turnback Ram, elite Telegraphed Charger";
/** An elite card's sound: its attack, its behaviour, the card and the attack of the regular's move it is the form of, whether a line of the sound triggers names its attack already (ownSound: it adds a sound of its own), and how many lines of the regular's it takes. */
export interface EliteMoveSound { attack: string; behaviour: string; regular: string; regularAttack: string; ownSound: boolean; lines: number }
/** The sound of an elite card played at its body's death: the regular's card, the trigger of a death, the cues of the regular's move with the lines that start them at a death (the key names the body alone; the form is the signal's), and the plan's words of the card's sound. */
export interface EliteMoveDeathSound { regular: string; trigger: SoundTriggerName; cues: Record<string, SoundTriggerLine[]>; words: string; second?: EliteMoveSecondCue }
/** The second cue of an elite card played at a death, where the card's own block gives one: the trigger and the beat the rules say it by, one line a body under each cue of the card's first cue, and the plan's words of its sound (the plan's sound list gives it no level). */
export interface EliteMoveSecondCue { trigger: SoundTriggerName; beat: string; cues: Record<string, SoundTriggerLine[]>; words: string }
/** A land rule of the plan's table of caps and frequency, by the name its row gives it. */
export type LandRuleTargetName =
  | "Briar Snags"
  | "Cinder Fall"
  | "Fae Glamour"
  | "Geometric Formation"
  | "Lingering Bile"
  | "Sand Ridges"
  | "Shatter Shards";
/** A land rule that has carriers: a rule of the plan's land rule table (views.landRuleCarriers), by the name its row gives it. */
export type LandRuleCarrierRule =
  | "Briar Snags"
  | "Cinder Fall"
  | "Fae Glamour"
  | "Geometric Formation"
  | "Lingering Bile"
  | "Sand Ridges"
  | "Shatter Shards";
/** The bodies that carry a land's rule (the cells of its row, in the order of the lessons), the giants that carry it, each with the body it is made large from, the named elites of its land that use it, and the fights whose helpers carry it, each with the helpers' body. */
export interface LandRuleCarriers { rule: LandRuleCarrierRule; land: string; bodies: string[]; giants: { name: string; body: string }[]; elites: string[]; fights: LandRuleFight[] }
/** A fight whose helpers carry a land's rule: the name of the boss's card and the helpers' body, one of the rule's bodies. */
export interface LandRuleFight { fight: string; body: string }
/** A span of the plan, as written: a share in percent (65 is 65%), a count a minute; of, the words of what is counted (null where the cell gives the span alone). */
export interface LandRuleSpan { min: number; max: number; of: string | null; raw: string }
/** What the table gives beside a land rule's cap: cap, the name of its setting; shares, the cell "Target share in normal crowds"; starts, the cell "Visible starts per active crowd minute". Targets of the play review, never a roll per body. */
export interface LandRuleTarget { rule: LandRuleTargetName; cap: SettingName; shares: (LandRuleSpan & { of: string })[]; starts: LandRuleSpan[] }
/** A role a slot of the minute pattern may name: a heading of game-plan/ENEMIES-behaviours.md with a card of its own name. */
export type MinuteRole =
  | "Burrower"
  | "Flier"
  | "Heavy Shieldbearer"
  | "Pack Flanker"
  | "Plunderer"
  | "Sapper"
  | "Skirmisher"
  | "Splitter"
  | "Summoner"
  | "Swarmer"
  | "Telegraphed Charger"
  | "War Banner";
/** A lesson a slot of the minute pattern may name, as the clause "Lesson slots" gives it in code marks. */
export type MinuteLesson =
  | "Lesson A"
  | "Lesson B";
/** A run of the minute pattern: a column of the plan's table, with its length, the setting of that length and its levels. */
export interface MinuteColumn { name: string; lengthS: number; lengthSetting: SettingName; levels: { from: number; to: number } }
/** A slot of a cell as written: its alternatives in written order (written, the cell's own word; role or lesson, the one it names); words, the slot's own words before them. */
export interface MinuteCellSlot { alternatives: { written: string; role: MinuteRole | null; lesson: MinuteLesson | null }[]; optional: boolean; known: boolean; words: string[]; raw: string }
/** What the words of a cell beside its slots give (pipeline/minute-pattern.where.tsv, the column gives): slot, the slot the words are of or count; role, the role a gold event brings; name and value_s, a length the words name in code marks. */
export interface MinuteRule { rule: string; words: string; slot?: number; role?: MinuteRole; name?: string; value_s?: number }
/** A part of a cell: for all the column's levels (levels null) or for its own; boss, a boss that comes first; notes, the cell's words of pace that are no rule. */
export interface MinuteBranch { levels: { from: number; to: number } | null; boss: { words: string; ifScheduled: boolean } | null; slots: MinuteCellSlot[]; rules: MinuteRule[]; notes: string[] }
/** A cell of the table: sameAs, the run whose cell of the row it repeats ("Same."); only, the words of a row of no arrivals; notInRun, the run has no such row. */
export interface MinuteCell { raw: string; sameAs: string | null; only: string | null; notInRun: boolean; branches: MinuteBranch[] }
/** A slot of a row of a run: its alternatives in written order, each a role or a lesson by name; known, the row writes "known" or "familiar" before them. */
export interface MinuteSlot { optional: boolean; afterLessonBeat: boolean; alternatives: { role: MinuteRole | MinuteLesson; known: boolean }[] }
/** The slot a gold event takes, where the plan gives no number: the last occupied slot that is not the named role's. */
export type MinuteEventSlotName =
  | "lastOccupiedNonSwarmer";
/** An event that takes a slot of a row: slot, its number from one, or the slot the words name; body, the role a gold event brings. */
export interface MinuteEvent { kind: 'gold' | 'scripted'; slot: number | MinuteEventSlotName; body: MinuteRole | null; safeExit: boolean }
/** A row of a run of the minute pattern: a part of a cell of the plan's table (a cell of two parts is two rows of one start); only, the words of a row of no arrivals (it has no slot). */
export interface MinuteRow {
  startS: number; levels: { from: number; to: number }; slots: MinuteSlot[];
  bossFirst: boolean; ifScheduled: boolean; eliteInWave: boolean; noOptionalThird: boolean; noNewRole: boolean; oneSupport: boolean; safeGap: boolean;
  /** quietLast, the name the row gives in code marks to the last seconds in which nothing new starts; quietLastS, those seconds as the row writes them. */
  quietLast: string | null; quietLastS: number | null; event: MinuteEvent | null; only: string | null; raw: string;
}
/** A key of a composed element that the schema of the composed lists gives a default for (pipeline/compose-defaults.where.tsv names its row). */
export type ComposeDefaultKey =
  | "line_height";
/** What the key stands at when an element does not give it: the number, the cell of the schema's row and the other line that says it. */
export interface ComposeDefault { value: number; raw: string; alsoRaw: string }
/** A shape of the composer's type scale (a layout names its shape by one of these). */
export type HandNameShape =
  | "computer"
  | "ipad"
  | "sideways_phone"
  | "upright_phone";
/** A role of the type scale that the names of a Level up hand stand in or stop at. */
export type HandNameRole =
  | "name"
  | "name_l"
  | "small";
/** The sizes a name of a Level up hand may take in one shape, at Text size 100%, in the layout's unit: the rungs of its ladder, the larger first; the floor, the size of the card's own words; the whole ladder, the rungs and then a step at a time, the floor last. */
export interface HandNameSizes { rungs: number[]; floor: number; ladder: number[] }
/** The text keys of a relic's card in the order of the plan's rows: its description, then its tag lines. */
export interface RelicCardLines { desc: TextKey; lines: TextKey[] }
/** What a summoning card of an elite raises, by its Strike line: the caster and the child (bodies of the rosters of one land, by the land's code), the two counts of the batch, the child's health class and gait as the line's own words (null where the line names none) and the words of the brackets. */
export interface EliteSummon { caster: string; land: string; child: string; batchFrom: number; batchTo: number; childClass: string | null; childGait: string | null; words: string }
/** The two health classes of a tougher tier, as the card's Changes says them: the plain body's and the tougher one's, each a word the settings hold a health for (hp_<word>); the same word twice where the card says the tier stays. */
export interface TougherTierClasses { from: string; to: string }
/** What a stat tag of a relic's card is filled with, by the cell Fills of its row: the setting, how it is read (the step from the rank before, the change new / old - 1 in whole hundredths, or named alone for a tag with no blank), the blank, the part of the setting the tag takes (found by the cell's own figure) and the figure of every rank (0 where the tag is left off). */
export interface RelicTagFill { relic: RelicId; setting: SettingName; how: 'step' | 'change' | 'named'; blank: string | null; part: number | null; steps: number[] | null; raw: string }
export interface Views {
  bossTimes: { setting: SettingName; rows: TimesByLevels[] };
  eliteTimes: { setting: SettingName; rows: TimesByLevels[] };
  quarterBonusMarks: { setting: SettingName; rows: TimesByLength[] };
  goldRunnerTimes: { setting: SettingName; rows: TimesByLength[] };
  cardWeights: { setting: SettingName; order: CardWeightWord[]; weights: Record<CardWeightWord, number>; inBrackets: Partial<Record<CardWeightWord, { words: string; weight: number }>> };
  gamblersBonesChestShift: { setting: SettingName; perRank: { points: number; fromItems: number; toItems: number }[]; example: { rank: number; odds: number[] } };
  frameStallPause: { value_s: number; raw: string; readFromProse: boolean };
  landRuleDamageShare: { setting: SettingName; byLand: number[]; onLevels: { times: number; word: string; from: number; to: number } };
  pricePerRank: { setting: SettingName; weights: number[]; note: string };
  warChestOdds: { setting: SettingName; odds: { items: number; percent: number; share: number }[] };
  splitterChildren: CountByRoster;
  summonerRaiseCount: CountByRoster;
  testUpgradeSet: { setting: SettingName; options: { word: string; ranks?: number }[] };
  weaponKindBudgets: { header: string[]; order: WeaponKindName[]; kinds: Record<WeaponKindName, { setting: WeaponKindName; row: string; cells: Record<string, number> }> };
  dropChances: { name: string; raw: string; readFromProse: boolean; items: { word: string; pickup: string; percent: number; share: number; carrierFraction: number[]; carrierShare: number }[]; none: { words: string; percent: number; share: number } };
  touchStickSize: { ofSetting: SettingName; on: string; order: TouchStickSizeWord[]; readFromProse: boolean; sizes: Record<TouchStickSizeWord, { radius_mm: number; radius_pt: number; radius_px: number; times?: number; diameter_mm?: number; diameter_pt?: number; diameter_px?: number }> };
  bossChestOddsFromLevel: { ofSetting: SettingName; level: number };
  attackSpeeds: { header: string[]; order: AttackSpeedClass[]; classes: Record<AttackSpeedClass, AttackSpeed> };
  armourSetPrices: { setting: SettingName; raw: string; from: number; to: number; by: number; lastCount: number; lastPrice: number; prices: number[]; order: string[]; sets: Record<string, number> };
  bossHelperCaps: { ofSetting: SettingName; order: BossHelperRole[]; caps: Record<BossHelperRole, number>; strongerFormKeepsCap: boolean; record: string };
  enemyAttacks: { order: EnemyAttackCard[]; names: EnemyAttackMeasure[]; classes: string[]; cards: Record<EnemyAttackCard, EnemyAttack> };
  eliteAttacks: { order: EliteAttackCard[]; names: EliteAttackMeasure[]; cards: Record<EliteAttackCard, EliteAttack> };
  behaviourAttacks: { order: BehaviourAttackCard[]; names: BehaviourAttackMeasure[]; cards: Record<BehaviourAttackCard, BehaviourAttack> };
  inheritedAttacks: { order: InheritedAttackCard[]; names: InheritedAttackMeasure[]; cards: Record<InheritedAttackCard, InheritedAttack> };
  landRuleAttacks: { order: LandRuleAttackCard[]; names: LandRuleAttackMeasure[]; cards: Record<LandRuleAttackCard, LandRuleAttack> };
  landRuleWords: { order: LandRuleWordCard[]; names: LandRuleWordName[]; cards: Record<LandRuleWordCard, LandRuleWords> };
  lordNumbers: { order: LordNumberCard[]; names: LordNumberName[]; cards: Record<LordNumberCard, LordNumbers> };
  lordWords: { order: LordWordCard[]; names: LordWordName[]; cards: Record<LordWordCard, LordWords> };
  eliteNames: { order: EliteNameCard[]; names: EliteNameKey[]; cards: Record<EliteNameCard, EliteNames> };
  elitePlanters: { order: ElitePlanterName[]; elites: Record<ElitePlanterName, ElitePlanter> };
  cueNumbers: { order: CueNumberCue[]; names: CueNumberName[]; cues: Record<CueNumberCue, CueNumbers> };
  kitNumbers: { order: KitNumberCard[]; names: KitNumberKey[]; cards: Record<KitNumberCard, KitNumbers> };
  eliteBodies: { order: EliteBodyName[]; names: EliteBodyMeasure[]; wordNames: EliteBodyWord[]; elites: Record<EliteBodyName, EliteBody> };
  eliteTrims: { fromLevel: number; order: string[]; verbs: string[]; elites: Record<string, EliteTrim>; cards: Record<string, string | null>; strikeClasses: Record<string, string[]> };
  eliteTrimNumbers: { order: string[]; names: string[]; elites: Record<string, EliteTrimMeasures> };
  bestiaryClasses: { order: string[]; entries: Record<string, BestiaryEntryClasses> };
  runnerLands: { role: string; names: string[]; spillWords: string[]; order: string[]; byLand: Record<string, RunnerLand> };
  runnerStrongerSpill: { card: string; field: string; order: string[]; byLand: Record<string, RunnerStrongerSpill> };
  picks: { order: string[]; values: Record<string, PickValue> };
  bossSignatures: { order: string[]; bosses: Record<string, BossSignature> };
  roleCaps: RoleCaps;
  touchStickPlace: TouchStickPlace;
  hitFlashMostPerS: HitFlashMostPerS;
  regularMovePoseRate: RegularMovePoseRate;
  landRuleNames: LandRuleNames;
  cardOverrides: { cell: string; noneWord: string; order: string[]; pairs: Record<string, CardOverride>; byBody: Record<string, string[]> };
  unlocks: { cell: string; kinds: string[]; starterWord: string | null; order: string[]; locks: Record<string, Unlock>; singles: { order: string[]; bySingle: Record<string, SingleCharge> } };
  bestiaryWords: { order: string[]; entries: Record<string, BestiaryEntryWords>; lordClassCaps: { order: string[]; words: Record<string, string> }; healthCaps: Record<string, string> };
  lordRules: { gateShares: { order: LordGateShareName[]; shares: Record<LordGateShareName, LordGateShare> }; gateKeys_s: LordKeys; deathKeys_s: LordKeys; baseRest: LordBaseRest };
  lordFights: { file: string; order: LordFightName[]; lords: Record<LordFightName, LordFight> };
  landMults: { lands: number[]; order: LandMultName[]; earlyLands: { from: number; to: number; value: number }; mults: Record<LandMultName, LandMult> };
  courtyardPillars: { ofSetting: SettingName; centre: CourtyardPoint; order: CourtyardPillarRing[]; rings: Record<CourtyardPillarRing, CourtyardRing> };
  relicCardLines: { textFile: string; order: RelicId[]; relics: Record<RelicId, RelicCardLines> };
  /** What each summoning card of an elite raises (game-plan/ENEMIES-elites.md, the Strike line that says the clamped batch), by the card's heading. */
  eliteSummons: { order: string[]; cards: Record<string, EliteSummon> };
  /** The two health classes of a tougher tier (game-plan/ENEMIES-behaviours.md, each card whose Changes opens "Tougher tier"), by the card's heading. */
  tougherTiers: { order: string[]; cards: Record<string, TougherTierClasses> };
  /** What each tag line of a relic's card is filled with (game-plan/GAME-PLAN-text.md, the column Fills of the relic cards). */
  relicTagFills: { textFile: string; order: RelicId[]; ranks: number; tags: Record<string, RelicTagFill> };
  fieldNumberSizes: { file: string; order: FieldNumberFace[]; families: FieldNumberFamily[]; unit: Record<FieldNumberFamily, string>; columns: Record<FieldNumberFamily, string>; faces: Record<FieldNumberFace, FieldNumberSize> };
  composeDefaults: { order: ComposeDefaultKey[]; defaults: Record<ComposeDefaultKey, ComposeDefault> };
  rosterChildren: { order: RosterChildBody[]; bodies: Record<RosterChildBody, RosterChild> };
  /** The first meetings of a level in their written order: the plan's table of the lands by the levels (game-plan/ENEMIES-behaviours.md, "First meetings in the ten levels of each land"); the sentence that makes a cell's comma an order is orderWords. */
  /** From which minute of a level the tougher forms are shown (game-plan/ENEMIES-behaviours.md, the bullet of the level of ofSetting: the sentence that opens From minute): the minute, the clock and the start in seconds of the minute pattern's row of that minute, the sentence's own words, and the setting of the beat between two first showings. */
  tougherTierStart: { ofSetting: SettingName; level: number; fromMinute: number; clock: string; fromS: number; words: string; beatSetting: SettingName };
  /** The bosses that share one bar (game-plan/ENEMIES-bosses.md, the one bullet of "What the HUD shows"): the names in its round brackets, each one boss card of the data with its land. */
  oneBarBosses: { words: string; heading: string; kind: string; names: string[]; cards: { land: string; name: string }[] };
  firstMeetings: { heading: string; orderWords: string; columns: { name: string; level: number; words: string }[]; order: FirstMeetingLand[]; lands: Record<FirstMeetingLand, { land: FirstMeetingLand; levels: FirstMeeting[] }> };
  rosterRaises: { order: RosterRaiseBody[]; bodies: Record<RosterRaiseBody, RosterRaise> };
  /** The sound of an elite form's move: the rate the regular's sound is played at (game-plan/SOUND.md, section 5.3) and, by cue, the lines that start it at that rate; the lines of the sound triggers stay as they are. */
  eliteMoveSounds: { rate: number; trigger: SoundTriggerName; order: EliteMoveCard[]; cards: Record<EliteMoveCard, EliteMoveSound>; cues: Record<string, SoundTriggerLine[]>; onDeath: { order: EliteMoveCard[]; cards: Partial<Record<EliteMoveCard, EliteMoveDeathSound>> }; counts: { cards: number; cardsWithLines: number; ownSounds: number; giantCards: number; cues: number; lines: number; onDeathCards: number } };
  /** The two lists the line rule of the composed screens holds: the little words a line does not end on, and the text keys whose words start each sentence on a line. */
  lineBreakRules: { little: string[]; sentenceKeys: TextKey[] };
  /** The sizes the names of a Level up hand may take (the rule of research/round7/compose/look/level_up/RULES.md, point 13 (a); the composer's type scale): roles, the rungs' and the floor's roles; scales, whether a role grows with the Text size; step, what the names go down by where no rung is left; air, the share of its rung's size at Text size 100% that a name keeps under its tags; shapes, the sizes by shape (see handNameSizes). */
  handNames: { order: HandNameShape[]; roles: { rungs: HandNameRole[]; floor: HandNameRole }; scales: Record<HandNameRole, boolean>; step: number; air: { parts: number; share: number; raw: string }; shapes: Record<HandNameShape, HandNameSizes> };
  /** The minute pattern inside a level (game-plan/ENEMIES-behaviours.md): rows, the table cell by cell as written; runs, the rows of each column as its reader walks them (see minuteRows). */
  minutePattern: {
    columns: MinuteColumn[];
    roles: MinuteRole[];
    lessons: MinuteLesson[];
    supports: MinuteRole[];
    emptyRequiredSlot: MinuteRole[];
    clauses: { name: string; raw: string }[];
    rows: { startS: number; clock: string; cells: MinuteCell[] }[];
    runs: MinuteRow[][];
  };
  landRuleCarriers: { order: LandRuleCarrierRule[]; rules: Record<LandRuleCarrierRule, LandRuleCarriers> };
  landRuleTargets: {
    levels: { from: number; to: number; raw: string };
    lowLevels: { from: number; to: number; cap: number; raw: string };
    order: LandRuleTargetName[];
    review: { acolyteFirstHookShare: { min: number; max: number; raw: string }; droughtS: { value: number; raw: string }; sampleLevels: { levels: number[]; raw: string } };
    rules: Record<LandRuleTargetName, LandRuleTarget>;
  };
  prose: Record<ProseValueName, ProseValue>;
}
export const views = viewsJson as unknown as Views;

function rowOfLevel(view: 'bossTimes' | 'eliteTimes', level: number): TimesByLevels {
  const row = views[view].rows.find((r) => r.levels.includes(level));
  if (!row) throw new Error('the setting ' + views[view].setting + ' holds no times for level ' + level);
  return row;
}
function rowOfLength(view: 'quarterBonusMarks' | 'goldRunnerTimes', levelLengthS: number): TimesByLength {
  const row = views[view].rows.find((r) => r.levelLength_s === levelLengthS);
  if (!row) throw new Error('the setting ' + views[view].setting + ' holds no times for a level of ' + levelLengthS + ' s');
  return row;
}
/** boss_times_s: when the bosses of a level come, in whole seconds, by the level's number (1 to 10). */
export function bossTimesS(level: number): number[] { return [...rowOfLevel('bossTimes', level).times_s]; }
/** boss_times_s: the times of that level the plan marks with a word (the lord's), by that word. */
export function bossTimeMarks(level: number): Record<string, number> { return { ...rowOfLevel('bossTimes', level).marked }; }
/** elite_times_s: when the elites of a level come, in whole seconds, by the level's number (1 to 10). */
export function eliteTimesS(level: number): number[] { return [...rowOfLevel('eliteTimes', level).times_s]; }
/** quarter_bonus_marks: the three marks on the wave clock of a level of that length, in whole seconds. */
export function quarterBonusMarksS(levelLengthS: number): number[] { return [...rowOfLength('quarterBonusMarks', levelLengthS).times_s]; }
/** ev_gold_runner_times_s: when the gold runners of a level of that length come, in whole seconds. */
export function goldRunnerTimesS(levelLengthS: number): number[] { return [...rowOfLength('goldRunnerTimes', levelLengthS).times_s]; }
/** card_weights: the weight of each kind of card by the plan's own words; a weight in brackets stands with its words. */
export const cardWeights = /* @__PURE__ */ (() => views.cardWeights)();
/** gamblers_bones_chest_shift: the points moved per rank, and the odds the plan names for one rank. */
export const gamblersBonesChestShift = /* @__PURE__ */ (() => views.gamblersBonesChestShift)();
/** The frame stall after which the page pauses, in seconds. Read from the plan's prose: no setting holds it. */
export function frameStallPauseS(): number { return views.frameStallPause.value_s; }

/** land_rule_damage_share: the share of a land (1 is the first) on a level; the part the text names on its named levels. */
export function landRuleDamageShare(land: number, level: number): number {
  const v = views.landRuleDamageShare, share = v.byLand[land - 1];
  if (share === undefined) throw new Error('the setting ' + v.setting + ' holds no share for land ' + land);
  return level >= v.onLevels.from && level <= v.onLevels.to ? share * v.onLevels.times : share;
}
/** price_per_rank: the weight of each rank, in the order of the ranks. */
export function pricePerRankWeights(): number[] { return [...views.pricePerRank.weights]; }
/** war_chest_odds: the items of a war chest and the odds of each as a share of the whole. */
export function warChestOdds(): { items: number; share: number }[] { return views.warChestOdds.odds.map((o) => ({ items: o.items, share: o.share })); }
/** splitter_children: the count, or the count the text gives where the roster names it. */
export function splitterChildren(rosterNamesIt: boolean): number { return rosterNamesIt ? views.splitterChildren.whereTheRosterNamesIt : views.splitterChildren.count; }
/** summoner_raise_count: the count, or the count the text gives where the roster names it. */
export function summonerRaiseCount(rosterNamesIt: boolean): number { return rosterNamesIt ? views.summonerRaiseCount.whereTheRosterNamesIt : views.summonerRaiseCount.count; }
/** test_upgrade_set: the words of the choice, and the ranks of each where the text names them. */
export const testUpgradeSet = /* @__PURE__ */ (() => views.testUpgradeSet.options)();
/** wk_<kind>: the budget of a weapon kind, each cell of its row by the table's header. */
export function weaponKindBudget(name: WeaponKindName): Record<string, number> { return { ...views.weaponKindBudgets.kinds[name].cells }; }
/** The plan's drop_chances (no setting): the one tactical roll of a standard prop, in the plan's order; the last is no item (pickup null). */
export function tacticalItemChances(): { word: string; pickup: string | null; share: number }[] {
  const d = views.dropChances;
  return [...d.items.map((i) => ({ word: i.word, pickup: i.pickup as string | null, share: i.share })), { word: d.none.words, pickup: null, share: d.none.share }];
}
/** The plan's drop_chances: the share of the marked carriers that carries each tactical item. */
export function tacticalCarrierShares(): { word: string; pickup: string; share: number }[] { return views.dropChances.items.map((i) => ({ word: i.word, pickup: i.pickup, share: i.carrierShare })); }
/** The radius of the touch stick in pt for a word of touch_stick_size, on the device views.touchStickSize.on names. */
export function touchStickRadiusPt(size: TouchStickSizeWord): number {
  const s = views.touchStickSize.sizes[size];
  if (!s) throw new Error('the plan names no radius of the touch stick for ' + size);
  return s.radius_pt;
}
/** The most times one body begins a flash in a second under a word of the setting views.hitFlashMostPerS.ofSetting (the player's flashing): 0 under a word that removes every flash. Throws on a word the setting does not have. */
export function hitFlashMostPerS(word: FlashingWord): number {
  const n = views.hitFlashMostPerS.perS[word];
  if (n === undefined) throw new Error('the plan names no word ' + word + ' of the setting ' + views.hitFlashMostPerS.ofSetting);
  return n;
}
/** The poses a second of a regular's walk at a gait: the plan's views.regularMovePoseRate.name. Throws on a gait the plan's cell does not name. */
export function regularMovePoseRatePerS(gait: MoveGait): number {
  const n = (views.regularMovePoseRate.perS as Record<string, number | undefined>)[gait];
  if (n === undefined) throw new Error('the plan names no pose rate of a walk at the gait ' + gait + ' (' + views.regularMovePoseRate.name + ')');
  return n;
}
/** The text key of the name of a land's rule, by the land's code (LA1 to LA8): what fills the blank views.landRuleNames.blank. null for a land the plan's run of keys leaves out (it has no rule to name). Throws for a code that is no land of the plan. */
export function landRuleNameKey(land: string): TextKey | null {
  const e = (views.landRuleNames.byLand as Record<string, LandRuleName | undefined>)[land];
  if (e !== undefined) return e.key;
  if (views.landRuleNames.without.includes(land)) return null;
  throw new Error('the plan holds no land ' + land);
}
/** Where the centre of the touch stick stands for a window family when its place is fixed (the word views.touchStickPlace.mode of the setting views.touchStickPlace.ofSetting): pt inside the design box's bottom edge, and where across. null for a family the ruling's sentence does not name (no touch stick there). The place is the same at every size of the stick. */
export function touchStickPlace(family: FieldNumberFamily): TouchStickPlaceOf | null {
  const a = views.touchStickPlace.across[family];
  return a ? { fromBottom_pt: views.touchStickPlace.fromBottom_pt, ...a } : null;
}
/** The level from which boss_chest_odds_from_level<n> holds: the plan's words "From level <n> of a land" beside the setting's name, the same as the cell of its row. */
export function bossChestOddsFromLevel(): number { return views.bossChestOddsFromLevel.level; }
/** boss_helper_cap by role: the helpers a boss of each role may have alive at once (a stronger form keeps its role's cap). The giant's cap is not here: it stands on the giant's kit card. */
export function bossHelperCaps(): Record<BossHelperRole, number> { return { ...views.bossHelperCaps.caps }; }
/** Whether the view of the named elites' bodies holds this key for this elite. */
export function eliteBodyHas(elite: string, name: string): boolean {
  return (views.eliteBodies.elites as Record<string, EliteBody | undefined>)[elite]?.numbers[name as EliteBodyMeasure] !== undefined;
}
/** A number of a named elite's body (its band, its retreat distance), by the elite's name and the key. Throws for what the view does not hold: no number is fallen back to. */
export function eliteBodyNumber(elite: string, name: string): number {
  const v = (views.eliteBodies.elites as Record<string, EliteBody | undefined>)[elite]?.numbers[name as EliteBodyMeasure];
  if (v === undefined) throw new Error('the view of the named elites holds no ' + name + ' for ' + elite);
  return v;
}
/** A word of a named elite's body, by the elite's name and the key (bandWhen: the plan's own word of when it keeps its band). Null where the plan gives that body no such word (a band it "Holds", a body with no band). Throws for a key the view names nowhere. */
export function eliteBodyWord(elite: string, name: string): string | null {
  if (!(views.eliteBodies.wordNames as string[]).includes(name)) throw new Error('the view of the named elites names no word ' + name);
  return (views.eliteBodies.elites as Record<string, EliteBody | undefined>)[elite]?.words[name as EliteBodyWord] ?? null;
}
/** The two sentences of a body's Bestiary entry, by the catalogue's Bestiary id. Throws for an id the Bestiary does not hold. */
export function bestiaryLore(id: string): string {
  const e = (views.bestiaryWords.entries as Record<string, BestiaryEntryWords | undefined>)[id];
  if (e === undefined) throw new Error('the Bestiary holds no body ' + id);
  return e.lore;
}
/** The health word in capitals of a boss, a giant or a lord of the Bestiary, by the catalogue id. Throws for an id the Bestiary does not hold and for a regular or a named elite (their class is their roster line). */
export function bestiaryHealthCaps(id: string): string {
  const e = (views.bestiaryWords.entries as Record<string, BestiaryEntryWords | undefined>)[id];
  if (e === undefined) throw new Error('the Bestiary holds no body ' + id);
  if (e.healthCaps === undefined) throw new Error('the view gives the health word of bosses, giants and lords; ' + id + ' is a ' + e.kind);
  return e.healthCaps;
}
/** The three class words of a body of the Bestiary in capitals (HEALTH, DAMAGE, SPEED), by the catalogue's Bestiary id: all 176. Throws for an id the Bestiary does not hold. */
export function bestiaryClasses(id: string): BestiaryEntryClasses {
  const e = (views.bestiaryClasses.entries as Record<string, BestiaryEntryClasses | undefined>)[id];
  if (e === undefined) throw new Error('the Bestiary holds no body ' + id);
  return e;
}
/** A boss's signature by the boss's id of the Bestiary (enemy_la2_briar_huntmistress): its name and the words the plan sets after it. Throws for an id that is no boss of a land's table. */
export function bossSignature(id: string): BossSignature {
  const e = (views.bossSignatures.bosses as Record<string, BossSignature | undefined>)[id];
  if (e === undefined) throw new Error('no land names a boss ' + id);
  return e;
}
/** What a boss card sets for a name of its kit card, by the boss's id of the Bestiary, the kit card's code and the plan's name (enemy_la8_arbiter_of_rays, M1, marksman.fan.angle_deg), or null where the card's cell "Overrides" holds no such pair. */
export function cardOverride(body: string, kitCard: string, name: string): CardOverride | null {
  return (views.cardOverrides.pairs as Record<string, CardOverride | undefined>)[body + '|' + kitCard + '|' + name] ?? null;
}
/** How many roles a block of a level may hold (two regular roles in an isolated lesson, three in an ordinary block, four in late capstone blocks of the levels it names; a place for an event's kind while active), each number read from the plan's sentence. Which starts are late capstone blocks the plan does not say, and the view does not either. */
export function roleCaps(): RoleCaps {
  return views.roleCaps;
}
/** The word of a value no line of the plan gives, laid by an order, by its name (elite_boar_raider_weapon_hand). Throws for a name the picks do not hold. */
export function pickWord(name: string): string {
  const e = (views.picks.values as Record<string, PickValue | undefined>)[name];
  if (e === undefined) throw new Error('the picks hold no value named ' + name);
  return e.value;
}
/** The number of a pick that is a number, by its name: one the plan lends (enemy_turn_hold_s: the plan's own value of facing_flip_s, before the row of the overrides) or one laid by an order, the figures of its own row (chest_reward_weapon_laid_on_side_ratio_min). Throws for a name the picks do not hold and for a pick that is a word. */
export function pickNumber(name: string): number {
  const e = (views.picks.values as Record<string, PickValue | undefined>)[name];
  if (e === undefined) throw new Error('the picks hold no value named ' + name);
  if (typeof e.number !== 'number') throw new Error('the pick ' + name + ' is a word and no number');
  return e.number;
}
/** The name of a kind of upgrade or of a starter as it stands inside a sentence: in mixed case, from the name the data holds (game-plan/GAME-PLAN-text.md line 79, the row `{upgrade}`: "It stands inside a sentence, so it is filled with the name in mixed case"). Word by word, the first letter a capital, the others small; an apostrophe is kept. It reads no data file. */
export function nameInSentence(name: string): string {
  return name.split(' ').map((word) => word.slice(0, 1).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
}
/** What opens an entry of the store or a mount, by its id (greatsword, armour_default, mount_aurochs). Throws for an id neither table holds. */
export function unlockOf(id: string): Unlock {
  const e = (views.unlocks.locks as Record<string, Unlock | undefined>)[id];
  if (e === undefined) throw new Error('neither the store nor the mounts hold ' + id);
  return e;
}
/** The charge a single purchase gives, by its id (single_revive). Throws for another id. */
export function singleCharge(id: string): SingleCharge {
  const e = (views.unlocks.singles.bySingle as Record<string, SingleCharge | undefined>)[id];
  if (e === undefined) throw new Error('the plan holds no single purchase ' + id);
  return e;
}
/** What the Runner of a land spills and how long it can be out of reach, by the land's code (LA1 to LA8). Throws for a land the plan holds no Runner of. */
export function runnerLand(land: string): RunnerLand {
  const e = (views.runnerLands.byLand as Record<string, RunnerLand | undefined>)[land];
  if (e === undefined) throw new Error('the plan holds no Runner of the land ' + land);
  return e;
}
/** What the stronger Runner's own card spills as it recovers, by the land's code (LA1 to LA8): the names of the settings, no number. Throws for a land the plan holds no Runner of. */
export function runnerStrongerSpill(land: string): RunnerStrongerSpill {
  const e = (views.runnerStrongerSpill.byLand as Record<string, RunnerStrongerSpill | undefined>)[land];
  if (e === undefined) throw new Error('the plan holds no Runner of the land ' + land);
  return e;
}
/** The class word of the lords in capitals for one of the three capitals lines (the key of the text file, as menu.codex.health). Throws for another key. */
export function lordClassCaps(line: string): string {
  const w = (views.bestiaryWords.lordClassCaps.words as Record<string, string | undefined>)[line];
  if (w === undefined) throw new Error('the plan gives the lords no class word for the line ' + line);
  return w;
}
/** The veteran trim of a named elite, by the elite's name. Throws for a name the elites' file has no section for. */
export function eliteTrim(elite: string): EliteTrim {
  const t = (views.eliteTrims.elites as Record<string, EliteTrim | undefined>)[elite];
  if (t === undefined) throw new Error('the plan names no elite called ' + elite);
  return t;
}
/** The damage classes the veteran trim of a named elite writes as "<Class> once" in its Changes, in the plan's order (none where it writes none), by the elite's name. Throws for a name the elites' file has no section for. */
export function eliteTrimClasses(elite: string): string[] {
  const c = (views.eliteTrims.strikeClasses as Record<string, string[] | undefined>)[elite];
  if (c === undefined) throw new Error('the plan names no elite called ' + elite);
  return c;
}
/** The numbers and the class of the veteran trim of a named elite, by the elite's name (the keys are the names of pipeline/elite-trims.where.tsv). Throws for an elite the view holds no trim of. */
export function eliteTrimMeasures(elite: string): EliteTrimMeasures {
  const t = (views.eliteTrimNumbers.elites as Record<string, EliteTrimMeasures | undefined>)[elite];
  if (t === undefined) throw new Error('the view of the numbers of the trims holds no elite called ' + elite);
  return t;
}
/** One number of the veteran trim of a named elite, by the elite's name and the key. Throws for an elite or a key the view does not hold. */
export function eliteTrimNumber(elite: string, key: string): number {
  const n = (eliteTrimMeasures(elite).numbers as Record<string, number | undefined>)[key];
  if (n === undefined) throw new Error('the veteran trim of ' + elite + ' names no ' + key);
  return n;
}
/** The damage class the veteran trim of a named elite deals, or null where the plan's Changes write none. Throws for an elite the view holds no trim of. */
export function eliteTrimClass(elite: string): string | null {
  return eliteTrimMeasures(elite).class;
}
/** The veteran trim an attack card of a named elite bears (the card by the plan's heading), or null for a card that bears none. Throws for a heading that is no attack card of a named elite. */
export function eliteTrimOfCard(heading: string): EliteTrim | null {
  const elite = (views.eliteTrims.cards as Record<string, string | null | undefined>)[heading];
  if (elite === undefined) throw new Error('the plan has no attack card of a named elite headed ' + heading);
  return elite === null ? null : eliteTrim(elite);
}
/** The share of a lord's maximum health that remains at a gate, by the plan's own name of the gate. Throws for another name. */
export function lordGateShare(name: string): number {
  const g = (views.lordRules.gateShares.shares as Record<string, LordGateShare | undefined>)[name];
  if (g === undefined) throw new Error('the plan names no gate of a lord called ' + name);
  return g.value;
}
/** The exact base rest of the lord of a land (1 is the first land), in seconds. Throws for a land the plan does not have. */
export function lordBaseRest(land: number): number {
  const v = Number.isInteger(land) ? views.lordRules.baseRest.byLand_s[land - 1] : undefined;
  if (v === undefined) throw new Error('the plan has no lord of a land ' + land);
  return v;
}
/** The fight of a lord by its name. Throws for a name the lords' file has no heading for. */
export function lordFight(lord: string): LordFight {
  const f = (views.lordFights.lords as Record<string, LordFight | undefined>)[lord];
  if (f === undefined) throw new Error('the plan holds no fight of a lord called ' + lord);
  return f;
}
/** The fight of the lord of a land, by the land's code (LA1 to LA8). Throws for a land that has no lord. */
export function lordFightOfLand(land: string): LordFight {
  const name = views.lordFights.order.find((n) => views.lordFights.lords[n].land === land);
  if (name === undefined) throw new Error('the plan holds no lord for the land ' + land);
  return views.lordFights.lords[name];
}
/** A per-land factor in a land (1 is the first land): the column of the plan's table, or for an earlier land the sentence above it or the row's own exception. Throws for a name or a land the plan does not hold: no number is fallen back to. */
export function landMult(name: string, land: number): number {
  const m = (views.landMults.mults as Record<string, LandMult | undefined>)[name];
  if (m === undefined) throw new Error('the plan names no per-land factor called ' + name);
  const v = Number.isInteger(land) ? m.byLand[land - 1] : undefined;
  if (v === undefined) throw new Error('the plan has no land ' + land + ' for ' + name);
  return v;
}
/** One ring of the Walled Courtyard's pinned pillars (the plan's words: inner, outer). Throws for a ring the plan's line does not name. */
export function courtyardPillarRing(ring: string): CourtyardRing {
  const r = (views.courtyardPillars.rings as Record<string, CourtyardRing | undefined>)[ring];
  if (r === undefined) throw new Error('the plan names no ring of the Walled Courtyard pillars called ' + ring);
  return r;
}
/** Every pinned pillar of the Walled Courtyard, ring by ring in the plan's order: as many as courtyard_pillar_count. */
export function courtyardPillars(): CourtyardPoint[] { return views.courtyardPillars.order.flatMap((ring) => views.courtyardPillars.rings[ring].points); }
/** boss_helper_cap of one role. Throws for a role the plan's list does not name. */
export function bossHelperCap(role: string): number {
  const cap = (views.bossHelperCaps.caps as Record<string, number>)[role];
  if (cap === undefined) throw new Error('the plan names no boss_helper_cap for the role ' + role);
  return cap;
}
/** price_armour_sets: the price of every gold set, in order of size (the ladder's rungs, with the named count of sets on its last). */
export function armourSetPrices(): number[] { return [...views.armourSetPrices.prices]; }
/** price_armour_sets: the price of one gold set by its id of the catalogue. Throws for a set that has no price in gold. */
export function armourSetPrice(id: string): number {
  const price = views.armourSetPrices.sets[id];
  if (price === undefined) throw new Error('the catalogue gives ' + id + ' no price in gold');
  return price;
}
/** An enemy attack under the one set of names: its numbers and the damage class of its strike (null: no direct damage). */
export function enemyAttack(card: EnemyAttackCard): EnemyAttack { return views.enemyAttacks.cards[card]; }
/** True when the card names this measure. */
export function enemyAttackHas(card: EnemyAttackCard, name: EnemyAttackMeasure): boolean { return views.enemyAttacks.cards[card].numbers[name] !== undefined; }
/** One measure of an enemy attack by its name. Throws when the card's words name none. */
export function enemyAttackNumber(card: EnemyAttackCard, name: EnemyAttackMeasure): number {
  const v = views.enemyAttacks.cards[card].numbers[name];
  if (v === undefined) throw new Error('the card ' + card + ' names no ' + name);
  return v;
}
/** A named elite's card: its numbers by key and the damage class of its strike (null: no direct damage; the first where the card names two). */
export function eliteAttack(card: EliteAttackCard): EliteAttack { return views.eliteAttacks.cards[card]; }
/** True when the named elite's card holds this key. */
export function eliteAttackHas(card: EliteAttackCard, name: EliteAttackMeasure): boolean { return views.eliteAttacks.cards[card].numbers[name] !== undefined; }
/** One number of a named elite's card by its key. Throws when the card holds none. */
export function eliteAttackNumber(card: EliteAttackCard, name: EliteAttackMeasure): number {
  const v = views.eliteAttacks.cards[card].numbers[name];
  if (v === undefined) throw new Error('the card ' + card + ' names no ' + name);
  return v;
}
/** A land rule's own card: its numbers by key and the damage class of its strike (null: no direct damage). */
export function landRuleAttack(card: LandRuleAttackCard): LandRuleAttack { return views.landRuleAttacks.cards[card]; }
/** One number of a land rule's own card by its key. Throws when the card holds none. */
export function landRuleAttackNumber(card: LandRuleAttackCard, name: LandRuleAttackMeasure): number {
  const v = views.landRuleAttacks.cards[card].numbers[name];
  if (v === undefined) throw new Error('the card ' + card + ' names no ' + name);
  return v;
}
/** One word of a land rule's own card by its key: the name of a body of the rosters as the card writes it (views.landRuleWords). Throws when the card holds none. */
export function landRuleAttackWord(card: LandRuleWordCard, name: LandRuleWordName): string {
  const v = views.landRuleWords.cards[card].words[name];
  if (v === undefined) throw new Error('the card ' + card + ' names no word ' + name);
  return v;
}
/** A card of the lords' file: its measures by key and the damage class of its strike (null: no direct damage, or a shared card). */
export function lordNumbers(card: LordNumberCard): LordNumbers { return views.lordNumbers.cards[card]; }
/** True when the card of the lords' file holds this key. */
export function lordNumberHas(card: LordNumberCard, name: LordNumberName): boolean { return views.lordNumbers.cards[card].numbers[name] !== undefined; }
/** One measure of a card of the lords' file by its key. Throws when the card holds none. */
export function lordNumber(card: LordNumberCard, name: LordNumberName): number {
  const v = views.lordNumbers.cards[card].numbers[name];
  if (v === undefined) throw new Error('the card ' + card + ' names no ' + name);
  return v;
}
/** True when the lord's card holds this word. */
export function lordWordHas(card: LordWordCard, name: LordWordName): boolean { return views.lordWords.cards[card].words[name] !== undefined; }
/** One word of a lord's card by its key: the code of another card of the same lord as the card writes it (views.lordWords). Throws when the card holds none. */
export function lordWord(card: LordWordCard, name: LordWordName): string {
  const v = views.lordWords.cards[card].words[name];
  if (v === undefined) throw new Error('the card ' + card + ' names no word ' + name);
  return v;
}
/** The named elites whose own card plants a breakable part (views.elitePlanters), by their shown names, in the order of the plan's sections. */
export function elitePartPlanters(): readonly string[] { return [...views.elitePlanters.order]; }
/** True when the elite's card holds this list of bodies. */
export function eliteNameListHas(card: EliteNameCard, key: EliteNameKey): boolean { return views.eliteNames.cards[card].lists[key] !== undefined; }
/** One list of bodies of an elite's card by its key: the names the card lists in brackets, in the card's order (views.eliteNames). Throws when the card holds none. */
export function eliteNameList(card: EliteNameCard, key: EliteNameKey): readonly string[] {
  const v = views.eliteNames.cards[card].lists[key];
  if (v === undefined) throw new Error('the card ' + card + ' names no list ' + key);
  return v;
}
/** True when the cue's row of the plan's sound list names this number. */
export function cueNumberHas(cue: CueNumberCue, name: CueNumberName): boolean { return views.cueNumbers.cues[cue].numbers[name] !== undefined; }
/** One number a cue's row of the plan's sound list names in its words, by its key. Throws when the row names none. */
export function cueNumber(cue: CueNumberCue, name: CueNumberName): number {
  const v = views.cueNumbers.cues[cue]?.numbers[name];
  if (v === undefined) throw new Error('the cue ' + cue + ' names no ' + name);
  return v;
}
/** The number a cue holds for one body under a key, where the plan's map gives the cue a number for each body (cues[cue].byBody, by the body's id); undefined where it holds none for that body. */
export function cueNumberOfBody(cue: CueNumberCue, name: CueNumberName, body: string): number | undefined { return views.cueNumbers.cues[cue]?.byBody?.[body]?.[name]; }
/** A giant's inherited move: its numbers by key and the damage class of its strike (null: no direct damage). */
export function inheritedAttack(card: InheritedAttackCard): InheritedAttack { return views.inheritedAttacks.cards[card]; }
/** One number of a giant's inherited move by its key. Throws when the card holds none. */
export function inheritedAttackNumber(card: InheritedAttackCard, name: InheritedAttackMeasure): number {
  const v = views.inheritedAttacks.cards[card].numbers[name];
  if (v === undefined) throw new Error('the card ' + card + ' names no ' + name);
  return v;
}
/** A behaviour's card: its numbers by key and the damage class of its strike (null: no direct damage; the first where the card names two). */
export function behaviourAttack(card: BehaviourAttackCard): BehaviourAttack { return views.behaviourAttacks.cards[card]; }
/** True when the behaviour's card holds this key. */
export function behaviourAttackHas(card: BehaviourAttackCard, name: BehaviourAttackMeasure): boolean { return views.behaviourAttacks.cards[card].numbers[name] !== undefined; }
/** One number of a behaviour's card by its key. Throws when the card holds none. */
export function behaviourAttackNumber(card: BehaviourAttackCard, name: BehaviourAttackMeasure): number {
  const v = views.behaviourAttacks.cards[card].numbers[name];
  if (v === undefined) throw new Error('the card ' + card + ' names no ' + name);
  return v;
}
/** True when the view of the kit cards' numbers holds this name for this field of this kit card. */
export function kitNumberHas(code: string, field: string, name: string): boolean {
  return (views.kitNumbers.cards as Record<string, KitNumbers | undefined>)[code]?.numbers[(field + '.' + name) as KitNumberKey] !== undefined;
}
/** A number a kit card's field holds and names no measure for (what the card names itself, kitCardNumber reads). Throws when the view holds none. */
export function kitNumber(code: string, field: string, name: string): number {
  const v = (views.kitNumbers.cards as Record<string, KitNumbers | undefined>)[code]?.numbers[(field + '.' + name) as KitNumberKey];
  if (v === undefined) throw new Error('the view of the numbers of the kit cards holds no ' + name + ' in ' + field + ' of the card ' + code);
  return v;
}
/** What a summoning card of an elite raises, by the card's heading; null for a card that raises none. */
export function eliteSummon(heading: string): EliteSummon | null {
  return (views.eliteSummons.cards as Record<string, EliteSummon | undefined>)[heading] ?? null;
}
/** The two health classes of a card's tougher tier, by the card's heading: the plain body's and the tougher one's; null for a card that names no tougher tier. */
export function tougherTierClasses(card: string): TougherTierClasses | null {
  return (views.tougherTiers.cards as Record<string, TougherTierClasses | undefined>)[card] ?? null;
}
/** The figure a tag line of a relic's card shows at a rank, by the plan's own cell Fills: 0 where the tag is left off that card, null for a tag with no blank (it shows as it is). It stops for a key that is no tag of a relic and for a rank the relics do not hold. */
export function relicTagStep(key: string, rank: number): number | null {
  const tag = (views.relicTagFills.tags as Record<string, RelicTagFill | undefined>)[key];
  if (!tag) throw new Error('the relics hold no tag line named ' + key);
  if (!Number.isInteger(rank) || rank < 1 || rank > views.relicTagFills.ranks) throw new Error('the relics hold no rank ' + rank + ' (the tag ' + key + ')');
  return tag.steps === null ? null : tag.steps[rank - 1]!;
}
/** The text keys of a relic's tag lines in the order of the plan's rows (text.json's own keys come out by the alphabet). A fresh list. */
export function relicCardLineKeys(id: RelicId): TextKey[] {
  const r = views.relicCardLines.relics[id];
  if (!r) throw new Error('the text file holds no card lines for the relic ' + id);
  return [...r.lines];
}
/** The text key of a relic's description: the first row of its card in the text file. */
export function relicCardDescKey(id: RelicId): TextKey {
  const r = views.relicCardLines.relics[id];
  if (!r) throw new Error('the text file holds no card lines for the relic ' + id);
  return r.desc;
}
/** The size of a number in the field for a window family, in that family's unit (fieldNumberUnit). It does not grow with Text size. */
export function fieldNumberSize(face: FieldNumberFace, family: FieldNumberFamily): number {
  const f = views.fieldNumberSizes.faces[face];
  if (!f) throw new Error('the field has no number size named ' + face);
  const v = f.sizes[family];
  if (v === undefined) throw new Error('the number size ' + face + ' holds no size for the window family ' + family);
  return v;
}
/** The child a body of the rosters leaves when it dies, as the body's own lines name it; null where its lines name none. */
export function rosterChild(body: string): RosterChild | null {
  return (views.rosterChildren.bodies as Record<string, RosterChild | undefined>)[body] ?? null;
}
/** True for the name of a boss card whose boss shares one bar, by the plan's own bullet of the HUD (views.oneBarBosses). */
export function sharesOneBar(card: string): boolean {
  return views.oneBarBosses.names.includes(card);
}
/** The second of the wave clock from which a level of the tougher tier shows its tougher forms: the start of the minute pattern's row of the minute the plan names. */
export function tougherTierFromS(): number {
  return views.tougherTierStart.fromS;
}
/** The first-meeting entry of a level of a land, by the land's code as the plan's table writes it: the roles in their written order; null for a level the table has no column for (no role is first met there). It stops for a land the table has no row for. */
export function firstMeeting(land: string, level: number): FirstMeeting | null {
  const e = (views.firstMeetings.lands as Record<string, { levels: FirstMeeting[] } | undefined>)[land];
  if (!e) throw new Error('the table of first meetings has no row for the land ' + land);
  return e.levels.find((l) => l.level === level) ?? null;
}
/** The regular roles a level of a land first shows, in the order the plan writes them (the lessons of the minute pattern follow this order, less a role minute zero teaches); empty where the entry is an event alone or the table has no column for the level. */
export function firstMeetingRoles(land: string, level: number): MinuteRole[] {
  return firstMeeting(land, level)?.roles ?? [];
}
/** What a roster Summoner raises in one cast, by the body's name as the rosters write it: the swarm body of its land and how many, as its own roster line names them; null for a body that raises none by the card Raise. */
export function rosterRaise(body: string): RosterRaise | null {
  return (views.rosterRaises.bodies as Record<string, RosterRaise | undefined>)[body] ?? null;
}
/** The lines that start a cue at the rate of an elite form's move (views.eliteMoveSounds.rate): each a line of a regular's move with the elite card's attack in its place; none for a cue of no such move. */
export function eliteMoveSoundLines(cue: string): SoundTriggerLine[] {
  return (views.eliteMoveSounds.cues as Record<string, SoundTriggerLine[] | undefined>)[cue] ?? [];
}
/** The lines that start a cue at the death of a body whose elite card is played at its death (views.eliteMoveSounds.onDeath): the regular's own lines of the death's trigger; at the rate when the body that died is of the elite form; none for a cue of no such move. */
export function eliteMoveDeathLines(cue: string): SoundTriggerLine[] {
  for (const card of views.eliteMoveSounds.onDeath.order) {
    const lines = (views.eliteMoveSounds.onDeath.cards[card]?.cues as Record<string, SoundTriggerLine[] | undefined> | undefined)?.[cue];
    if (lines) return lines;
  }
  return [];
}
/** The lines that start a cue at the second cue of an elite card played at its body's death (views.eliteMoveSounds.onDeath, the card's second): a beat of the card's own attack, one line a body; the plan gives the second's sound in words alone (second.words) and no level; none for a cue of no such card. */
export function eliteMoveSecondLines(cue: string): SoundTriggerLine[] {
  for (const card of views.eliteMoveSounds.onDeath.order) {
    const lines = (views.eliteMoveSounds.onDeath.cards[card]?.second?.cues as Record<string, SoundTriggerLine[] | undefined> | undefined)?.[cue];
    if (lines) return lines;
  }
  return [];
}
/** What the plan's table of the land rules gives beside a rule's cap: its shares and its visible starts a minute; throws on a name the table does not hold. */
export function landRuleTarget(rule: LandRuleTargetName): LandRuleTarget {
  const t = (views.landRuleTargets.rules as Record<string, LandRuleTarget | undefined>)[rule];
  if (!t) throw new Error('the table of the land rules holds no rule ' + rule);
  return t;
}
/** True when the plan's land rule table holds this rule with its carriers (views.landRuleCarriers). */
export function landRuleCarriersHas(rule: string): rule is LandRuleCarrierRule { return Object.hasOwn(views.landRuleCarriers.rules, rule); }
/** The bodies and the giants that carry a land's rule, by the rule's name (views.landRuleCarriers); throws on a name the table does not hold. */
export function landRuleCarriersOf(rule: LandRuleCarrierRule): LandRuleCarriers {
  const r = (views.landRuleCarriers.rules as Record<string, LandRuleCarriers | undefined>)[rule];
  if (!r) throw new Error('the land rule table names no land rule ' + rule);
  return r;
}
/** The giant that carries a land's rule as this body of the rule made large, by the name the plan shows for it (views.landRuleCarriers, the plan's one sentence of the giants); throws where the plan names no giant of that body for the rule. */
export function landRuleGiantOf(rule: LandRuleCarrierRule, body: string): string {
  const of = landRuleCarriersOf(rule).giants.filter((g) => g.body === body);
  if (of.length !== 1) throw new Error('the plan names no giant that carries ' + rule + ' as the body ' + body);
  return of[0]!.name;
}
/** The one fight whose helpers carry a land's rule, with the helpers' body (views.landRuleCarriers, the line of the boss's card that calls for the rule); throws where the plan names none, or more than one, for the rule. */
export function landRuleFightOf(rule: LandRuleCarrierRule): LandRuleFight {
  const of = landRuleCarriersOf(rule).fights;
  if (of.length !== 1) throw new Error('the plan names ' + of.length + (of.length === 1 ? ' fight' : ' fights') + ' whose helpers carry ' + rule);
  return of[0]!;
}
/** The rows of a run of the minute pattern, in written order: 'run', the column of level_length_s (levels 1 to 9); 'lord', the column of lord_level_length_s (level 10). A row the run does not have is left out; throws when the table holds no such column. */
export function minuteRows(column: 'run' | 'lord'): readonly MinuteRow[] {
  const setting: SettingName = column === 'lord' ? 'lord_level_length_s' : 'level_length_s';
  const at = views.minutePattern.columns.findIndex((c) => c.lengthSetting === setting);
  const rows = views.minutePattern.runs[at];
  if (at < 0 || !rows) throw new Error('the minute pattern holds no column of ' + setting);
  return rows;
}
/** What a key of a composed element stands at when the element does not give it (the schema's own default; line_height: a word's line height as a multiple of its size). */
export function composeDefault(key: ComposeDefaultKey): number {
  const d = views.composeDefaults.defaults[key];
  if (!d) throw new Error('the schema of the composed lists gives no default for the key ' + key);
  return d.value;
}
/** The sizes a name of a Level up hand may take in a shape: its rungs, its floor and the whole ladder (views.handNames). */
export function handNameSizes(shape: HandNameShape): HandNameSizes {
  const sizes = Object.hasOwn(views.handNames.shapes, shape) ? views.handNames.shapes[shape] : undefined;
  if (!sizes) throw new Error('the type scale holds no shape ' + shape);
  return sizes;
}
/** The unit of the field's number sizes for a window family, as the type table gives it. */
export function fieldNumberUnit(family: FieldNumberFamily): string {
  const u = views.fieldNumberSizes.unit[family];
  if (u === undefined) throw new Error('the number sizes name no window family ' + family);
  return u;
}
/** A row of the feel file's table of attacks and speed classes (the enemies' shots among them). */
export function attackSpeed(name: AttackSpeedClass): AttackSpeed { return views.attackSpeeds.classes[name]; }
/** The speed of an attack or speed class in L/s; a row of several speeds (the gaits) needs the word of one. */
export function attackSpeedLS(name: AttackSpeedClass, label?: string): number {
  const a = views.attackSpeeds.classes[name];
  if (!a.labels) { if (label !== undefined) throw new Error('the row ' + name + ' holds one speed and no word ' + label); return a.speeds_L_s[0] as number; }
  const i = label === undefined ? -1 : a.labels.indexOf(label);
  if (i < 0) throw new Error('the row ' + name + ' holds several speeds: name one of ' + a.labels.join(', '));
  return a.speeds_L_s[i] as number;
}
/** A value of the plan's prose that no setting holds, as one number. Throws if the words hold several. */
export function proseNumber(name: ProseValueName): number {
  const v = views.prose[name].value;
  if (v === undefined) throw new Error('the words of ' + name + ' hold several numbers: use proseNumbers');
  return v;
}
/** The numbers of a value of the plan's prose, in the order of the plan's words (one number gives a list of one). */
export function proseNumbers(name: ProseValueName): number[] {
  const p = views.prose[name];
  return p.values ? [...p.values] : [p.value as number];
}
