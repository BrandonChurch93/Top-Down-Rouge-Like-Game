// The fourth group: a switch the plan writes on or off in a table without units, the prices of the armour
// sets, the level of the boss chest, and the enemy attacks under one set of names.
// Every expected value is read from the made data; none is typed here.
import { describe, expect, it } from 'vitest';
import {
  armourSetPrice, armourSetPrices, bossCards, bossChestOddsFromLevel, bossHelperCap, bossHelperCaps, catalogue, enemyAttack,
  enemyAttackHas, enemyAttackNumber, enemyCards, kitCard, kitCardNumber, kitCards, proseNumber, settingFlag, settingNumber,
  planTable, settingWord, settings, views,
} from '../../src/data/index';
import type { BossHelperRole, EnemyAttackCard, EnemyAttackMeasure, KitCardCode, ProseValueName, SettingName } from '../../src/data/index';

import viewsProvenance from '../../src/data/provenance/views.json';
import settingsProvenance from '../../src/data/provenance/settings.json';

const numbersOf = (text: string): number[] => (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
// the figures words write below nought (O3341): a minus before a figure, at the words' start or after a space
const belowNought = (text: string): number[] => [...text.matchAll(/(?:^| )-(\d+(?:\.\d+)?)/g)].map((m) => -Number(m[1]));

const names = Object.keys(settings) as SettingName[];

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('settingFlag over the switches the plan writes on or off', () => {
  const flags = names.filter((n) => settings[n].unit === 'flag' && settings[n].kind === 'word');
  const values = flags.map((n) => settings[n].value as string);
  // the two words of a switch: the words more than one flag setting holds
  const words = [...new Set(values.filter((w) => values.filter((x) => x === w).length > 1))];
  const on = settings.pause_on_focus_loss.value as string;
  const switches = names.filter((n) => settings[n].kind === 'word' && words.includes(settings[n].value as string));

  it('reads a switch of a table without units as it reads a switch of the unit flag', () => {
    const bare = switches.filter((n) => settings[n].unit === undefined);
    expect(bare).toContain('cap_toughness_convert');
    for (const n of bare) expect(settingFlag(n)).toBe(settings[n].value === on);
    expect(words.length).toBe([on, on].length);
    for (const n of switches.filter((x) => settings[x].unit === 'flag')) expect(settingFlag(n)).toBe(settings[n].value === on);
  }, READS_MADE_DATA_MS);
  it('still throws for a word of a choice of several, though its word today is on or off', () => {
    const choices = switches.filter((n) => settings[n].unit !== undefined && settings[n].unit !== 'flag');
    expect(choices.length).toBeGreaterThan(0);
    for (const n of choices) expect(() => settingFlag(n)).toThrow();
  }, READS_MADE_DATA_MS);
  it('leaves the entries of settings.json as they were: a word, read by settingWord as before', () => {
    for (const n of switches) expect(settingWord(n)).toBe(settings[n].value);
    expect(settings.cap_toughness_convert.kind).toBe('word');
  }, READS_MADE_DATA_MS);
});

describe('the prices of the armour sets', () => {
  it('are as many as the catalogue has sets with a price in gold, the same prices in order of size', () => {
    const prices = armourSetPrices();
    const v = views.armourSetPrices;
    expect(prices.length).toBe(v.order.length);
    expect(v.order.map((id) => armourSetPrice(id)).sort((a, b) => a - b)).toEqual(prices);
    expect(prices[0]).toBe(v.from);
    expect(prices.filter((p) => p === v.lastPrice).length).toBe(v.lastCount);
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);
    expect(settings.price_armour_sets.kind).toBe('text');
  }, READS_MADE_DATA_MS);
  it('are the prices of the catalogue, set by set, and a set without a price in gold throws', () => {
    const all = Object.values(catalogue).flatMap((g) => JSON.stringify(g));
    for (const id of views.armourSetPrices.order) expect(all.some((t) => t.includes(`"${id}"`))).toBe(true);
    expect(() => armourSetPrice('armour_of_no_plan')).toThrow();
  }, READS_MADE_DATA_MS);
});

