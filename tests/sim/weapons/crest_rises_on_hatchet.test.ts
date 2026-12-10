// A barrier that stops shots and rises on a Cinder Hatchet that is already inside it. ON LOAN: the Cinder
// Hatchets are the weapons' builder's; this row was given to the helper by the lead's mail of Dec 4, 2026,
// 8:29 PM MT ("Cinder Hatchets on a rising crest: ON LOAN, yours"). No line of cinder_hatchets.ts is touched.
// It is the fourth of tests/sim/weapons/crest_rises_on_shot.test.ts's rows (the Rime Glaive, the Rune Stones,
// The Wild Hunt's arrows); the Longbow's arrow stands in tests/sim/enemies/sand-ridges-shot.test.ts. As
// there, the crest is raised by the field's own call, in the Sand Ridge's own measures (the card's, read by
// the rule's ridgeMeasures), before the weapons' step of the tick, as the enemies' step comes before the
// weapons' in the loop (src/sim/loop/sim.ts).
// game-plan/ENEMIES-behaviours.md l.564: "Straight floor-level projectiles from either side, including the
// rider's arrows, terminate at the near edge with a small sand puff, no bounce or penetration".
// game-plan/BALANCE-weapons.md l.392: the evolved hatchet bursts "at the point where the hatchet ends after
// it has hit at least one foe".
// PICK (l.564 names the near edge and says nothing of a shot that is inside the footprint when the crest
// rises; src/sim/contract/solids.ts, firstHit: "A path that starts inside a solid meets it at once"): a
// hatchet inside ends where it stood when the crest rose, whichever half of the crest it stood in and
// whatever it had hit before, and one that had hit a foe bursts on that tick as at any end. To undo: the
// lines of this file that ask the place.
// Every expected number is read from the data, from the slot or from what the weapons said.
import { describe, expect, it, vi } from 'vitest';
import { atan2 } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { solidCapsule, solidGap } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, SolidShape, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { ridgeMeasures } from '../../../src/sim/enemies/ridges';
import { TURN } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, rowSetting, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type Fired = Extract<SimEvent, { type: 'weaponFired' }> & { tick: number };

/** What the weapons said: the beats, and the shapes that stand after each tick, by the tick. */
interface Seen { fired: Fired[]; shapes: Map<number, WeaponShape[]> }
const seenNothing = (): Seen => ({ fired: [], shapes: new Map() });

/** Step 7 alone for `ticks` ticks, as helper.ts's `run`, with the beats and the shapes kept. */
function watch(fx: WeaponFixture, ticks: number, seen: Seen): void {
  for (let i = 0; i < ticks; i++) {
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const tick = fx.state.clock.tick;
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired') seen.fired.push({ ...e, tick });
    seen.shapes.set(tick, fx.state.shapes.map((s) => ({ ...s })));
    fx.state.clock.tick += 1;
  }
}

const body = settingNumber('rider_body_radius_L');
const range = settingNumber('w_hatchets_range_L');
const radius = settingNumber('w_hatchets_radius_L');
const half = (n: number) => n / 2;
const m = ridgeMeasures();

/** A crest of the Sand Ridge's own measures (ridges.ts, ridgeAt), its middle at `at`, across `dir`. */
const crest = (at: Vec, dir: Vec): SolidShape => solidCapsule(at.x, at.y, m.across, m.thick, atan2(dir.y, dir.x) + TURN / 4);

/** The crest rises: a barrier that stops shots, for the ridge's own solid time, as the rule raises it (ridges.ts, tick). */
function rise(fx: WeaponFixture, shape: SolidShape): void {
  fx.modules.field.raise!(fx.state, fx.ctx, { shape, until: fx.state.clock.tick + fx.ctx.ticks(m.solid), owner: 'enemies', stopsShots: true });
}

/** The crest stands on no body: "no rider or ground body overlaps" (l.564) holds of the knight and of every foe. */
function standsClear(fx: WeaponFixture, shape: SolidShape): void {
  expect(solidGap(shape, fx.state.rider.pos.x, fx.state.rider.pos.y, body)).toBeGreaterThan(0);
  for (const e of fx.state.enemies) expect(solidGap(shape, e.pos.x, e.pos.y, e.radius), `foe ${e.id}`).toBeGreaterThan(0);
}

const hitsOn = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status').length;
const bursts = (seen: Seen, tick?: number) => seen.fired.filter((b) => b.beat === 'burst' && (tick === undefined || b.tick === tick));

