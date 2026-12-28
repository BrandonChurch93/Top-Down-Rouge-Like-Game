// The Splitter's hand (ENEMIES-behaviours.md l.311 to l.358): Shell Snap, Elite Shell Snap, Split and Backlog
// Brood. Every expected number is a card's own measure by its name, a setting or a view of the data.
import { describe, expect, it } from 'vitest';
import { splitterChildren } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { keysOf, shapeTouches } from '../../../src/sim/enemies/hand';
import { classOf, markTougher, marked, num } from '../../../src/sim/enemies/reads';
import { broodPlaces, childClassOf, childCount, snapCap, splitter } from '../../../src/sim/enemies/splitter';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const SNAP = 'Shell Snap, Splitter';
const ELITE_SNAP = 'Elite Shell Snap, elite Splitter';
const SPLIT = 'Split, Splitter on death';
const BROOD = 'Backlog Brood, elite Splitter on death';
// A body whose roster names no count of children, and one whose roster names the other count.
const PLAIN = { land: 'LA4', name: 'Sand Wraith' };
const THREE = { land: 'LA2', name: 'Bramble Pod' };

/** A Splitter at the origin facing the rider, who stands `ahead` L to its right. */
function bedWith(form: 'regular' | 'elite', ahead: number, body = PLAIN): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([splitter]);
  bed.rider({ x: ahead, y: 0 });
  return { bed, e: bed.put(body.land, body.name, form, { x: 0, y: 0 }) };
}

/**
 * The rectangle a hazard hurts in, by its four corners on the floor's axes: the same whichever of its sides
 * the box's half vector lies along. The Splitter of these beds stands at the origin and faces +x.
 */
function rectOf(h: Hazard): { rear: number; front: number; left: number; right: number } {
  if (h.shape.kind !== 'box') throw new Error(`the snap's shape is a ${h.shape.kind}`);
  const { x, y, hx, hy, w } = h.shape;
  const len = Math.hypot(hx, hy);
  if (len === 0) throw new Error('the snap\'s box has no length');
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
    xs.push(x + a * hx - b * hy / len * w);
    ys.push(y + a * hy + b * hx / len * w);
  }
  return { rear: Math.min(...xs), front: Math.max(...xs), left: Math.min(...ys), right: Math.max(...ys) };
}

/** A snap's rectangle is the card's: from the body's centre `length` L ahead, half its width to each side. */
function isCardRect(h: Hazard, length: number, halfWidth: number): void {
  const rect = rectOf(h);
  expect(rect.rear).toBeCloseTo(0);
  expect(rect.front).toBeCloseTo(length);
  expect(rect.left).toBeCloseTo(0 - halfWidth);
  expect(rect.right).toBeCloseTo(halfWidth);
}

const births = (bed: HandBed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === 'splitter.birth');
const children = (bed: HandBed): Enemy[] => bed.children.filter((c) => !c.gone);

