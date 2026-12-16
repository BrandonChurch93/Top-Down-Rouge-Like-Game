// One run measured, the table and the command, over a double of the loop and over the real loop on the
// contract's stubs. The double's world is made up for the test: its lengths and counts are the test's own.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import type { CapRowName, RunStart, SimData, State } from '../../src/sim/contract/index';
import { NO_APP_VIEW, barViewOf } from '../../bots/bar-view';
import { CAP_ROW, GATE_LEVEL, GATE_SEEDS, REPLAY_FOLDER, SHOWCASE_FILE, WINDOW_NAME, comparable, parseArgs, replayPath, runCommand as runCommandOf, runRecordOf, runRecordPath, tableDifference, tablePath, unlockNote, withUnlocks } from '../../bots/command';
import type { Args, CommandIo, HudStrip, SimApi } from '../../bots/command';
import { GIANT_LEVERS } from '../../bots/manager';
import { BALANCE_FILE, FEEL_FILE, RIDER_NAMES, readTopHudShare, modelGold, modelReading, readCardScore, readLevers, readModelOutput, readModelSeeds, readRecipes, readTargets } from '../../bots/plan';
import { BOSS_OWNER, PART_FORM, STEP_GUARD, playRun } from '../../bots/play';
import { makeMind } from '../../bots/policy';
import { riderStart } from '../../bots/riders';
import { inside, median } from '../../bots/stats';
import { BLIND_NOTE, harmNotes, printTable, readingOf, show, verdictOf } from '../../bots/table';
import type { TableInput } from '../../bots/table';
import { weaponIdsByName } from '../../bots/command';
import { DoubleSim, appRule } from './doubles';
import type { DoubleScript } from './doubles';
import { LEVEL_ID, balanceText, buildText, correctedOutputText, data, level, modelOutputText, modelText, read, systemsText } from './files';
import { LOOP_MS } from './limits';

/** The window the riders play in, as config/showcase.json holds it. */
const SHOWCASE = (JSON.parse(read(SHOWCASE_FILE)) as { windows: Record<string, { width: number; height: number }> }).windows[WINDOW_NAME]!;

/** The app's strip, as bots/run.mjs hands it: every command of this file rides with it (a ride without it throws). */
const strip = appRule();
/** The command with the app's strip. */
const runCommand = (args: Args, sim: SimApi, io: CommandIo, buildCommit = '', rules = '') => runCommandOf(args, sim, io, buildCommit, rules, strip);

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
// The model's reading for the riders is the corrected copy's; the plan's own file is printed beside a row that differs.
const model = readModelOutput(correctedOutputText, level);
const plan = readModelOutput(modelOutputText, level);
const targets = readTargets(balanceText, level);
const view = simIndex.viewOf(2, data);
const hz = data.stepHz;
const aliveAtS = model.opening!.value.alive.map((a) => a.atS);
const mind = (seed: number, modelWay = false) => makeMind({ data, seed, score, recipes, modelWay, lord: false });

/** A made-up run of two minutes and a part: some kills, a hand, a chest, a hit taken, a boss fought. */
const MINUTES = 2;
const script = (route: 'clear' | 'death', more: Partial<DoubleScript> = {}): DoubleScript => ({
  ticks: MINUTES * 60 * hz + hz,
  route,
  each(state: State, send) {
    const t = state.clock.tick;
    if (t === 0) {
      state.stats.bossStartTicks.push(hz);
      state.stats.bossKillTicks.push(3 * hz);
      state.stats.cards = 3;
      state.stats.chests = 1;
      state.gold.banked = 5 + state.meta.seed;
    }
    if (t === 2 * hz) state.stats.firstCardTick = t;
    if (t === 4 * hz) state.stats.firstChestTick = t;
    if (t % hz === 0) {
      state.stats.kills++;
      send({ type: 'enemyKilled', tick: t, id: 1, body: 'b', form: 'regular', weapon: null, credit: true, pos: { x: 0, y: 0 } });
    }
    if (t === hz) send({ type: 'riderHit', tick: t, class: 'Hit', raw: 1, taken: 1, attack: 'contact', from: 1 });
    if (t > 0 && t % (60 * hz) === 0) {
      const m = t / (60 * hz) - 1;
      state.stats.lostByMinute[m] = state.rider.maxHp / (4 * (m + 1));
      state.stats.killsByMinute[m] = 60;
    }
    // One level gained as each minute ends.
    if ((t + 1) % (60 * hz) === 0) state.xp.level++;
  },
  ...more,
});

const play = (route: 'clear' | 'death', seed = 1, more: Partial<DoubleScript> = {}) => {
  const sim = new DoubleSim(riderStart('none', { level: LEVEL_ID, view, modelWay: false, data }), seed, CAP_ROW, script(route, more), data);
  return { sim, record: playRun(sim, mind(seed), { data, aliveAtS }) };
};

