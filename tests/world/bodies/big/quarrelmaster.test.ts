// The Brigand Quarrelmaster, the first body painted in layers (src/world/bodies/big/layered.ts, quarrelmaster.ts):
// what the painter lays and in which order, where the bow points, how it hands over to its second picture, and
// that his clips run on the rules' own times. Every number here is read by name from the data, from the kit,
// from the part or from the layers' file; an angle typed here is an angle of the test's own asking.
import { join, resolve } from 'node:path';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { settingNumber } from '../../../../src/data';
import { buildData } from '../../../../src/sim/contract/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { marksmanKit } from '../../../../src/sim/boss/marksman';
import { FLAG } from '../../../../src/world/index';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { STRONGER_PICTURE, attackOf } from '../../../../src/world/bodies/big/big';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import { BRACE_FRAME, DOWN_FRAME, HOOD_FRAME, aimMarginRad, aimOf, bowAt, layeredPainter, layeredPoseAt, layeredTopL, layersOf, mouthOf, shoulderOf } from '../../../../src/world/bodies/big/layered';
import { bigTimes, codeMotionOfBig, landOf, partKeys } from '../../../../src/world/bodies/big/plan';
import { QUARRELMASTER_PART, quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';
import { BODIES, LINES, WAITING, bigTopL } from '../../../../src/world/bodies/big/index';
import { partTopL } from '../../../../src/world/bodies/big/top';
import { readPng } from '../png';

/** The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT): the runner's, no number of the game. */
const FILE_MS = 120_000;
const ROOT = resolve('.');
const P = QUARRELMASTER_PART;
const body = quarrelmasterBody();
const clips = body.clips;
const l = layersOf(P);
const kit = marksmanKit(buildData(), landOf(body.id));
const margin = aimMarginRad();
const EPS = 1e-9;
const deg = (d: number): number => (d * Math.PI) / 180;

interface Frame { name: string; file: string; anchor?: number[] }
const part = wholePart(P, ROOT) as { anchor: number[]; size: { px: number; L: number }; frames: Frame[] };
const PX_L = part.size.px / part.size.L;
const sizes = new Map<string, [number, number]>();
function sizeOf(f: Frame): [number, number] {
  let s = sizes.get(f.file);
  if (!s) { const p = readPng(join(ROOT, 'assets-src', P, f.file)); s = [p.width, p.height]; sizes.set(f.file, s); }
  return s;
}
/** The frames as a pack would say them: each frame's whole canvas in L and its anchor, its own or the part's. */
const book: FrameBook = (name) => {
  if (name === SHADOW_FRAME) return { wL: 1, hL: 1, ax: 0.5, ay: 0.5 };
  const f = part.frames.find((g) => `${P}/${g.name}` === name);
  if (!f) return null;
  const [w, h] = sizeOf(f), a = f.anchor ?? part.anchor;
  return { wL: w / PX_L, hL: h / PX_L, ax: a[0]! / w, ay: a[1]! / h };
};
const item = (over: Partial<WorldItem> & Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: 0, speed: 0, ...over } as WorldItem);
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; shape?: boolean };
function laidBy(now: number, it: WorldItem): Laid[] {
  const laid: Laid[] = [];
  const sink = {
    now, add: () => { throw new Error('a painted body lays no stand-in shape'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha }); },
    shapeOf: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, shape: true }); },
  } as unknown as WorldSink;
  layeredPainter(body, book)(it, sink);
  return laid;
}
const short = (laid: Laid[]): string[] => laid.map((p) => (p.frame === SHADOW_FRAME ? 'shadow' : p.frame.slice(P.length + 1)));
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, speed: 0, ...over });
/** What he shows at a moment with his aim at `aim`, in the picture's own space. */
const shows = (m: BigMoment, now: number, aim: number) => body.lay(layeredPoseAt(body, m, now), body.momentOf ? body.momentOf(m) : m, aim, now);

