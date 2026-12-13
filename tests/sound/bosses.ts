// The fights of the middle bosses (the six roles and the giants; not the lords), each ridden in the real boss
// module and heard by the sound, for tests/sound/owed.test.ts. The fixture is the boss tests' own
// (tests/sim/boss/helpers.ts, bossFixture): the boss module is the real one, the other modules are stubs, and
// the knight is put where the ride's script rides him. A fight is entered by its warning, as step 14 gives it.
//
// No number of the game is typed here. RIDE_S, the chaser's LAG_S and the share of a first blow are the
// script's own, as the seeds and the legs of the integration bed's riders are.
import { levels } from '../../src/data/index';
import type { LevelId, RunStart, SimEvent, Vec } from '../../src/sim/index';
import { bossFixture, hit, rideTo, tick, warn } from '../sim/boss/helpers';
import { start } from '../sim/integration/bed';
import type { BossFixture } from '../sim/boss/helpers';
import { rideBegun } from './read';

/** How long a ride with no blow lasts, in seconds of ticks: the script's own. */
const RIDE_S = 180;
/** The chaser rides where the body was this long ago, in seconds: the script's own. */
const LAG_S = 0.25;
/** The first blow of a ride that kills takes this share of the body's health: the script's own. */
const FIRST_BLOW = 0.5;
/** The sweeper goes from the body out to the ring's edge and back in this long, in seconds: the script's own. */
const SWEEP_S = 40;

/**
 * `standing`: where the fixture puts him. `chasing`: where the body was LAG_S ago (a Runner is reached from
 * behind). `sweeping`: on the line from the body to the ring's middle, at a distance that goes from none to the
 * ring's radius and back, so that a card that asks the knight so far away (a giant's added card) finds him there
 * for a while, whatever its distance is.
 */
export type Rider = 'standing' | 'chasing' | 'sweeping';
export type End = 'long' | 'kill';

export interface BossRow {
  land: number;
  level: LevelId;
  /** The fight's place in its level. */
  fight: number;
  card: string;
  /** One of the six roles, or `giant`. */
  role: string;
  strong: boolean;
}

export interface BossRide extends BossRow {
  /**
   * `acting`: an acted ride (tests/sound/acts.ts), the knight put where its act asks him. `keeping away`: the
   * bed's rider of a ride on the real loop (tests/sound/loop.ts), where `standing` is the rider who steers nowhere.
   */
  rider: Rider | 'acting' | 'keeping away';
  /** The cue an acted ride is for, and the other cues the plan has the same moment ask for. */
  act?: string;
  also?: readonly string[];
  end: End;
  /** The body's data id; '' if it never stood. */
  body: string;
  /** The start the sound remembers the run by: the fixture's own (the first Ride's, at the fight's level). */
  start: RunStart;
  events: SimEvent[];
  /** The ticks ridden with the fight on. */
  fought: number;
  killed: boolean;
}

/** The middle bosses of the data: each card of each land once in its plain form, and once in its stronger form where a level holds it. */
export function middleBosses(): BossRow[] {
  const seen = new Set<string>();
  const out: BossRow[] = [];
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((row, fight) => {
        const f = row as { cardName?: string; lord?: boolean; role?: string; strongerForm: boolean };
        if (f.lord === true || f.cardName === undefined) return;
        const name = `${land.number} ${f.cardName} ${f.strongerForm}`;
        if (seen.has(name)) return;
        seen.add(name);
        out.push({ land: land.number, level: `LA${land.number}.${lv.level}` as LevelId, fight, card: f.cardName, role: f.role ?? 'giant', strong: f.strongerForm });
      });
    }
  }
  return out;
}

/** The half of a sweep: out, then back. */
const HALF = 0.5;

const bossOf = (f: BossFixture) => (f.state.boss ? f.state.enemies.find((e) => e.id === f.state.boss!.enemyId) : undefined);

/**
 * One ride of one fight. `long`: RIDE_S of ticks, or to the fight's own end (a Runner escapes), with no blow.
 * `kill`: to the boss's first opening (or as long), a first blow of FIRST_BLOW of its health, on to the
 * opening's end, then a blow of all its health on every tick until it is dead (or as long again).
 */
export function bossRide(row: BossRow, rider: Rider, end: End): BossRide {
  rideBegun();
  const f = bossFixture({ level: row.level });
  warn(f, row.fight);
  const length = f.ctx.ticks(RIDE_S);
  const lag = Math.max(1, f.ctx.ticks(LAG_S));
  const sweep = Math.max(1, f.ctx.ticks(SWEEP_S));
  let swept = 0;
  const trail: Vec[] = [];
  const out: BossRide = { ...row, rider, end, body: '', start: { ...start, level: row.level }, events: f.ctx.events as SimEvent[], fought: 0, killed: false };
  let seenEvents = 0;
  /** One tick; says whether an opening began or ended on it. */
  const step = (): { opened: boolean; closed: boolean } => {
    const body = bossOf(f);
    if (body) {
      out.body = body.body;
      if (rider === 'chasing') {
        trail.push({ ...body.pos });
        if (trail.length > lag) rideTo(f, trail[trail.length - 1 - lag]!);
      }
      const ring = f.state.boss?.ring;
      if (rider === 'sweeping' && ring) {
        const at = (swept++ % sweep) / sweep;
        const away = ring.r * (at < HALF ? at / HALF : (1 - at) / HALF);
        const dx = ring.x - body.pos.x;
        const dy = ring.y - body.pos.y;
        const far = Math.sqrt(dx * dx + dy * dy);
        rideTo(f, far > 0 ? { x: body.pos.x + (dx / far) * away, y: body.pos.y + (dy / far) * away } : { x: body.pos.x + away, y: body.pos.y });
      }
    }
    tick(f);
    if (f.state.boss?.stage === 'fight') out.fought++;
    const said = { opened: false, closed: false };
    for (; seenEvents < out.events.length; seenEvents++) {
      const e = out.events[seenEvents]!;
      if (e.type === 'bossOpen') said[e.open ? 'opened' : 'closed'] = true;
      if (e.type === 'bossKilled') out.killed = true;
    }
    return said;
  };
  const on = () => f.state.boss !== null && f.state.boss !== undefined && !out.killed;
  if (end === 'long') {
    for (let n = 0; n < length && on(); n++) step();
    return out;
  }
  for (let n = 0; n < length && on(); n++) if (step().opened) break;
  const first = bossOf(f);
  if (on() && first && f.state.boss!.stage === 'fight') hit(f, first.hp * FIRST_BLOW);
  for (let n = 0; n < length && on(); n++) if (step().closed) break;
  for (let n = 0; n < length && on(); n++) {
    const body = bossOf(f);
    if (body && f.state.boss!.stage === 'fight') hit(f, body.hp);
    step();
  }
  return out;
}