describe('the level of the boss chest', () => {
  it('is one whole number, of the setting the view names', () => {
    expect(Number.isInteger(bossChestOddsFromLevel())).toBe(true);
    expect(settings[views.bossChestOddsFromLevel.ofSetting]).toBeDefined();
  }, READS_MADE_DATA_MS);
});

describe('the enemy attacks under one set of names', () => {
  const cards = views.enemyAttacks.order;
  it('gives every card of the view by the heading of an enemy card', () => {
    expect(cards.length).toBeGreaterThan(0);
    for (const c of cards) {
      const card = enemyCards.find((x) => x.heading === c);
      expect(card, c).toBeDefined();
      expect(enemyAttack(c).file).toBe(card!.file);
    }
  }, READS_MADE_DATA_MS);
  it('gives each measure as a number of the card\'s text, and throws for a measure the card does not name', () => {
    for (const c of cards) {
      for (const name of views.enemyAttacks.names) {
        if (!enemyAttackHas(c, name)) { expect(() => enemyAttackNumber(c, name)).toThrow(); continue; }
        expect(typeof enemyAttackNumber(c, name)).toBe('number');
      }
      for (const name of ['range_L', 'cooldown_s', 'tell_s', 'strike_s', 'reach_L', 'recovery_s', 'cuts'] as EnemyAttackMeasure[]) expect(enemyAttackHas(c, name), `${c} ${name}`).toBe(true);
      const k = enemyAttack(c).strikeClass;
      if (k !== null) expect(views.enemyAttacks.classes).toContain(k);
    }
  }, READS_MADE_DATA_MS);
  it('reads the same numbers the cards hold by position (the first of a unit in the field)', () => {
    const first = (c: EnemyAttackCard, field: string, unit: string): number | undefined =>
      (enemyCards.find((x) => x.heading === c)!.fields[field]!.measures as { unit: string; value: number }[]).find((m) => m.unit === unit)?.value;
    for (const c of cards) {
      expect(enemyAttackNumber(c, 'range_L')).toBe(first(c, 'When', 'L'));
      expect(enemyAttackNumber(c, 'cooldown_s')).toBe(first(c, 'When', 's'));
      expect(enemyAttackNumber(c, 'tell_s')).toBe(first(c, 'Tell', 's'));
      expect(enemyAttackNumber(c, 'strike_s')).toBe(first(c, 'Strike', 's'));
      expect(enemyAttackNumber(c, 'reach_L')).toBe(first(c, 'Strike', 'L'));
      expect(enemyAttackNumber(c, 'recovery_s')).toBe(first(c, 'Recovery', 's'));
      if (enemyAttackHas(c, 'cone_deg')) expect(enemyAttackNumber(c, 'cone_deg')).toBe(first(c, 'Strike', 'degree'));
    }
  }, READS_MADE_DATA_MS);
});

describe('the helpers a boss may have alive, by its role', () => {
  it('gives a cap for every role of the boss cards, and throws for a role the plan does not name', () => {
    const caps = bossHelperCaps();
    const roles = [...new Set(Object.values(bossCards).flatMap((cards) => Object.values(cards)).map((c) => c.role).filter((r): r is string => typeof r === 'string'))];
    expect(roles.length).toBeGreaterThan(0);
    expect(Object.keys(caps).sort()).toEqual([...roles].sort());
    for (const r of roles) { expect(Number.isInteger(bossHelperCap(r))).toBe(true); expect(bossHelperCap(r)).toBe(views.bossHelperCaps.caps[r as BossHelperRole]); }
    expect(views.bossHelperCaps.order.map((r) => bossHelperCap(r))).toEqual(numbersOf(views.bossHelperCaps.order.map((r) => `${r} ${caps[r]}`).join('; ')));
    expect(() => bossHelperCap('a role of no boss')).toThrow();
  }, READS_MADE_DATA_MS);
  it('hands out a copy, and leaves the setting as it was: one number, read by settingNumber', () => {
    const caps = bossHelperCaps();
    const first = views.bossHelperCaps.order[0]!;
    caps[first] += 1;
    expect(bossHelperCaps()[first]).toBe(views.bossHelperCaps.caps[first]);
    expect(settings.boss_helper_cap.kind).toBe('number');
    expect(settingNumber('boss_helper_cap')).toBe(settings.boss_helper_cap.value);
  }, READS_MADE_DATA_MS);
  it('is apart from the giant\'s cap, which the giant\'s kit card names', () => {
    const card = Object.keys(kitCards).find((code) => kitCards[code as KitCardCode].who.includes('Giant') && kitCards[code as KitCardCode].fields.When?.named.cap !== undefined) as KitCardCode;
    expect(card).toBeDefined();
    const cap = kitCardNumber(card, 'When', 'cap');
    expect(numbersOf(kitCard(card).fields.When!.raw)).toContain(cap);
    expect(kitCardNumber(card, 'When', 'callsUpTo')).toBeLessThanOrEqual(cap);
  }, READS_MADE_DATA_MS);
});