/** One whole Fan Volley and the rest round it, tick by tick, as the rules' bag says it: the moment and the tick. */
function fanRun(): { m: BigMoment; now: number }[] {
  const fan = attackOf(clips, 'fan')!, rest = clips.rest.ticks;
  const spans: [string, number][] = [['rest', rest], ['tell', fan.tell.ticks], ['strike', fan.strike.ticks], ['recovery', fan.recovery.ticks], ['rest', rest]];
  const out: { m: BigMoment; now: number }[] = [];
  let from = 0;
  for (const [state, ticks] of spans) {
    for (let now = from; now < from + ticks; now++) out.push({ m: at({ state, stateSince: from, until: from + ticks, card: state === 'rest' ? '' : 'M1' }), now });
    from += ticks;
  }
  return out;
}

describe('the Quarrelmaster\'s clips are timed by the rules\' kit of a Marksman', () => {
  it('reads the body, the radius and the times of the data', () => {
    expect(body.id).toBe('enemy_la1_brigand_quarrelmaster');
    expect(body.part).toBe(P);
    expect(body.radiusL).toBe(kit.bodyR);
    expect(clips.times).toEqual(bigTimes(landOf(body.id)));
    // the entry's four poses, each for boss_entry_key_s, fill the entry the kit gives a Marksman
    expect(clips.entry.ticks).toBe(ticksOf(kit.entryS));
    expect(clips.rest.ticks).toBe(ticksOf(kit.restS));
    expect(clips.flinch.ticks).toBe(ticksOf(settingNumber('boss_flinch_s')));
    expect(clips.deathKeys).toBe(partKeys(P).clips.death);
    expect(clips.openKeys).toBe(partKeys(P).clips.open);
  });

  it('gives each of the four attacks its card\'s own tell, strike and recovery, by the bag\'s word, the card\'s name and its code', () => {
    const cards = [['fan', 'M1', kit.fan, kit.fan.strikeS], ['burst', 'M2', kit.burst, kit.burst.strikeS], ['fallback', 'M3', kit.fallback, kit.fallback.leapS], ['wall', 'M4', kit.wall, kit.wall.strikeS]] as const;
    expect(clips.attacks).toHaveLength(cards.length);
    for (const [word, code, card, strikeS] of cards) {
      for (const name of [word, code, card.name]) expect(attackOf(clips, name)!.prefix, name).toBe(word);
      const a = attackOf(clips, word)!;
      expect(a.tell.ticks, word).toBe(ticksOf(card.tellS));
      expect(a.strike.ticks, word).toBe(Math.max(1, ticksOf(strikeS)));
      expect(a.recovery.ticks, word).toBe(ticksOf(card.recoveryS));
    }
  });
});

describe('the aim in the picture\'s own space', () => {
  it('is the item\'s angle for a body that looks right and its mirror for one that looks left', () => {
    for (const a of [0, deg(30), deg(-30), deg(80), deg(-80)]) {
      expect(aimOf(a, 1, margin)).toBeCloseTo(a, 12);
      // the same way up or down the screen, to his other side
      expect(aimOf(Math.PI - a, -1, margin)).toBeCloseTo(a, 12);
      expect(aimOf(-Math.PI - a, -1, margin)).toBeCloseTo(a, 12);
    }
  });

  it('keeps the facing he had at an aim straight up or down, follows it past by the scene\'s dead zone and stops there', () => {
    expect(margin).toBeCloseTo(Math.asin(settingNumber('facing_flip_deadzone')), 12);
    expect(margin).toBeGreaterThan(0);
    for (const side of [1, -1]) {
      const up = -Math.PI / 2, down = Math.PI / 2;
      expect(aimOf(up, side, margin)).toBeCloseTo(up, 12);
      expect(aimOf(down, side, margin)).toBeCloseTo(down, 12);
      // an aim behind him by less than the margin is followed; one farther behind stops at the margin
      const behind = (by: number): number => (side > 0 ? up - by : -Math.PI - (up - by));
      expect(aimOf(behind(margin / 2), side, margin)).toBeCloseTo(up - margin / 2, 12);
      expect(aimOf(behind(margin * 3), side, margin)).toBeCloseTo(up - margin, 12);
    }
    // straight behind him: stopped at a margin, never turned through his body
    expect(Math.abs(aimOf(Math.PI, 1, margin))).toBeCloseTo(Math.PI / 2 + margin, 12);
  });
});

