// The Sprint bodies of the lands after the first (game-plan/ENEMIES-rosters.md, the line Stats of a body:
// "Run speed (Sprint bursts when chased)"; game-plan/ENEMIES-behaviours.md l.488, "Once within 1.20 L of the
// rider, can Sprint for `plunderer_burst_s`, then Run for at least `plunderer_burst_rest_s` before bursting
// again"; l.492, the kick comes of no body "already in a Sprint burst"; l.500, the tougher tier shortens the
// rest; BALANCE-build.md l.94, LR80: a frozen body's clocks stand with it). tests/sim/enemies/plunderer.test.ts
// asks all of this of the first land's body alone; this file asks it of every other body of the rosters that
// says Sprint, land by land, each found by the roster's own note and none by a typed name.
//
// PICK (the lead's row of Dec 6, 2026, 8:25 AM MT, "the Sprint bodies of lands 2 to 8", names no clause; the
// rosters' Stats lines, game-plan/ENEMIES-rosters.md l.115, l.227, l.339, l.789, are the only bodies that say
// Sprint): the row is read as the burst's rules of plunderer.test.ts held on the bodies of the later lands. To
// undo, drop this file: no file of src moves with it.
//
// Not about the view: every bed is laid at the view of 1 by name. The burst's reach is a length in L and the
// hand reads no view for it; the camera's edge has its own test at every view in plunderer.test.ts.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { keysOf } from '../../../src/sim/enemies/hand';
import { burstOf, playOf, plunderer } from '../../../src/sim/enemies/plunderer';
import { markTougher, num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeHandBed } from './handbed';
import type { HandBed } from './handbed';
import { VIEW_OF_ONE, makeBed } from './driver';

const KICK = 'Back Kick, Plunderer';
/** The limit of each test of this file: a ride of the real module is in it. */
const FILE_MS = RIDE_LIMIT_MS;

interface Row { land: string; name: string; size: number; role: string; firstMet: number }

const probe = makeHandBed([plunderer], undefined, VIEW_OF_ONE);
const lands = probe.data.tables.rosters;
/** Every body of the rosters whose speed says Sprint, by the note of its Stats line. */
const all: Row[] = lands.flatMap((land) => land.bodies
  .filter((b) => /Sprint/.test(b.fields['Stats']?.classes?.['speed']?.note ?? ''))
  .map((b) => ({
    land: land.code, name: b.name, size: b.fields['Size']?.times ?? Number.NaN,
    role: b.fields['Behaviour']?.raw ?? '', firstMet: b.fields['First met']?.level ?? Number.NaN,
  })));
/** The first land is plunderer.test.ts's: the lands after it are this file's. */
const firstLand = lands.reduce((a, b) => (a.number <= b.number ? a : b)).code;
const later = all.filter((row) => row.land !== firstLand);
const bare = lands.filter((land) => land.code !== firstLand && !later.some((row) => row.land === land.code)).map((land) => land.code);

/** The body at the view's centre, the rider `back` L behind it on the x axis (it flees to the right). */
function bedWith(row: Row, back: number, level?: number): { bed: HandBed; e: Enemy; trail: () => void } {
  const bed = makeHandBed([plunderer], undefined, VIEW_OF_ONE);
  if (level !== undefined) bed.state.meta.level = { ...bed.state.meta.level, level };
  bed.rider({ x: 0 - back, y: 0 });
  const e = bed.put(row.land, row.name, 'regular', { x: 0, y: 0 });
  return { bed, e, trail: () => bed.rider({ x: e.pos.x - back, y: e.pos.y }) };
}

describe('the Sprint bodies of the lands after the first, as the rosters name them', () => {
  it('are asked land by land: each is a Plunderer, each land holds at most one, and the lands with none are said', () => {
    console.log(`SPRINT BODIES: of ${lands.length} lands, after ${firstLand}: ${later.map((r) => `${r.land} ${r.name} (${r.size}x, first met level ${r.firstMet})`).join('; ')}; none in ${bare.join(', ') || 'no land'}`);
    expect(all.some((row) => row.land === firstLand)).toBe(true);
    expect(later.length).toBeGreaterThan(0);
    for (const row of later) {
      // The burst is the Plunderer's hand and no other's (l.488): a body of another role that said Sprint
      // would have no hand to give it one.
      expect(row.role, `${row.land} ${row.name}`).toBe('Plunderer');
      expect(later.filter((o) => o.land === row.land)).toHaveLength(1);
      expect(Number.isFinite(row.size) && Number.isFinite(row.firstMet)).toBe(true);
    }
    // And the other way: no Plunderer of a later land runs without the word.
    for (const land of lands) {
      for (const b of land.bodies) {
        if (land.code !== firstLand && b.fields['Behaviour']?.raw === 'Plunderer') expect(later.some((row) => row.land === land.code && row.name === b.name), `${land.code} ${b.name}`).toBe(true);
      }
    }
    expect(later.length + bare.length).toBe(lands.length - 1);
  });
});

