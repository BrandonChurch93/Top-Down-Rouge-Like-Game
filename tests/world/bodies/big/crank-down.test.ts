// The Quarrelmaster's crank on the layer of a steep aim down (the lead's order of Dec 7, 2026, 6:53 AM MT: "the
// handle turns at its fast pace through the WHOLE window the rules give, whatever clip the body is in"; the same
// mail: say whether the aim-down layer holds a handle; game-plan/boss-cards/LA1-borderland-keep.md l.65, l.59).
//
// The down layer was one picture with no handle, so on a steep aim down the Crank Wind showed nothing turning.
// HERE: a form's layers may name the frames of one turn of its crank on the down layer (`downTurn`), and the
// painter shows them by the same turn as the level layer's; a book that does not hold a place of the turn shows
// the layer as it was painted (a pack made before the turn was cut never shows a body without its bow).
// THE RULES ARE PLAYED, as in crank-wind.test.ts: the Marksman's role with the Keep's signature, stepped through a
// Fan Volley. Every number is read: the window from the rules' state, the frames from the layers' file.
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { marksman, marksmanOwn } from '../../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../../src/sim/boss/marksman';
import { crankSpins, crankWind, crankWindOwn } from '../../../../src/sim/boss/marksman-la1';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { STRONGER_PICTURE } from '../../../../src/world/bodies/big/big';
import { BRACE_FRAME, DOWN_FRAME, HOOD_FRAME, STRONGER_DOWN_FRAME, bowAt, layeredPainter, layersOf } from '../../../../src/world/bodies/big/layered';
import type { LayeredBody, Layers } from '../../../../src/world/bodies/big/layered';
import { QUARRELMASTER_PART, quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { at as placeAt, rideTo, roleFixture, tick, untilPhase } from '../../../sim/boss/role-helpers';
import type { RoleFixture } from '../../../sim/boss/role-helpers';
import { readPng } from '../png';

type F = RoleFixture<MarksmanKit>;
const ROOT = resolve('.');
const P = QUARRELMASTER_PART;
const body = quarrelmasterBody();
const l = layersOf(P);
const EDGE = 'edge-';
/** The word the scene's item carries of the rules' count (src/contracts/world.ts, `spin`). */
const WORD = 'spin';
/** An aim past the hand-over, down the screen: half way from it to straight down. */
const STEEP = (l.handOverRad + Math.PI / 2) / 2;

/** The down layer's turn as the part's name for it is made: the level layer's turn, each frame on the down layer. */
const downOf = (turn: readonly string[], level: string, down: string): string[] => turn.map((f) => f.replace(new RegExp(`^${level}-`), `${down}-`));
/** The layers with a down turn: the part's own where it names one, else the names it would hold. */
const withTurn: Layers = {
  ...l,
  downTurn: l.downTurn ?? downOf(l.crankTurn, 'bow', 'bowdown'),
  stronger: l.stronger && { ...l.stronger, downTurn: l.stronger.downTurn ?? downOf(l.stronger.crankTurn, 'dreadbow', 'dreadbowdown') },
};
const withoutTurn: Layers = { ...l, downTurn: undefined, stronger: l.stronger && { ...l.stronger, downTurn: undefined } };

interface Frame { name: string; file: string; anchor?: number[] }
const part = wholePart(P, ROOT) as { anchor: number[]; size: { px: number; L: number }; frames: Frame[] };
const PX_L = part.size.px / part.size.L;
const sizes = new Map<string, [number, number]>();
/** The part's own book: what its part.json holds, each frame by its own file's size. */
const book: FrameBook = (name) => {
  if (name === SHADOW_FRAME) return { wL: 1, hL: 1, ax: 0.5, ay: 0.5 };
  const f = part.frames.find((g) => `${P}/${g.name}` === name);
  if (!f) return null;
  let s = sizes.get(f.file);
  if (!s) { const p = readPng(join(ROOT, 'assets-src', P, f.file)); s = [p.width, p.height]; sizes.set(f.file, s); }
  const a = f.anchor ?? part.anchor;
  return { wL: s[0] / PX_L, hL: s[1] / PX_L, ax: a[0]! / s[0], ay: a[1]! / s[1] };
};
/** A book that holds every place of the down turn: the part's own, and where it holds none yet, the down layer's box under the place's name. */
const turnBook: FrameBook = (name) => {
  const own = book(name);
  if (own) return own;
  for (const [turn, first] of [[withTurn.downTurn!, DOWN_FRAME], [withTurn.stronger?.downTurn ?? [], STRONGER_DOWN_FRAME]] as const) {
    for (const f of turn) {
      if (name === `${P}/${f}`) return book(`${P}/${first}`);
      if (name === `${P}/${EDGE}${f}`) return book(`${P}/${EDGE}${first}`);
    }
  }
  return null;
};
/** A book of a pack made before the turn was cut: no place of the down turn but the layer as it was painted. */
const oldBook: FrameBook = (name) => {
  const rest = name.startsWith(`${P}/`) ? name.slice(P.length + 1).replace(new RegExp(`^${EDGE}`), '') : name;
  if (rest !== DOWN_FRAME && rest !== STRONGER_DOWN_FRAME && [...withTurn.downTurn!, ...(withTurn.stronger?.downTurn ?? [])].includes(rest)) return null;
  return book(name);
};

const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: 0, speed: 0, ...over } as WorldItem);
/** What the painter lays for an item, by a body's layers and a book: the frames' names within the part, in order. */
function laidBy(layers: Layers, frames: FrameBook, now: number, it: WorldItem): string[] {
  const laid: string[] = [];
  const sink = { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame: string) => { laid.push(frame === SHADOW_FRAME ? 'shadow' : frame.slice(P.length + 1)); }, shapeOf: () => undefined } as unknown as WorldSink;
  const turning: LayeredBody = { ...body, layers };
  layeredPainter(turning, frames)(it, sink);
  return laid;
}

