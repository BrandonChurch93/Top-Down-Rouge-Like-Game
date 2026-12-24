// THE KNIGHT'S FALL AT HIS DEATH, EASED (the lead's row of Dec 6, 2026, 9:32 AM MT, and its YES of 9:34 AM MT, on the
// scene builder's film of the real page on trial/t52 797e7172: `of the 1.85 s to Defeat only 0.53 s moves ... the
// horse drops in two one-picture jumps ... It reads as a hitch. And the first 3 pictures are a flat white shape
// already reared`). The rulings, each a clause here:
//  (b) `horse and knight stay in the pose of the tick he was struck in for the white's length, the rear begins after it`;
//  (a) `inside the same 1.8 s (no number of the rules moves) no stretch longer than 0.2 s in which nothing of knight or
//      horse moves, the horse's coming down over four pictures or more, eased`; `the rear eased up, the knight's flight
//      as now, the coming down eased over in-betweens` from the keys, turned about the hind hooves.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { FLAG } from '../../../src/world/index';
import { KNIGHT, MOUNT, bodyTurn, fallAt, muzzleAt, poseAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

// THE RULING'S OWN TWO MEASURES, no number of the game (the lead's mail of Dec 6, 2026, 9:32 AM MT): the longest
// stretch in which nothing of knight or horse may stand still, and the step of the sheet the coming down is counted on.
const STILL_S = 0.2;
const SHEET_STEP_S = 0.05;
const DOWN_PICTURES = 4;

const ROOT = resolve(__dirname, '..', '..', '..');
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 5, ...over });
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean; by: string };
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
const paint = (over: Partial<WorldItem>, now: number, sinceEnd?: number): Laid[] => {
  const laid: Laid[] = [];
  const sink: WorldSink = {
    now, ...(sinceEnd === undefined ? {} : { sinceEnd }),
    add: () => { throw new Error('the painted rider lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, by: 'picture' }); },
    shapeOf: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, by: 'shapeOf' }); },
  } as WorldSink;
  riderPainter(every)(item(over), sink);
  return laid;
};
const fallen = (over: Partial<WorldItem> = {}): Partial<WorldItem> => ({ state: 'down', stateSince: 300, flags: FLAG.down, ...over });
const states = rig.states as unknown as Record<string, { seat: number[]; withers: number[]; poll: number[]; dock: number[]; muzzle?: number[]; maneRot: number }>;
const play = rig.fallPlay as unknown as { rise: number; hang: number; down: number; settle: number; keys: [number, string][]; hoof: Record<string, number[]>; fly: number; land: number[] };
/** A point turned about another, clockwise on the screen (y down), as the painter turns a layer. */
const about = (at: readonly number[], pivot: readonly number[], turn: number): number[] => {
  const x = at[0]! - pivot[0]!, y = at[1]! - pivot[1]!;
  return [pivot[0]! + x * Math.cos(turn) - y * Math.sin(turn), pivot[1]! + x * Math.sin(turn) + y * Math.cos(turn)];
};

