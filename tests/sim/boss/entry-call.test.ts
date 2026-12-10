// THE FRAME CALLS A ROLE'S `entry` ON EVERY TICK OF THE ENTRY (asked by the roles' builder, Dec 4, 2026, 11:52
// PM MT, agreed by the lead at 11:50 PM MT as the roles' builder states it: "one line before the return:
// role.entry?.(state, ctx, fight, boss), on every tick from the one `begin` was called on"; role.ts, `entry`:
// "a tick of the entry, before the role's loop is played"; game-plan/ENEMIES-bosses.md l.227, "each entry key
// is held `boss_entry_key_s`").
//
// The roles' own tests call `entry` themselves (lands-moments.test.ts). This one holds the frame's half on THE
// REAL LOOP with every real module: the five makers of the roles are wrapped and each role they make keeps
// the tick of every call of its `begin`, `entry` and `move`. The data's first fight of each role in each land
// is played from one tick before its mark, through the warning and the entry to the first ticks of its loop.
//
// HELD, with no count typed:
// - a role with an `entry` is called on it once a tick, on every tick from the one its `begin` was called on
//   to the tick before its first `move`, with the fight and the body `begin` was given, and never after;
// - a role with no `entry` is asked nothing (the word is optional);
// - through the frame a moment of an entry key is said in a fight (the Skylord's, on a tick after `begin`'s).
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { levels } from '../../../src/data/index';
import { AwayRider } from '../integration/bed';

/**
 * The test's own choices, no numbers of the game: the ticks of a role's loop played after its entry, and the
 * time limit in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the test's own;
 * the real loop).
 */
const LOOP_TICKS = 30;
/** The seconds of a fight within which its entry must have ended: a length of the test, far over any kit's entry. */
const ENTRY_WITHIN_S = 30;
const PLAY_MS = 600_000;

type Call = { word: 'begin' | 'entry' | 'move'; tick: number; fight: unknown; body: unknown };

const kept = vi.hoisted(() => {
  const calls: { role: string; word: 'begin' | 'entry' | 'move'; tick: number; fight: unknown; body: unknown }[] = [];
  /** The roles made, by their maker's name, and whether each has an `entry` of its own. */
  const made = new Map<string, { entry: boolean }>();
  const keeping = <M extends Record<string, unknown>>(original: M, maker: string): M => {
    const make = original[maker] as (...given: unknown[]) => Record<string, unknown>;
    return {
      ...original,
      [maker]: (...given: unknown[]) => {
        const role = make(...given);
        made.set(maker, { entry: typeof role['entry'] === 'function' });
        for (const word of ['begin', 'entry', 'move'] as const) {
          const was = role[word];
          if (typeof was !== 'function') continue;
          role[word] = (...args: unknown[]): unknown => {
            calls.push({ role: maker, word, tick: (args[0] as { clock: { tick: number } }).clock.tick, fight: args[2], body: args[3] });
            return (was as (...a: unknown[]) => unknown).apply(role, args);
          };
        }
        return role;
      },
    };
  };
  return { calls, made, keeping };
});

vi.mock('../../../src/sim/boss/skylord', async (original) => kept.keeping(await original<Record<string, unknown>>(), 'skylord'));
vi.mock('../../../src/sim/boss/warlord', async (original) => kept.keeping(await original<Record<string, unknown>>(), 'warlord'));
vi.mock('../../../src/sim/boss/runner', async (original) => kept.keeping(await original<Record<string, unknown>>(), 'runner'));
vi.mock('../../../src/sim/boss/marksman', async (original) => kept.keeping(await original<Record<string, unknown>>(), 'marksman'));
vi.mock('../../../src/sim/boss/bombardier', async (original) => kept.keeping(await original<Record<string, unknown>>(), 'bombardier'));

const data = buildData();

/**
 * The data's first fight of each role in each land, for the roles a maker made (the frame made its table at
 * its import; the Breaker's kit is the frame's own, no role of role.ts, and has no `entry` to be asked).
 */
interface Row { id: LevelId; land: number; fight: number; role: string; name: string }
const ROWS: Row[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    lv.fights.forEach((f, fight) => {
      const role = f.lord === true || f.giantOf !== undefined ? '' : f.role ?? '';
      if (!kept.made.has(role.toLowerCase()) || ROWS.some((r) => r.land === land.number && r.role === role)) return;
      ROWS.push({ id: `LA${land.number}.${lv.level}` as LevelId, land: land.number, fight, role, name: f.cardName ?? f.who });
    });
  }
}