describe('one run measured', () => {
  it('reads the end, the counts and the times from the state, and keeps the replay file', () => {
    const { sim, record } = play('clear', 4);
    expect(record.seed).toBe(4);
    expect(record.cleared).toBe(true);
    expect(record.route).toBe('clear');
    expect(record.steps).toBe(sim.steps);
    expect(record.waveS).toBe(sim.state.clock.wave / hz);
    expect(record.goldBanked).toBe(sim.state.gold.banked);
    expect(record.kills).toBe(sim.state.stats.kills);
    expect(record.cards).toBe(sim.state.stats.cards);
    expect(record.chests).toBe(sim.state.stats.chests);
    expect(record.firstCardS).toBe(sim.state.stats.firstCardTick / hz);
    expect(record.firstChestS).toBe(sim.state.stats.firstChestTick / hz);
    expect(record.firstEvolutionMin).toBeNull();
    expect(record.bossKillS[0]).toBe((sim.state.stats.bossKillTicks[0]! - sim.state.stats.bossStartTicks[0]!) / hz);
    expect(record.bossKillS[level.fights - 1]).toBeNull();
    expect(record.replay.steps).toBe(sim.steps);
    expect(record.replay.end).toEqual(sim.state.run.end);
    expect(record.replay.start.modelWay).toBe(false);
    expect(record.events['enemyKilled']).toBe(sim.state.stats.kills);
    expect(record.events['runEnded']).toBe(1);
  }, LOOP_MS);

  it('gives health lost a minute and the worst minute as shares of maximum health', () => {
    const { sim, record } = play('clear');
    const lost = sim.state.stats.lostByMinute;
    const sum = lost.reduce((a, b) => a + b, 0);
    expect(record.lostPerMinPct).toBeCloseTo((sum / (record.waveS / 60) / sim.state.rider.maxHp) * 100);
    expect(record.worstMinutePct).toBeCloseTo((Math.max(...lost) / sim.state.rider.maxHp) * 100);
  }, LOOP_MS);

  it('counts kills up by the end of each minute, read from the state at the wave clock\'s whole minutes', () => {
    const { sim, record } = play('clear');
    // The double kills one body each second of the wave clock.
    expect(record.killsByMinute.slice(0, MINUTES)).toEqual(Array.from({ length: MINUTES }, (_, m) => (m + 1) * 60));
    expect(record.killsByMinute[record.killsByMinute.length - 1]).toBe(sim.state.stats.kills);
  }, LOOP_MS);

  it('counts an ended run as level 0 from the minute after its end, as the model does', () => {
    const { record } = play('death');
    expect(record.cleared).toBe(false);
    expect(record.levelByMinute.length).toBe(level.lengthS / 60 + 1);
    expect(record.levelByMinute.slice(0, MINUTES + 1)).toEqual([1, 2, 3]);
    expect(record.levelByMinute.slice(MINUTES + 1).every((l) => l === 0)).toBe(true);
  }, LOOP_MS);

  it('reads the ground at each whole minute the run reached, and nothing after its end', () => {
    const { sim, record } = play('death');
    expect(record.gemsLyingByMinute.length).toBe(record.levelByMinute.length);
    expect(record.xpGatheredShareByMinute.length).toBe(record.levelByMinute.length);
    // The double leaves no gem: the ground is empty at every minute reached, and there is no share of nothing.
    expect(sim.state.field.gems.length).toBe(0);
    expect(record.gemsLyingByMinute.slice(0, MINUTES + 1).every((g) => g === 0)).toBe(true);
    expect(record.gemsLyingByMinute.slice(MINUTES + 1).every((g) => g === null)).toBe(true);
    expect(record.xpGatheredShareByMinute.every((x) => x === null)).toBe(true);
    expect(record.xpLyingByMinute).toEqual(record.gemsLyingByMinute);
  }, LOOP_MS);

  it('counts the bodies alive at the opening clocks, the most alive and the hits that landed by kind', () => {
    const { record } = play('clear', 1, {
      lay(state) {
        for (let i = 0; i < 3; i++) {
          state.enemies.push({ ...({} as State['enemies'][number]), id: i + 1, owner: 'enemies', pos: { x: state.view.w * (i + 1), y: 0 }, prev: { x: state.view.w * (i + 1), y: 0 }, radius: 0, contact: false, gone: i === 2 });
        }
      },
    });
    expect(record.maxAlive).toBe(2);
    expect(record.maxLaid).toBe(record.maxAlive);
    expect(record.maxOnScreen).toBe(0);
    aliveAtS.forEach((s, i) => expect(record.aliveAt[i]).toBe(s * hz < MINUTES * 60 * hz + hz ? 2 : null));
    expect(record.attacks.contact.landed).toBe(1);
    expect(record.attacks.tell.landed).toBe(0);
  }, LOOP_MS);

  it('counts the director\'s bodies apart from every body alive: a boss\'s own and the parts stand in the one and not in the other', () => {
    // Each body the test lays: who owns it, its form, and whether it is gone.
    const laid: { owner: 'enemies' | 'boss'; form?: 'part'; gone?: boolean }[] = [
      { owner: 'enemies' }, { owner: 'enemies' }, { owner: 'enemies', gone: true }, { owner: BOSS_OWNER }, { owner: 'enemies', form: PART_FORM }, { owner: BOSS_OWNER, form: PART_FORM },
    ];
    const { record } = play('clear', 1, {
      lay(state) {
        laid.forEach((b, i) => {
          state.enemies.push({ ...({} as State['enemies'][number]), id: i + 1, owner: b.owner, ...(b.form ? { form: b.form } : {}), pos: { x: state.view.w * (i + 1), y: 0 }, prev: { x: state.view.w * (i + 1), y: 0 }, radius: 0, contact: false, gone: b.gone === true });
        });
      },
    });
    const alive = laid.filter((b) => !b.gone);
    expect(record.maxAlive).toBe(alive.length);
    expect(record.maxLaid).toBe(alive.filter((b) => b.owner !== BOSS_OWNER && b.form !== PART_FORM).length);
    expect(record.maxLaid).toBeLessThan(record.maxAlive);
  }, LOOP_MS);

  it('says so when a run reaches no end', () => {
    const sim = new DoubleSim(riderStart('none', { level: LEVEL_ID, view, modelWay: false, data }), 1, CAP_ROW, { ticks: level.lengthS * hz * STEP_GUARD + 1, route: 'clear' }, data);
    expect(() => playRun(sim, mind(1), { data, aliveAtS })).toThrow(/reached no end/);
  }, LOOP_MS);
});