/** A hatchet as the weapon keeps it (cinder_hatchets.ts, Hatchet): what this file reads of it. */
interface Flying { x: number; y: number; dx: number; dy: number; left: number; taken: number[]; n: number }
/** A hatchet as it is shown on a tick: the stretch it flew on it. */
interface Stretch { x0: number; y0: number; x1: number; y1: number }
const shown = (seen: Seen, tick: number): Stretch[] => (seen.shapes.get(tick) ?? []).filter((s) => s.flight === true).map((s) => {
  if (s.shape.kind !== 'capsule') throw new Error('a hatchet is a capsule');
  return { x0: s.shape.x0, y0: s.shape.y0, x1: s.shape.x1, y1: s.shape.y1 };
});
const noStretch = (s: Stretch) => s.x0 === s.x1 && s.y0 === s.y1;

/** How far past the crest's middle the hatchet stands when it rises: a quarter of the crest's depth before it, on it, a quarter past it. */
const PLACES = [
  { name: 'in the crest\'s near half', past: -half(half(m.thick)) },
  { name: 'on the crest\'s middle', past: 0 },
  { name: 'in the crest\'s far half', past: half(half(m.thick)) },
] as const;

const rows = checkRows('cinder_hatchets');
/** The first row, which bursts nowhere, and the evolved row, Wildfire Volley, whose hatchets burst where they end. */
const CASES: { name: string; r: CheckRow }[] = [
  { name: `the first row (${rows[0]!.label})`, r: rows[0]! },
  { name: 'the evolved row', r: rows.find((x) => x.form === 'evolved')! },
];

