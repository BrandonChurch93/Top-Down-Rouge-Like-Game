// The Quarrelmaster's crank through the rules' whole Crank Wind (the lead's order of Dec 7, 2026, 6:53 AM MT: "the
// handle turns at its fast pace through the WHOLE window the rules give, whatever clip the body is in (the recovery
// or the rest), and falls back to the slow tick only when the window ends; the window read from the rules state, no
// number of your own; red first"; game-plan/boss-cards/LA1-borderland-keep.md l.65, l.50, l.59).
//
// THE RULES ARE PLAYED HERE, not said over: the Marksman's role with the Keep's signature (the fixture of the
// rules' own tests, tests/sim/boss/role-helpers.ts, read and not written) is stepped through a Fan Volley, and on
// every tick the painter is handed what the scene's item says of the body (the bag's word, the tick it began, the
// card, his speed) and the one word more this request asks of the scene: the ticks the rules still count
// (`crankWindOwn(fight).left` where `crankSpins(fight)` is true, absent otherwise). Every number is read: the
// window from the rules' state, the pace from the body's own recovery, the frames from the layers' file.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { settingNumber } from '../../../../src/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { marksman, marksmanOwn } from '../../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../../src/sim/boss/marksman';
import { crankSpins, crankWind, crankWindOwn } from '../../../../src/sim/boss/marksman-la1';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { FLAG } from '../../../../src/world/index';
import { STRONGER_PICTURE, attackOf, bigMomentOf } from '../../../../src/world/bodies/big/big';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import { bowAt, layeredPainter, layeredPoseAt, layersOf, strongerLaid } from '../../../../src/world/bodies/big/layered';
import { QUARRELMASTER_PART, quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { at as placeAt, rideTo, roleFixture, tick, untilPhase } from '../../../sim/boss/role-helpers';
import type { RoleFixture } from '../../../sim/boss/role-helpers';
import { readPng } from '../png';

type F = RoleFixture<MarksmanKit>;
const ROOT = resolve('.');
const P = QUARRELMASTER_PART;
const body = quarrelmasterBody();
const clips = body.clips;
const l = layersOf(P);
const fan = attackOf(clips, 'fan')!;
/** The word the scene's item is asked to carry, as the door reads it (src/world/bodies/big/big.ts, bigMomentOf). */
const WORD = 'spin';

/** The Quarrelmaster of the rules: the Marksman's role with the Keep's signature, the rider kept the length he keeps. */
const quarrel = (): F => roleFixture((frame) => marksman(frame, [crankWind()]), 'Marksman', false, crankWind().land);
function park(f: F): void {
  const mid = f.fight.ring!;
  rideTo(f, placeAt(f.body.pos, Math.atan2(mid.y - f.body.pos.y, mid.x - f.body.pos.x), f.data.number('marksman.keep_L')));
}
/** The ticks the rules still count, as the scene is asked to say them: absent where the crank does not spin. */
const left = (f: F): number | undefined => (crankSpins(f.fight) ? crankWindOwn(f.fight).left : undefined);

interface Row { now: number; phase: string; m: BigMoment; spins: boolean }
/**
 * One Fan Volley's recovery and the rest after it, tick by tick from the recovery's first, for `more` ticks past
 * the window's end: the moment the scene's item says (the phase, its first tick, the card, his speed) with the word.
 */
function windowRows(more: number): { rows: Row[]; whole: number } {
  const f = quarrel();
  park(f);
  untilPhase(f, 'recovery', 'fan');
  const whole = crankWindOwn(f.fight).left;
  const rows: Row[] = [];
  for (let k = 0; k < whole + more; k++) {
    // the words the fight's frame writes on the body's act from the role's bag (src/sim/boss/index.ts, `body.act`), which the scene's item hands on
    const bag = marksmanOwn(f.fight) as unknown as { phase: string; pose?: string; from: number; until: number; card?: string };
    const now = f.state.clock.tick, phase = bag.pose ?? bag.phase;
    expect(typeof bag.from === 'number' && typeof bag.until === 'number' && bag.until > bag.from, `the bag's ticks at ${phase}`).toBe(true);
    const m: BigMoment = { id: f.body.id, open: false, state: phase, stateSince: bag.from, until: bag.until, card: bag.card ?? '', speed: Math.hypot(f.body.vel.x, f.body.vel.y), spin: left(f) };
    // the bag names the Fan Volley's card through its recovery, by a name the body's clips know
    if (phase === 'recovery') expect(fan.names).toContain(m.card);
    rows.push({ now, phase, m, spins: crankSpins(f.fight) });
    park(f);
    tick(f);
  }
  return { rows, whole };
}
/** What he shows at a moment, as the painter asks it. */
const shows = (m: BigMoment, now: number, aim = 0) => body.lay(layeredPoseAt(body, m, now), m, aim, now);
const without = (m: BigMoment): BigMoment => ({ ...m, spin: undefined });
/** The handle's picture of what he shows (the level layer's: the bow is low or level in every moment asked here). */
const handle = (m: BigMoment, now: number): string => { const s = shows(m, now); return bowAt(l, s.bow!.rad, s.bow!.turn, s.bow!.of).frame; };
/** The pace of the handle in a Fan Volley's recovery as the body has turned it till now: turns a tick. */
function fastPace(rows: Row[]): number {
  const [a, b] = rows;
  const pace = shows(without(b!.m), b!.now).bow!.turn - shows(without(a!.m), a!.now).bow!.turn;
  if (!(pace > 0)) throw new Error(`the handle does not turn in the Fan Volley's recovery (${pace} turns a tick)`);
  return pace;
}
const EPS = 1e-9;

describe('the Quarrelmaster\'s crank through the rules\' whole Crank Wind', () => {
  it('reads a window of the rules that is the setting\'s length and runs on from the recovery into the rest', () => {
    const { rows, whole } = windowRows(0);
    expect(whole).toBe(ticksOf(settingNumber('quarrel.crank_wind_s')));
    expect(rows.every((r) => r.spins)).toBe(true);
    const inRecovery = rows.filter((r) => r.phase === 'recovery').length, inRest = rows.filter((r) => r.phase === 'rest').length;
    expect(inRecovery).toBe(fan.recovery.ticks);
    expect(inRest).toBeGreaterThan(0);
    expect(inRecovery + inRest).toBe(whole);
    // the word counts down by one a tick, this one counted
    rows.forEach((r, k) => expect(r.m.spin).toBe(whole - k));
  });

  it('turns the handle at the recovery\'s fast pace on every tick of the window, the recovery and the rest alike', () => {
    const { rows } = windowRows(0), pace = fastPace(rows);
    expect(pace).toBeGreaterThan(0);
    rows.forEach((r, k) => {
      const s = shows(r.m, r.now);
      expect(s.bow, `tick ${k} of the window (${r.phase})`).toBeDefined();
      expect(Math.abs(s.bow!.turn - k * pace), `tick ${k} of the window (${r.phase}): the handle's turn`).toBeLessThan(EPS);
    });
  });

  it('shows every picture of the handle in the rest\'s part of the window, walking or standing, and holds none longer than the pace gives', () => {
    const { rows } = windowRows(0), pace = fastPace(rows), n = l.crankTurn.length;
    const rest = rows.filter((r) => r.phase === 'rest');
    // the rules walk him in this rest (he backs off): the walk's keys with the handle turning
    expect(rest.some((r) => shows(r.m, r.now).body.startsWith('move-'))).toBe(true);
    for (const speed of [undefined, 0]) {
      const seen = rest.map((r) => handle(speed === undefined ? r.m : { ...r.m, speed }, r.now));
      if (speed === 0) expect(rest.every((r) => shows({ ...r.m, speed }, r.now).body.startsWith('rest-'))).toBe(true);
      expect(new Set(seen).size, seen.join(' ')).toBe(new Set(l.crankTurn).size);
      let run = 1, longest = 1;
      for (let k = 1; k < seen.length; k++) { run = seen[k] === seen[k - 1] ? run + 1 : 1; longest = Math.max(longest, run); }
      expect(longest).toBeLessThanOrEqual(Math.ceil(1 / (pace * n)));
    }
  });

  it('falls back to the slow tick, a step a rest key, on the first tick the rules count no more', () => {
    const more = clips.rest.ticks, { rows, whole } = windowRows(more), n = l.crankTurn.length;
    // the rest's ticks after the window (the rest may end before `more` are played: the next tell is no part of this)
    const after = rows.slice(whole).filter((r) => r.phase === 'rest');
    expect(after.length).toBeGreaterThan(0);
    expect(rows[whole]!.phase).toBe('rest');
    for (const r of after) {
      expect(r.spins).toBe(false);
      expect(r.m.spin).toBeUndefined();
      const standing = { ...r.m, speed: 0 }, pose = layeredPoseAt(body, standing, r.now);
      expect(pose.clip).toBe('rest');
      expect(shows(standing, r.now).bow!.turn).toBe(pose.key / n);
      // walking he shows the handle still, as before
      if (shows(r.m, r.now).body.startsWith('move-')) expect(shows(r.m, r.now).bow!.turn).toBe(0);
    }
  });

  it('holds the handle while the rules hold the count (a Freeze: the held ticks are not counted)', () => {
    const { rows } = windowRows(0);
    for (const r of [rows[1]!, rows[rows.length - 2]!]) {
      const here = shows(r.m, r.now).bow!.turn;
      for (const later of [1, 2, clips.rest.ticks]) expect(shows({ ...r.m, held: true }, r.now + later).bow!.turn).toBe(here);
    }
  });

  it('turns it under a flinch and under the stronger form\'s bow too: whatever he shows while the rules count', () => {
    const { rows } = windowRows(0), pace = fastPace(rows);
    rows.forEach((r, k) => {
      const hit = { ...r.m, hitAt: r.now }, s = shows(hit, r.now);
      expect(Math.abs(s.bow!.turn - k * pace), `tick ${k}: hit on this tick`).toBeLessThan(EPS);
      const strong = strongerLaid(shows({ ...r.m, picture: STRONGER_PICTURE }, r.now), l, () => true);
      expect(Math.abs(strong.bow!.turn - k * pace), `tick ${k}: the stronger form`).toBeLessThan(EPS);
    });
  });

  it('shows the game of today where the scene says no word: the same turn through the recovery, the slow tick at rest', () => {
    const { rows } = windowRows(0), n = l.crankTurn.length;
    for (const r of rows) {
      const told = shows(r.m, r.now), untold = shows(without(r.m), r.now);
      if (r.phase === 'recovery') expect(Math.abs(told.bow!.turn - untold.bow!.turn)).toBeLessThan(EPS);
      else expect(Number.isInteger(untold.bow!.turn * n), `${untold.bow!.turn}`).toBe(true);
      expect(untold.body).toBe(told.body);
      expect(untold.bow!.rad).toBe(told.bow!.rad);
    }
  });
});

describe('the door reads the word off the scene\'s item', () => {
  interface Frame { name: string; file: string; anchor?: number[] }
  const part = wholePart(P, ROOT) as { anchor: number[]; size: { px: number; L: number }; frames: Frame[] };
  const PX_L = part.size.px / part.size.L;
  const sizes = new Map<string, [number, number]>();
  const book: FrameBook = (name) => {
    if (name === SHADOW_FRAME) return { wL: 1, hL: 1, ax: 0.5, ay: 0.5 };
    const f = part.frames.find((g) => `${P}/${g.name}` === name);
    if (!f) return null;
    let s = sizes.get(f.file);
    if (!s) { const p = readPng(join(ROOT, 'assets-src', P, f.file)); s = [p.width, p.height]; sizes.set(f.file, s); }
    const a = f.anchor ?? part.anchor;
    return { wL: s[0] / PX_L, hL: s[1] / PX_L, ax: a[0]! / s[0], ay: a[1]! / s[1] };
  };
  const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: 0, speed: 0, ...over } as WorldItem);
  /** The handle's picture the painter lays for an item: the one frame of the level layer among what it lays. */
  function laidHandle(now: number, it: WorldItem): string[] {
    const laid: string[] = [];
    const sink = { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame: string) => { laid.push(frame.slice(P.length + 1)); }, shapeOf: () => undefined } as unknown as WorldSink;
    layeredPainter(body, book)(it, sink);
    return laid.filter((name) => l.crankTurn.includes(name));
  }

  it('takes a whole count above none for the word, and nothing else', () => {
    const { whole } = windowRows(0);
    expect(bigMomentOf(item({ [WORD]: whole }), FLAG.open, FLAG.stunned).spin).toBe(whole);
    for (const none of [undefined, 0, -1, 'spin', Number.NaN, true]) expect(bigMomentOf(item({ [WORD]: none }), FLAG.open, FLAG.stunned).spin).toBeUndefined();
    expect(bigMomentOf(item({}), FLAG.open, FLAG.stunned).spin).toBeUndefined();
  }, 120_000);

  it('reads the count as the contract\'s own word: the door holds no cast of it', () => {
    // the contract holds the word (src/contracts/world.ts, `spin`), so an item that carries it is a WorldItem as it
    // stands, and the door (src/world/bodies/big/big.ts, bigMomentOf) reads `item.spin` with no cast of the name
    const it: WorldItem = { ...item({}), spin: windowRows(0).whole };
    expect(bigMomentOf(it, FLAG.open, FLAG.stunned).spin).toBe(it.spin);
    expect(readFileSync(join(ROOT, 'src/contracts/world.ts'), 'utf8')).toMatch(/readonly spin\?: number \| undefined;/);
    const door = readFileSync(join(ROOT, 'src/world/bodies/big/big.ts'), 'utf8');
    expect(door).not.toMatch(/spin\?: unknown/);
    expect(door).toMatch(/item\.spin/);
  }, 120_000);

  it('lays the handle\'s pictures in their order through the window from the item alone, at rest and walking', () => {
    const { rows } = windowRows(0), pace = fastPace(rows), n = l.crankTurn.length, turns: number[] = [];
    rows.forEach((r, k) => {
      const it = item({ state: r.m.state, stateSince: r.m.stateSince, until: r.m.until, card: r.m.card, speed: r.m.speed, [WORD]: r.m.spin });
      expect(laidHandle(r.now, it), `tick ${k} of the window (${r.phase})`).toEqual([handle(r.m, r.now)]);
      turns.push(shows(r.m, r.now).bow!.turn);
    });
    // and what it lays is the turn of the pace: the last tick of the window stands that many turns on
    expect(Math.abs(turns[turns.length - 1]! - (rows.length - 1) * pace)).toBeLessThan(EPS);
    expect(Math.floor(turns[turns.length - 1]! * n)).toBeGreaterThan(n);
  }, 120_000);
});