describe('the bow\'s two pictures and their hand-over', () => {
  it('shows the level layer from straight up to the hand-over and the layer painted for a steep aim past it, down only', () => {
    for (let d = -100; d <= 100; d++) {
      const rad = deg(d), bow = bowAt(l, rad, 0);
      if (rad <= l.handOverRad) {
        expect(bow.frame, `${d}`).toBe(l.crankTurn[0]);
        expect(bow.rot).toBeCloseTo(rad - l.level.paintedRad, 12);
        expect([bow.dx, bow.dy]).toEqual([0, 0]);
      } else {
        expect(bow.frame, `${d}`).toBe(DOWN_FRAME);
        expect(bow.rot).toBeCloseTo(rad - l.down.paintedRad, 12);
      }
    }
  });

  it('turns each picture so that its painted line lies on the aim: the mouth stands where the painted mouth is turned to', () => {
    const along = (m: readonly number[], painted: number, rad: number): number => Math.atan2(m[1]!, m[0]!) - painted + rad;
    for (const d of [-90, -45, 0, 30, 45]) {
      const m = bowAt(l, deg(d), 0).mouth;
      expect(Math.atan2(m[1], m[0])).toBeCloseTo(along(l.level.mouthL, l.level.paintedRad, deg(d)), 9);
      expect(Math.hypot(m[0], m[1])).toBeCloseTo(Math.hypot(l.level.mouthL[0]!, l.level.mouthL[1]!), 9);
    }
  });

  it('lays the down layer with its mouth on the level layer\'s mouth at the hand-over, and eases the move away over the easing\'s width', () => {
    const before = bowAt(l, l.handOverRad, 0), after = bowAt(l, l.handOverRad + EPS, 0);
    expect(before.frame).not.toBe(DOWN_FRAME);
    expect(after.frame).toBe(DOWN_FRAME);
    expect(after.mouth[0]).toBeCloseTo(before.mouth[0], 6);
    expect(after.mouth[1]).toBeCloseTo(before.mouth[1], 6);
    // the move is whole at the hand-over, less at every step, and gone from the easing's end on
    let last = Math.hypot(after.dx, after.dy);
    expect(last).toBeGreaterThan(0);
    for (let k = 1; k <= 10; k++) {
      const b = bowAt(l, l.handOverRad + (l.easeRad * k) / 10, 0), move = Math.hypot(b.dx, b.dy);
      expect(move).toBeLessThan(last);
      last = move;
    }
    expect(last).toBeCloseTo(0, 12);
    const steep = bowAt(l, Math.PI / 2, 0);
    expect(Math.hypot(steep.dx, steep.dy)).toBe(0);
  });

  it('turns the crank through its frames in order, once round a turn, on the level layer and on the layer of a steep aim down by its own frames', () => {
    const n = l.crankTurn.length;
    expect(n).toBeGreaterThan(1);
    for (let k = 0; k < 3 * n; k++) expect(bowAt(l, 0, (k + 1 / 2) / n).frame).toBe(l.crankTurn[k % n]);
    // the down layer's turn (the lead's order of Dec 7, 2026, 6:53 AM MT; crank-down.test.ts): as many frames, its first the layer's own
    const down = l.downTurn!;
    expect(down.length).toBe(n);
    expect(down[0]).toBe(DOWN_FRAME);
    for (let k = 0; k < 3 * n; k++) { const bow = bowAt(l, Math.PI / 2, (k + 1 / 2) / n); expect(bow.frame).toBe(down[k % n]); expect(bow.steep).toBe(true); }
  });

  it('keeps the picture of the locked aim through a kick off it', () => {
    const steep = l.handOverRad + l.kickRad / 2;
    // kicked up, the angle lies on the level layer's side of the hand-over: the picture stays the locked aim's
    expect(steep - l.kickRad).toBeLessThan(l.handOverRad);
    expect(bowAt(l, steep - l.kickRad, 0, steep).frame).toBe(DOWN_FRAME);
    expect(bowAt(l, steep - l.kickRad, 0).frame).not.toBe(DOWN_FRAME);
  });
});