describe('the share of a push a body takes', () => {
  const shares = (Object.keys(views.prose) as ProseValueName[]).filter((n) => n.includes('_push_share'));
  it('names the named elite\'s share while moving, a number of the words read', () => {
    expect(shares).toContain('named_elite_push_share_moving');
    for (const n of shares) expect(numbersOf(views.prose[n].raw)).toContain(proseNumber(n));
    expect(proseNumber('named_elite_push_share_moving')).toBeLessThan(proseNumber('named_elite_push_share_named_recovery'));
    expect(proseNumber('named_elite_push_share_planted')).toBe(proseNumber('other_elite_push_share_planted'));
  }, READS_MADE_DATA_MS);
  it('gives the halves of the table as the setting of the half gives them', () => {
    for (const n of ['heavy_regular_push_share', 'named_elite_push_share_named_recovery', 'other_elite_push_share_most'] as ProseValueName[]) expect(proseNumber(n)).toBe(settingNumber('elite_push_root_share'));
  }, READS_MADE_DATA_MS);
});

describe('the step by which the Quake\'s gap turns toward the rider', () => {
  it('is a number of degrees of the words read, beside the gap\'s own settings', () => {
    const step = proseNumber('breaker.quake.gap_turn_step_deg');
    expect(views.prose['breaker.quake.gap_turn_step_deg'].unit).toBe('degree');
    expect(numbersOf(views.prose['breaker.quake.gap_turn_step_deg'].raw)).toEqual([step]);
    expect(step).toBeGreaterThan(0);
    expect(step).toBeLessThan(settingNumber('breaker.quake.gap_deg'));
  }, READS_MADE_DATA_MS);
});

