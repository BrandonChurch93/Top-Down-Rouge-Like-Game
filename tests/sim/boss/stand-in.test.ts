// A kit card in whose place a land's signature plays is still told and struck (index.ts, stoodFor; beats.ts,
// Playing.standIn). The case of the data: the Crag Wyvern Matriarch, the Skylord of land 5, whose
// Interruptible Frost Breath plays in the place of S3 Rookery Call (LA5-frostpeak-pass.md l.106, l.107).
// The plan's lines: sound.json B686 "tell of S3 Rookery Call on every member card", B571 "strike of S3
// Glacial Breath and Call, with the breath, only when the breath is not interrupted: the call that brings up
// to 3 Crag Wyverns".
// Every Skylord of the eight lands, in both forms, with the signatures of roles.ts wired, is ridden through
// two loops: every attack of its kit is told and struck. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { skylordKit, skylordOwn } from '../../../src/sim/boss/skylord';
import { FROST_BREATH, breathOwn } from '../../../src/sim/boss/skylord-la5';
import type { SimEvent } from '../../../src/sim/contract/index';
import { at, bossBody, bossFixture, enter, hit, rideTo, tick } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
type Said = { tick: number; attack: string; beat: Beat['beat']; liveAt: number | undefined; hazard: number };

const LAND = 5;

function fightIn(land: number, strong: boolean): BossFixture {
  const where = fightOf('Skylord', strong, land);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  return f;
}

/** One tick, and what was said in it. */
function step(f: BossFixture, into: Said[]): void {
  const from = f.ctx.events.length;
  tick(f);
  for (const e of f.ctx.events.slice(from)) {
    if (e.type === 'attackBeat') into.push({ tick: f.state.clock.tick, attack: e.attack, beat: e.beat, liveAt: e.liveAt, hazard: e.hazard });
  }
}

/** Ticks, each with what was said in it, until `done` holds after one. */
function run(f: BossFixture, into: Said[], done: () => boolean, what: string): void {
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    step(f, into);
    if (done()) return;
  }
  throw new Error(`never reached: ${what}`);
}

/** The fight ridden through its first two loops (the rider stands where the fixture put him). */
function twoLoops(f: BossFixture): Said[] {
  const said: Said[] = [];
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && skylordOwn(f.state.boss!).loop < [0, 1].length; i++) step(f, said);
  expect(skylordOwn(f.state.boss!).loop, 'two loops were played').toBe([0, 1].length);
  return said;
}

/** The names of the attacks of a Skylord's kit: S4 on the stronger form alone. */
function kitNames(f: BossFixture, land: number, strong: boolean): string[] {
  const kit = skylordKit(f.ctx.data, land);
  return [kit.drop.name, kit.swoop.name, kit.call.name, ...(strong ? [kit.cross.name] : [])];
}

describe('a kit card in whose place a signature plays', () => {
  for (const land of levels) {
    for (const strong of [false, true]) {
      it(`the Skylord of land ${land.number}${strong ? ', stronger form' : ''}: every attack of its kit is told and struck`, () => {
        const f = fightIn(land.number, strong);
        const said = twoLoops(f);
        for (const name of kitNames(f, land.number, strong)) {
          expect(said.filter((s) => s.attack === name && s.beat === 'tell').length, `${name}: told`).toBeGreaterThan(0);
          expect(said.filter((s) => s.attack === name && s.beat === 'strike').length, `${name}: struck`).toBeGreaterThan(0);
        }
      });
    }
  }

  it('the Matriarch: the Call is told with the breath, on its tick and for its tick, and struck on the tick her Fliers come', () => {
    const f = fightIn(LAND, false);
    const call = skylordKit(f.ctx.data, LAND).call.name;
    const said: Said[] = [];
    run(f, said, () => said.some((s) => s.attack === FROST_BREATH && s.beat === 'tell'), 'the breath is told');
    const breath = said.find((s) => s.attack === FROST_BREATH && s.beat === 'tell')!;
    const told = said.filter((s) => s.attack === call && s.beat === 'tell');
    expect(told.map((s) => [s.tick, s.liveAt, s.hazard])).toEqual([[breath.tick, breath.liveAt, -1]]);
    // Not struck while she inhales and breathes; struck on the tick the bodies of the ring grow by her Fliers.
    let bodies = f.state.enemies.length;
    let came = -1;
    run(f, said, () => {
      if (came < 0 && f.state.enemies.length > bodies) came = f.state.clock.tick;
      bodies = f.state.enemies.length;
      return said.some((s) => s.attack === call && s.beat === 'strike');
    }, 'the Call is struck');
    const struck = said.filter((s) => s.attack === call && s.beat === 'strike');
    expect(struck.map((s) => s.tick)).toEqual([came]);
    expect(came).toBeGreaterThanOrEqual(said.find((s) => s.attack === FROST_BREATH && s.beat === 'strike')!.tick);
    expect(told, 'told once').toHaveLength([breath].length);
  });

  it('the Matriarch: a breath cut from her back strikes no Call and brings no Flier (red control of the strike)', () => {
    const f = fightIn(LAND, false);
    const call = skylordKit(f.ctx.data, LAND).call.name;
    const said: Said[] = [];
    run(f, said, () => said.some((s) => s.attack === FROST_BREATH && s.beat === 'tell'), 'the breath is told');
    expect(said.filter((s) => s.attack === call && s.beat === 'tell')).toHaveLength([FROST_BREATH].length);
    const body = bossBody(f);
    const bodies = f.state.enemies.length;
    rideTo(f, at(body.pos, breathOwn(f.state.boss!).dir + Math.PI, body.radius * [body, body].length));
    hit(f, body.maxHp / body.maxHp);
    expect(breathOwn(f.state.boss!).cut, 'the breath was cut').toBe(true);
    // To the next attack's tell: no strike of the Call, no Flier.
    const before = said.length;
    run(f, said, () => said.slice(before).some((s) => s.beat === 'tell'), 'the next attack is told');
    expect(said.filter((s) => s.attack === call && s.beat === 'strike')).toEqual([]);
    expect(f.state.enemies.length).toBe(bodies);
  });
});