describe('what the Quarrelmaster shows, state by state', () => {
  it('holds the bow low on the level layer at rest and walking, whatever the aim', () => {
    for (const aim of [deg(-90), 0, deg(60), deg(90)]) {
      for (let now = 0; now < clips.rest.ticks; now++) {
        const rest = shows(at({ state: 'rest', stateSince: 0, until: clips.rest.ticks }), now, aim);
        expect(rest.body.startsWith('rest-')).toBe(true);
        expect(rest.bow!.rad).toBe(l.restRad);
        const walk = shows(at({ state: 'rest', stateSince: 0, until: clips.rest.ticks, speed: kit.walkLs }), now, aim);
        expect(walk.body.startsWith('move-'), walk.body).toBe(true);
        expect(walk.bow!.rad).toBe(l.restRad);
      }
    }
    expect(l.restRad).toBeLessThan(l.handOverRad);
  });

  it('swings from rest to the locked aim in the tell\'s first pose, winds the crank once in the second, and holds', () => {
    const fan = attackOf(clips, 'fan')!, T = fan.tell.ticks;
    for (const aim of [deg(-90), deg(-30), 0, deg(40), deg(75)]) {
      const m = at({ state: 'tell', stateSince: 0, until: T, card: 'M1' });
      const first = shows(m, 0, aim);
      expect(first.body).toBe(BRACE_FRAME);
      expect(first.bow!.rad).toBeCloseTo(l.restRad, 9);
      const turns: number[] = [];
      for (let now = 0; now < T; now++) {
        const s = shows(m, now, aim), pose = layeredPoseAt(body, m, now);
        expect(s.body).toBe(BRACE_FRAME);
        if (pose.key >= 1) expect(s.bow!.rad, `${now}`).toBeCloseTo(aim, 9);
        if (pose.key === 1) turns.push(s.bow!.turn);
        if (pose.key >= 2) expect(s.bow!.turn).toBe(0);
      }
      // the second pose turns the crank on, from its first tick to nearly a whole turn at its last
      expect(turns[0]!).toBeLessThan(1 / 4);
      for (let k = 1; k < turns.length; k++) expect(turns[k]!).toBeGreaterThan(turns[k - 1]!);
      expect(turns[turns.length - 1]!).toBeLessThan(1);
      expect(turns[turns.length - 1]!).toBeGreaterThan(1 / 2);
    }
  });

  it('goes through a whole Fan Volley without a pop: the bow turns no farther in a tick than the kick, and the hand-over is crossed once each way', () => {
    for (const aim of [deg(-80), 0, deg(40), deg(60), deg(90)]) {
      let last: number | undefined, changes = 0, lastDown: boolean | undefined, most = 0;
      for (const { m, now } of fanRun()) {
        const s = shows(m, now, aim), bow = s.bow!, down = bowAt(l, bow.rad, bow.turn, bow.of).steep;
        if (last !== undefined) most = Math.max(most, Math.abs(bow.rad - last));
        if (lastDown !== undefined && down !== lastDown) changes++;
        last = bow.rad;
        lastDown = down;
      }
      // the fastest it ever turns is the release, the kick in the strike's first ticks
      expect(most, `aim ${aim}`).toBeLessThanOrEqual(l.kickRad + EPS);
      expect(changes, `aim ${aim}`).toBe(aim > l.handOverRad ? 2 : 0);
    }
  });

  it('kicks the bow up at the release and eases it back in the recovery\'s first pose', () => {
    const fan = attackOf(clips, 'fan')!, S = fan.strike.ticks, R = fan.recovery.ticks;
    const strike = at({ state: 'strike', stateSince: 0, until: S, card: 'M1' }), recovery = at({ state: 'recovery', stateSince: S, until: S + R, card: 'M1' });
    expect(shows(strike, 0, 0).bow!.rad).toBeCloseTo(0, 9);
    const end = shows(strike, S - 1, 0).bow!.rad;
    // up the screen is under 0
    expect(end).toBeLessThan(0);
    expect(end).toBeGreaterThanOrEqual(-l.kickRad - EPS);
    expect(shows(recovery, S, 0).bow!.rad).toBeCloseTo(-l.kickRad, 9);
    expect(shows(recovery, S + R - 1, 0).bow!.rad).toBeGreaterThan(l.restRad - l.kickRad);
    // the crank spins through a Fan Volley's recovery and through no other
    expect(shows(recovery, S + R / 2, 0).bow!.turn).toBeGreaterThan(1);
    const burst = attackOf(clips, 'burst')!;
    expect(shows(at({ state: 'recovery', stateSince: 0, until: burst.recovery.ticks, card: 'M2' }), burst.recovery.ticks / 2, 0).bow!.turn).toBe(0);
  });

  it('kicks once a bolt through a Tracking Burst', () => {
    const gap = ticksOf(kit.burst.gapS), n = kit.burst.count, until = gap * n + ticksOf(kit.burst.strikeS);
    const m = at({ state: 'strike', stateSince: 0, until, card: 'M2' });
    let kicks = 0, was = 0;
    for (let now = 0; now < until; now++) {
      const up = -shows(m, now, 0).bow!.rad;
      if (up > was + EPS && was < l.kickRad / 2) kicks++;
      was = up;
    }
    expect(kicks).toBe(n);
  });

  it('plays the Fall Back on the entry\'s keys with the bow held low', () => {
    const a = attackOf(clips, 'fallback')!;
    const seen = (state: string, ticks: number): string[] => {
      const out: string[] = [];
      for (let now = 0; now < ticks; now++) {
        const s = shows(at({ state, stateSince: 0, until: ticks, card: 'M3' }), now, deg(-40));
        expect(s.bow!.rad).toBe(l.restRad);
        if (out[out.length - 1] !== s.body) out.push(s.body);
      }
      return out;
    };
    expect(seen('tell', a.tell.ticks)).toEqual([BRACE_FRAME, 'entry-2']);
    expect(seen('strike', a.strike.ticks)).toEqual(['entry-1']);
    expect(seen('recovery', a.recovery.ticks)).toEqual(['entry-2', 'entry-3', BRACE_FRAME]);
  });

  it('plays the entry on its three keys and the braced stance, and ends it with the bow at rest', () => {
    const E = clips.entry.ticks, m = at({ state: 'entry', stateSince: 0, until: E });
    const bodies: string[] = [];
    for (let now = 0; now < E; now++) { const s = shows(m, now, deg(-50)); if (bodies[bodies.length - 1] !== s.body) bodies.push(s.body); }
    expect(bodies).toEqual(['entry-1', 'entry-2', 'entry-3', BRACE_FRAME]);
    expect(shows(m, 0, 0).bow!.rad).toBe(l.restRad);
    // level in the fourth pose's first half, the crank going round; at rest again by its end
    const fourth = (E * 3) / 4;
    expect(shows(m, fourth, 0).bow!.rad).toBeCloseTo(0, 9);
    expect(shows(m, fourth + E / 16, 0).bow!.turn).toBeGreaterThan(0);
    expect(shows(m, E - EPS, 0).bow!.rad).toBeCloseTo(l.restRad, 6);
  });

  it('dips the bow in a flinch and steadies it', () => {
    const F = clips.flinch.ticks, m = at({ state: 'rest', stateSince: 0, until: clips.rest.ticks, hitAt: 0 });
    expect(shows(m, 0, 0)).toMatchObject({ body: 'flinch-1', bow: { rad: l.restRad } });
    let deepest = 0;
    for (let now = 0; now < F; now += 1 / 4) deepest = Math.max(deepest, shows(m, now, 0).bow!.rad - l.restRad);
    expect(deepest).toBeGreaterThan(l.dipRad / 2);
    expect(deepest).toBeLessThanOrEqual(l.dipRad + EPS);
    // the dip never leaves the level layer
    expect(l.restRad + l.dipRad).toBeLessThanOrEqual(l.handOverRad + EPS);
    expect(shows(m, F - EPS, 0).bow!.rad).toBeCloseTo(l.restRad, 6);
  });

  it('shows the jam, the bag\'s stand, as the fumble, the bow tipped and held, and the catch; and the Reload and the death as whole keys', () => {
    const J = ticksOf(settingNumber('quarrel.jam_open_s')), quick = ticksOf(settingNumber('boss_flinch_s'));
    const jam = at({ state: 'beat', stateSince: 0, until: J, card: '', open: true });
    expect(shows(jam, 0, 0).body).toBe('flinch-1');
    expect(shows(jam, quick, 0)).toMatchObject({ body: 'rest-1', bow: { rad: l.tipRad, turn: 0 } });
    expect(shows(jam, J / 2, 0)).toMatchObject({ body: 'rest-1', bow: { rad: l.tipRad } });
    expect(shows(jam, J - EPS, 0).bow!.rad).toBeCloseTo(l.restRad, 6);
    expect(l.tipRad).toBeLessThanOrEqual(l.handOverRad);
    const open = new Set<string>();
    for (let now = 0; now < clips.times.opening; now++) { const s = shows(at({ state: 'opening', stateSince: 0, until: clips.times.opening, open: true }), now, 0); expect(s.bow).toBeUndefined(); open.add(s.body); }
    expect([...open].sort()).toEqual(['open-1', 'open-2']);
    const dead = new Set<string>();
    for (let now = clips.times.deathHitstop; now < clips.times.deathHitstop + clips.times.deathFall; now++) { const s = shows(at({ state: 'rest', deadAt: 0 }), now, 0); expect(s.bow).toBeUndefined(); dead.add(s.body); }
    expect([...dead].sort()).toEqual(['death-1', 'death-2', 'death-3']);
    // the hitstop holds the picture of the tick he died: the body and its bow
    expect(shows(at({ state: 'rest', stateSince: 0, until: clips.rest.ticks, deadAt: 0 }), 1, 0)).toMatchObject({ body: 'rest-1', bow: { rad: l.restRad } });
  });
});

