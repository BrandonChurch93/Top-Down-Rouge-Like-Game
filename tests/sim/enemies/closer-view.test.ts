// The enemies' rules that read the view, asked at every closer view the data names (the lead's rule of
// Dec 5, 2026, 7:55 PM MT, (ii): "where a rule itself reads the view (a card that begins only in sight, a
// body born off the screen, a cap counted by the view) add ONE test of that rule at the closer view").
// The beds of briar-snags.test.ts, glamour.test.ts, glamour.hounds.test.ts, glamour.hold.test.ts and
// tests/sound/glamour.test.ts stand on the view of 1 by name: their bodies are laid at places reckoned for
// that view. What they would otherwise leave unasked at a closer view is asked here, of each rule once:
//  - the gate of a new tell: a body out of sight begins none (BALANCE-feel.md l.404, l.105);
//  - the Fae Glamour's copy: shown to a carrier in sight and to none out of it, and the cap counted on the
//    carriers in sight (ENEMIES-behaviours.md l.594, l.199).
// The Plunderer's rule of the camera's edge is asked at every view in plunderer.test.ts itself.
// No figure of a view is typed: every place is reckoned from the bed's own view, and the views are the rows
// of the setting `field_zoom_start_choices` under 1.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { COPY, GLAMOUR_CARRIERS, copyOf, copyOffset, formed, glamourMeasures } from '../../../src/sim/enemies/glamour';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';
import { VIEW_OF_ONE, bodiesOf, closerViews, makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop, at least
 * 60,000 for one that reads a pack ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the lesser the rule names, for a bed laid by hand that rides no level. A limit of the clock only: no rule of the game reads it and no expect
 * is moved.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const VIEWS = closerViews(makeBed().data);
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
/** How far past the view's lower edge a body's box lies (under 0: some of it is in the view). */
const below = (bed: Bed, e: Enemy): number => e.pos.y - e.radius - (bed.state.view.y + bed.state.view.h / 2);

describe('the closer views the data names', () => {
  it('there is one at least, each under the view of 1, and a bed laid on one stands on it', () => {
    expect(VIEWS.length).toBeGreaterThan(0);
    const one = makeBed(undefined, VIEW_OF_ONE).state.view;
    for (const zoom of VIEWS) {
      const view = makeBed(undefined, zoom).state.view;
      expect(view.zoom).toBe(zoom);
      expect(view.w).toBeCloseTo(one.w * zoom);
      expect(view.h).toBeCloseTo(one.h * zoom);
    }
  });
});

describe.each(VIEWS)('at a view of %s: a body begins a tell in sight alone (BALANCE-feel.md l.404, l.105)', (zoom) => {
  /**
   * A body of the first Ride with a card, standing (a zero speed) below the view's centre with the knight
   * beside it in the middle of its card's band; `down` says how far below. The ticks it is given: its
   * grace and a second, a bound of the test's own. True when it stood in a tell within them.
   */
  function told(bed: Bed, down: (e: Enemy) => number): { e: Enemy; told: boolean } {
    const view = bed.state.view;
    const of = bodiesOf(bed).find((b) => b.form === 'regular' && bodyDef(bed.data, b.body, b.form).cards.length > 0);
    if (!of) throw new Error('The first Ride teaches no regular body with a card');
    const e = bed.put(of.body, 'regular', { x: view.x, y: view.y });
    const card = bodyDef(bed.data, e.body, e.form).cards[0]!;
    e.pos = { x: view.x, y: view.y + down(e) };
    bed.state.rider.pos = { x: e.pos.x - (card.minL + card.rangeL) / 2, y: e.pos.y };
    let seen = false;
    for (let i = 0; i < graceTicks(bed) + bed.data.stepHz && !seen; i++) {
      e.slowMult = 0;
      bed.step();
      seen = e.act?.state === 'tell';
    }
    return { e, told: seen };
  }
  /** Midway between the lower edge of this view and that of the view of 1: in sight at 1, out of sight here. */
  const between = (bed: Bed): number => (bed.state.view.h / 2 + makeBed(undefined, VIEW_OF_ONE).state.view.h / 2) / 2;

  it('a body that stands whole past the view\'s edge, in its card\'s band, begins no tell and has no first tick on screen', () => {
    const bed = makeBed(undefined, zoom);
    const out = told(bed, () => between(bed));
    expect(below(bed, out.e)).toBeGreaterThan(0);
    expect(out.told).toBe(false);
    expect(out.e.onScreenTick).toBeLessThan(0);
    expect(bed.state.hazards.filter((h) => h.ownerId === out.e.id)).toEqual([]);
  });

  it('control: the same place is in sight at the view of 1, and the body tells there', () => {
    const one = makeBed(undefined, VIEW_OF_ONE);
    const out = told(one, () => between(makeBed(undefined, zoom)));
    expect(below(one, out.e)).toBeLessThan(0);
    expect(out.told).toBe(true);
  });

  it('a body that stands just inside this view\'s edge tells, after its grace', () => {
    const bed = makeBed(undefined, zoom);
    const out = told(bed, (e) => bed.state.view.h / 2 - e.radius - e.radius);
    expect(below(bed, out.e)).toBeLessThan(0);
    expect(out.told).toBe(true);
    expect(out.e.onScreenTick).toBeGreaterThanOrEqual(0);
    expect(bed.state.clock.tick).toBeGreaterThanOrEqual(out.e.onScreenTick + graceTicks(bed));
  });
});

describe.each(VIEWS)('at a view of %s: the Fae Glamour\'s copy is shown in sight alone, and its cap is counted there (ENEMIES-behaviours.md l.594, l.199)', (zoom) => {
  const LAND = 'LA7';
  const CAP = 'LandRule.FaeGlamourCap';
  const BOLT = 'Single Bolt, Skirmisher';
  const SNAP = 'Shell Snap, Splitter';
  const [, WISP, CHANGELING] = GLAMOUR_CARRIERS as [string, string, string];
  const appearTicks = (bed: Bed): number => bed.ctx.ticks(glamourMeasures().appear);
  const standing = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === COPY && h.phase !== 'spent');

  /** A bed on the rule's land at the first level where the rule's own cap holds (l.523), on this view. */
  function bedAt(): Bed {
    const bed = makeBed(undefined, zoom);
    bed.state.meta.level = { ...bed.state.meta.level, land: Number(LAND.replace(/\D/g, '')), level: 1 };
    const own = bed.data.number(CAP);
    const levels = bed.data.tables.rosters.length * own + bed.data.stepHz;
    for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) {
      if (level > levels) throw new Error(`No level of ${LAND} holds the rule's own cap`);
      bed.state.meta.level = { ...bed.state.meta.level, level };
    }
    return bed;
  }
  /** How far a carrier's own card reaches from its feet (as glamour.hold.test.ts reads it). */
  function reach(bed: Bed, e: Enemy): number {
    const name = bodyDef(bed.data, e.body, e.form).name;
    if (name === WISP) return num(BOLT, 'range_L');
    if (name === CHANGELING) return num(SNAP, 'range_L');
    return bodyDef(bed.data, e.body, e.form).cards[0]!.rangeL;
  }
  /**
   * A carrier at a zero speed, `row` rows below the knight. In sight: to the knight's right, a third of the
   * way from its card's reach to the place where its box and its copy's still lie whole in the view; where
   * the view is too close to hold such a place on that line, the same on the line to the view's lower right
   * corner, the longest the view holds. Out of sight: its whole box past the view's right edge by its own
   * radius.
   */
  function put(bed: Bed, name: string, inSight: boolean, row = 0): Enemy {
    const view = bed.state.view;
    const rider = bed.state.rider.pos;
    const probe = bed.put(bodyId(bed.data, LAND, name), 'regular', { x: rider.x, y: rider.y });
    const r = probe.radius;
    const keep = r + copyOffset(probe) + r;
    const from = reach(bed, probe);
    enemies.remove(bed.state, bed.ctx, probe.id, 'silent');
    const lay = (x: number, y: number): Enemy => {
      const e = bed.put(bodyId(bed.data, LAND, name), 'regular', { x, y: y + row * copyOffset(probe) * 3 });
      e.slowMult = 0;
      return e;
    };
    if (!inSight) return lay(view.x + view.w / 2 + r + r, rider.y);
    const right = view.x + view.w / 2 - keep - rider.x;
    // Room worth the name: a radius of the body at the least, so that its feet do not stand on the reach's own line.
    if (right - from > r) return lay(rider.x + from + (right - from) / 3, rider.y);
    const corner = { x: view.x + view.w / 2 - keep - rider.x, y: view.y + view.h / 2 - keep - rider.y };
    const far = Math.sqrt(corner.x * corner.x + corner.y * corner.y);
    if (!(far - from > r)) throw new Error(`${name}: no place in sight and out of its card's reach at a view of ${zoom}`);
    const at = from + (far - from) / 3;
    return lay(rider.x + (corner.x / far) * at, rider.y + (corner.y / far) * at);
  }
  /** The ticks in which a copy that may begin has begun and stands whole: the grace, the appearance, and one. */
  const longEnough = (bed: Bed): number => graceTicks(bed) + appearTicks(bed) + 1;
  function stand(bed: Bed, bodies: readonly Enemy[], ticks: number): void {
    for (let i = 0; i < ticks; i++) {
      for (const e of bodies) e.slowMult = 0;
      bed.step();
    }
  }

  it.each(GLAMOUR_CARRIERS)('a %s in sight and out of its card\'s reach is shown its copy after its grace, whole after the plan\'s time', (name) => {
    const bed = bedAt();
    const e = put(bed, name, true);
    stand(bed, [e], longEnough(bed));
    expect(e.onScreenTick).toBeGreaterThanOrEqual(0);
    const h = copyOf(bed.state, e);
    expect(h, 'a copy').toBeDefined();
    expect(formed(bed.state, h!)).toBe(true);
  });

  it.each(GLAMOUR_CARRIERS)('a %s whole past the view\'s edge is shown none, however long it stands there', (name) => {
    const bed = bedAt();
    const e = put(bed, name, false);
    stand(bed, [e], longEnough(bed) + longEnough(bed));
    expect(e.onScreenTick).toBeLessThan(0);
    expect(copyOf(bed.state, e)).toBeUndefined();
    expect(standing(bed)).toEqual([]);
  });

  it('the cap is counted on the carriers in sight: one more of them than the cap stand in sight and the cap\'s number of copies stands; one out of sight takes no place', () => {
    const bed = bedAt();
    const cap = bed.data.number(CAP);
    // One out of sight first: it holds no place of the cap.
    const out = put(bed, CHANGELING, false);
    const rows = Array.from({ length: cap + 1 }, (_, i) => (i % 2 === 0 ? i / 2 : 0 - (i + 1) / 2));
    const seen = rows.map((row) => put(bed, CHANGELING, true, row));
    stand(bed, [out, ...seen], longEnough(bed));
    for (const e of seen) expect(e.onScreenTick).toBeGreaterThanOrEqual(0);
    expect(copyOf(bed.state, out)).toBeUndefined();
    expect(standing(bed)).toHaveLength(cap);
    expect(seen.filter((e) => copyOf(bed.state, e) !== undefined)).toHaveLength(cap);
  });
});