describe('Shell Snap, Splitter', () => {
  it('reads its measures by name', () => {
    for (const name of ['range_L', 'cooldown_s', 'tell_s', 'strike_s', 'boxLength_L', 'boxWidth_L', 'recovery_s', 'tougher_cooldown_s', 'cap', 'capLater', 'capLaterFromLand']) {
      expect(num(SNAP, name), name).toBeGreaterThan(0);
    }
    for (const name of ['range_L', 'cooldown_s', 'tell_s', 'strike_s', 'boxLength_L', 'boxWidth_L', 'recovery_s']) expect(num(ELITE_SNAP, name), name).toBeGreaterThan(0);
    expect(num(SNAP, 'tougher_cooldown_s')).toBeLessThan(num(SNAP, 'cooldown_s'));
    expect(num(SNAP, 'cap')).toBeLessThan(num(SNAP, 'capLater'));
    expect(num(ELITE_SNAP, 'boxLength_L')).toBeGreaterThan(num(SNAP, 'boxLength_L'));
    expect([classOf(SNAP), classOf(ELITE_SNAP)]).toEqual(['Graze', 'Hit']);
    expect([marked(SNAP, true), marked(SNAP, false), marked(ELITE_SNAP, false)]).toEqual([false, true, true]);
  });

  it('walks free out of its range, and snaps with no ground mark: the box in front, live for the strike, once', () => {
    const outside = bedWith('regular', num(SNAP, 'range_L') + num(SNAP, 'range_L'));
    expect(splitter.think(outside.bed.state, outside.bed.ctx, outside.e, outside.bed.host)).toBe('free');

    const { bed, e } = bedWith('regular', num(SNAP, 'range_L') / 2);
    const { state, ctx } = bed;
    const k = keysOf(e);
    bed.step();
    expect(k.st).toBe('tell');
    expect([k.dx, k.dy]).toEqual([1, 0]);
    bed.step(ctx.ticks(num(SNAP, 'tell_s')) - 1, () => {
      expect(state.hazards).toEqual([]);
      expect(k.st).toBe('tell');
      expect(e.pos).toEqual({ x: 0, y: 0 });
    });
    bed.step();
    expect(k.st).toBe('strike');
    const seen = [...bed.seen.values()];
    expect(seen.length).toBe(1);
    const box = seen[0]!.hazard;
    const r = num(SNAP, 'boxWidth_L') / 2;
    expect(box.phase).toBe('live');
    expect(box.class).toBe(classOf(SNAP));
    expect(box.once).toBe(true);
    expect(box.endAt - box.liveAt).toBe(ctx.ticks(num(SNAP, 'strike_s')));
    // What hurts is the card's rectangle itself, from the body's centre along its bearing (the keeper's row O778).
    isCardRect(box, num(SNAP, 'boxLength_L'), r);
    expect(bed.touches.map((t) => [t.tick, t.class, t.ownerId])).toEqual([[state.clock.tick, classOf(SNAP), e.id]]);
    // The strike's time, the recovery standing, then free with its cooldown from the recovery's end.
    bed.step(ctx.ticks(num(SNAP, 'strike_s')));
    expect(k.st).toBe('recover');
    bed.step(ctx.ticks(num(SNAP, 'recovery_s')));
    expect(k.st).toBe('move');
    expect(e.pos).toEqual({ x: 0, y: 0 });
    expect(k.cds[0]).toBe(state.clock.tick + ctx.ticks(num(SNAP, 'cooldown_s')));
    bed.step(ctx.ticks(num(SNAP, 'cooldown_s')) - 1, () => expect(k.st).toBe('move'));
    bed.step();
    expect(k.st).toBe('tell');
    expect(bed.touches.length).toBe(1);
  });

  it('a tougher body cools down sooner', () => {
    const { bed, e } = bedWith('regular', num(SNAP, 'range_L') / 2);
    const { state, ctx } = bed;
    markTougher(e);
    bed.step(1 + ctx.ticks(num(SNAP, 'tell_s')) + ctx.ticks(num(SNAP, 'strike_s')) + ctx.ticks(num(SNAP, 'recovery_s')));
    expect(keysOf(e).st).toBe('move');
    expect(keysOf(e).cds[0]).toBe(state.clock.tick + ctx.ticks(num(SNAP, 'tougher_cooldown_s')));
  });

  it('holds its attacks in progress to its cap, and to the later cap from the later land', () => {
    const count = (later: boolean): number => {
      const bed = makeHandBed([splitter]);
      if (later) bed.state.meta.level = { ...bed.state.meta.level, land: num(SNAP, 'capLaterFromLand') };
      bed.rider({ x: num(SNAP, 'range_L') / 2, y: 0 });
      const all: Enemy[] = [];
      for (let i = 0; i <= num(SNAP, 'capLater'); i++) all.push(bed.put(PLAIN.land, PLAIN.name, 'regular', { x: 0, y: 0 }));
      bed.step();
      expect(snapCap(bed.state)).toBe(all.filter((o) => keysOf(o).st === 'tell').length);
      return snapCap(bed.state);
    };
    expect([count(false), count(true)]).toEqual([num(SNAP, 'cap'), num(SNAP, 'capLater')]);
  });

  it('starts none while the host refuses a tell', () => {
    const { bed, e } = bedWith('regular', num(SNAP, 'range_L') / 2);
    bed.allow.start = false;
    bed.step();
    expect(keysOf(e).st).toBe('move');
  });
});