describe.each(later)('the Sprint body of $land, $name ($size x)', (row) => {
  const half = (): number => num(KICK, 'range_L') / 2;

  it('sprints faster than it runs, whatever its size', { timeout: FILE_MS }, () => {
    const { bed, e } = bedWith(row, half());
    const sprint = bed.host.stride(e, 'Sprint');
    const run = bed.host.stride(e, 'Run');
    expect(run).toBeGreaterThan(0);
    expect(sprint).toBeGreaterThan(run);
    // The gait is the class's own, not the size's: the first land's body strides the same.
    const firstRow = all.find((o) => o.land === firstLand)!;
    const other = bedWith(firstRow, half());
    expect(sprint).toBe(other.bed.host.stride(other.e, 'Sprint'));
    expect(run).toBe(other.bed.host.stride(other.e, 'Run'));
  });

  it('bursts before it kicks where the data names a burst, kicks in its rest, only runs to the rest\'s end and bursts again on the tick it is over; kicks at once where it names none', { timeout: FILE_MS }, () => {
    const { bed, e, trail } = bedWith(row, half());
    const { state, ctx } = bed;
    const burst = burstOf(state, ctx);
    const first = state.clock.tick + 1;
    if (burst) {
      expect(num(KICK, 'range_L')).toBeLessThanOrEqual(burst.within_L);
      const sprint = bed.host.stride(e, 'Sprint');
      let x = e.pos.x;
      bed.step(ctx.ticks(burst.burst_s), () => {
        expect(keysOf(e).st).toBe('move');
        expect(e.pos.x - x).toBeCloseTo(sprint);
        x = e.pos.x;
        trail();
      });
      expect(playOf(e).restUntil).toBe(first + ctx.ticks(burst.burst_s) + ctx.ticks(burst.rest_s));
    }
    // The first tick of a Run with the rider trailing in range: the warning.
    bed.step();
    expect(keysOf(e).st).toBe('tell');
    if (!burst) return;
    bed.step(ctx.ticks(num(KICK, 'tell_s')) + ctx.ticks(num(KICK, 'strike_s')) + ctx.ticks(num(KICK, 'recovery_s')));
    expect(keysOf(e).st).toBe('move');
    expect(state.clock.tick).toBeLessThan(playOf(e).restUntil);
    const run = bed.host.stride(e, 'Run');
    let x = e.pos.x;
    trail();
    bed.step(playOf(e).restUntil - 1 - state.clock.tick, () => {
      expect(e.pos.x - x).toBeCloseTo(run);
      x = e.pos.x;
      trail();
    });
    bed.step();
    expect(e.pos.x - x).toBeCloseTo(bed.host.stride(e, 'Sprint'));
    expect(keysOf(e).st).toBe('move');
  });

  it('starts no burst for a rider beyond the burst\'s reach, and starts it on the tick he is within it', { timeout: FILE_MS }, () => {
    const made = bedWith(row, 0);
    const burst = burstOf(made.bed.state, made.bed.ctx);
    if (!burst) return;
    // Twice the reach behind: a second of the clock at a Run and no more, the rider keeping his distance.
    const { bed, e } = bedWith(row, burst.within_L + burst.within_L);
    const run = bed.host.stride(e, 'Run');
    let x = e.pos.x;
    bed.step(bed.data.stepHz, () => {
      expect(e.pos.x - x).toBeCloseTo(run);
      x = e.pos.x;
      bed.rider({ x: e.pos.x - (burst.within_L + burst.within_L), y: e.pos.y });
    });
    expect(playOf(e).burstUntil).toBeLessThanOrEqual(0);
    // He closes to half the reach: the next tick is a Sprint's stride.
    bed.rider({ x: e.pos.x - burst.within_L / 2, y: e.pos.y });
    bed.step();
    expect(e.pos.x - x).toBeCloseTo(bed.host.stride(e, 'Sprint'));
    // The burst's clock is laid from the tick it starts on (plunderer.ts gaitAt).
    expect(playOf(e).burstUntil).toBe(bed.state.clock.tick + bed.ctx.ticks(burst.burst_s));
  });

  // The tier is a word of the body (the director's, by its clock: src/sim/director/tier.ts), no number of the
  // level: under the tier's first level, on it and on the level that first meets the body alike.
  it('a tougher body rests the tougher tier\'s shorter rest and a plain one the data\'s own, whatever the level\'s number', { timeout: FILE_MS }, () => {
    const tier = probe.data.number('tier2_from_level');
    for (const level of [row.firstMet, tier - 1, tier]) {
      const { bed, e } = bedWith(row, half(), level);
      const plain = burstOf(bed.state, bed.ctx, e);
      if (!plain) return;
      const settings = bed.data.tables.settings as Record<string, { value: unknown } | undefined>;
      expect(plain.rest_s, `plain on level ${level}`).toBe(settings['plunderer_burst_rest_s']?.value);
      markTougher(e);
      expect(burstOf(bed.state, bed.ctx, e)!.rest_s, `tougher on level ${level}`).toBe(num(KICK, 'tougher_burstRest_s'));
    }
    expect(num(KICK, 'tougher_burstRest_s')).toBeLessThan((probe.data.tables.settings as Record<string, { value: number }>)['plunderer_burst_rest_s']!.value);
  });

  for (const stage of ['burst', 'rest'] as const) {
    it(`frozen inside its ${stage}, it rides on from the thaw as its never-frozen twin, and its next burst comes no sooner`, { timeout: FILE_MS }, () => {
      const laid = (): { bed: HandBed; e: Enemy; trail: () => void } => {
        const made = bedWith(row, half());
        made.bed.step(0);
        void plunderer.plays(made.e);
        return made;
      };
      const twin = laid();
      const frozen = laid();
      const burst = burstOf(frozen.bed.state, frozen.bed.ctx);
      if (!burst) return;
      const { ctx, data } = frozen.bed;
      const len = { burst: ctx.ticks(burst.burst_s), rest: ctx.ticks(burst.rest_s) };
      for (const made of [twin, frozen]) {
        const burstUntil = made.bed.state.clock.tick + (stage === 'burst' ? len.burst : 0);
        made.e.ai['plunderer'] = { seenAt: 0, burstUntil, restUntil: burstUntil + len.rest, kicked: true };
      }
      const held = ctx.ticks(data.number('status_freeze_s'));
      const into = Math.floor(len[stage] / 2);
      expect(into).toBeGreaterThan(0);
      twin.bed.step(into, twin.trail);
      frozen.bed.step(into, frozen.trail);
      expect(frozen.e.pos).toEqual(twin.e.pos);

      const at = { x: frozen.e.pos.x, y: frozen.e.pos.y };
      frozen.e.stunUntil = frozen.bed.state.clock.tick + held + 1;
      frozen.bed.step(held, () => expect(frozen.e.pos).toEqual(at));
      expect(playOf(frozen.e).restUntil).toBe(playOf(twin.e).restUntil + held);
      if (stage === 'burst') expect(playOf(frozen.e).burstUntil).toBe(playOf(twin.e).burstUntil + held);

      const bursts = { twin: -1, frozen: -1 };
      const until = { twin: playOf(twin.e).burstUntil, frozen: playOf(frozen.e).burstUntil };
      const on = len.burst + len.rest + len.burst;
      for (let i = 0; i < on; i++) {
        twin.bed.step(1, twin.trail);
        frozen.bed.step(1, frozen.trail);
        expect(frozen.e.pos, `step ${i} after the thaw`).toEqual(twin.e.pos);
        if (bursts.twin < 0 && playOf(twin.e).burstUntil !== until.twin) bursts.twin = i;
        if (bursts.frozen < 0 && playOf(frozen.e).burstUntil !== until.frozen) bursts.frozen = i;
      }
      expect(bursts.twin).toBeGreaterThanOrEqual(0);
      expect(bursts.frozen).toBe(bursts.twin);
      expect(frozen.bed.state.clock.tick).toBeLessThan(ctx.ticks(data.number('gold_runner_escape_s')));
    });
  }

  it('in the module itself, alone on the field with the rider at its heels: its longest step is a Sprint\'s stride, and it kicks after its first burst and not in it', { timeout: FILE_MS }, () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const { state, ctx, data } = bed;
    const burst = burstOf(state, ctx);
    if (!burst) return;
    const back = half();
    state.rider.pos = { x: 0 - back, y: 0 };
    const e = bed.put(bodyId(data, row.land, row.name), 'regular', { x: 0, y: 0 });
    const dt = 1 / data.stepHz;
    const longest = { burst: 0, after: 0 };
    let last = { x: e.pos.x, y: e.pos.y };
    let tellAt = -1;
    const from = state.clock.tick;
    // The burst, the kick and what is left of the rest: a bound of ticks, the data's own times.
    const ticks = ctx.ticks(burst.burst_s) + ctx.ticks(burst.rest_s);
    const inBurst = ctx.ticks(burst.burst_s);
    bed.step(ticks, () => {
      const step = Math.hypot(e.pos.x - last.x, e.pos.y - last.y);
      last = { x: e.pos.x, y: e.pos.y };
      const i = state.clock.tick - from;
      if (i <= inBurst) longest.burst = Math.max(longest.burst, step); else longest.after = Math.max(longest.after, step);
      if (tellAt < 0 && keysOf(e).st === 'tell') tellAt = i;
      state.rider.pos = { x: e.pos.x - back, y: e.pos.y };
    });
    const speed = (step: number): number => step / dt;
    console.log(`SPRINT BODIES: ${row.land} ${row.name} in the module: longest step of its burst ${speed(longest.burst).toFixed(2)} L/s, after it ${speed(longest.after).toFixed(2)} L/s; the kick's tell on tick ${tellAt} of ${ticks} (the burst ${inBurst})`);
    expect(state.enemies.includes(e)).toBe(true);
    expect(longest.burst).toBeGreaterThan(longest.after);
    expect(tellAt).toBeGreaterThan(inBurst);
  });
});