describe('the painter of a body in layers', () => {
  it('lays the shadow, the body and its edge, the bow and its edge, and the hood and its edge over a level bow on the braced stance', () => {
    const T = attackOf(clips, 'fan')!.tell.ticks, held = { state: 'tell', stateSince: 0, until: T, card: 'M1' };
    expect(short(laidBy(T - 1, item({ ...held, angle: 0 })))).toEqual(['shadow', 'brace-1', 'edge-brace-1', 'bow-1', 'edge-bow-1', HOOD_FRAME, `edge-${HOOD_FRAME}`]);
    // past the hand-over the second picture, and no hood over it
    expect(short(laidBy(T - 1, item({ ...held, angle: deg(70) })))).toEqual(['shadow', 'brace-1', 'edge-brace-1', DOWN_FRAME, `edge-${DOWN_FRAME}`]);
    // at rest the bow lies under no hood: the body key is not the one the hood was cut from
    expect(short(laidBy(0, item({ state: 'rest', stateSince: 0, until: clips.rest.ticks })))).toEqual(['shadow', 'rest-1', 'edge-rest-1', 'bow-1', 'edge-bow-1']);
    // a whole key holds its bow
    expect(short(laidBy(0, item({ state: 'opening', stateSince: 0, until: clips.times.opening, flags: FLAG.open })))).toEqual(['shadow', 'open-1', 'edge-open-1']);
  });

  it('hangs the bow on the shoulder of the body key and turns it to the aim, mirrored for a body that looks left', () => {
    const T = attackOf(clips, 'fan')!.tell.ticks, held = { state: 'tell', stateSince: 0, until: T, card: 'M1' };
    for (const aim of [deg(-60), 0, deg(30)]) {
      const right = laidBy(T - 1, item({ ...held, angle: aim, size: body.radiusL })), left = laidBy(T - 1, item({ ...held, angle: Math.PI - aim, facing: -1, size: body.radiusL }));
      const bow = right.find((p) => p.frame === `${P}/bow-1`)!, mirrored = left.find((p) => p.frame === `${P}/bow-1`)!;
      const pose = layeredPoseAt(body, at(held), T - 1), s = shoulderOf(l, BRACE_FRAME);
      // the held tell leans and sinks the body: the shoulder goes with it, the bow's angle does not
      const tall = 1 + pose.squash, c = Math.cos(pose.tilt), sn = Math.sin(pose.tilt);
      expect(bow.x - 3).toBeCloseTo(s[0] * c - s[1] * tall * sn, 9);
      expect(bow.y - 4).toBeCloseTo(s[0] * sn + s[1] * tall * c, 9);
      expect(bow.rot).toBeCloseTo(aim - l.level.paintedRad, 9);
      expect(mirrored.x - 3).toBeCloseTo(-(bow.x - 3), 9);
      expect(mirrored.y).toBeCloseTo(bow.y, 9);
      expect(mirrored.rot).toBeCloseTo(-bow.rot, 9);
      expect(mirrored.sx).toBeCloseTo(-bow.sx, 9);
      expect(mirrored.sy).toBeCloseTo(bow.sy, 9);
    }
  });

  it('lays the hit\'s white shape over the body and over the bow, each from its own frame, and none over the hood', () => {
    const T = attackOf(clips, 'fan')!.tell.ticks;
    const laid = laidBy(T - 1, item({ state: 'tell', stateSince: 0, until: T, card: 'M1', flags: FLAG.flash, hitAt: T - 1 }));
    expect(laid.filter((p) => p.shape).map((p) => p.frame.slice(P.length + 1))).toEqual(['brace-1', 'bow-1']);
    for (const shape of laid.filter((p) => p.shape)) {
      const plain = laid.find((p) => !p.shape && p.frame === shape.frame)!;
      expect([shape.x, shape.y, shape.sx, shape.sy, shape.rot]).toEqual([plain.x, plain.y, plain.sx, plain.sy, plain.rot]);
    }
  });

  it('asks no frame the part does not hold, in any state, and shows every frame the part holds, his plain form and his stronger between them', () => {
    const asked = new Set<string>();
    // each state in his first picture and in his stronger form's (WorldItem.picture; ./stronger.test.ts)
    const run = (state: string, card: string, ticks: number, more: Record<string, unknown> = {}): void => {
      for (const form of [{}, { picture: STRONGER_PICTURE }]) for (let now = 0; now < ticks; now++) for (const angle of [deg(-90), 0, deg(80)]) for (const p of laidBy(now, item({ state, stateSince: 0, until: ticks, card, angle, ...more, ...form }))) asked.add(p.frame);
    };
    run('entry', '', clips.entry.ticks);
    run('start', '', 4);
    run('rest', '', clips.rest.ticks);
    run('rest', '', clips.move.ticks, { speed: kit.runLs });
    run('rest', '', clips.flinch.ticks, { hitAt: 0, flags: FLAG.flash });
    run('opening', '', clips.times.opening, { flags: FLAG.open });
    run('beat', '', ticksOf(settingNumber('quarrel.jam_open_s')), { flags: FLAG.open });
    for (const a of clips.attacks) for (const [state, c] of [['tell', a.tell], ['strike', a.strike], ['recovery', a.recovery]] as const) run(state, a.names[0]!, c.ticks);
    run('rest', '', clips.times.deathHitstop + clips.times.deathFall, { deadAt: 0 });
    const held = new Set([SHADOW_FRAME, ...part.frames.map((f) => `${P}/${f.name}`)]);
    for (const name of asked) expect(held.has(name), name).toBe(true);
    for (const name of held) expect(asked.has(name), name).toBe(true);
  }, FILE_MS);
});