describe('Shell Snap needs an open front box', () => {
  it.each(['regular', 'elite'] as const)('%s cannot bite across a solid but snaps once it clears', form => {
    const heading = form === 'elite' ? ELITE_SNAP : SNAP;
    const ahead = num(heading, 'range_L');
    const { bed, e } = bedWith(form, ahead);
    const tell = bed.ctx.ticks(num(heading, 'tell_s'));
    bed.state.field.solids = [{ id: 1, class: 'wall', shape: { kind: 'capsule', x: ahead / 2, y: 0, hx: 0, hy: 2, r: 0.01 } }];
    bed.step(tell + 1);
    expect(bed.touches).toHaveLength(0);
    expect(keysOf(e).st).toBe('move');
    expect(bed.seen.size).toBe(0);
    bed.state.field.solids = [];
    bed.step(tell + 1);
    expect(bed.touches).toHaveLength(1);
  });

  it('checks the outer seam, not just the aim ray, and spends a clamp blocked during its tell', () => {
    const { bed, e } = bedWith('elite', num(ELITE_SNAP, 'range_L'));
    const edge = num(ELITE_SNAP, 'boxWidth_L') / 2;
    const post = { kind: 'circle' as const, x: 0.8, y: edge + 0.05, r: 0.1 };
    bed.state.field.solids = [{ id: 1, class: 'pillar', shape: post }];
    bed.step();
    expect(keysOf(e).st).toBe('move');
    post.y += post.r;
    bed.step();
    expect(bed.hazardsOf(e)[0]?.mark?.kind).toBe('clamp');
    post.y -= post.r;
    bed.step(bed.ctx.ticks(num(ELITE_SNAP, 'tell_s')));
    expect(bed.touches).toHaveLength(0);
    expect(bed.hazardsOf(e)).toHaveLength(0);
  });

  it('leaves the lateral exit open and does not round the locked front through a post', () => {
    const length = num(ELITE_SNAP, 'boxLength_L');
    const { bed, e } = bedWith('elite', length * 0.8);
    const post = { kind: 'circle' as const, x: length / 2, y: 0, r: 0.05 };
    bed.state.field.solids = [{ id: 1, class: 'small', shape: post }];
    bed.step();
    expect(keysOf(e).st).toBe('move');
    post.x = length + num(ELITE_SNAP, 'boxWidth_L') / 3;
    bed.step();
    const clamp = bed.hazardsOf(e)[0]!;
    expect(clamp.mark?.shape).toEqual(clamp.shape);
    bed.rider({ x: length / 2, y: num(ELITE_SNAP, 'boxWidth_L') + bed.ctx.data.number('rider_hurt_radius_L') });
    bed.step(bed.ctx.ticks(num(ELITE_SNAP, 'tell_s')));
    expect(clamp.phase).toBe('live');
    expect(clamp.shape).toEqual(clamp.mark?.shape);
    expect(bed.touches).toHaveLength(0);
  });
});