describe('the table', () => {
  const records = (route: 'clear' | 'death', n: number) => Array.from({ length: n }, (_, i) => play(route, i).record);
  const input = (): TableInput => ({
    levelId: LEVEL_ID, level, fights: data.level(LEVEL_ID).fights, seedFrom: 0, seeds: 3, dataHash: data.hash, buildCommit: 'abc', capRow: data.capRow(CAP_ROW), targets, model, plan, balanceText,
    runs: [
      ...RIDER_NAMES.map((rider) => ({ rider, modelWay: false, records: records(rider === 'all' ? 'clear' : 'death', 3) })),
      { rider: 'none' as const, modelWay: true, records: records('clear', 3) },
    ],
    note: 'A note.',
  });
  const text = printTable(input(), simIndex.EVENT_TYPES);
  const lines = text.split('\n');

  it('prints one line for each target row that holds and each rider, and one for each row of another level', () => {
    const steering = lines.slice(lines.findIndex((l) => l.startsWith('## Rows of steering')), lines.findIndex((l) => l.startsWith("## Rows of the model's way")));
    for (const t of targets) {
      const own = steering.filter((l) => l.startsWith(`| ${t.name} (l.${t.line}) |`));
      expect(own.length, t.name).toBe(t.holds && t.measure !== null ? RIDER_NAMES.length : 1);
      if (!t.holds) expect(own[0]).toContain('not this level');
    }
  }, LOOP_MS);

  it('prints the band, the model\'s reading with its line and seeds, the riders\' reading with its seeds and interval', () => {
    const t = targets.find((x) => x.measure === 'clearRate' && x.holds)!;
    const m = modelReading(model, 'clearRate', 'all', level);
    const line = lines.find((l) => l.startsWith(`| ${t.name} (l.${t.line}) | all |`))!;
    expect(line).toContain(`| ${t.bands.all.text} |`);
    expect(line).toContain(`${m.text} (${m.seeds} seeds, l.${m.line})`);
    expect(line).toContain('100% (3 seeds, 95% ');
    expect(line).toContain('| met |');
    const none = lines.find((l) => l.startsWith(`| ${t.name} (l.${t.line}) | none |`))!;
    expect(none).toContain('0% (3 seeds, 95% ');
    expect(none).toContain('| not met |');
    // A row that is not met names the plan's lever with its line.
    const lost = targets.find((x) => x.measure === 'lostPerMin' && x.holds)!;
    const levers = readLevers(balanceText, 'lostPerMin', 'none', level)!;
    const lostLine = lines.find((l) => l.startsWith(`| ${lost.name} (l.${lost.line}) | none |`))!;
    expect(lostLine).toContain('| not met |');
    expect(lostLine).toContain(`${levers.value.map((l) => `\`${l}\``).join(', ')} (${BALANCE_FILE} l.${levers.line})`);
  }, LOOP_MS);

  it('reads with the words of LR93, and other words where the plan gives no edge or no band', () => {
    const inputOf = input();
    const all = inputOf.runs.find((r) => r.rider === 'all' && !r.modelWay)!.records;
    const band = (measure: 'clearRate' | 'firstChestS' | 'cards' | 'fullBuild', rider: 'none' | 'expected' | 'all') => targets.find((x) => x.measure === measure && x.holds)!.bands[rider];
    expect(verdictOf(readingOf('clearRate', all, level), band('clearRate', 'all'))).toBe('met');
    expect(verdictOf(readingOf('firstChestS', all, level), band('firstChestS', 'all'))).toMatch(/not judged/);
    expect(verdictOf(readingOf('cards', all, level), band('cards', 'none'))).toMatch(/no band/);
    expect(verdictOf(readingOf('fullBuild', all, level), band('fullBuild', 'all'))).toBe('met');
    expect(verdictOf(readingOf('firstEvolutionMin', all, level), targets.find((x) => x.measure === 'firstEvolutionMin')!.bands.all)).toBe('no reading');
    // A reading outside with an interval that reaches the band is at the edge: one clear of three against "or more".
    const mixed = [...all.slice(0, 1), ...inputOf.runs.find((r) => r.rider === 'none' && !r.modelWay)!.records.slice(0, 2)];
    const reading = readingOf('clearRate', mixed, level);
    expect(inside(reading.value!, band('clearRate', 'all'))).toBe(false);
    expect(verdictOf(reading, band('clearRate', 'all'))).toBe(reading.interval!.hi >= band('clearRate', 'all').lo! ? 'at the edge' : 'not met');
  }, LOOP_MS);

  it('counts each measure as the model counts it', () => {
    const all = input().runs.find((r) => r.rider === 'all' && !r.modelWay)!.records;
    expect(readingOf('cards', all, level).value).toBe(median(all.map((r) => r.cards)));
    expect(readingOf('bossMiddleS', all, level).value).toBe(median(all.map((r) => r.bossKillS[0]!)));
    expect(readingOf('bossLastS', all, level).of).toBe(0);
    expect(readingOf('lostPerMin', all, level).of).toBe(all.length);
    const defeats = input().runs.find((r) => r.rider === 'none' && !r.modelWay)!.records;
    expect(readingOf('cards', defeats, level).value).toBeNull();
    expect(readingOf('clearRate', defeats, level).value).toBe(0);
  }, LOOP_MS);

  it('prints the gold beside the corrected copy\'s gold and the plan\'s printed gold (ruling O4, addendum 004)', () => {
    const at = lines.findIndex((l) => l.startsWith('### Gold banked'));
    const rows = lines.slice(at, at + 9);
    for (const rider of RIDER_NAMES) {
      const g = modelGold(model, rider);
      const p = modelGold(plan, rider);
      const line = rows.find((l) => l.startsWith(`| ${rider} |`))!;
      expect(line).toContain(`| ${show(g.clear)} (${g.seeds} seeds, l.${g.line}) | ${show(p.clear)} (${p.seeds} seeds, l.${p.line}) |`);
      // The corrected copy pays no gold runner's purse on this level: it reads under the plan's printed gold.
      expect(g.clear!).toBeLessThan(p.clear!);
    }
    expect(rows[0]).toContain('ruling O4');
    expect(rows.join('\n')).toContain('004-the-model-corrected.md');
  }, LOOP_MS);

  it('prints the giant beside the corrected copy\'s time and the plan\'s printed time, with the levers in the manager\'s order (ruling O8)', () => {
    expect(level.giantMiddle).toBe(true);
    const at = lines.findIndex((l) => l.startsWith('### The middle boss'));
    const rows = lines.slice(at, at + 9);
    const band = targets.find((x) => x.measure === 'bossMiddleS')!.bands;
    for (const rider of RIDER_NAMES) {
      const line = rows.find((l) => l.startsWith(`| ${rider} |`))!;
      const m = modelReading(model, 'bossMiddleS', rider, level);
      const p = modelReading(plan, 'bossMiddleS', rider, level);
      expect(line).toContain(`| ${m.text} (${m.seeds} seeds, l.${m.line}) |`);
      expect(line).toContain(`| ${p.text} (${p.seeds} seeds, l.${p.line}) |`);
      expect(line.indexOf(GIANT_LEVERS[0])).toBeGreaterThan(0);
      expect(line.indexOf(GIANT_LEVERS[0])).toBeLessThan(line.indexOf(GIANT_LEVERS[1]));
      // The addendum's fact: a giant at giant_hp_share falls sooner than the plan's file prints, and under its band where there is one.
      expect(m.value!).toBeLessThan(p.value!);
      if (band[rider].kind === 'range') expect(inside(m.value!, band[rider])).toBe(false);
    }
    for (const lever of GIANT_LEVERS) expect(data.tables.settings[lever], lever).toBeDefined();
  }, LOOP_MS);

  it('prints the plan\'s reading beside a target row where the two files differ, marked as the plan\'s file', () => {
    const m = modelReading(model, 'bossMiddleS', 'expected', level);
    const p = modelReading(plan, 'bossMiddleS', 'expected', level);
    const row = lines.find((l) => l.startsWith('| Boss kill time, middle boss') && l.includes('| expected |'))!;
    expect(row).toContain(`${m.text} (${m.seeds} seeds, l.${m.line}); the plan's file: ${p.text} (l.${p.line})`);
    // A row the two files agree on names the plan's file nowhere.
    const same = RIDER_NAMES.find((r) => modelReading(model, 'cards', r, level).text === modelReading(plan, 'cards', r, level).text)!;
    expect(lines.find((l) => l.startsWith('| Cards per') && l.includes(`| ${same} |`))!).not.toContain("the plan's file");
  }, LOOP_MS);

  it('prints the attacks avoided by kind beside the model\'s share, the lines by minute, the opening minute, the cap and the events', () => {
    const section = (title: string) => {
      const at = lines.findIndex((l) => l.startsWith(title));
      expect(at, title).toBeGreaterThan(0);
      const end = lines.findIndex((l, i) => i > at && l.startsWith('#'));
      return lines.slice(at, end < 0 ? undefined : end);
    };
    const attacks = section('### Attacks really avoided');
    for (const kind of ['contact', 'tell', 'boss'] as const) {
      const line = attacks.find((l) => l.startsWith(`| none | ${kind} |`))!;
      expect(line.trim().endsWith(`| ${model.dodge.value[kind]} |`)).toBe(true);
    }
    expect(attacks.join('\n')).toContain(`l.${model.dodge.line}`);
    const levels = section('### Rider level by minute');
    expect(levels.find((l) => l.startsWith('| Model'))).toContain(model.levelByMinute!.value.map((v) => show(v)).join(' | '));
    expect(levels.filter((l) => l.startsWith('| Riders,')).length).toBe(RIDER_NAMES.length);
    const ground = section('### Gems lying, the XP in them and the share');
    expect(ground.join('\n')).toContain('`gem_merge_over`');
    expect(ground.filter((l) => l.startsWith('| Riders,')).length).toBe(RIDER_NAMES.length * 4);
    const kills = section('### Kills by minute');
    expect(kills.find((l) => l.startsWith('| Model'))).toContain(model.killsByMinute!.value.map((v) => show(v)).join(' | '));
    const opening = section('### Bodies alive in the opening minute');
    const o = model.opening!.value;
    expect(opening.find((l) => l.startsWith('| Model'))).toContain(o.alive.map((a) => `${a.least} / ${a.median} / ${a.most}`).join(' | '));
    const cap = section('### The highest count of bodies alive');
    expect(cap.find((l) => l.startsWith('| none |'))).toContain(`| ${data.number('cap_computer')} | ${data.number('cap_event_computer')} |`);
    // Both counts stand in the line, every body alive and the director's (the manager's BUILD-41B, 2 (b)).
    const mine = input().runs.find((r) => r.rider === 'none' && !r.modelWay)!.records;
    const most = Math.max(...mine.map((r) => r.maxAlive));
    const laid = Math.max(...mine.map((r) => r.maxLaid));
    expect(cap.find((l) => l.startsWith('| none |'))).toContain(`| none | ${most} | ${mine.find((r) => r.maxAlive === most)!.seed} | ${laid} | ${mine.find((r) => r.maxLaid === laid)!.seed} |`);
    const events = section('### Events fired');
    for (const name of simIndex.EVENT_TYPES) expect(events.some((l) => l.startsWith(`| ${name} |`)), name).toBe(true);
    expect(events.find((l) => l.startsWith('| runEnded |'))).toContain('| 3 | 3 | 3 |');
  }, LOOP_MS);

  it('judges the director\'s count beside the cap, and prints every body alive beside it unjudged (M6, the manager\'s BUILD-41B, 2 (b))', () => {
    const cap = data.capRow(CAP_ROW);
    const capLineOf = (maxAlive: number, maxLaid: number): string => {
      const made = input();
      const runs = made.runs.map((r) => (r.rider === 'none' && !r.modelWay ? { ...r, records: r.records.map((x, i) => (i === 0 ? { ...x, maxAlive, maxLaid } : x)) } : r));
      const out = printTable({ ...made, runs }, simIndex.EVENT_TYPES).split('\n');
      const at = out.findIndex((l) => l.startsWith('### The highest count of bodies alive'));
      return out.slice(at).find((l) => l.startsWith('| none |'))!;
    };
    // A boss's own bodies over the cap while the director's count holds: within the cap.
    const over = capLineOf(cap.event + 1, cap.ordinary);
    expect(over).toContain(`| ${cap.event + 1} |`);
    expect(over).toContain(`| ${cap.ordinary} |`);
    expect(over.trim().endsWith('| yes, within the ordinary cap |')).toBe(true);
    expect(capLineOf(cap.event + 1, cap.ordinary + 1).trim().endsWith('| within the event cap only |')).toBe(true);
    expect(capLineOf(cap.event + 1, cap.event + 1).trim().endsWith('| NO: over the event cap |')).toBe(true);
  }, LOOP_MS);

  it('prints the rows of the model\'s way apart, under their own heading', () => {
    const at = lines.findIndex((l) => l.startsWith("## Rows of the model's way"));
    expect(at).toBeGreaterThan(lines.findIndex((l) => l.startsWith('## Rows of steering')));
    expect(lines[at]).toContain('RunStart.modelWay');
    const t = targets.find((x) => x.measure === 'clearRate' && x.holds)!;
    expect(lines.slice(at).filter((l) => l.startsWith(`| ${t.name} (l.${t.line}) |`)).length).toBe(1);
    expect(text).toContain('A note.');
    expect(text).toContain(`data ${data.hash}, build abc, cap row ${CAP_ROW}`);
  }, LOOP_MS);
});