describe('the knight\'s fall at his death, eased', () => {
  const plan = riderPlan();
  const hz = stepHz();
  const death = plan.deathTicks, flash = plan.flashTicks;
  const horseOf = (laid: Laid[]): Laid => laid.find((l) => l.frame.startsWith(`${MOUNT}/horse-`))!;
  /** How far the horse's body stands turned up from its standing key on a tick since the end: the key's own turn and the painter's. */
  const body = (since: number): number => {
    const pose = poseAt(item(fallen()), 300, plan, undefined, since);
    return bodyTurn(pose.state) + pose.turn;
  };

  it('moves no number of the rules: the moment is as long as the data says, and the white\'s length lies inside it', () => {
    expect(death).toBe(settingNumber('death_moment_s') * hz);
    expect(flash).toBeGreaterThan(0);
    expect(flash).toBeLessThan(death);
  });

  it('(b) for the white\'s length lays horse and knight in the pose of the tick he was struck in, the white shape on it: at a gallop, at a halt, to the left, thrown by the hit', () => {
    for (const ride of [{ speed: 5 }, { speed: 0 }, { speed: 5, facing: -1 as const }, { speed: 5, hitAt: 7, angle: 2 }]) {
      for (const now of [7, 8, 31]) {
        for (let since = 0; since < flash; since++) {
          // the pose: no fall is told, the key of the horse and of every layer as he rode on that tick
          const struck = poseAt(item(fallen(ride)), now, plan, undefined, since), rode = poseAt(item(ride), now, plan);
          expect(struck.fall, `${since}`).toBeNull();
          // Keys stay those of the same riding tick. The held throw keeps the pre-existing
          // decay by world age even though a live rider now starts his stroke at rest.
          const age = ride.hitAt === undefined ? Infinity : now - ride.hitAt;
          const held = plan.recoilL * Math.max(0, 1 - age / plan.recoilTicks);
          const angle = ride.angle ?? 0;
          expect(struck.dx).toBeCloseTo(held * Math.cos(angle), 12);
          expect(struck.dy).toBeCloseTo(held * Math.sin(angle), 12);
          expect({ ...struck, dx: 0, dy: 0, hurt: 0, aura: 0 }).toEqual({ ...rode, dx: 0, dy: 0, hurt: 0, aura: 0 });
          if (age === 0 || age >= plan.recoilTicks) expect(Math.hypot(rode.dx, rode.dy)).toBe(0);
          else expect(Math.hypot(rode.dx, rode.dy)).toBeCloseTo(plan.recoilL * (2 * age / plan.recoilTicks - 0.05) / 0.9, 12);
          expect([struck.hurt, struck.aura, struck.turn]).toEqual([0, 0, 0]);
          // the picture: with the hit's bit the white shape lies on each of his five layers, his own keys under it
          const white = paint(fallen({ ...ride, flags: FLAG.down | FLAG.flash }), now, since);
          const alive = paint({ ...ride, flags: FLAG.flash, hitAt: undefined }, now);
          if (ride.hitAt === undefined) expect(white).toEqual(alive);
          expect(white.filter((l) => l.by === 'shapeOf').length).toBe(5);
          expect(white.some((l) => l.frame === `${KNIGHT}/knight`)).toBe(true);
          expect(horseOf(white).frame).toBe(`${MOUNT}/horse-${rode.state}`);
          expect(horseOf(white).x).toBeCloseTo(3, 12);
          expect(horseOf(white)).toEqual(horseOf(alive));
        }
      }
    }
    // and with no bit of a hit (the press of Fall): the same pose, no white shape
    expect(paint(fallen(), 7, 0)).toEqual(paint({}, 7));
  });

  it('(b) begins the rear after the white: on the first tick after it the horse stands on its standing key, unturned, the knight out of the saddle, and no white shape is laid from there on', () => {
    const first = poseAt(item(fallen({ flags: FLAG.down | FLAG.flash })), 300, plan, undefined, flash);
    expect(first.fall).not.toBeNull();
    expect(first.state).toBe(rig.halt[0]);
    expect(first.turn).toBe(0);
    expect(first.fall!.key).toBe(rig.fall[0]);
    expect(first.fall!.at).toEqual(states[rig.halt[0]!]!.seat);
    for (const since of [flash, flash + 1, death / 2, death, death * 2]) expect(paint(fallen({ flags: FLAG.down | FLAG.flash }), 300, since).filter((l) => l.by === 'shapeOf')).toEqual([]);
    expect(body(flash)).toBe(0);
    expect(body(flash + 1)).toBeLessThan(0);
  });

  it('(a) rears eased up to the last rearing key\'s own turn, every key of the rear seen, never past it and never under the ground', () => {
    const full = bodyTurn(rig.rear[rig.rear.length - 1]!);
    expect(full).toBeLessThan(0);
    const top = flash + play.rise * (death - flash);
    const seen = new Set<string>();
    let before = 0, step = Infinity;
    for (let since = flash; since <= death; since++) {
      const b = body(since);
      expect(b).toBeLessThanOrEqual(1e-12);
      expect(b).toBeGreaterThanOrEqual(full - 1e-12);
      seen.add(poseAt(item(fallen()), 300, plan, undefined, since).state);
      if (since > flash && since <= top) {
        // up, and each step no longer than the one before it: fast off the ground, slow into the top
        expect(b, `${since}`).toBeLessThan(before);
        expect(before - b, `${since}`).toBeLessThanOrEqual(step + 1e-9);
        step = before - b;
      }
      before = b;
    }
    expect(body(top)).toBeCloseTo(full, 9);
    for (const key of [...rig.rear, rig.halt[0]!]) expect(seen, key).toContain(key);
  });

  it('(a) comes down over four pictures of the sheet or more, each lower than the last and each step longer than the one before it, to the standing key', () => {
    const from = flash + play.hang * (death - flash), to = flash + play.down * (death - flash);
    const every3 = SHEET_STEP_S * hz;
    expect(Number.isInteger(every3)).toBe(true);
    const at: number[] = [];
    for (let since = Math.ceil(from); since < to; since += every3) at.push(since);
    expect(at.length).toBeGreaterThanOrEqual(DOWN_PICTURES);
    const pictures = at.map((since) => JSON.stringify(paint(fallen(), 300, since)));
    expect(new Set(pictures).size).toBe(at.length);
    const turns = at.map(body);
    for (let i = 1; i < turns.length; i++) expect(turns[i]!, `${at[i]}`).toBeGreaterThan(turns[i - 1]!);
    for (let i = 2; i < turns.length; i++) expect(turns[i]! - turns[i - 1]!, `${at[i]}`).toBeGreaterThan(turns[i - 1]! - turns[i - 2]!);
    // tick by tick too: never up again on the way down, and on the ground at its end
    for (let since = Math.ceil(from) + 1; since <= to; since++) expect(body(since), `${since}`).toBeGreaterThanOrEqual(body(since - 1));
    expect(body(Math.ceil(to))).toBe(0);
    expect(rig.halt).toContain(poseAt(item(fallen()), 300, plan, undefined, Math.ceil(to)).state);
  });

  it('(a) stands still in no stretch longer than the ruling\'s: from the tick he is struck to the moment\'s end no run of equal pictures is longer', () => {
    let run = 1, longest = 1, last = '';
    for (let since = 0; since <= death; since++) {
      const now = JSON.stringify(paint(fallen({ flags: FLAG.down | FLAG.flash }), 300, since));
      run = now === last ? run + 1 : 1;
      longest = Math.max(longest, run);
      last = now;
    }
    expect(longest / hz).toBeLessThanOrEqual(STILL_S);
    // and it ends in the last picture, which stands from the moment's end on and where the sink gives no ticks
    expect(last).toBe(JSON.stringify(paint(fallen({ flags: FLAG.down | FLAG.flash }), 300)));
    expect(JSON.stringify(paint(fallen({ flags: FLAG.down | FLAG.flash }), 300, death * 3))).toBe(last);
    const end = poseAt(item(fallen()), 300, plan);
    expect([end.state, end.turn, end.mane, end.tail, end.tailRot]).toEqual([rig.halt[0], 0, rig.mane[0], rig.tail[0], rig.haltTurn.tail]);
    expect(end.fall).toEqual({ key: rig.fall[rig.fall.length - 1], at: play.land, rot: 0 });
  });

  it('turns the laid key about its own hind hooves: the hooves stay where they stand, the mane turns with the neck at the turned poll, the tail hangs from the turned dock, the muzzle\'s point goes with the head; mirrored whole to the left', () => {
    for (const key of [rig.halt[0]!, ...rig.rear]) {
      const hoof = play.hoof[key]!;
      expect(hoof, key).toHaveLength(2);
      // behind the saddle and under the dock: the hind hooves, at the ground
      expect(hoof[0]!, key).toBeLessThan(states[key]!.seat[0]!);
      expect(hoof[1]!, key).toBeGreaterThan(states[key]!.dock[1]!);
    }
    let turned = 0;
    for (let since = flash; since <= death; since++) {
      const pose = poseAt(item(fallen()), 300, plan, undefined, since);
      const j = states[pose.state]!;
      expect(pose.pivot).toEqual(play.hoof[pose.state] ?? [0, 0]);
      if (pose.turn !== 0) turned += 1;
      for (const facing of [1, -1] as const) {
        const laid = paint(fallen({ facing }), 300, since);
        const horse = horseOf(laid), mane = laid.find((l) => l.frame === `${MOUNT}/${pose.mane}`)!, tail = laid.find((l) => l.frame === `${MOUNT}/${pose.tail}`)!;
        const knight = laid.find((l) => l.frame === `${KNIGHT}/${pose.fall!.key}`)!;
        const place = (at: readonly number[]): number[] => [3 + at[0]! * facing, 4 + at[1]!];
        const here = place(about([0, 0], pose.pivot, pose.turn)), poll = place(about(j.poll, pose.pivot, pose.turn)), dock = place(about(j.dock, pose.pivot, pose.turn));
        expect([horse.x, horse.y].map((v, i) => v - here[i]!).every((d) => Math.abs(d) < 1e-9), `${since} horse`).toBe(true);
        expect(horse.rot).toBeCloseTo(pose.turn * facing, 12);
        expect([mane.x, mane.y].map((v, i) => v - poll[i]!).every((d) => Math.abs(d) < 1e-9), `${since} mane`).toBe(true);
        expect(mane.rot).toBeCloseTo((j.maneRot + pose.turn) * facing, 12);
        expect([tail.x, tail.y].map((v, i) => v - dock[i]!).every((d) => Math.abs(d) < 1e-9), `${since} tail`).toBe(true);
        expect(tail.rot).toBeCloseTo(pose.tailRot * facing, 12);
        // the knight is thrown clear and is turned by nothing of the horse
        const lies = place(pose.fall!.at);
        expect([knight.x, knight.y].map((v, i) => v - lies[i]!).every((d) => Math.abs(d) < 1e-9), `${since} knight`).toBe(true);
        expect(knight.rot).toBeCloseTo(pose.fall!.rot * facing, 12);
        const muzzle = muzzleAt(item(fallen({ facing })), 300, since)!, nose = place(about(j.muzzle!, pose.pivot, pose.turn));
        expect([muzzle.x, muzzle.y].map((v, i) => v - nose[i]!).every((d) => Math.abs(d) < 1e-9), `${since} muzzle`).toBe(true);
      }
    }
    expect(turned).toBeGreaterThan(0);
  });

  it('flies the knight as before: over the same share of the fall, to the same place behind the horse, and he lies there to the end', () => {
    const span = death - flash;
    const landed = fallAt(item(fallen()), flash + play.fly * span, death, flash)!;
    expect(landed).toMatchObject({ key: rig.fall[1], at: play.land, rot: 0 });
    const just = fallAt(item(fallen()), flash + play.fly * span - 1, death, flash)!;
    expect(just.key).toBe(rig.fall[0]);
    for (let since = Math.ceil(flash + play.fly * span); since <= death; since++) expect(fallAt(item(fallen()), since, death, flash)).toMatchObject({ key: rig.fall[1], at: play.land, rot: 0 });
    expect(play.land[0]!).toBeLessThan(states[rig.halt[0]!]!.dock[0]!);
  });

  it('plays by the painter\'s marks alone: the rig\'s play is the marks\' own, less its note, the shares in their order', () => {
    const marks = JSON.parse(readFileSync(join(ROOT, 'assets-src', 'rider', 'rig-marks.json'), 'utf8')) as { fall: { play: Record<string, unknown> } };
    const { note, ...rest } = marks.fall.play;
    expect(typeof note).toBe('string');
    expect(rig.fallPlay).toEqual(rest);
    expect(play.rise).toBeGreaterThan(0);
    expect(play.hang).toBeGreaterThan(play.rise);
    expect(play.down).toBeGreaterThan(play.hang);
    expect(play.settle).toBeGreaterThan(play.down);
    expect(play.settle).toBeLessThan(1);
    expect(play.keys.map((k) => k[0])).toEqual([...play.keys.map((k) => k[0])].sort((x, y) => x - y));
    expect(play.keys[0]![0]).toBe(0);
  });
});