describe('Elite Shell Snap, elite Splitter', () => {
  it('lays its Clamp box for the tell, snaps a Hit in it, and cools down after its recovery', () => {
    const { bed, e } = bedWith('elite', (num(SNAP, 'range_L') + num(ELITE_SNAP, 'range_L')) / 2);
    const { state, ctx } = bed;
    const k = keysOf(e);
    // Farther than the regular's range, inside the elite's.
    expect(state.rider.pos.x).toBeGreaterThan(num(SNAP, 'range_L'));
    expect(state.rider.pos.x).toBeLessThanOrEqual(num(ELITE_SNAP, 'range_L'));
    bed.step();
    expect(k.st).toBe('tell');
    const box = bed.hazardsOf(e);
    const r = num(ELITE_SNAP, 'boxWidth_L') / 2;
    expect(box.length).toBe(1);
    expect(box[0]!.phase).toBe('tell');
    expect(box[0]!.class).toBe(classOf(ELITE_SNAP));
    isCardRect(box[0]!, num(ELITE_SNAP, 'boxLength_L'), r);
    expect(box[0]!.liveAt).toBe(state.clock.tick + ctx.ticks(num(ELITE_SNAP, 'tell_s')));
    expect(box[0]!.endAt - box[0]!.liveAt).toBe(ctx.ticks(num(ELITE_SNAP, 'strike_s')));
    bed.step(ctx.ticks(num(ELITE_SNAP, 'tell_s')));
    expect(k.st).toBe('strike');
    expect(bed.touches.map((t) => [t.tick, t.class, t.id])).toEqual([[state.clock.tick, classOf(ELITE_SNAP), box[0]!.id]]);
    bed.step(ctx.ticks(num(ELITE_SNAP, 'strike_s')) + ctx.ticks(num(ELITE_SNAP, 'recovery_s')));
    expect(k.st).toBe('move');
    expect(k.cds[0]).toBe(state.clock.tick + ctx.ticks(num(ELITE_SNAP, 'cooldown_s')));
    expect(bed.seen.size).toBe(1);
  });
});