/** The ticks of one Fan Volley's recovery with the rules' count, as the scene's item says them, the aim locked steep down. */
function recoveryItems(): { now: number; it: WorldItem }[] {
  const f: F = roleFixture((frame) => marksman(frame, [crankWind()]), 'Marksman', false, crankWind().land);
  const park = (): void => {
    const mid = f.fight.ring!;
    rideTo(f, placeAt(f.body.pos, Math.atan2(mid.y - f.body.pos.y, mid.x - f.body.pos.x), f.data.number('marksman.keep_L')));
  };
  park();
  untilPhase(f, 'recovery', 'fan');
  const out: { now: number; it: WorldItem }[] = [];
  for (;;) {
    const bag = marksmanOwn(f.fight) as unknown as { phase: string; pose?: string; from: number; until: number; card?: string };
    if ((bag.pose ?? bag.phase) !== 'recovery') break;
    expect(crankSpins(f.fight)).toBe(true);
    out.push({ now: f.state.clock.tick, it: item({ state: 'recovery', stateSince: bag.from, until: bag.until, card: bag.card ?? '', angle: STEEP, [WORD]: crankWindOwn(f.fight).left }) });
    park();
    tick(f);
  }
  return out;
}

describe('the crank on the layer of a steep aim down', () => {
  it('shows the places of the down layer\'s turn by the same turn as the level layer\'s, and moves nothing else', () => {
    for (const strong of [false, true]) {
      const form = strong ? withTurn.stronger : withTurn;
      if (!form) continue;
      const turn = form.downTurn!, level = form.crankTurn, n = turn.length, first = strong ? STRONGER_DOWN_FRAME : DOWN_FRAME;
      expect(n).toBe(level.length);
      for (let k = 0; k < n; k++) {
        for (const whole of [0, 1, 5]) {
          const at = whole + (k + 1 / 2) / n;
          const down = bowAt(withTurn, STEEP, at, STEEP, strong), still = bowAt(withoutTurn, STEEP, at, STEEP, strong);
          expect(down.frame, `place ${k}`).toBe(turn[k]);
          expect(down.first).toBe(first);
          expect(down.steep).toBe(true);
          // the level layer at the same turn stands on the same place of its own turn
          expect(bowAt(withTurn, 0, at, 0, strong).frame).toBe(level[k]);
          expect(bowAt(withTurn, 0, at, 0, strong).steep).toBe(false);
          // and the turn moves no angle, no hand-over and no mouth
          expect(still.frame).toBe(first);
          expect([down.rot, down.dx, down.dy, down.mouth]).toEqual([still.rot, still.dx, still.dy, still.mouth]);
        }
      }
    }
  });

  it('turns the handle on the down layer through a Fan Volley\'s recovery with the aim locked steep down, the edge with it and no hood over it', () => {
    const ticks = recoveryItems();
    expect(ticks.length).toBeGreaterThan(0);
    for (const picture of [undefined, STRONGER_PICTURE]) {
      const turn = picture ? withTurn.stronger?.downTurn : withTurn.downTurn;
      if (!turn) continue;
      const seen: string[] = [];
      for (const { now, it } of ticks) {
        const laid = laidBy(withTurn, turnBook, now, picture ? { ...it, picture } as WorldItem : it);
        const places = laid.filter((name) => turn.includes(name));
        if (places.length === 0) continue; // the bow has come up past the hand-over on its way to rest: the level layer's ticks
        expect(places.length).toBe(1);
        expect(laid).toContain(EDGE + places[0]!);
        expect(laid.indexOf(EDGE + places[0]!)).toBe(laid.indexOf(places[0]!) + 1);
        if (laid.includes(BRACE_FRAME)) expect(laid).not.toContain(HOOD_FRAME);
        seen.push(places[0]!);
      }
      // the recovery's first ticks stand on the locked aim: the down layer, and its handle goes round there
      expect(seen.length).toBeGreaterThan(1);
      expect(new Set(seen).size, seen.join(' ')).toBeGreaterThan(1);
      expect(seen[0]).toBe(turn[0]);
    }
  }, 120_000);

  it('shows the layer as it was painted from a book that holds no place of the turn, never a body without its bow', () => {
    const ticks = recoveryItems();
    for (const picture of [undefined, STRONGER_PICTURE]) {
      const first = picture ? STRONGER_DOWN_FRAME : DOWN_FRAME;
      if (picture && !withTurn.stronger) continue;
      let down = 0;
      for (const { now, it } of ticks) {
        const asked = picture ? { ...it, picture } as WorldItem : it;
        const turning = laidBy(withTurn, turnBook, now, asked), old = laidBy(withTurn, oldBook, now, asked), today = laidBy(withoutTurn, book, now, asked);
        // the old pack shows what a part with no down turn shows, frame for frame
        expect(old).toEqual(today);
        if (turning.some((name) => name !== first && (picture ? withTurn.stronger!.downTurn! : withTurn.downTurn!).includes(name))) {
          expect(old).toContain(first);
          expect(old).toContain(EDGE + first);
          down++;
        }
      }
      expect(down).toBeGreaterThan(0);
    }
  }, 120_000);

  it('THE PART HOLDS THE TURN: its layers name the down layer\'s turn for both forms, every place a frame of the part with its file and its edge', () => {
    for (const [form, level, first] of [[l, l.crankTurn, DOWN_FRAME], [l.stronger, l.stronger?.crankTurn, STRONGER_DOWN_FRAME]] as const) {
      if (!form || !level) continue;
      expect(form.downTurn, `${first}: the layers name no down turn`).toBeDefined();
      const turn = form.downTurn!;
      expect(turn.length).toBe(level.length);
      expect(turn[0]).toBe(first);
      // the same order of places as the level layer's turn
      expect(turn.map((f) => turn.indexOf(f))).toEqual(level.map((f) => level.indexOf(f)));
      for (const name of new Set(turn)) {
        const f = part.frames.find((g) => g.name === name);
        expect(f, `the part holds no frame ${name}`).toBeDefined();
        expect(existsSync(join(ROOT, 'assets-src', P, f!.file)), f!.file).toBe(true);
        expect(existsSync(join(ROOT, 'assets-src', P, 'edge', `${name}.png`)), `edge/${name}.png`).toBe(true);
        expect(f!.anchor).toEqual(part.frames.find((g) => g.name === first)!.anchor);
      }
    }
  });
});
