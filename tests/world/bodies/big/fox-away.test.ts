// O1840 of work/OWED.md, read at play on Dec 10, 2026 (land 1, level 6, rider all, seed 20261202, the wide window):
// through the tell and the strike of the Knife Flick the whole Fox Plunder-Rider was laid turned to his aim, the
// boar galloping backward and the fox, painted twisted round in the saddle, throwing away from the knight. The
// scene turns a body to its aim through a wind-up and its strike (src/scenes/level/bodies.ts, TURN_LOCKED_STATES;
// game-plan/ENEMIES-behaviours.md l.618); the card aims this attack BACKWARD (game-plan/boss-cards/
// LA1-borderland-keep.md l.170: "the fox twists round in the saddle", "Three Bolt lines backward"; l.172, the
// stronger form's Cart Fishtail: "Cone behind the cart"). So in those two the body is laid AWAY from its aim.
// Every number here is read by name from the data, from the kit or from the part.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { settingNumber } from '../../../../src/data/index';
import { runnerKit } from '../../../../src/sim/boss/runner';
import { buildData } from '../../../../src/sim/contract/data';
import { FLAG } from '../../../../src/world/index';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { attackOf } from '../../../../src/world/bodies/big/big';
import type { BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { FOX_PART, foxBody } from '../../../../src/world/bodies/big/fox';
import { bigPainter, drawnSide } from '../../../../src/world/bodies/big/painter';
import { landOf } from '../../../../src/world/bodies/big/plan';

const P = FOX_PART;
const body = foxBody();
const clips = body.clips;
const kit = runnerKit(buildData(), landOf(body.id));
const T0 = 1000;
const TURN = 2 * Math.PI;
/** A way down the screen and to the right, an eighth of a turn: the ride leans by it (O2633; the test's own). */
const WAY = TURN / 8;
const dead = settingNumber('enemy_mirror_deadzone_share');
const flick = attackOf(clips, 'R2')!, caltrop = attackOf(clips, 'R1')!, gore = attackOf(clips, 'R3')!;
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, speed: kit.runLs, ...over });
const pose = (m: BigMoment, now: number): BigPose => body.poseAt!(m, now);
const state = (word: string, card: string | undefined, ticks: number): BigMoment => at({ state: word, stateSince: T0, until: T0 + ticks, card });
/** The side the scene turns a body to on the first step of a wind-up (src/scenes/level/bodies.ts, aimSide): the aim's, or 0 inside the dead share. */
const aimed = (angle: number): -1 | 0 | 1 => (Math.abs(Math.cos(angle)) < dead ? 0 : Math.cos(angle) < 0 ? -1 : 1);
/** Aims round the whole turn, none on the dead share's very edge. */
const AIMS = Array.from({ length: 48 }, (_, k) => ((k + 1 / 3) / 48) * TURN - Math.PI);

describe('O1840: the Fox Plunder-Rider is laid away from his aim where the card aims backward', () => {
  it('says so through the tell and the strike of the Knife Flick, and in no other state of his three painted cards', () => {
    for (const [word, clip] of [['tell', flick.tell], ['strike', flick.strike]] as const) {
      const ticks = Math.ceil(clip.ticks);
      for (let now = T0; now < T0 + ticks; now++) for (const hitAt of [undefined, T0]) expect(pose({ ...state(word, 'R2', ticks), hitAt }, now).away, `${word} R2 at ${now}`).toBe(true);
    }
    const plain: [string, string | undefined, number][] = [
      ['recovery', 'R2', Math.ceil(flick.recovery.ticks)],
      ['tell', 'R1', Math.ceil(caltrop.tell.ticks)],
      ['tell', 'R3', Math.ceil(gore.tell.ticks)], ['strike', 'R3', Math.ceil(gore.strike.ticks)], ['recovery', 'R3', Math.ceil(gore.recovery.ticks)],
      ['run', undefined, clips.times.rest], ['start', undefined, clips.times.rest], ['rest', undefined, clips.times.rest], ['spilled', undefined, clips.times.rest],
      ['opening', undefined, clips.times.rest], ['gate', undefined, clips.times.rest], ['gone', undefined, clips.times.rest], ['entry', undefined, clips.times.rest],
    ];
    for (const [word, card, ticks] of plain) for (let now = T0; now < T0 + ticks; now++) expect(pose(state(word, card, ticks), now).away ?? false, `${word} ${card} at ${now}`).toBe(false);
    expect(pose(at({ deadAt: T0 }), T0).away ?? false).toBe(false);
  });

  it('says so in the tell and the strike of the stronger form\'s Cart Fishtail too, whose cone lies behind the cart, and not in its recovery', () => {
    for (const word of ['tell', 'strike']) for (let now = T0; now < T0 + clips.times.rest; now++) expect(pose(state(word, 'R4', clips.times.rest), now).away, `${word} R4 at ${now}`).toBe(true);
    for (let now = T0; now < T0 + clips.times.rest; now++) expect(pose(state('recovery', 'R4', clips.times.rest), now).away ?? false).toBe(false);
  });

  it('reads the side away from an aim that leans to a side, and the item\'s own side inside the dead share of the data', () => {
    expect(dead).toBeGreaterThan(0);
    let leaning = 0, inside = 0;
    for (const angle of AIMS) for (const facing of [1, -1] as const) {
      const side = aimed(angle);
      if (side === 0) inside += 1; else leaning += 1;
      expect(drawnSide({ angle, facing }, true), `aim ${angle}`).toBe(side === 0 ? facing : -side);
      expect(drawnSide({ angle, facing }, false)).toBe(facing);
      expect(drawnSide({ angle, facing }, undefined)).toBe(facing);
    }
    expect(leaning).toBeGreaterThan(0);
    expect(inside).toBeGreaterThan(0);
    // straight up and straight down lean to no side
    for (const angle of [-TURN / 4, TURN / 4]) for (const facing of [1, -1] as const) expect(drawnSide({ angle, facing }, true)).toBe(facing);
  });
});