describe('Split, Splitter on death', () => {
  it('reads its measures by name, and its children from the data and the roster', () => {
    for (const name of ['childOffset_L', 'tell_s', 'rise_s', 'childGrace_s', 'broodCap']) expect(num(SPLIT, name), name).toBeGreaterThan(0);
    expect(num(SPLIT, 'rise_s')).toBeLessThan(num(SPLIT, 'childGrace_s'));
    const { ctx, data } = makeHandBed([splitter]);
    expect(childCount(ctx, bodyId(data, PLAIN.land, PLAIN.name))).toBe(splitterChildren(false));
    expect(childCount(ctx, bodyId(data, THREE.land, THREE.name))).toBe(splitterChildren(true));
    expect(splitterChildren(true)).not.toBe(splitterChildren(false));
    expect(childClassOf(false)).toBe('Fodder');
    expect(childClassOf(true)).toBe('Light');
  });

  for (const body of [PLAIN, THREE]) {
    it(`lays a harmless birth circle a child of ${body.name}, the first away from the rider, and the children rise at the tell's end`, () => {
      const { bed, e } = bedWith('regular', num(SNAP, 'range_L') + num(SPLIT, 'childOffset_L') + num(SPLIT, 'childOffset_L'), body);
      const { state, ctx, data } = bed;
      const n = childCount(ctx, e.body);
      const r = data.number(`enemy_${childClassOf(false).toLowerCase()}_body_radius_L` as SettingName);
      bed.kill(e);
      const at = state.clock.tick;
      const circles = births(bed);
      expect(circles.length).toBe(n);
      const offset = num(SPLIT, 'childOffset_L');
      circles.forEach((h, i) => {
        expect(h.phase).toBe('tell');
        expect(h.raw).toBe(0);
        expect(h.own['effect']).toBe('none');
        expect(h.own['stays']).toBe(true);
        // Never live: the tell ends on the tick the circle is spent.
        expect([h.liveAt, h.endAt]).toEqual([at + ctx.ticks(num(SPLIT, 'tell_s')), at + ctx.ticks(num(SPLIT, 'tell_s'))]);
        expect(h.shape.kind).toBe('circle');
        if (h.shape.kind !== 'circle') return;
        expect(h.shape.r).toBe(r);
        // The first away from the rider (to the left of the corpse), the rest equally spaced.
        const a = Math.PI + (i * (Math.PI + Math.PI)) / n;
        expect(h.shape.x).toBeCloseTo(Math.cos(a) * offset);
        expect(h.shape.y).toBeCloseTo(Math.sin(a) * offset);
      });
      // The rider rides over a circle: it never hurts.
      const first = circles[0]!.shape;
      if (first.kind === 'circle') bed.rider({ x: first.x, y: first.y + r + data.number('rider_body_radius_L') });
      bed.step(ctx.ticks(num(SPLIT, 'tell_s')) - 1, () => expect(children(bed)).toEqual([]));
      bed.step();
      expect(bed.touches).toEqual([]);
      expect(births(bed)).toEqual([]);
      const born = children(bed);
      expect(born.length).toBe(n);
      for (const c of born) {
        expect(c.hpClass).toBe(childClassOf(false));
        expect(c.body).toBe(e.body);
        expect(c.ai['parent']).toBe(e.id);
      }
      expect(born.map((c) => [c.pos.x, c.pos.y])).toEqual(circles.map((h) => (h.shape.kind === 'circle' ? [h.shape.x, h.shape.y] : [])));
    });
  }

  it('gives a child its rise standing and its grace without contact, then lets it walk; a child never snaps and never splits', () => {
    const { bed, e } = bedWith('regular', num(SNAP, 'range_L') + num(SPLIT, 'childOffset_L') + num(SPLIT, 'childOffset_L'));
    const { state, ctx } = bed;
    bed.kill(e);
    bed.step(ctx.ticks(num(SPLIT, 'tell_s')));
    const child = children(bed)[0]!;
    const bornAt = state.clock.tick;
    const says = (): string => {
      child.contact = true;
      return splitter.think(state, ctx, child, bed.host);
    };
    // The rider on the child: no snap ever.
    bed.rider({ x: child.pos.x, y: child.pos.y });
    for (let t = bornAt; t < bornAt + ctx.ticks(num(SPLIT, 'childGrace_s')) + ctx.ticks(num(SPLIT, 'rise_s')); t++) {
      state.clock.tick = t;
      const said = says();
      expect(said, `tick ${t - bornAt}`).toBe(t < bornAt + ctx.ticks(num(SPLIT, 'rise_s')) ? 'busy' : 'free');
      expect(child.contact, `tick ${t - bornAt}`).toBe(t >= bornAt + ctx.ticks(num(SPLIT, 'childGrace_s')));
      expect(keysOf(child).st).toBe('move');
    }
    bed.kill(child);
    expect(births(bed)).toEqual([]);
    expect(state.hazards).toEqual([]);
  });

  it('moves a place that is not clear a quarter turn along the circle, and skips one with no clear quarter', () => {
    const { bed, e } = bedWith('regular', num(SNAP, 'range_L') + num(SPLIT, 'childOffset_L') + num(SPLIT, 'childOffset_L'));
    const { state, ctx, data } = bed;
    const offset = num(SPLIT, 'childOffset_L');
    const r = data.number('enemy_fodder_body_radius_L');
    const n = splitterChildren(false);
    const open = broodPlaces(state, ctx, e.pos, Math.PI, n, r);
    expect(open.length).toBe(n);
    // The rider stands on the first place: it goes a quarter turn on.
    bed.rider({ x: open[0]!.x, y: open[0]!.y });
    const moved = broodPlaces(state, ctx, e.pos, Math.PI, n, r);
    expect(moved.length).toBe(n);
    expect(moved[0]!.x).toBeCloseTo(Math.cos(Math.PI + Math.PI / 2) * offset);
    expect(moved[0]!.y).toBeCloseTo(Math.sin(Math.PI + Math.PI / 2) * offset);
    expect(moved[1]).toEqual(open[1]);
    // A place already taken is not clear: the first goes on, and no two places overlap.
    bed.rider({ x: offset + offset + offset, y: 0 });
    const beside = broodPlaces(state, ctx, e.pos, Math.PI, n, r, [open[0]!]);
    expect(beside.length).toBe(n);
    expect(beside[0]).toEqual(moved[0]);
    const twice = broodPlaces(state, ctx, e.pos, Math.PI, n + n, r, [open[0]!]);
    for (const [i, p] of twice.entries()) {
      expect(Math.sqrt((p.x - open[0]!.x) * (p.x - open[0]!.x) + (p.y - open[0]!.y) * (p.y - open[0]!.y))).toBeGreaterThanOrEqual(r + r);
      for (const q of twice.slice(i + 1)) expect(Math.sqrt((p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y))).toBeGreaterThanOrEqual(r + r);
    }
    // A live hazard over the whole circle: no place is clear, and the brood is none.
    state.hazards.push({ ...structuredClone(liveDisk(bed, offset + r)) });
    expect(broodPlaces(state, ctx, e.pos, Math.PI, n, r)).toEqual([]);
    state.hazards = [];
    // A place the host's cap refuses bears no child and leaves no wait.
    bed.rider({ x: offset + offset + offset, y: 0 });
    bed.allow.child = (pos) => pos.x < 0;
    bed.kill(e);
    bed.step(ctx.ticks(num(SPLIT, 'tell_s')));
    expect(children(bed).length).toBe(n - 1);
    expect(state.hazards).toEqual([]);
  });

  it('holds the broods under way to its cap: a Splitter killed at the cap breaks into none', () => {
    const bed = makeHandBed([splitter]);
    const { ctx } = bed;
    const far = num(SPLIT, 'childOffset_L') * (num(SPLIT, 'broodCap') + num(SPLIT, 'broodCap') + num(SPLIT, 'broodCap'));
    bed.rider({ x: 0, y: far });
    const all: Enemy[] = [];
    for (let i = 0; i <= num(SPLIT, 'broodCap'); i++) all.push(bed.put(PLAIN.land, PLAIN.name, 'regular', { x: i * far, y: 0 }));
    const n = childCount(ctx, all[0]!.body);
    for (const e of all) bed.kill(e);
    expect(births(bed).length).toBe(n * num(SPLIT, 'broodCap'));
    // A brood counts while a child of it lives.
    bed.step(ctx.ticks(num(SPLIT, 'tell_s')));
    const late = bed.put(PLAIN.land, PLAIN.name, 'regular', { x: 0 - far, y: 0 });
    bed.kill(late);
    expect(births(bed)).toEqual([]);
    for (const c of children(bed).filter((c) => c.ai['parent'] === all[0]!.id)) bed.kill(c);
    const next = bed.put(PLAIN.land, PLAIN.name, 'regular', { x: 0 - far, y: far });
    bed.kill(next);
    expect(births(bed).length).toBe(n);
  });
});

