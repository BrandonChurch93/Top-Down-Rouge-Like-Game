// The readers of the plan: the bands, the model's readings, the levers, the card score, the recipes. Every
// expected number is read from the data, from the pipeline's own tables or from another file of the plan.
import { describe, expect, it } from 'vitest';
import {
  BALANCE_FILE, RIDER_NAMES, modelGold, modelReading, parseBand, readCardScore, readLevers, readModelOutput, readModelSeeds,
  FEEL_FILE, readPickupShare, readRecipes, readTargets, readTopHudShare, rowHolds, tablesOf,
} from '../../bots/plan';
import type { Measure } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { inside } from '../../bots/stats';
import { balanceTables, balanceText, buildText, data, level, modelOutputText, modelText, read, systemsText } from './files';
import { PACK_MS } from './limits';

const targets = readTargets(balanceText, level);
const model = readModelOutput(modelOutputText, level);
const lines = balanceText.split('\n');
const row = (measure: Measure) => targets.find((t) => t.measure === measure && t.holds)!;

describe('the targets of BALANCE.md, section 1', () => {
  const made = balanceTables.find((t) => t.header[0] === 'Target' && t.header.includes('No upgrades'))!;

  it('reads the rows the pipeline reads, each on its own line', () => {
    expect(targets.map((t) => t.name)).toEqual(made.rows.map((r) => r[0]));
    expect(`L${targets[0]!.line - 2}`).toBe(made.id);
    for (const t of targets) expect(lines[t.line - 1]!.startsWith(`| ${t.name} |`)).toBe(true);
  }, PACK_MS);

  it('gives every measure of the riders one row that holds on the first level', () => {
    const measures: Measure[] = ['clearRate', 'lostPerMin', 'worstMinute', 'firstEvolutionMin', 'cards', 'chests', 'bossMiddleS', 'bossLastS', 'firstCardS', 'firstChestS', 'fullBuild'];
    for (const m of measures) expect(targets.filter((t) => t.measure === m && t.holds).length, m).toBe(1);
  }, PACK_MS);

  it('leaves out the rows of other levels and of the lord', () => {
    expect(level.lord).toBe(false);
    for (const t of targets) {
      if (/lord/i.test(t.name)) expect(t.holds, t.name).toBe(false);
      if (/levels \d+ to \d+/.test(t.name)) expect(t.holds, t.name).toBe(false);
    }
  }, PACK_MS);

  it('reads every number of a band from the words of its cell', () => {
    for (const t of targets.filter((x) => x.holds)) {
      for (const rider of RIDER_NAMES) {
        const band = t.bands[rider];
        if (band.kind !== 'range') continue;
        expect(lines[t.line - 1]).toContain(band.text);
        if (band.lo !== null && band.hi !== null) expect(band.lo).toBeLessThanOrEqual(band.hi);
        for (const edge of [band.lo, band.hi]) {
          if (edge === null || band.unit === 'min') continue;
          expect(band.text).toContain(String(edge));
        }
      }
    }
  }, PACK_MS);

  it('takes the land clause of this land, an open top, an open edge, clocks, "same" and the count by fights', () => {
    const clear = row('clearRate');
    expect(clear.bands.none.text).not.toMatch(/later lands/i);
    expect(clear.bands.none.hi).toBeNull();
    expect(clear.bands.none.unit).toBe('%');
    const worst = row('worstMinute').bands.all;
    expect(worst.hiOpen).toBe(true);
    expect(inside(worst.hi!, worst)).toBe(false);
    const evo = row('firstEvolutionMin').bands.expected;
    expect(evo.unit).toBe('min');
    expect(evo.lo! * 60).toBeLessThan(level.lengthS);
    expect(row('chests').bands.all).toEqual(row('chests').bands.expected);
    expect(row('firstCardS').bands.all).toEqual(row('firstCardS').bands.expected);
    expect(row('chests').bands.expected.lo).toBe(row('chests').bands.expected.hi);
    expect(row('fullBuild').bands.expected.kind).toBe('never');
    expect(row('firstChestS').bands.expected.kind).toBe('about');
    expect(row('cards').bands.none.kind).toBe('none');
  }, PACK_MS);

  it('refuses a band in a form it does not know, and a level no band names', () => {
    expect(() => parseBand('a good many', level)).toThrow(/no form/);
    const chests = lines[row('chests').line - 1]!.split('|')[3]!;
    expect(() => parseBand(chests, { ...level, fights: level.fights + 2 })).toThrow(/names no level/);
  }, PACK_MS);

  it('knows a row of a lord, of a span of levels and of a length', () => {
    const lordLevel = { ...level, level: level.level + 9, lord: true };
    expect(rowHolds('Lord kill time', level)).toBe(false);
    expect(rowHolds('Lord kill time', lordLevel)).toBe(true);
    const cards = row('cards').name;
    expect(rowHolds(cards, level)).toBe(true);
    expect(rowHolds(cards, { ...level, lengthS: level.lengthS * 2 })).toBe(false);
  }, PACK_MS);
});