describe('the numbers the plan writes only in its prose, by name', () => {
  const provenance = viewsProvenance.prose.values as Record<string, { file: string; line: number; words: string; overridden?: { plan_value: string; new_value: string; reason: string; date: string; who_asked: string } }>;
  const all = Object.keys(views.prose) as ProseValueName[];
  it('gives every one with its plan file, its line and the plan\'s words, and the value is a number of those words', () => {
    for (const n of all) {
      const p = provenance[n]!;
      expect(p.file.startsWith('game-plan/'), n).toBe(true);
      expect(p.line, n).toBeGreaterThan(0);
      expect(views.prose[n].raw.includes(p.words), n).toBe(true);
      // a number changed by a line of pipeline/OVERRIDES.tsv: its words hold the plan's number, which its record keeps
      const inPlan = (): number => (p.overridden ? Number(p.overridden.plan_value) : proseNumber(n));
      if (views.prose[n].value !== undefined && numbersOf(p.words).length > 0 && !/\b(half|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/.test(p.words)) expect([...numbersOf(p.words), ...belowNought(p.words)], n).toContain(inPlan());
    }
  }, READS_MADE_DATA_MS);
  it('gives the windows of the weapons\' attacks in the order the plan writes them: a hit opens before it closes, and ends no later than its attack', () => {
    const from = all.filter((n) => n.endsWith('_hit_from_s'));
    expect(from.length).toBeGreaterThan(0);
    for (const n of from) {
      const stem = n.slice(0, -'_hit_from_s'.length);
      const to = `${stem}_hit_to_s` as ProseValueName, end = `${stem}_end_s` as ProseValueName, windup = `${stem}_windup_s` as ProseValueName;
      expect(proseNumber(n), n).toBeLessThan(proseNumber(to));
      if (all.includes(end)) expect(proseNumber(to)).toBeLessThanOrEqual(proseNumber(end));
      if (all.includes(windup)) expect(proseNumber(windup)).toBe(proseNumber(n));
      expect(numbersOf(provenance[n]!.words)).toEqual(expect.arrayContaining([proseNumber(n), proseNumber(to)]));
    }
  }, READS_MADE_DATA_MS);
  it('gives the first cut of the Greatsword and the jab of the lance as the settings of the same row give them', () => {
    expect(proseNumber('w_greatsword_cut1_hit_from_s')).toBe(settingNumber('w_greatsword_windup_s'));
    expect(proseNumber('w_greatsword_cut1_hit_to_s')).toBeCloseTo(settingNumber('w_greatsword_windup_s') + settingNumber('w_greatsword_hit_s'));
    expect(proseNumber('w_lance_jab_hit_from_s')).toBe(settingNumber('w_lance_windup_s'));
    expect(proseNumber('w_lance_jab_hit_to_s')).toBeCloseTo(settingNumber('w_lance_windup_s') + settingNumber('w_lance_hit_s'));
    expect(proseNumber('w_bulwark_wave_grows_from_s')).toBe(settingNumber('w_bulwark_windup_s'));
    expect(proseNumber('w_bulwark_wave_grows_to_s')).toBeCloseTo(settingNumber('w_bulwark_windup_s') + settingNumber('w_bulwark_hit_s'));
    expect(proseNumber('w_bulwark_wave_from_L')).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
  it('gives the far part of the couched lane, and the rank a weapon needs for the stage the plan names', () => {
    expect(proseNumber('f_unbroken_far_past_L')).toBeLessThan(proseNumber('f_unbroken_couched_lane_L'));
    expect(proseNumber('f_unbroken_far_past_L')).toBe(proseNumber('w_lance_far_past_L_evolved'));
    expect(proseNumber('mutation_ranked_stage_rank')).toBeLessThanOrEqual(settingNumber('rank_cap'));
    expect(Number.isInteger(proseNumber('mutation_ranked_stage'))).toBe(true);
    expect(proseNumber('mutation_carried_stage')).toBeLessThan(proseNumber('mutation_ranked_stage'));
    expect(proseNumber('mutation_ranked_stage')).toBeLessThan(proseNumber('mutation_final_stage'));
    expect(provenance.mutation_carried_stage!.line).toBe(provenance.mutation_ranked_stage!.line);
    expect(provenance.mutation_final_stage!.line).toBe(provenance.mutation_ranked_stage!.line);
    expect(proseNumber('w_bell_chain_jump_later_s')).toBe(settingNumber('w_curse_jump_gap_s'));
    expect(numbersOf(provenance.mutation_ranked_stage_rank!.words)).toEqual([proseNumber('mutation_ranked_stage_rank'), proseNumber('mutation_ranked_stage')]);
  }, READS_MADE_DATA_MS);
});

describe('the ring and the camera at it, from the plan\'s prose and its two tables of device shapes', () => {
  it('gives the band of the ring as both plan files write it, and the outer span as the plan\'s own formula', () => {
    expect(proseNumber('boss_arena_band_L')).toBe(proseNumber('boss_arena_band_wide_L'));
    expect(proseNumber('boss_arena_outer_plus_L')).toBeCloseTo(proseNumber('boss_arena_outer_radius_times') * proseNumber('boss_arena_band_L'));
    expect(views.prose.boss_arena_band_L.unit).toBe(views.prose.boss_arena_band_wide_L.unit);
    expect(proseNumber('boss_arena_wall_rises_s')).toBeGreaterThan(0);
    expect(proseNumber('boss_arena_band_fades_s')).toBeGreaterThan(0);
    const share = proseNumber('boss_arena_warning_band_strength_share');
    expect(share).toBeGreaterThan(0);
    expect(share).toBeLessThan(1); // a share of the whole strength
    expect(views.prose.boss_arena_warning_band_strength_share.raw).toMatch(/[a-z]+ of its strength/);
  }, READS_MADE_DATA_MS);
  it('gives the border of the edge markers and the pull of the camera toward the ring', () => {
    expect(proseNumber('edge_marker_inset_below_top_hud_L')).toBeLessThan(proseNumber('edge_marker_inset_sides_bottom_L'));
    expect(proseNumber('camera_ring_centre_weight') + settingNumber('camera_ring_follow_weight')).toBeCloseTo(1); // the two weights are the whole
    expect(proseNumber('camera_ring_knight_min_edge_L')).toBeLessThan(settingNumber('boss_arena_radius_L'));
    for (const n of ['boss_arena_band_L', 'boss_arena_outer_plus_L', 'edge_marker_inset_sides_bottom_L', 'edge_marker_inset_below_top_hud_L', 'camera_ring_knight_min_edge_L'] as const) expect(views.prose[n].unit, n).toBe(settings.boss_arena_radius_L.unitInValue);
  }, READS_MADE_DATA_MS);
  it('holds the plan\'s two tables of device shapes as rows a test reads by the shape: the HUD share and clear height, and the zoom at a ring', () => {
    const tables = planTable('BALANCE-feel').tables;
    const shapes = tables.find((t) => t.header.includes('Top HUD share') && t.header.includes('Clear H (L)'))!;
    const rings = tables.find((t) => t.header.includes('Zoom applied') && t.header.includes('Outer span (L)'))!;
    expect(shapes.rows.length).toBeGreaterThan(0);
    const col = (t: typeof shapes, name: string) => t.header.indexOf(name);
    const outerPlus = proseNumber('boss_arena_outer_plus_L'), times = proseNumber('boss_arena_outer_radius_times');
    for (const row of shapes.rows) {
      expect(numbersOf(row[col(shapes, 'Top HUD share')]!).length, row[0]).toBe(1);
      expect(row[col(shapes, 'Top HUD share')]!.endsWith('%'), row[0]).toBe(true);
      expect(numbersOf(row[col(shapes, 'Clear H (L)')]!).length, row[0]).toBe(1);
      // every shape of the first table has its rows in the second, by the words before its reference size
      const shape = rings.rows.filter((r) => row[0]!.startsWith(r[0]!.split(' ')[0]!) && row[0]!.startsWith(r[0]!.replace(/ \d.*$/, '')));
      expect(shape.length, row[0]).toBeGreaterThan(0);
      const clear = numbersOf(row[col(shapes, 'Clear H (L)')]!)[0]!;
      for (const r of shape) {
        const zoom = numbersOf(r[col(rings, 'Zoom applied')]!);
        expect(zoom.length, r.join(' | ')).toBe(1);
        expect(r[col(rings, 'Zoom applied')]!).toMatch(/^\d+\.\d+x/);
        expect(zoom[0]!).toBeLessThanOrEqual(settingNumber('boss_camera_max_zoom_out'));
        // the cell of the clear view is the clear height of the shape times the zoom, to the plan's two places
        const view = numbersOf(r[col(rings, 'Clear view after zoom (L)')]!);
        expect(view.length).toBe(2); // width x height
        expect(Math.abs(view[1]! - clear * zoom[0]!), r.join(' | ')).toBeLessThan(clear / 100);
        // the outer span of each ring named in the row is the plan's formula on the ring's radius
        const radii = numbersOf(r[col(rings, 'Ring')]!), spans = numbersOf(r[col(rings, 'Outer span (L)')]!);
        expect(spans.length).toBe(radii.length);
        radii.forEach((radius, i) => expect(spans[i]!).toBeCloseTo(times * radius + outerPlus));
      }
    }
    const boss = rings.rows.filter((r) => numbersOf(r[col(rings, 'Ring')]!)[0] === settingNumber('boss_arena_radius_L'));
    expect(boss.length).toBe(shapes.rows.length);
    const runner = rings.rows.filter((r) => numbersOf(r[col(rings, 'Ring')]!).includes(settingNumber('boss_arena_radius_runner_L')));
    expect(runner.length).toBe(shapes.rows.length);
  }, READS_MADE_DATA_MS);
});

describe('the shake and the flashes, from the plan\'s prose', () => {
  it('gives the changed numbers of the prose as the lines of pipeline/OVERRIDES.tsv say, each with the plan\'s number in its record', () => {
    const record = viewsProvenance.prose.values as Record<string, { words: string; overridden?: { plan_value: string; new_value: string; reason: string; who_asked: string } }>;
    const changed = (Object.keys(views.prose) as ProseValueName[]).filter((n) => views.prose[n].overridden);
    expect(changed.sort()).toEqual(Object.keys(record).filter((n) => record[n]!.overridden).sort());
    for (const n of changed) {
      const o = record[n]!.overridden!;
      expect(proseNumber(n), n).toBe(Number(o.new_value));
      expect(numbersOf(record[n]!.words), n).toContain(Number(o.plan_value));
      expect(o.reason.length * o.who_asked.length, n).toBeGreaterThan(0);
    }
    // A hit of the knight's weapons on an enemy, plain or critical, shakes nothing; the rider's hit and the boss's slam shake as the plan says.
    for (const n of ['camera_shake_light_hit_min_L', 'camera_shake_light_hit_max_L'] as const) {
      expect(changed).toContain(n);
      expect(proseNumber(n)).toBe(Number(record[n]!.overridden!.new_value));
      expect(proseNumber(n)).toBeLessThan(proseNumber('camera_shake_rider_hit_L'));
    }
    for (const n of ['camera_shake_rider_hit_L', 'camera_shake_boss_slam_min_L', 'camera_shake_boss_slam_max_L', 'camera_shake_trauma_max'] as const) expect(changed).not.toContain(n);
  }, READS_MADE_DATA_MS);
  it('gives each end of the shake\'s amounts in rising order, the hardest at the ceiling the setting gives', () => {
    const amounts = (['camera_shake_light_hit_min_L', 'camera_shake_light_hit_max_L', 'camera_shake_rider_hit_L', 'camera_shake_boss_slam_min_L', 'camera_shake_boss_slam_max_L'] as const).map((n) => proseNumber(n));
    // The two ends of a light weapon hit may be the same (a line of pipeline/OVERRIDES.tsv puts both to nothing); the rest rise.
    amounts.forEach((a, i) => { if (i > 1) expect(a).toBeGreaterThan(amounts[i - 1]!); });
    expect(amounts[1]!).toBeGreaterThanOrEqual(amounts[0]!);
    expect(proseNumber('camera_shake_boss_slam_max_L')).toBe(settingNumber('camera_shake_max_L'));
    expect(views.prose.camera_shake_light_hit_min_L.unit).toBe(settings.camera_shake_max_L.unit);
    expect(views.prose.camera_shake_rider_hit_L.unit).toBe(settings.camera_shake_max_L.unit);
    expect(proseNumber('camera_shake_trauma_max')).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
  it('gives the hit flash as both plan files write it, the hit pulse, and the most pulses of the warning in a second', () => {
    expect(proseNumber('HitFlash_s')).toBe(proseNumber('HitFlash_lasts_s'));
    expect(views.prose.HitFlash_s.raw).toContain('`HitFlash`');
    expect(proseNumber('flash_hit_pulse_s')).toBe(proseNumber('HitFlash_s'));
    expect(views.prose.flash_hit_pulse_s.unit).toBe(settings.camera_shake_decay_s.unit);
    expect(Number.isInteger(proseNumber('flash_vignette_pulse_max_per_s'))).toBe(true);
    expect(views.prose.flash_vignette_pulse_max_per_s.raw).toMatch(/up to \d+\/s/);
  }, READS_MADE_DATA_MS);
});

describe('what Reduce Motion changes, from the third column of the plan\'s list', () => {
  const provenance = viewsProvenance.prose.values as Record<string, { file: string; line: number; words: string; overridden?: { plan_value: string; new_value: string; reason: string; date: string; who_asked: string } }>;
  const names = (Object.keys(views.prose) as ProseValueName[]).filter((n) => n.startsWith('reduce_motion_'));
  it('reads every number from the row of its effect, in the column of Reduce Motion', () => {
    const table = planTable('GAME-PLAN-settings').tables.find((t) => t.header.some((h) => h.startsWith('With Reduce Motion')))!;
    const column = table.header.findIndex((h) => h.startsWith('With Reduce Motion'));
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) {
      const p = provenance[n]!;
      expect(p.file, n).toBe('game-plan/GAME-PLAN-settings.md');
      expect(table.rows.filter((r) => r[column]!.includes(p.words)).length, n).toBe(1);
      expect(numbersOf(p.words), n).toContain(proseNumber(n));
    }
  }, READS_MADE_DATA_MS);
  it('gives the still forms: no shake, no jolt, no lead, no flip time, and fades no longer than the motions they replace', () => {
    for (const n of ['reduce_motion_screen_shake_pct', 'reduce_motion_rider_hit_jolt_L', 'reduce_motion_camera_lead_s', 'reduce_motion_facing_flip_s'] as const) expect(proseNumber(n), n).toBe(0);
    expect(proseNumber('reduce_motion_screen_shake_pct')).toBeLessThan(settingNumber('screen_shake_pct'));
    expect(proseNumber('reduce_motion_rider_hit_jolt_L')).toBeLessThan(settingNumber('rider_hit_recoil_L'));
    expect(proseNumber('reduce_motion_camera_lead_s')).toBeLessThan(settingNumber('camera_lead_s'));
    // The flip: the still form is shorter than the plan's own flip. Where a line of pipeline/OVERRIDES.tsv lays
    // every player's turn as the still form does, the plan's number is the one the line's record keeps, and
    // the setting is then no longer than it and no shorter than the still form.
    const flipRecord = (settingsProvenance as unknown as Record<string, { overridden?: { plan_value: string } } | undefined>).facing_flip_s;
    const planFlip = flipRecord?.overridden ? Number(flipRecord.overridden.plan_value) : settingNumber('facing_flip_s');
    expect(proseNumber('reduce_motion_facing_flip_s')).toBeLessThan(planFlip);
    expect(settingNumber('facing_flip_s')).toBeLessThanOrEqual(planFlip);
    expect(proseNumber('reduce_motion_facing_flip_s')).toBeLessThanOrEqual(settingNumber('facing_flip_s'));
    expect(proseNumber('reduce_motion_boss_camera_crossfade_s')).toBeLessThan(settingNumber('boss_camera_ease_s'));
    expect(proseNumber('reduce_motion_HitFlash_tint_s')).toBe(proseNumber('HitFlash_s'));
    expect(proseNumber('reduce_motion_mark_preview_fade_s')).toBe(settingNumber('mark_preview_close_s'));
    expect(proseNumber('reduce_motion_rider_hit_tint_s')).toBeGreaterThan(settingNumber('rider_hit_recoil_s'));
    expect(proseNumber('reduce_motion_chest_fade_s')).toBeGreaterThan(0);
    expect(proseNumber('reduce_motion_card_fade_s')).toBeGreaterThan(0);
    expect(views.prose.reduce_motion_plinth_snap_deg.unit).toBe(views.prose['breaker.quake.gap_turn_step_deg'].unit);
  }, READS_MADE_DATA_MS);
  it('gives the three steps of a danger mark in rising order, as shares of the tell', () => {
    const steps = (['reduce_motion_mark_step1_pct', 'reduce_motion_mark_step2_pct', 'reduce_motion_mark_step3_pct'] as const).map((n) => proseNumber(n));
    expect(steps[0]!).toBeLessThan(steps[1]!);
    expect(steps[1]!).toBeLessThan(steps[2]!);
    expect(steps[2]!).toBeLessThan(100); // a share of the tell, in percent
    for (const n of ['reduce_motion_mark_step1_pct', 'reduce_motion_mark_step2_pct', 'reduce_motion_mark_step3_pct'] as const) expect(views.prose[n].unit).toBe(settings.screen_shake_pct.unit);
  }, READS_MADE_DATA_MS);
});

describe('the plinth of the Store and the Outfitter, from the plan\'s list', () => {
  it('gives the smooth turn in degrees a second from the Normal column, in the row of the snap', () => {
    const provenance = viewsProvenance.prose.values as Record<string, { file: string; line: number; words: string; overridden?: { plan_value: string; new_value: string; reason: string; date: string; who_asked: string } }>;
    const table = planTable('GAME-PLAN-settings').tables.find((t) => t.header.some((h) => h.startsWith('With Reduce Motion')))!;
    const normal = table.header.findIndex((h) => h.startsWith('Normal'));
    const reduced = table.header.findIndex((h) => h.startsWith('With Reduce Motion'));
    const row = table.rows.filter((r) => r[normal]!.includes(provenance.plinth_turn_deg_per_s!.words));
    expect(row.length).toBe(1);
    expect(row[0]![reduced]!.includes(provenance.reduce_motion_plinth_snap_deg!.words)).toBe(true);
    expect(provenance.plinth_turn_deg_per_s!.line).toBe(provenance.reduce_motion_plinth_snap_deg!.line);
    expect(numbersOf(provenance.plinth_turn_deg_per_s!.words)).toEqual([proseNumber('plinth_turn_deg_per_s')]);
    expect(views.prose.plinth_turn_deg_per_s.unit).toBe(`${views.prose.reduce_motion_plinth_snap_deg.unit}/s`);
    // a whole number of snaps in a second of the smooth turn
    expect(proseNumber('plinth_turn_deg_per_s') % proseNumber('reduce_motion_plinth_snap_deg')).toBe(0);
  }, READS_MADE_DATA_MS);
});

describe('the props of the field and the elites\' way back, from the plan\'s prose', () => {
  const provenance = viewsProvenance.prose.values as Record<string, { file: string; line: number; words: string }>;
  it('gives the Bridge\'s density under the Open Field\'s setting, and the Long solid by the row of its class', () => {
    expect(proseNumber('prop_density_per_100L2_bridge')).toBeLessThan(settingNumber('prop_density_per_100L2'));
    expect(proseNumber('prop_density_per_100L2_bridge')).toBeGreaterThan(0);
    const table = planTable('BALANCE-feel').tables.find((t) => t.header.includes('Prop class') && t.header.includes('Start size (L)'))!;
    const size = table.header.indexOf('Start size (L)');
    const long = table.rows.filter((r) => r[size]!.includes(provenance.prop_long_length_L!.words));
    expect(long.length).toBe(1);
    expect(long[0]![0]).toMatch(/^Long/);
    expect(numbersOf(long[0]![size]!)).toEqual([proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L')]);
    // the capsule is as deep as the Medium solid is round, and longer than deep
    expect(proseNumber('prop_long_depth_L')).toBe(settingNumber('prop_medium_radius_L'));
    expect(proseNumber('prop_long_length_L')).toBeGreaterThan(proseNumber('prop_long_depth_L'));
    expect(proseNumber('prop_long_length_L')).toBeLessThan(settingNumber('prop_min_gap_L'));
  }, READS_MADE_DATA_MS);
  it('gives the feelers of a ground enemy: how many, and how far ahead, under the least gap of two props', () => {
    expect(Number.isInteger(proseNumber('ground_enemy_feeler_rays'))).toBe(true);
    expect(views.prose.ground_enemy_feeler_rays.raw).toMatch(/ [a-z]+ forward feeler rays/);
    expect(provenance.ground_enemy_feeler_rays!.line).toBe(provenance.ground_enemy_feeler_ahead_L!.line);
    expect(proseNumber('ground_enemy_feeler_ahead_L')).toBeLessThan(settingNumber('prop_min_gap_L'));
    expect(views.prose.ground_enemy_feeler_ahead_L.unit).toBe(settings.prop_min_gap_L.unit);
  }, READS_MADE_DATA_MS);
  it('gives the wait of a returning elite, the arrival of one that fell due in a fight as both places write it, and the ash\'s fade', () => {
    expect(proseNumber('elite_return_wait_s')).toBeGreaterThan(0);
    expect(proseNumber('elite_return_wait_s')).toBeLessThan(settingNumber('elite_return_gap_s'));
    expect(provenance.elite_return_wait_s!.line).toBe(provenance.elite_due_in_fight_arrives_after_s!.line);
    expect(proseNumber('elite_due_in_fight_arrives_after_s_spine')).toBe(proseNumber('elite_due_in_fight_arrives_after_s'));
    expect(provenance.elite_due_in_fight_arrives_after_s_spine!.line).not.toBe(provenance.elite_due_in_fight_arrives_after_s!.line);
    expect(proseNumber('field_clearing_ash_fade_s')).toBeLessThan(settingNumber('boss_warning_s') - proseNumber('boss_warning_field_clears_at_s'));
  }, READS_MADE_DATA_MS);
});
