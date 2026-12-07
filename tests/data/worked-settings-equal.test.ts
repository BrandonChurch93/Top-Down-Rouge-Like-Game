// SETTINGS THE GAME TAKES BY WORKING, OR UNDER ANOTHER NAME. Six of the settings the list of
// pipeline/settings-unread.mjs finds "named by no file of the game" are in the game all the same: the game
// works the value from other settings, or reads the same value by another name of the plan (the rows of kind
// `other` in pipeline/settings-unread.read.tsv). Nothing held the two to one another: were the plan to change
// one of a pair, the game would go on with the other and no check would say so. This test holds each pair.
//
//   `sim_max_steps_per_frame` (game-plan/BALANCE-feel.md l.412) against what the loop runs: the game works it
//     from `sim_max_frame_dt_s` times `sim_step_hz` (src/sim/contract/ticks.ts, maxStepsPerFrame).
//   `CURRENT_ACCOUNT_SCHEMA_VERSION` and `CURRENT_RUN_SCHEMA_VERSION` (game-plan/GAME-PLAN-settings.md l.370)
//     against the names the save reads (src/app/save/numbers.ts, SAVE_SETTING_NAMES; the same file, l.333).
//   `cone_arc_surround_L` (game-plan/LEAD-RULINGS.md l.587) against `front_surround_L`, the one width the
//     marks' painter reads for every front (src/world/marks/numbers.ts, `surroundL`; LR490 (10)).
//   `warlord.guards_per_kind` (game-plan/ENEMIES-bosses.md l.477) against the Warlord's kit in every land: the
//     game works it from the helpers' cap over its kinds of guard (src/sim/boss/warlord.ts, `perGuard`).
//   `snare_root_s` (game-plan/BALANCE-build.md l.108: "`snare_root_s` = 0.80 s at base, with weapon-rank
//     overrides in `BALANCE-weapons.md`") against the first rank of `w_snares_root_s`, the row the Iron Snares
//     root by (src/sim/weapons/iron_snares.ts, `root(f, e, row(f, 'root_s'))`; game-plan/BALANCE-weapons.md
//     l.625: "this row overrides it by rank"): the base is the weapon as it is first taken.
//
// SETTINGS THAT STAND ONLY IN THE PLAN'S RECORD (the second block below, Dec 7, 2026): of the 48 settings the
// same list finds "named only in the plan's record in the data", these are in the game by another road, and
// each is held to that road here:
//   `w_greatsword_windup_s` (game-plan/BALANCE-weapons.md l.1336, "time from attack start to the first live
//     frame") against the start of the first cut's window, which the Greatsword reads from the timing table's
//     words (src/sim/weapons/greatsword.ts, CUTS: `w_greatsword_cut1_hit_from_s`).
//   `breakable_avg_gold` (game-plan/BALANCE.md l.1005) against what the prop's roll comes to on average: a
//     pouch by `breakable_gold_pouch_chance`, else one coin (src/sim/field/index.ts, the roll at a prop's
//     spawn; game-plan/BALANCE-build.md l.130, "To realize `breakable_avg_gold` = 3").
//   `runner_chest_min` (game-plan/BALANCE.md l.1070, "Items in a caught Runner's chest at least") against the
//     least count of `war_chest_odds`, which the chests roll by (src/sim/chests/index.ts, warOdds).
//   `summoner_raise_every_s` (game-plan/BALANCE.md l.1092) against the cooldown of the card each Summoner of
//     the rosters casts as a regular body (src/sim/enemies/summoner.ts, the cooldown laid at the recovery's end).
//   The store's prices (game-plan/BALANCE.md l.1024 to l.1028) against the price the Store shows and takes
//     for each thing (src/ui/binders/store.ts, ITEMS: "the store reads each item's own Price"):
//     `price_banner`, `price_card_frame`, `price_horse_cloth` for the things whose id begins with the
//     setting's own name; `price_dye` and `price_finish_dye` for the dyes; `price_starter_weapon` for a
//     starter that is bought; `price_found_weapon_base` and `price_found_weapon_step` for a found weapon,
//     by the land the data says it is revealed in.
//     `price_armour_sets` (game-plan/BALANCE.md l.1026; a setting the game takes by no view): the view
//     `armourSetPrices` names each gold set's price by its id, and the Store shows that price for that set.
//   `lord_arrival_s` (game-plan/ENEMIES-lords.md l.26: "The land's level 10 wave time is `lord_arrival_s` =
//     900 s"; a comment of src/sim/boss/lords/numbers.ts names it, no line) against the time the lord's own
//     fight is due on the wave clock of each land's lord level, as the rules read it (the contract's
//     `data.level(id).fights`, from the plan's table of the levels).
// A thing owned from the start costs nothing and a thing an achievement or a lord opens has its own rule:
// neither is asked here.
//
// NOT measured here: that a fight brings so many guards (the boss' own test holds it in play for one land,
// tests/sim/boss/warlord.test.ts, "no more of a kind than its share"). No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { armourSetPrice, levels, proseNumber, rosters, settingNumber, settingNumbers, settings, unlockOf, warChestOdds } from '../../src/data/index';
import views from '../../src/data/views.json';
import { SAVE_SETTING_NAMES } from '../../src/app/save/numbers';
import { buildData, levelId, maxStepsPerFrame } from '../../src/sim/contract/index';
import type { Ctx, Enemy } from '../../src/sim/contract/index';
import { warlordKit } from '../../src/sim/boss/warlord';
import { bodyId } from '../../src/sim/enemies/bodies';
import { num } from '../../src/sim/enemies/reads';
import { summonerCard } from '../../src/sim/enemies/summoner';
import { ITEMS } from '../../src/ui/binders/store';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data.
const READS_MADE_DATA_MS = 60_000;