describe('the command', () => {
  const api = (make: (start: RunStart, seed: number, capRow: CapRowName, d?: SimData) => DoubleSim): SimApi => ({
    buildData: simIndex.buildData, buildModules: simIndex.buildModules, viewOf: simIndex.viewOf, EVENT_TYPES: simIndex.EVENT_TYPES,
    stubModules: simIndex.stubModules, MODULE_NAMES: simIndex.MODULE_NAMES,
    createSim: (start, seed, capRow, _modules, options) => make(start, seed, capRow, options?.data),
  });
  const io = () => {
    const written = new Map<string, string>();
    const made: CommandIo = { read, write: (file, text) => void written.set(file, text) };
    return { made, written };
  };

  it('reads its words and refuses those it does not know', () => {
    expect(parseArgs(['--level', LEVEL_ID, '--seeds', '20'])).toEqual({ level: LEVEL_ID, seeds: 20, riders: [...RIDER_NAMES], modelWay: false, out: null, check: false });
    expect(parseArgs(['--level', LEVEL_ID, '--rider', 'all', '--model-way', '--out', 'x.md'])).toEqual({ level: LEVEL_ID, seeds: null, riders: ['all'], modelWay: true, out: 'x.md', check: false });
    // With neither a level nor a count it rides what the gate names; --check asks for the committed table's compare.
    expect(parseArgs([])).toEqual({ level: GATE_LEVEL, seeds: GATE_SEEDS, riders: [...RIDER_NAMES], modelWay: false, out: null, check: false });
    expect(parseArgs(['--check'])).toEqual({ level: GATE_LEVEL, seeds: GATE_SEEDS, riders: [...RIDER_NAMES], modelWay: false, out: null, check: true });
    expect(() => parseArgs(['--seeds', '2'])).toThrow(/--level is needed/);
    expect(() => parseArgs(['--level', LEVEL_ID, '--seeds', '0'])).toThrow(/whole number/);
    expect(() => parseArgs(['--level', LEVEL_ID, '--rider', 'some'])).toThrow(/none, expected or all/);
    expect(() => parseArgs(['--level', 'first'])).toThrow(/level id/);
    expect(() => parseArgs(['--level', LEVEL_ID, '--pause'])).toThrow(/no word of this command/);
  }, LOOP_MS);

  it('--unlock puts an item into the pool of every start, and into no start of a ride without the word (the lead, Dec 3, 2026, 4:12 PM MT)', () => {
    // An item of the armoury that a new save's first Ride does not hold: read from the data, not typed.
    const first = riderStart('none', { level: LEVEL_ID, view, modelWay: false, data });
    const items = Object.values(weaponIdsByName(data)).filter((id) => id !== first.loadout.starter && !first.poolUnlocks.includes(id));
    const [item, other] = [items[0]!, items[1]!];
    const gate = parseArgs([]);
    expect(parseArgs(['--unlock', item])).toEqual({ ...gate, unlock: [item] });
    expect(parseArgs(['--unlock', item, '--unlock', other, '--unlock', item]).unlock).toEqual([item, other]);
    // No ride of the gate holds it: the gate's words give no such field, and the word is refused beside --check.
    expect('unlock' in gate).toBe(false);
    expect('unlock' in parseArgs(['--check'])).toBe(false);
    expect(() => parseArgs(['--unlock', item, '--check'])).toThrow(/no ride of the gate/);
    expect(() => parseArgs(['--check', '--unlock', item])).toThrow(/no ride of the gate/);
    expect(() => parseArgs(['--unlock'])).toThrow(/needs a value/);
    expect(() => parseArgs(['--unlock', 'Not An Id'])).toThrow(/the id of an item/);

    const ride = (words: string[]) => {
      const starts: RunStart[] = [];
      const result = runCommand(parseArgs(['--level', LEVEL_ID, '--seeds', '1', ...words]), api((start, seed, capRow, d) => {
        starts.push(start);
        return new DoubleSim(start, seed, capRow, script('clear'), d);
      }), io().made, 'abc');
      return { starts, result };
    };
    const plain = ride([]);
    const unlocked = ride(['--unlock', item]);
    expect(unlocked.result.failures).toEqual([]);
    expect(unlocked.starts.length).toBe(plain.starts.length);
    expect(plain.starts.length).toBeGreaterThan(0);
    // Without the word every start is the rider's own, whole: a new save's first Ride.
    for (const start of plain.starts) expect(RIDER_NAMES.some((rider) => JSON.stringify(start) === JSON.stringify(riderStart(rider, { level: LEVEL_ID, view: start.view, modelWay: false, data })))).toBe(true);
    for (const start of plain.starts) expect(start.poolUnlocks).toEqual(first.poolUnlocks);
    // With it every start holds the item, and differs from the plain start in its pool alone.
    unlocked.starts.forEach((start, i) => {
      expect(start.poolUnlocks).toEqual([...first.poolUnlocks, item]);
      expect({ ...start, poolUnlocks: plain.starts[i]!.poolUnlocks }).toEqual(plain.starts[i]);
    });
    // The table says in its head that it is no ride of the gate; a plain table has no such line.
    expect(unlocked.result.text).toContain(unlockNote([item]));
    expect(unlockNote([item])).toContain(item);
    expect(plain.result.text).not.toContain('NO RIDE OF THE GATE');
    expect(unlockNote(undefined)).toBe('');
    expect(withUnlocks(first, undefined)).toBe(first);
    expect(withUnlocks(withUnlocks(first, [item]), [item]).poolUnlocks).toEqual([...first.poolUnlocks, item]);
    // An id the catalogue's armoury does not hold is refused before a run is played.
    expect(() => ride(['--unlock', 'no_such_item_of_the_armoury'])).toThrow(/no id of the catalogue/);
  }, LOOP_MS);

  it('plays every seed of every rider, writes each replay under out/work/bots/ and the table where asked', () => {
    const { made, written } = io();
    const starts: RunStart[] = [];
    const result = runCommand(parseArgs(['--level', LEVEL_ID, '--seeds', '2', '--out', 'out/work/bots/table.md']), api((start, seed, capRow, d) => {
      starts.push(start);
      return new DoubleSim(start, seed, capRow, script('clear'), d);
    }), made, 'abc');
    const from = readModelSeeds(modelText).value.from;
    expect(result.failures).toEqual([]);
    expect(result.runs).toBe(RIDER_NAMES.length * 2);
    for (const rider of RIDER_NAMES) {
      for (const seed of [from, from + 1]) {
        const file = written.get(replayPath(LEVEL_ID, rider, false, seed))!;
        expect(file, `${rider} ${seed}`).toBeDefined();
        expect(replayPath(LEVEL_ID, rider, false, seed).startsWith(`${REPLAY_FOLDER}/`)).toBe(true);
        const replay = JSON.parse(file) as { seed: number; start: RunStart; end: { route: string } };
        expect(replay.seed).toBe(seed);
        expect(replay.start.modelWay).toBe(false);
        expect(replay.end.route).toBe('clear');
      }
    }
    expect(written.get('out/work/bots/table.md')).toBe(result.text);
    expect(starts.every((s) => s.level === LEVEL_ID && !s.modelWay)).toBe(true);
    // The wide window of config/showcase.json: wider than high, with the area every window shows.
    expect(starts[0]!.view.w).toBeGreaterThan(starts[0]!.view.h);
    expect(starts[0]!.view.w * starts[0]!.view.h).toBeCloseTo(data.number('view_area_L2'));
    // The registry of main holds the real module in every place: the table says so, and says the other when a stub stands in.
    expect(result.text).toContain('every module of src/sim/ is the real one');
    expect(result.text).not.toContain('STAND-IN RULES');
    const stubbed = { ...api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script('clear'), d)), buildModules: simIndex.stubModules };
    expect(runCommand(parseArgs(['--level', LEVEL_ID, '--seeds', '1', '--rider', 'none']), stubbed, io().made, 'abc').text).toContain('STAND-IN RULES');
    // What took health is listed by the minute it landed in.
    expect(result.text).toContain('### What the riders lose health to, minute by minute');
    // A table that counts harm says what its rider is blind to (the lead's ruling of Dec 6, 2026, 3:56 PM MT), and the harm of his steering where the level holds such a fight, as bots/table.ts words it.
    for (const line of harmNotes([{ id: LEVEL_ID, fights: data.level(LEVEL_ID).fights }])) expect(result.text).toContain(line);
    expect(result.text).toContain(BLIND_NOTE);
  }, LOOP_MS);

  it('gives the gate one line for each ride, and compares two tables with the commits apart', () => {
    const args = parseArgs(['--level', LEVEL_ID, '--seeds', '2']);
    const sims = api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script(seed % 2 === 0 ? 'clear' : 'death'), d));
    const first = runCommand(args, sims, io().made, 'abc1234', 'The tree holds main 1e563f6b; the last commit of each module: rider 9d89f6e.');
    expect(first.rides.length).toBe(first.runs);
    expect(first.rides.map((r) => r.rider)).toEqual(RIDER_NAMES.flatMap((r) => [r, r]));
    for (const ride of first.rides) {
      expect(ride.error).toBeNull();
      expect(ride.end).toBe(ride.seed % 2 === 0 ? 'clear' : 'death');
      expect(ride.steps).toBeGreaterThan(0);
    }
    const record = JSON.parse(runRecordOf(first, { commit: 'c', tree: 't', dataHash: data.hash, table: tablePath(LEVEL_ID) })) as { commit: string; tree: string; dataHash: string; rides: unknown[]; table: string };
    expect(record).toEqual({ commit: 'c', tree: 't', dataHash: data.hash, rides: first.rides, table: tablePath(LEVEL_ID) });
    expect(runRecordPath(LEVEL_ID)).toBe(`${REPLAY_FOLDER}/${LEVEL_ID}/run.json`);
    // The same rides on another commit: equal, commits apart. The data set's hash is no commit and stays.
    const second = runCommand(args, sims, io().made, 'def5678', 'The tree holds main 616a045b; the last commit of each module: rider 0a1b2c3.');
    expect(second.text).not.toBe(first.text);
    expect(tableDifference(second.text, first.text)).toBeNull();
    expect(comparable(first.text).join('\n')).toContain(data.hash);
    // Another reading is a difference, and it is named by its line.
    const other = runCommand(args, api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script('clear'), d)), io().made, 'abc1234');
    const diff = tableDifference(other.text, first.text);
    expect(diff).not.toBeNull();
    expect(diff!.made).not.toBe(diff!.committed);
    // A ride that ends in an error is in the list with its error.
    const broken = runCommand(parseArgs(['--level', LEVEL_ID, '--seeds', '1', '--rider', 'none']), api(() => {
      throw new Error('a made-up fault');
    }), io().made);
    expect(broken.rides).toEqual([{ rider: 'none', seed: broken.rides[0]!.seed, end: null, steps: 0, hash: '', error: 'a made-up fault' }]);
  }, LOOP_MS);

  it('starts every rider from the app\'s whole view of the window, prints the plan\'s share beside the app\'s, and refuses a strip without the view', () => {
    const feel = readTopHudShare(read(FEEL_FILE), SHOWCASE.width / SHOWCASE.height);
    const starts: RunStart[] = [];
    const sims = api((start, seed, capRow, d) => {
      starts.push(start);
      return new DoubleSim(start, seed, capRow, script('clear'), d);
    });
    const args = parseArgs(['--level', LEVEL_ID, '--seeds', '1', '--rider', 'none']);
    // The start holds the app's view of the window under the level's first bar, and the head says where the strip is from.
    const given = runCommandOf(args, sims, io().made, '', '', { ...strip, from: 'a test of the strip' });
    expect(starts[0]!.view).toEqual(barViewOf(strip.bar, data, LEVEL_ID, (kind) => strip.viewOf(WINDOW_NAME, SHOWCASE, data, kind)).start);
    expect(given.text).toContain('a test of the strip');
    expect(given.text).toContain(`the plan's share is ${show(feel.value * 100, '%')}`);
    expect(given.text).toContain(`l.${feel.line}`);
    // A strip of the share alone, which before fell without a word to the ground under the share, is refused; so is none.
    const before = starts.length;
    expect(() => runCommandOf(args, sims, io().made, '', '', { shareOf: strip.shareOf, from: 'a bare strip' } as HudStrip)).toThrow(NO_APP_VIEW);
    expect(() => runCommandOf(args, sims, io().made, '', '', undefined as unknown as HudStrip)).toThrow(NO_APP_VIEW);
    expect(starts.length).toBe(before);
  }, LOOP_MS);

  it('plays the model\'s seed count when none is asked, and the model\'s way only when asked, named in the replay', () => {
    const { made, written } = io();
    const short = script('clear', { ticks: 2 });
    const result = runCommand(parseArgs(['--level', LEVEL_ID, '--rider', 'none', '--model-way']), api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, short, d)), made);
    const seeds = readModelSeeds(modelText).value;
    expect(result.runs).toBe(2 * seeds.seeds);
    const file = JSON.parse(written.get(replayPath(LEVEL_ID, 'none', true, seeds.from))!) as { start: RunStart };
    expect(file.start.modelWay).toBe(true);
    expect(result.text).toContain("## Rows of the model's way");
  }, LOOP_MS);

  it('--seed-from rides each rider\'s seeds from the one named in place of the model\'s first, and the table\'s head says them (row O2938)', () => {
    const from = readModelSeeds(modelText).value.from;
    // A first seed past every seed the gate rides.
    const other = from + GATE_SEEDS;
    expect(parseArgs(['--level', LEVEL_ID, '--seeds', '2', '--seed-from', String(other)])).toEqual({ level: LEVEL_ID, seeds: 2, riders: [...RIDER_NAMES], modelWay: false, out: null, check: false, seedFrom: other });
    expect(parseArgs(['--level', LEVEL_ID, '--seed-from', String(from)]).seedFrom).toBe(from);
    // Absent unless asked: the words of every ride before it read as they did.
    expect('seedFrom' in parseArgs(['--level', LEVEL_ID, '--seeds', '2'])).toBe(false);
    expect('seedFrom' in parseArgs([])).toBe(false);
    for (const bad of ['x', `-${other}`, `${other}.5`, `0${other}`]) expect(() => parseArgs(['--level', LEVEL_ID, '--seed-from', bad]), bad).toThrow(/--seed-from takes a whole number/);
    expect(() => parseArgs(['--level', LEVEL_ID, '--seed-from'])).toThrow(/needs a value/);
    // It names no level of its own, and it is no ride of a committed table.
    expect(() => parseArgs(['--seed-from', String(other)])).toThrow(/--level is needed/);
    expect(() => parseArgs(['--level', LEVEL_ID, '--seed-from', String(other), '--check'])).toThrow(/does not go with --check/);

    const ridden = (words: string[]) => {
      const { made, written } = io();
      const seen: number[] = [];
      const result = runCommand(parseArgs(words), api((start, seed, capRow, d) => {
        seen.push(seed);
        return new DoubleSim(start, seed, capRow, script('clear'), d);
      }), made, 'abc');
      return { result, written, seen };
    };
    const base = ['--level', LEVEL_ID, '--seeds', '2', '--rider', 'none'];
    const moved = ridden([...base, '--seed-from', String(other)]);
    expect(moved.result.failures).toEqual([]);
    expect(moved.seen).toEqual([other, other + 1]);
    expect(moved.result.rides.map((r) => r.seed)).toEqual([other, other + 1]);
    for (const seed of [other, other + 1]) expect((JSON.parse(moved.written.get(replayPath(LEVEL_ID, 'none', false, seed))!) as { seed: number }).seed).toBe(seed);
    expect(moved.written.has(replayPath(LEVEL_ID, 'none', false, from))).toBe(false);
    expect(moved.result.text).toContain(`2 seeds a rider (seeds ${other} to ${other + 1})`);
    // Without the word the rides are of the model's seeds, as before, and the two tables differ in the seeds they name.
    const plain = ridden(base);
    expect(plain.seen).toEqual([from, from + 1]);
    expect(plain.result.text).toContain(`2 seeds a rider (seeds ${from} to ${from + 1})`);
    expect(plain.result.text).not.toContain(`seeds ${other} to`);
    // Named as the model's own first seed, the word moves nothing.
    expect(ridden([...base, '--seed-from', String(from)]).result.text).toBe(plain.result.text);
  }, LOOP_MS);

  it('says of each ride that reached an end its wave clock and the gold it banked, and of a ride that threw neither (row O2964)', () => {
    const sims: DoubleSim[] = [];
    // The made-up run banks gold by its seed (`script`), so the two rides differ in it.
    const result = runCommand(parseArgs(['--level', LEVEL_ID, '--seeds', '2', '--rider', 'none']), api((start, seed, capRow, d) => {
      const made = new DoubleSim(start, seed, capRow, script(seed % 2 === 0 ? 'clear' : 'death'), d);
      sims.push(made);
      return made;
    }), io().made, 'abc');
    expect(result.failures).toEqual([]);
    expect(result.rides.length).toBe(sims.length);
    result.rides.forEach((ride, i) => {
      const state = sims[i]!.state;
      expect(ride.waveS).toBe(state.clock.wave / hz);
      expect(ride.waveS).toBeGreaterThan(0);
      expect(ride.goldBanked).toBe(state.run.end!.bankedGold);
    });
    expect(result.rides[0]!.goldBanked).not.toBe(result.rides[1]!.goldBanked);
    // The record the gate reads carries them, a ride a line as before.
    const record = JSON.parse(runRecordOf(result, { commit: 'c', tree: 't', dataHash: data.hash, table: tablePath(LEVEL_ID) })) as { rides: { waveS?: number; goldBanked?: number }[] };
    expect(record.rides.map((r) => [r.waveS, r.goldBanked])).toEqual(result.rides.map((r) => [r.waveS, r.goldBanked]));
    const broken = runCommand(parseArgs(['--level', LEVEL_ID, '--seeds', '1', '--rider', 'none']), api(() => {
      throw new Error('a made-up fault');
    }), io().made);
    expect('waveS' in broken.rides[0]!).toBe(false);
    expect('goldBanked' in broken.rides[0]!).toBe(false);
  }, LOOP_MS);

  it('fails only when a run did not reach an end without error, and still prints the others', () => {
    const { made } = io();
    const from = readModelSeeds(modelText).value.from;
    const result = runCommand(parseArgs(['--level', LEVEL_ID, '--seeds', '2', '--rider', 'none']), api((start, seed, capRow, d) => {
      if (seed === from + 1) throw new Error('a fault of the rules');
      return new DoubleSim(start, seed, capRow, script('death'), d);
    }), made);
    expect(result.failures.length).toBe(1);
    expect(result.failures[0]).toContain(`seed ${from + 1}: a fault of the rules`);
    expect(result.text).toContain('did not reach an end without error (1 of 2)');
    // A defeat is an end: a row that reads not met is no failure.
    expect(result.text).toContain('| not met |');
  }, LOOP_MS);

  it('says so when the loop is not there', () => {
    const { made } = io();
    expect(() => runCommand(parseArgs(['--level', LEVEL_ID]), { ...api(() => { throw new Error('unused'); }), createSim: undefined }, made)).toThrow(/no createSim/);
  }, LOOP_MS);

  it('plays a run through the real loop on the modules of this build, to an end, and its replay is equal', () => {
    const { made, written } = io();
    const result = runCommand(parseArgs(['--level', LEVEL_ID, '--seeds', '1', '--rider', 'all']), simIndex, made);
    expect(result.failures).toEqual([]);
    const from = readModelSeeds(modelText).value.from;
    const replay = JSON.parse(written.get(replayPath(LEVEL_ID, 'all', false, from))!) as { end: { route: string } | null; start: RunStart };
    expect(replay.end).not.toBeNull();
    expect(replay.start.purchases.revive).toBe(true);
    expect(result.text).toMatch(/all, seed \d+: equal at \d+ of \d+ checkpoints and at the end/);
  }, LOOP_MS);
});