describe("the model's output", () => {
  it('reads a row for each rider of the level, with its seed count', () => {
    const seeds = readModelSeeds(modelText).value.seeds;
    const outLines = modelOutputText.split('\n');
    for (const rider of RIDER_NAMES) {
      const cell = model.cells![rider];
      expect(cell.seeds).toBe(seeds);
      expect(outLines[cell.line - 1]).toMatch(new RegExp(`^\\| ${level.land} \\| ${level.level} \\| ${rider} \\|`));
    }
  }, PACK_MS);

  it("reads the model's dodge shares, which are the settings", () => {
    expect(model.dodge.value).toEqual({ contact: data.number('dodge_contact'), tell: data.number('dodge_tell'), boss: data.number('dodge_boss'), lord: data.number('dodge_lord') });
  }, PACK_MS);

  it('reads the lines by minute as long as the level', () => {
    const minutes = level.lengthS / 60;
    expect(model.levelByMinute!.value.length).toBe(minutes + 1);
    expect(model.killsByMinute!.value.length).toBe(minutes);
    const kills = model.killsByMinute!.value;
    for (let i = 1; i < kills.length; i++) expect(kills[i]!).toBeGreaterThanOrEqual(kills[i - 1]!);
  }, PACK_MS);

  it('reads the opening minute and the first chest', () => {
    const o = model.opening!.value;
    expect(o.alive.length).toBeGreaterThan(0);
    for (const a of o.alive) {
      expect(a.least).toBeLessThanOrEqual(a.median);
      expect(a.median).toBeLessThanOrEqual(a.most);
      expect(a.atS).toBeLessThan(level.lengthS);
    }
    expect(o.firstCardLoS).toBeLessThanOrEqual(o.firstCardS);
    expect(o.firstCardS).toBeLessThanOrEqual(o.firstCardHiS);
    const chest = model.firstChest!.value;
    expect(chest.earliestS).toBeLessThanOrEqual(chest.medianS);
    // The first chest follows the first elite (BALANCE.md, section 1).
    expect(chest.earliestS).toBeGreaterThanOrEqual(data.level(`LA${level.land}.${level.level}`).eliteTimesS[0]!);
  }, PACK_MS);

  it('gives a reading for every row that holds, and the plan\'s own verdict where it says met', () => {
    for (const t of targets.filter((x) => x.holds && x.measure !== null)) {
      for (const rider of RIDER_NAMES) {
        const m = modelReading(model, t.measure!, rider, level);
        expect(m.line).toBeGreaterThan(0);
        expect(m.value, `${t.name}, ${rider}`).not.toBeNull();
      }
    }
    // BALANCE.md, "Targets met or not": the first card and the chests of the first level read met.
    expect(inside(modelReading(model, 'firstCardS', 'expected', level).value!, row('firstCardS').bands.expected)).toBe(true);
    expect(inside(modelReading(model, 'chests', 'expected', level).value!, row('chests').bands.expected)).toBe(true);
    expect(inside(modelReading(model, 'clearRate', 'expected', level).value!, row('clearRate').bands.expected)).toBe(true);
  }, PACK_MS);

  it('takes the middle boss as the first fight and the last boss as the last the level has', () => {
    const cell = model.cells!.expected.cells[Object.keys(model.cells!.expected.cells).find((h) => h.startsWith('Boss kill s'))!]!;
    const parts = cell.split(',').map((p) => Number(p));
    expect(modelReading(model, 'bossMiddleS', 'expected', level).value).toBe(parts[0]);
    expect(modelReading(model, 'bossLastS', 'expected', level).value).toBe(parts[level.fights - 1]);
  }, PACK_MS);

  it('reads the gold of a clear and of a defeat, and a dash as no reading', () => {
    const none = modelGold(model, 'none');
    expect(none.clear).toBeGreaterThan(none.defeat!);
    expect(modelGold(model, 'expected')).toEqual({ ...none, line: model.cells!.expected.line });
    const all = modelGold(model, 'all');
    expect(all.clear).toBeGreaterThan(none.clear!);
    expect(all.defeat).toBeNull();
  }, PACK_MS);
});

describe('the levers of "Targets met or not"', () => {
  it('names only settings of the data, each on a line of the table', () => {
    let found = 0;
    for (const t of targets.filter((x) => x.holds && x.measure !== null)) {
      for (const rider of RIDER_NAMES) {
        const levers = readLevers(balanceText, t.measure!, rider, level);
        if (!levers) continue;
        expect(lines[levers.line - 1]!.startsWith('|')).toBe(true);
        for (const name of levers.value) {
          expect(data.tables.settings[name as keyof typeof data.tables.settings], `${name} (${BALANCE_FILE} l.${levers.line})`).toBeDefined();
          expect(lines[levers.line - 1]).toContain(`\`${name}\``);
          found++;
        }
      }
    }
    expect(found).toBeGreaterThan(0);
  }, PACK_MS);
});