/** One fight on the real loop: through the warning and the entry to LOOP_TICKS of its loop. Its calls, and the moments said tick by tick. */
function play(row: Row): { calls: Call[]; said: { tick: number; moment: string }[]; offClock: number[] } {
  const level = data.level(row.id);
  const sim = createSim({ ...firstRideStart(data), level: row.id, firstRun: false }, 1, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < row.fight);
  state.clock.wave = sim.ctx.ticks(level.fights[row.fight]!.atS) - 1;
  const rider = new AwayRider(1, 'far');
  kept.calls.length = 0;
  const said: { tick: number; moment: string }[] = [];
  const seen = new Set<unknown>();
  const offClock: number[] = [];
  const cap = 4 * sim.ctx.ticks(data.number('boss_warning_s')) + sim.ctx.ticks(ENTRY_WITHIN_S) + LOOP_TICKS;
  for (let i = 0; i < cap; i += 1) {
    state.rider.hp = state.rider.maxHp;
    const stepped = sim.step(rider.inputs(state));
    // The tick a module reads while the step is played is the one the state holds after it (TICK_AFTER, held below).
    for (const e of stepped.events) if (e.type === 'bossBeat') said.push({ tick: state.clock.tick, moment: e.moment });
    const last = kept.calls[kept.calls.length - 1];
    if (last !== undefined && !seen.has(last)) {
      seen.add(last);
      if (last.tick !== state.clock.tick) offClock.push(last.tick - state.clock.tick);
    }
    if (kept.calls.filter((c) => c.word === 'move').length >= LOOP_TICKS) break;
  }
  return { calls: kept.calls.map((c) => ({ word: c.word, tick: c.tick, fight: c.fight, body: c.body })), said, offClock };
}

describe('the frame calls a role\'s `entry` on every tick of the entry (role.ts; ENEMIES-bosses.md l.227)', () => {
  it('the data\'s first fight of each role in each land, on the real loop: `entry` once a tick from the tick of `begin` to the tick before the first `move`, never after; a role with none is asked nothing', () => {
    expect(ROWS.length).toBeGreaterThan(0);
    expect([...new Set(ROWS.map((r) => r.role.toLowerCase()))].sort(), 'every role a maker made has a fight in the data').toEqual([...kept.made.keys()].sort());
    const asked: string[] = [];
    const wrong: string[] = [];
    const saidInEntry: string[] = [];
    for (const row of ROWS) {
      const where = `${row.id} ${row.name} (${row.role})`;
      const got = play(row);
      const maker = row.role.toLowerCase();
      const has = kept.made.get(maker)?.entry === true;
      const begins = got.calls.filter((c) => c.word === 'begin');
      const moves = got.calls.filter((c) => c.word === 'move');
      const entries = got.calls.filter((c) => c.word === 'entry');
      expect(begins.length, `${where}: the fight begins once`).toBe([row].length);
      expect(moves.length, `${where}: the loop is reached`).toBeGreaterThan(0);
      expect(got.offClock, `${where}: a call's tick is the one the state holds after its step`).toEqual([]);
      const from = begins[0]!.tick;
      const to = moves[0]!.tick;
      expect(to, `${where}: the entry has a length`).toBeGreaterThan(from);
      if (!has) {
        if (entries.length > 0) wrong.push(`${where}: ${entries.length} calls of an entry it has not`);
        continue;
      }
      asked.push(where);
      const want: number[] = [];
      for (let t = from; t < to; t += 1) want.push(t);
      const ticks = entries.map((c) => c.tick);
      if (ticks.join() !== want.join()) wrong.push(`${where}: \`entry\` on ${ticks.length} ticks (${ticks[0] ?? 'none'} to ${ticks[ticks.length - 1] ?? 'none'}), not on each of the ${want.length} from ${from} to ${to - 1}`);
      if (entries.some((c) => c.fight !== begins[0]!.fight || c.body !== begins[0]!.body)) wrong.push(`${where}: \`entry\` with another fight or body than \`begin\``);
      const inEntry = got.said.filter((s) => s.tick > from && s.tick < to);
      if (inEntry.length > 0) saidInEntry.push(`${where}: ${inEntry.map((s) => `${s.moment} on tick ${s.tick - from} of ${to - from}`).join(', ')}`);
      console.log(`ENTRY CALL: ${where}: begin on tick ${from}, the first move on ${to}; \`entry\` on ${ticks.length} ticks; moments said inside the entry after its first tick: ${inEntry.length === 0 ? 'none' : inEntry.map((s) => `${s.moment} on tick ${s.tick - from}`).join(', ')}`);
    }
    console.log(`ENTRY CALL: ${ROWS.length} fights played (one a role a land); of a role with an \`entry\`: ${asked.length}; wrong: ${wrong.length}; with a moment said inside the entry: ${saidInEntry.length}`);
    expect(asked.length, 'a role of role.ts has an `entry`').toBeGreaterThan(0);
    expect(wrong).toEqual([]);
    expect(saidInEntry.length, 'through the frame a moment of an entry key is said in a fight').toBeGreaterThan(0);
  }, PLAY_MS);
});