describe('the bow\'s mouth and the body\'s one top', () => {
  it('says the mouth from the feet in the braced stance: the shoulder and the mouth turned to the aim', () => {
    const s = shoulderOf(l, BRACE_FRAME);
    expect(s).toEqual([l.pivotL[0], l.pivotL[1]]);
    for (const d of [-90, -45, 0, 45, 60, 90]) {
      const m = mouthOf(l, deg(d)), b = bowAt(l, deg(d), 0);
      expect(m[0]).toBeCloseTo(s[0] + b.mouth[0], 12);
      expect(m[1]).toBeCloseTo(s[1] + b.mouth[1], 12);
    }
    // straight up the mouth stands over his head, straight down under his shoulder
    expect(mouthOf(l, -Math.PI / 2)[1]).toBeLessThan(s[1]);
    expect(mouthOf(l, Math.PI / 2)[1]).toBeGreaterThan(s[1]);
  });

  it('keeps in layers.json the farthest any picture of the bow, with its edge, reaches from its anchor', () => {
    let far = 0;
    for (const f of part.frames) {
      if (!f.anchor) continue;
      const p = readPng(join(ROOT, 'assets-src', P, f.file));
      for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) {
        if (p.rgba[(y * p.width + x) * 4 + 3] === 0) continue;
        const dx = Math.max(Math.abs(x - f.anchor[0]!), Math.abs(x + 1 - f.anchor[0]!)), dy = Math.max(Math.abs(y - f.anchor[1]!), Math.abs(y + 1 - f.anchor[1]!));
        far = Math.max(far, Math.hypot(dx, dy));
      }
    }
    expect(far).toBeGreaterThan(0);
    // no pixel past it, and it stands no farther out than a few pixels past the farthest (a count of the test's own)
    const SLACK_PX = 6;
    expect(l.reachL * PX_L).toBeGreaterThanOrEqual(far);
    expect(l.reachL * PX_L - far).toBeLessThan(SLACK_PX);
  }, FILE_MS);

  it('stands over every key as painted and over the bow at every angle on every body key', () => {
    const m = codeMotionOfBig(), top = layeredTopL(l, partTopL(P), m.squashShare);
    expect(top).toBeGreaterThanOrEqual(partTopL(P));
    let highest = 0;
    for (const { m: moment, now } of fanRun()) for (const aim of [deg(-90) - margin, deg(-90), deg(-45), 0]) {
      for (const p of laidBy(now, item({ ...moment, angle: aim, size: body.radiusL }))) {
        if (!/\/(edge-)?bow/.test(p.frame)) continue;
        // the bow's anchor above the feet, and the bow's whole reach above it
        highest = Math.max(highest, 4 - p.y + l.reachL);
      }
    }
    expect(highest).toBeGreaterThan(0);
    expect(top).toBeGreaterThanOrEqual(highest);
  });

  // Until Dec 13, 2026 this case was named `waits for its pack: a line of LINES, no line of the game, and no top
  // asked of it`, and asked of the top that none is answered WHILE he waits. He left WAITING on Dec 5, 2026
  // (./index.ts, WAITING), so the name said what no longer stood and the case asked, of all it named, that a top
  // is answered. Found by reading (O3693). Named and asked as the other bosses' (./warchief.test.ts,
  // ./badger.test.ts, ./fox.test.ts); what his pack holds of his part is ./packed.test.ts's.
  it('is the game\'s: one line of LINES, the same one of BODIES, he does not wait, and the top asked of him is the top held above', () => {
    const keys = partKeys(P);
    const his = (x: { look: string; form: string }): boolean => x.look === keys.look && x.form === keys.form;
    expect([LINES.filter(his).length, BODIES.filter(his), WAITING.some(his)]).toEqual([1, LINES.filter(his), false]);
    expect(bigTopL(keys.look, keys.form)).toBe(layeredTopL(l, partTopL(P), codeMotionOfBig().squashShare));
  });
});