describe('Backlog Brood, elite Splitter on death', () => {
  it('reads its measures by name', () => {
    for (const name of ['secondGap_s', 'secondTell_s', 'secondChildren']) expect(num(BROOD, name), name).toBeGreaterThan(0);
    expect(num(BROOD, 'secondTell_s')).toBeGreaterThan(num(SPLIT, 'tell_s'));
  });

  it('bears the first group as a Split, then one more child at an unused place after its gap and its longer tell', () => {
    const { bed, e } = bedWith('elite', num(ELITE_SNAP, 'range_L') + num(SPLIT, 'childOffset_L') + num(SPLIT, 'childOffset_L'));
    const { state, ctx } = bed;
    const n = childCount(ctx, e.body);
    bed.kill(e);
    const at = state.clock.tick;
    expect(births(bed).length).toBe(n);
    const firstRise = at + ctx.ticks(num(SPLIT, 'tell_s'));
    const cue = firstRise + ctx.ticks(num(SPLIT, 'rise_s')) + ctx.ticks(num(BROOD, 'secondGap_s'));
    bed.step(firstRise - at);
    expect(children(bed).length).toBe(n);
    const firstPlaces = children(bed).map((c) => ({ ...c.pos }));
    bed.step(cue - firstRise - 1, () => expect(births(bed)).toEqual([]));
    bed.step();
    // The second cue: its circles at places the first group did not use, on the same circle round the corpse.
    const second = births(bed);
    expect(second.length).toBe(num(BROOD, 'secondChildren'));
    for (const h of second) {
      expect(h.endAt).toBe(cue + ctx.ticks(num(BROOD, 'secondTell_s')));
      expect(h.raw).toBe(0);
      if (h.shape.kind !== 'circle') continue;
      const p = { x: h.shape.x, y: h.shape.y };
      expect(Math.sqrt(p.x * p.x + p.y * p.y)).toBeCloseTo(num(SPLIT, 'childOffset_L'));
      for (const used of firstPlaces) expect(shapeTouches(h.shape, used, 0)).toBe(false);
    }
    bed.step(ctx.ticks(num(BROOD, 'secondTell_s')) - 1, () => expect(children(bed).length).toBe(n));
    bed.step();
    expect(children(bed).length).toBe(n + num(BROOD, 'secondChildren'));
    expect(state.hazards).toEqual([]);
    expect(bed.touches).toEqual([]);
    // The brood is one: no third group.
    bed.step(cue - at + ctx.ticks(num(BROOD, 'secondTell_s')));
    expect(children(bed).length).toBe(n + num(BROOD, 'secondChildren'));
  });

  it('skips both used birth points when the rider blocks the first Backlog midpoint', () => {
    const offset = num(SPLIT, 'childOffset_L');
    const { bed, e } = bedWith('elite', 3 * offset);
    bed.kill(e);
    // With the rider east, the first pair took west and east. Their
    // circles will be gone by the time the rider blocks the -y midpoint.
    const used = births(bed).map(h => h.shape);
    expect(used).toHaveLength(2);
    const seed = bed.state.hazards.find(h => h.own['hand'] === 'splitter.seed')!;
    bed.step(seed.endAt - bed.state.clock.tick - 1);
    bed.rider({ x: 0, y: -offset });
    bed.step();
    const second = births(bed);
    expect(second).toHaveLength(1);
    const point = second[0]!.shape;
    if (point.kind !== 'circle') throw new Error('expected a birth circle');
    for (const old of used) expect(shapeTouches(old, point, point.r)).toBe(false);
    expect(point.y).toBeCloseTo(offset);
    bed.step(bed.ctx.ticks(num(BROOD, 'secondTell_s')));
    expect(children(bed)).toHaveLength(3);
    expect(children(bed)[2]!.pos).toEqual({ x: point.x, y: point.y });
  });

  it('keeps one brood place through both groups, and a regular bears no second group', () => {
    const elite = bedWith('elite', num(ELITE_SNAP, 'range_L') + num(SPLIT, 'childOffset_L') + num(SPLIT, 'childOffset_L'));
    elite.bed.kill(elite.e);
    const ids = new Set(elite.bed.state.hazards.map((h) => h.own['brood']));
    expect([...ids]).toEqual([elite.e.id]);
    expect(elite.bed.state.hazards.filter((h) => h.own['hand'] === 'splitter.seed').length).toBe(1);

    const regular = bedWith('regular', num(SNAP, 'range_L') + num(SPLIT, 'childOffset_L') + num(SPLIT, 'childOffset_L'));
    regular.bed.kill(regular.e);
    expect(regular.bed.state.hazards.filter((h) => h.own['hand'] === 'splitter.seed')).toEqual([]);
  });
});

/** A live disk round the origin, as a hazard of another body. */
function liveDisk(bed: HandBed, r: number): Hazard {
  const probe = makeHandBed([splitter]);
  const e = probe.put(PLAIN.land, PLAIN.name, 'elite', { x: 0, y: 0 });
  probe.rider({ x: num(ELITE_SNAP, 'range_L') / 2, y: 0 });
  probe.step();
  const h = structuredClone(probe.hazardsOf(e)[0]!);
  return { ...h, id: bed.state.nextId.hazard + 1, phase: 'live', shape: { kind: 'circle', x: 0, y: 0, r } };
}