for (const { name, r } of CASES) {
  describe(`cinder_hatchets, ${name}: a crest that rises on a hatchet in flight ends it where it stood`, () => {
    /**
     * One volley is loosed. The hatchet looked at is the one that flies nearest the facing. With `struck`, a
     * foe stands on its line a quarter of the range out, which it hits and passes through; a second, the one
     * behind the crest, stands three quarters of the range out on the same line.
     */
    function cast(struck: boolean) {
      const fx = weaponFixture('cinder_hatchets', r.rank, r.form);
      const seen = seenNothing();
      const kept = () => ((fx.slot.own['hatchets'] ?? []) as unknown as Flying[]);
      for (let i = fx.ctx.ticks(rowSetting('w_hatchets_cooldown_s', r)); i > 0 && kept().length === 0; i--) watch(fx, 1, seen);
      const facing = forward(fx).x;
      const first = [...kept()].sort((a, b) => b.dx * facing - a.dx * facing)[0]!;
      const n = first.n;
      const dir: Vec = { x: first.dx, y: first.dy };
      const hit = struck ? still(fx, dir.x * half(half(range)), dir.y * half(half(range))) : undefined;
      const behind = still(fx, dir.x * (range - half(half(range))), dir.y * (range - half(half(range))));
      const one = (): Flying | undefined => kept().find((h) => h.n === n);
      return { fx, seen, kept, one, n, dir, hit, behind, loosed: kept().length };
    }
    type Cast = ReturnType<typeof cast>;
    const copy = (h: Flying): Flying => ({ ...h, taken: [...h.taken] });

    /** The hatchet flies until it stands half its range out, between the two foes' places, or past it. */
    function toTheMiddle(c: Cast): Flying {
      for (let i = c.fx.ctx.ticks(rowSetting('w_hatchets_cooldown_s', r)); i > 0 && c.one() !== undefined && c.one()!.left > half(range); i--) watch(c.fx, 1, c.seen);
      return copy(c.one()!);
    }

    /**
     * The crest rises with the hatchet `past` its middle, before the weapons' step of the next tick. On that
     * tick the hatchet is shown with no stretch at the place it stood and is kept no longer; if it had hit a
     * foe and the row bursts, it bursts there and then, at the foe's place. To the end of the crest's time no
     * hatchet stands or is shown with its middle in the crest, and the foe behind it is never hit.
     */
    function endsThere(c: Cast, h: Flying, past: number, bursting: boolean): void {
      const at = c.fx.state.clock.tick - 1;
      const shape = crest({ x: h.x - h.dx * past, y: h.y - h.dy * past }, { x: h.dx, y: h.dy });
      standsClear(c.fx, shape);
      // The hatchet's middle is inside the crest.
      expect(solidGap(shape, h.x, h.y, 0)).toBeLessThan(0);
      const before = c.kept().map(copy);
      const burstsBefore = bursts(c.seen).length;
      rise(c.fx, shape);
      watch(c.fx, 1, c.seen);
      // It is kept no longer, and is shown this once, with no stretch, at the very place it stood.
      expect(c.one()).toBeUndefined();
      expect(shown(c.seen, at + 1).filter((s) => noStretch(s) && s.x1 === h.x && s.y1 === h.y).length).toBe(1);
      // Every hatchet whose middle is in the crest on this tick is shown with no stretch, and every hatchet
      // shown with none is one the crest rose on: its body, the hatchet's own radius, stood in the crest.
      for (const s of shown(c.seen, at + 1)) {
        if (solidGap(shape, s.x1, s.y1, 0) <= 0) expect(noStretch(s), JSON.stringify(s)).toBe(true);
        if (noStretch(s)) expect(solidGap(shape, s.x1, s.y1, radius), JSON.stringify(s)).toBeLessThanOrEqual(0);
      }
      // The bursts of this tick: one for each hatchet that ended on it having hit a foe, at that foe's place.
      const ended = before.filter((b) => !c.kept().some((k) => k.n === b.n));
      expect(ended.some((b) => b.n === h.n)).toBe(true);
      const now = bursts(c.seen).slice(burstsBefore);
      expect(now.every((b) => b.tick === at + 1)).toBe(true);
      expect(now.length).toBe(bursting ? ended.filter((b) => b.taken.length > 0).length : 0);
      if (bursting && h.taken.length > 0) {
        expect(now.length).toBeGreaterThan(0);
        for (const b of now) expect({ x: b.pos.x, y: b.pos.y }).toEqual({ x: c.hit!.pos.x, y: c.hit!.pos.y });
      }
      if (h.taken.length === 0) expect(now.length).toBe(0);
      // The crest's time: later volleys fly at it too.
      for (let i = c.fx.ctx.ticks(m.solid) - 1; i > 0; i--) {
        watch(c.fx, 1, c.seen);
        const tick = c.fx.state.clock.tick - 1;
        for (const k of c.kept()) expect(solidGap(shape, k.x, k.y, 0), `tick ${tick}, kept`).toBeGreaterThan(0);
        for (const s of shown(c.seen, tick)) expect(solidGap(shape, s.x1, s.y1, 0), `tick ${tick}, shown`).toBeGreaterThan(0);
      }
      expect(hitsOn(c.fx, c.behind)).toBe(0);
    }

    /** Whether the row bursts, as the weapons say it with no crest: a hatchet that hit a foe and flew its range out. */
    function burstsDry(): boolean {
      const c = cast(true);
      watch(c.fx, c.fx.ctx.ticks(m.solid), c.seen);
      return bursts(c.seen).length > 0;
    }

    for (const struck of [false, true]) {
      const what = struck ? 'a hatchet that has hit a foe and flies on' : 'a hatchet that has hit nothing';

      it(`the case stands, ${what}: with no crest it flies on and hits the foe ahead`, () => {
        const c = cast(struck);
        expect(c.loosed).toBe(rowSetting('w_hatchets_count', r));
        // It passes through the first foe: the row's pierce.
        expect(rowSetting('w_hatchets_pierce', r)).toBeGreaterThan(0);
        const h = toTheMiddle(c);
        expect(h.taken).toEqual(struck ? [c.hit!.id] : []);
        expect(h.left).toBeGreaterThan(0);
        expect([h.dx, h.dy]).toEqual([c.dir.x, c.dir.y]);
        expect(hitsOn(c.fx, c.behind)).toBe(0);
        // No hatchet has ended yet, so none has burst.
        expect(c.kept().length).toBe(c.loosed);
        expect(bursts(c.seen)).toEqual([]);
        watch(c.fx, c.fx.ctx.ticks(m.solid), c.seen);
        expect(hitsOn(c.fx, c.behind)).toBeGreaterThan(0);
      });

      for (const place of PLACES) {
        it(`${what}, ${place.name} when it rises: to the tick before it flies as with no crest; on that tick it is shown with no stretch at the very place it stood and is gone${struck ? ', and bursts there and then if the row bursts' : ''}; no hatchet stands in the crest after and the foe behind it is never hit`, () => {
          const dry = cast(struck);
          toTheMiddle(dry);
          const c = cast(struck);
          const h = toTheMiddle(c);
          for (const [t, list] of dry.seen.shapes) expect(c.seen.shapes.get(t), `tick ${t}`).toEqual(list);
          endsThere(c, h, place.past, burstsDry());
        });
      }
    }

    it(`the row ${r.form === 'evolved' ? 'bursts' : 'does not burst'} with no crest, as its form has it`, () => {
      expect(burstsDry()).toBe(r.form === 'evolved');
    });
  });
}