describe("the model's score of a card", () => {
  const score = readCardScore(modelText);

  it('is read from the lines of Build.score', () => {
    expect(modelText.split('\n')[score.line - 1]).toMatch(/def score\(self, o\)/);
    for (const v of Object.values(score.value)) expect(Number.isFinite(v)).toBe(true);
  }, PACK_MS);

  it('puts new weapons first up to a count within the slots, then ranks, and recipe relics before other relics', () => {
    const s = score.value;
    const highestRank = s.weaponRankBase + (data.number('rank_cap') - 1) + s.weaponRankRecipeBonus;
    expect(s.newWeaponEarly).toBeGreaterThan(s.weaponRankBase + (data.number('rank_cap') - 1));
    expect(s.newWeaponLate).toBeLessThan(highestRank);
    expect(s.newWeaponUntil).toBeLessThanOrEqual(data.numbers('slot_counts')[0]!);
    expect(s.newRelicRecipe).toBeGreaterThan(s.newRelicOther);
    expect(s.newRelicRecipe).toBeGreaterThan(s.relicRank);
  }, PACK_MS);

  it('reads the seed count of a cell', () => {
    const seeds = readModelSeeds(modelText);
    expect(modelText.split('\n')[seeds.line - 1]).toMatch(/^def cell\(/);
    expect(modelOutputText).toContain(`${seeds.value.seeds} seeds each`);
  }, PACK_MS);
});

describe('the recipes', () => {
  it('gives every weapon of the weapons table a relic that is a setting of the data', () => {
    const ids = weaponIdsByName(data);
    const recipes = readRecipes(systemsText, buildText, ids);
    const weapons = Object.keys(recipes.value);
    expect(weapons.length).toBeGreaterThan(0);
    for (const [weapon, relic] of Object.entries(recipes.value)) {
      expect(Object.values(ids)).toContain(weapon);
      expect(relic).toMatch(/^relic_/);
      expect(data.tables.settings[relic as keyof typeof data.tables.settings], relic).toBeDefined();
    }
    // The starter of a new save has a recipe.
    expect(recipes.value[data.tables.catalogue['Armoury and build IDs']!.order[0]!]).toBeDefined();
  }, PACK_MS);

  it('says which name it could not find', () => {
    expect(() => readRecipes(systemsText, buildText, {})).toThrow(/no weapon shown as/);
  }, PACK_MS);
});

describe('tables written with bars', () => {
  it('reads a table with the line of each row', () => {
    const text = ['words', '| A | B |', '|---|---|', '| x | y |', '| z | w |', '', 'more'].join('\n');
    const [table] = tablesOf(text);
    expect(table!.header).toEqual(['A', 'B']);
    expect(table!.rows.map((r) => [r.line, ...r.cells])).toEqual([[4, 'x', 'y'], [5, 'z', 'w']]);
  }, PACK_MS);
});

describe('the window\'s top HUD strip', () => {
  const feel = read(FEEL_FILE);
  const made = (JSON.parse(read('src/data/plan-tables/BALANCE-feel.json')) as { tables: { header: string[]; rows: string[][] }[] }).tables
    .find((t) => t.header.includes('Top HUD share') && t.header.includes('Aspect'))!;

  it('reads the share of the row whose aspect is the window\'s, as the pipeline\'s table holds it', () => {
    const a = made.header.indexOf('Aspect');
    const h = made.header.indexOf('Top HUD share');
    const clear = made.header.findIndex((c) => c.startsWith('Clear H'));
    const size = made.header.findIndex((c) => c.startsWith('Visible W x H'));
    expect(made.rows.length).toBeGreaterThan(1);
    for (const row of made.rows) {
      const got = readTopHudShare(feel, Number(row[a]));
      expect(`${Math.round(got.value * 100)}%`).toBe(row[h]);
      expect(feel.split('\n')[got.line - 1]).toContain(row[0]!);
      // The plan's own check: the clear height of the row is its height less the strip.
      const height = Number(row[size]!.split('x')[1]);
      expect(height * (1 - got.value)).toBeCloseTo(Number(row[clear]), 1);
    }
  }, PACK_MS);
});

describe('the model\'s pickup share', () => {
  it('reads the share from the model\'s file and finds the same in the row of BALANCE.md', () => {
    const got = readPickupShare(modelText, balanceText);
    expect(modelText.split('\n')[got.line - 1]).toContain(`BASE_PICKUP_SHARE=${got.value}`);
    expect(lines[got.planLine - 1]).toContain(`${got.value * 100}%`);
    expect(lines[got.planLine - 1]).toContain('Base pickup share');
    expect(() => readPickupShare(modelText.replace(`BASE_PICKUP_SHARE=${got.value}`, `BASE_PICKUP_SHARE=${got.value / 2}`), balanceText)).toThrow();
  }, PACK_MS);
});