const S = settings as unknown as Record<string, { value: unknown } | undefined>;
/** A setting's number by a name this file is handed: a named fault where the data holds none. */
function numberOf(name: string): number {
  const v = S[name]?.value;
  if (typeof v !== 'number') throw new Error(`The setting ${name} holds no number`);
  return v;
}

describe('a setting the game works out or reads by another name equals the plan\'s own', () => {
  it('sim_max_steps_per_frame is the count of ticks the loop runs in one picture', () => {
    expect(maxStepsPerFrame()).toBe(settingNumber('sim_max_steps_per_frame'));
  }, READS_MADE_DATA_MS);

  it('the two schema versions the plan\'s script names are the two the save reads', () => {
    expect(numberOf(SAVE_SETTING_NAMES.accountVersion)).toBe(settingNumber('CURRENT_ACCOUNT_SCHEMA_VERSION'));
    expect(numberOf(SAVE_SETTING_NAMES.runVersion)).toBe(settingNumber('CURRENT_RUN_SCHEMA_VERSION'));
  }, READS_MADE_DATA_MS);

  it('cone_arc_surround_L is the width every front is painted with', () => {
    expect(settingNumber('front_surround_L')).toBe(settingNumber('cone_arc_surround_L'));
  }, READS_MADE_DATA_MS);

  it('warlord.guards_per_kind is the share of a kind in the Warlord\'s kit, in every land', () => {
    const lands = (views as unknown as { landMults: { lands: number[] } }).landMults.lands;
    expect(lands.length).toBeGreaterThan(1);
    const data = buildData();
    const told = lands.map((land) => ({ land, perGuard: warlordKit(data, land).perGuard, kinds: warlordKit(data, land).guards.length }));
    console.log(`warlord.guards_per_kind ${settingNumber('warlord.guards_per_kind')}: ${told.map((t) => `land ${t.land}: ${t.perGuard} of each of ${t.kinds} kinds`).join('; ')}`);
    for (const t of told) expect(t.perGuard, `land ${t.land}`).toBe(settingNumber('warlord.guards_per_kind'));
  }, READS_MADE_DATA_MS);

  it('snare_root_s is the root of the Iron Snares at the rank they are first taken at', () => {
    const byRank = settingNumbers('w_snares_root_s');
    expect(byRank.length).toBeGreaterThan(1);
    const [first] = byRank;
    expect(first).toBe(settingNumber('snare_root_s'));
  }, READS_MADE_DATA_MS);
});