describe('O1840: the big bodies\' painter lays both of his layers, their edges, their shapes of a hit and the box of a hold on that side', () => {
  const part = JSON.parse(readFileSync(`assets-src/${P}/part.json`, 'utf8')) as { frames: { name: string }[] };
  const held = new Set(part.frames.map((f) => `${P}/${f.name}`));
  held.add(SHADOW_FRAME);
  // a key whose anchor is off its middle, so that a mirrored box and an unmirrored one differ
  const book: FrameBook = (name) => (held.has(name) ? { wL: 1, hL: 2, ax: 0.3, ay: 0.9 } : null);
  // the body's two layers alone: his loose coins behind him are held by fox-coins.test.ts, the side among it
  const paint = bigPainter({ ...body, behind: undefined }, book);
  const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: FLAG.flash, speed: kit.runLs, ...over } as WorldItem);
  interface Call { name: string; x: number; y: number; w: number; rot: number }
  const laid = (it: WorldItem, now: number): Call[] => {
    const calls: Call[] = [];
    const push = (name: string, x: number, y: number, w: number, _h: number, rot: number): void => { calls.push({ name, x, y, w, rot }); };
    paint(it, { now, flashing: 'on', add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: push, shapeOf: push } as unknown as WorldSink);
    return calls;
  };

  it('lays the boar running away from the aim and the fox twisted round to it, as the scene hands the item over in a wind-up and a strike', () => {
    let seen = 0;
    for (const [word, clip] of [['tell', flick.tell], ['strike', flick.strike]] as const) {
      const ticks = Math.ceil(clip.ticks);
      for (const angle of AIMS) for (let now = T0; now < T0 + ticks; now++) {
        // the scene: the aim's side where it leans; inside the dead share the side it had, either one
        // not hit (the walk's lean whole), and hit on this very tick (the code's recoil leans the key back)
        for (const facing of aimed(angle) === 0 ? [1, -1] : [aimed(angle)]) for (const hitAt of [undefined, now]) {
          const want = aimed(angle) === 0 ? facing : -aimed(angle);
          // he rides down the screen, so that the ride leans (O2633: a ride that says no way is upright)
          const p = pose({ ...state(word, 'R2', ticks), hitAt, way: WAY }, now);
          if (hitAt === undefined) expect(p.tilt).not.toBe(0);
          const calls = laid(item({ state: word, stateSince: T0, until: T0 + ticks, card: 'R2', angle, facing, hitAt, moveAngle: WAY }), now);
          // the shadow; the boar, its edge; the fox, his edge; the two shapes of the hit
          expect(calls.map((c) => c.name)).toEqual([SHADOW_FRAME, `${P}/${p.frame}`, `${P}/edge-${p.frame}`, `${P}/${p.over!.frame}`, `${P}/edge-${p.over!.frame}`, `${P}/${p.frame}`, `${P}/${p.over!.frame}`]);
          for (const c of calls.slice(1)) expect(Math.sign(c.w), `${word} aim ${angle} facing ${facing}: ${c.name}`).toBe(want);
          const [, under, , over] = calls;
          // the lean of the gallop is into the way he rides, and the fox hangs on the boar's feet on that side
          expect(under!.rot).toBeCloseTo(p.tilt * want, 12);
          // (the saddle's way down is squashed with the key under it: a hit on a leaning ride lowers both)
          expect(over!.x).toBeCloseTo(3 - p.over!.dy * (1 + p.squash) * Math.sin(p.tilt) * want, 12);
          seen += 1;
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('keeps the item\'s side in the recovery, in the run and in the Caltrop Spill, whatever the aim', () => {
    const others: [string, string | undefined, number][] = [['recovery', 'R2', Math.ceil(flick.recovery.ticks)], ['run', undefined, clips.times.rest], ['tell', 'R1', Math.ceil(caltrop.tell.ticks)], ['rest', undefined, clips.times.rest]];
    for (const [word, card, ticks] of others) for (const angle of AIMS) for (const facing of [1, -1]) {
      const calls = laid(item({ state: word, stateSince: T0, until: T0 + ticks, card, angle, facing, flags: 0 }), T0 + 1);
      expect(calls.length).toBeGreaterThan(1);
      for (const c of calls.slice(1)) expect(Math.sign(c.w), `${word} ${card} aim ${angle}`).toBe(facing);
    }
  });
});