describe('a setting that stands only in the plan\'s record equals what the game goes by', () => {
  it('w_greatsword_windup_s is the start of the Greatsword\'s first cut', () => {
    expect(proseNumber('w_greatsword_cut1_hit_from_s')).toBe(settingNumber('w_greatsword_windup_s'));
  }, READS_MADE_DATA_MS);

  it('breakable_avg_gold is what a standard prop\'s roll comes to on average', () => {
    const pouch = settingNumber('breakable_gold_pouch_chance');
    expect(pouch).toBeGreaterThan(0);
    expect(pouch).toBeLessThan(1);
    const mean = pouch * settingNumber('pouch') + (1 - pouch) * settingNumber('coin');
    // The share is a fraction of the plan (2/9): the sum is the whole number but for the last place of a float.
    expect(mean).toBeCloseTo(settingNumber('breakable_avg_gold'), 9);
  }, READS_MADE_DATA_MS);

  it('runner_chest_min is the least count the war chest\'s odds give', () => {
    const counts = warChestOdds().map((o) => o.items);
    expect(counts.length).toBeGreaterThan(0);
    expect(Math.min(...counts)).toBe(settingNumber('runner_chest_min'));
  }, READS_MADE_DATA_MS);

  it('summoner_raise_every_s is the cooldown of the card every Summoner of the rosters casts', () => {
    const data = buildData();
    const ctx = { data } as unknown as Ctx;
    const order = (views as unknown as { rosterRaises: { order: string[] } }).rosterRaises.order;
    expect(order.length).toBeGreaterThan(0);
    const told = order.map((name) => {
      const land = rosters.find((l) => l.bodies.some((b) => b.name === name))!;
      const e = { body: bodyId(data, land.code, name), owner: 'enemies', form: 'regular', ai: {} } as unknown as Enemy;
      const card = summonerCard(ctx, e);
      return { name, land: land.code, card, cooldown: num(card, 'cooldown_s') };
    });
    console.log(`summoner_raise_every_s ${settingNumber('summoner_raise_every_s')}: ${told.map((t) => `${t.name} (${t.land}): "${t.card}" ${t.cooldown} s`).join('; ')}`);
    for (const t of told) expect(t.cooldown, `${t.name}: "${t.card}"`).toBe(settingNumber('summoner_raise_every_s'));
  }, READS_MADE_DATA_MS);

  /** The things of the Store that are bought for gold: a price above nothing, and no lock but a reveal. */
  const sold = ITEMS.filter((i) => i.price !== null && i.price > 0);

  it('price_banner, price_card_frame and price_horse_cloth are the prices of the things named after them', () => {
    const told: string[] = [];
    for (const name of ['price_banner', 'price_card_frame', 'price_horse_cloth'] as const) {
      const things = sold.filter((i) => i.id.startsWith(`${name.slice('price_'.length)}_`));
      told.push(`${name} ${settingNumber(name)}: ${things.length} sold`);
      expect(things.length, name).toBeGreaterThan(0);
      for (const i of things) expect(i.price, `${i.id} beside ${name}`).toBe(settingNumber(name));
    }
    console.log(told.join('; '));
  }, READS_MADE_DATA_MS);

  it('every dye that is sold costs price_dye or price_finish_dye, and each of the two is asked', () => {
    const dyes = sold.filter((i) => i.id.startsWith(`${'price_dye'.slice('price_'.length)}_`));
    const prices = [settingNumber('price_dye'), settingNumber('price_finish_dye')];
    expect(dyes.length).toBeGreaterThan(1);
    for (const i of dyes) expect(prices, `${i.id} at ${i.price}`).toContain(i.price);
    for (const p of prices) expect(dyes.some((i) => i.price === p), `no dye is sold at ${p}`).toBe(true);
    console.log(`dyes sold: ${prices.map((p) => `${dyes.filter((i) => i.price === p).length} at ${p}`).join(', ')}`);
  }, READS_MADE_DATA_MS);

  it('a starter that is bought costs price_starter_weapon, and a found weapon its base and a step a land', () => {
    const weapons = sold.map((i) => ({ i, opens: unlockOf(i.id) }));
    const starters = weapons.filter((w) => w.opens.starter);
    const found = weapons.filter((w) => w.opens.kind === 'found' && !w.opens.starter && w.i.tab === starters[0]?.i.tab);
    expect(starters.length).toBeGreaterThan(0);
    expect(found.length).toBeGreaterThan(1);
    for (const w of starters) expect(w.i.price, w.i.id).toBe(settingNumber('price_starter_weapon'));
    const told: string[] = [];
    for (const w of found) {
      const land = levels.find((l) => l.code !== undefined && l.code === w.opens.land);
      expect(land, `${w.i.id}: the land ${w.opens.land}`).toBeDefined();
      const want = settingNumber('price_found_weapon_base') + settingNumber('price_found_weapon_step') * (land!.number - 1);
      told.push(`${w.i.id} (${w.opens.land}) ${w.i.price}`);
      expect(w.i.price, `${w.i.id}, revealed in ${w.opens.land}`).toBe(want);
    }
    // More than one land among them, or the step is not asked at all.
    expect(new Set(found.map((w) => w.opens.land)).size).toBeGreaterThan(1);
    console.log(`starters bought: ${starters.map((w) => `${w.i.id} ${w.i.price}`).join(', ')}; found: ${told.join(', ')}`);
  }, READS_MADE_DATA_MS);

  it('each gold armour set costs in the Store what the view of price_armour_sets names for it', () => {
    const view = (views as unknown as { armourSetPrices: { order: string[]; prices: number[] } }).armourSetPrices;
    expect(view.order.length).toBeGreaterThan(1);
    expect(view.prices.length).toBe(view.order.length);
    for (const id of view.order) {
      const item = ITEMS.find((i) => i.id === id);
      expect(item, `${id}: no thing of the Store`).toBeDefined();
      expect(item!.price, id).toBe(armourSetPrice(id));
    }
    // The view's two readings agree: the list of the plan's words, in its order, and the price by a set's id.
    expect(view.order.map((id) => armourSetPrice(id)).sort((a, b) => a - b)).toEqual([...view.prices].sort((a, b) => a - b));
    console.log(`price_armour_sets: ${view.order.length} sets, ${Math.min(...view.prices)} to ${Math.max(...view.prices)}`);
  }, READS_MADE_DATA_MS);

  it('lord_arrival_s is the time the lord\'s fight is due on the lord level of every land', () => {
    const data = buildData();
    const told: string[] = [];
    for (const land of levels) {
      const lordLevels = land.levels.filter((v) => v.fights.some((f) => f.lord === true));
      expect(lordLevels.length, `land ${land.number}: its lord levels`).toBe(1);
      const due = data.level(levelId({ land: land.number, level: lordLevels[0]!.level })).fights.filter((f) => f.row.lord === true);
      expect(due.length, `land ${land.number}: the lord's fights with a time`).toBe(1);
      told.push(`land ${land.number} level ${lordLevels[0]!.level}: ${due[0]!.atS} s`);
      expect(due[0]!.atS, `land ${land.number}`).toBe(settingNumber('lord_arrival_s'));
    }
    expect(told.length).toBeGreaterThan(1);
    console.log(`lord_arrival_s ${settingNumber('lord_arrival_s')}: ${told.join('; ')}`);
  }, READS_MADE_DATA_MS);
});
