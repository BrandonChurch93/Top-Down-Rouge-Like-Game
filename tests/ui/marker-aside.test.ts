// THE BOSS'S MARKER STOOD ASIDE FROM THE START OF HIS OWN MARK, the reader alone (src/ui/marker-aside.ts,
// markerAside; row O1811). The ridden measure is tests/app/lord-marker-over-mark.test.ts; this file holds the
// rule's every branch on a bed, where the ride meets only some of them.
//
// THE RULE, the screens app builder's PICK of Dec 10, 2026, 6:02 AM MT: "while the start of a mark of his that
// has a way lies under the marker's box, the marker stands aside along its own border, by the plan's inset
// (BALANCE-feel.md l.405), to the side its own place lies on, the roomier side where middle on middle, unmoved
// where neither fits; back at its place the step the start is clear. The place alone, no look."
//
// THE BED: a fight standing in a window, the lord's body out of sight at a bearing from the view's middle (one
// of WAYS), his marker laid by its own reader (src/ui/edge-marker.ts, bossMarker), and a mark of his whose
// start is put at a share of the marker's own box. No number of the game is typed: the shares, the bearings
// and the marks' lengths are this file's own choices.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { cos, sin, TAU } from '../../src/core/math';
import { proseNumber } from '../../src/data/index';
import { laneBox, laneTold } from '../../src/sim/boss/lane';
import type { Lane } from '../../src/sim/boss/lane';
import { addHazard } from '../../src/sim/contract/index';
import type { Enemy, Hazard, State } from '../../src/sim/contract/index';
import { stampedeLaneWidthL } from '../../src/sim/director/index';
import { borderSpan, bossMarker, bossMarkerForm, bossSafe, markerSource, OPPOSITE } from '../../src/ui/edge-marker';
import type { Side } from '../../src/ui/edge-marker';
import type { LayoutElement } from '../../src/ui/layouts';
import { markerAside, markStarts } from '../../src/ui/marker-aside';
import { pinnedRect } from '../../src/ui/window-rule';
import type { Pin, Rect, WindowLayout } from '../../src/ui/window-rule';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';
import { READS_FILES_MS } from './fit/patience';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2; // the middle of a length: half of it
const QUARTERS = 4; // the four ways of the screen's sides: a count of ways, not a value of the game
const WAYS = QUARTERS + QUARTERS; // the four ways and one between each two: a count of ways
const SIDES = Object.keys(OPPOSITE) as Side[];
type Box = [number, number, number, number];
type Point = { x: number; y: number };
/** What a sum of floats may stand off its whole by, in the layout's units and in pixels: the arithmetic's hair, no value of the game. */
const HAIR = 1e-6;
/** Shares of the marker's box a start is put at, along its border: nearer its low end, its middle, nearer its high end. */
const LOW_SHARE = 1 / QUARTERS;
const MIDDLE_SHARE = 1 / HALF;
const HIGH_SHARE = 1 - LOW_SHARE;

const sideOf = (marker: LayoutElement): Side => SIDES.find((s) => marker.name.endsWith(`, ${s}`))!;
const lies = (side: Side): boolean => side === 'top' || side === 'bottom';
/** The plan's inset, in the layout's units, as the reader keeps it. */
const roomOf = (state: State, lay: WindowLayout): number => ((proseNumber('edge_marker_inset_below_top_hud_L') / state.view.h) * lay.heightPx) / lay.pxPerUnit;
const rectOf = (lay: WindowLayout, el: LayoutElement): Rect => {
  const [x, y, width, height] = el.box as Box;
  return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
};
const toGround = (state: State, lay: WindowLayout, p: Point): Point => {
  const v = state.view;
  return { x: v.x - v.w / HALF + (p.x / lay.widthPx) * v.w, y: v.y - v.h / HALF + (p.y / lay.heightPx) * v.h };
};
const toWindow = (state: State, lay: WindowLayout, p: Point): Point => {
  const v = state.view;
  return { x: ((p.x - (v.x - v.w / HALF)) / v.w) * lay.widthPx, y: ((p.y - (v.y - v.h / HALF)) / v.h) * lay.heightPx };
};
const under = (r: Rect, p: Point): boolean => p.x >= r.x && p.x <= r.x + r.width && p.y >= r.y && p.y <= r.y + r.height;

/** A fight standing in a window, the lord's body out of sight at a bearing, his marker laid by its own reader. */
function bed(window: string, way: number) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const v = state.view;
  const dir = (TAU * way) / WAYS;
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
  // Beyond the screen whatever the bearing: the view's width and its height from its middle.
  const at = { x: v.x + cos(dir) * (v.w + v.h), y: v.y + sin(dir) * (v.w + v.h) };
  state.enemies.push({ ...(state.enemies[0] ?? {}), id, pos: at, gone: false } as unknown as Enemy);
  state.boss = { fight: 0, last: false, card: '', enemyId: id, stage: 'fight', warningUntil: state.run.gateTick, ring: null, open: false, openUntil: state.run.gateTick } as unknown as State['boss'];
  const lay = core.layout();
  const source = markerSource(state)!;
  const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
  const marker = bossMarker(form, state, lay)!;
  const side = sideOf(marker);
  const rect = rectOf(lay, marker);
  /** The ground under a share of the marker's box: `share` along its border, the middle across it. */
  const spot = (share: number, box: Rect = rect): Point => toGround(state, lay, lies(side)
    ? { x: box.x + box.width * share, y: box.y + box.height / HALF }
    : { x: box.x + box.width / HALF, y: box.y + box.height * share });
  const when = state.clock.tick + core.data.stepHz;
  /** A lane of his from a place of the ground to the rider, in its tell: the card's rectangle rides in its mark. */
  const lane = (from: Point, more: Partial<Hazard> = {}): Hazard => {
    const told: Lane = { x0: from.x, y0: from.y, x1: state.rider.pos.x, y1: state.rider.pos.y, r: stampedeLaneWidthL() / HALF };
    return addHazard(state, { ownerId: id, owner: 'boss', class: 'Graze', phase: 'tell', liveAt: when, endAt: when, once: false, raw: 0, attack: 'A lane', own: {}, shape: laneTold(told), mark: { kind: 'lane', shape: laneBox(told), from: state.clock.tick }, ...more });
  };
  /** A mark of his with no rectangle: its shape alone is what is painted. */
  const bare = (shape: Hazard['shape'], more: Partial<Hazard> = {}): Hazard =>
    addHazard(state, { ownerId: id, owner: 'boss', class: 'Graze', phase: 'tell', liveAt: when, endAt: when, once: false, raw: 0, attack: 'A mark', own: {}, shape, ...more });
  return { state, lay, marker, side, rect, spot, lane, bare, id, safe: bossSafe(state.view) };
}
type Bed = ReturnType<typeof bed>;

/**
 * Where the rule puts the marker along its border, in the layout's units, for starts at these places along it:
 * the oracle, written from the builder's words and not from the reader. Null: unmoved.
 */
function ruled(b: Bed, starts: readonly number[]): { to: number | null; went: 'own' | 'far' | 'none'; way: 'after' | 'before' } {
  const [x, y, w, h] = b.marker.box as Box;
  const [at, size] = lies(b.side) ? [x, w] : [y, h];
  const room = roomOf(b.state, b.lay);
  const { low, high } = borderSpan(b.safe, b.side, b.state.view, b.lay);
  const first = Math.min(...starts);
  const last = Math.max(...starts);
  const after = last + room;
  const before = first - room - size;
  const fits = (to: number): boolean => to >= low - HAIR && to + size <= high + HAIR;
  const middle = at + size / HALF;
  const theirs = (first + last) / HALF;
  const afterFirst = middle > theirs + HAIR || (Math.abs(middle - theirs) <= HAIR && high - last >= first - low);
  const [own, far] = afterFirst ? [after, before] : [before, after];
  if (fits(own)) return { to: own, went: 'own', way: afterFirst ? 'after' : 'before' };
  if (fits(far)) return { to: far, went: 'far', way: afterFirst ? 'before' : 'after' };
  return { to: null, went: 'none', way: afterFirst ? 'after' : 'before' };
}

/** A start's place along the marker's border, in the layout's units of the marker's own box. */
function alongOf(b: Bed, ground: Point): number {
  const p = toWindow(b.state, b.lay, ground);
  const [x, y] = b.marker.box as Box;
  return lies(b.side) ? x + (p.x - b.rect.x) / b.lay.pxPerUnit : y + (p.y - b.rect.y) / b.lay.pxPerUnit;
}

/** What is held of a marker stood aside: along its own border alone, where the rule puts it, over no start, the rest as it was. */
function heldAside(where: string, b: Bed, laid: LayoutElement | null, starts: readonly Point[]): ReturnType<typeof ruled> {
  const rule = ruled(b, starts.map((p) => alongOf(b, p)));
  expect(laid, where).not.toBeNull();
  if (rule.to === null) { expect(laid, `${where}: neither side fits, the marker itself`).toBe(b.marker); return rule; }
  const [x, y, w, h] = b.marker.box as Box;
  const [lx, ly, lw, lh] = laid!.box as Box;
  expect([lw, lh], `${where}: its size`).toEqual([w, h]);
  if (lies(b.side)) { expect(ly, `${where}: on its own border`).toBe(y); expect(Math.abs(lx - rule.to), `${where}: where the rule puts it`).toBeLessThan(HAIR); }
  else { expect(lx, `${where}: on its own border`).toBe(x); expect(Math.abs(ly - rule.to), `${where}: where the rule puts it`).toBeLessThan(HAIR); }
  const rect = rectOf(b.lay, laid!);
  for (const p of starts) expect(under(rect, toWindow(b.state, b.lay, p)), `${where}: over no start`).toBe(false);
  expect({ ...laid!, box: null }, `${where}: nothing else of the marker is changed`).toEqual({ ...b.marker, box: null });
  return rule;
}

describe('O1811: the boss\'s marker stands aside from the start of his own mark (markerAside)', () => {
  it('the four judged windows of the showcase', () => { expect(WINDOWS.length).toBe(QUARTERS); }, READS_FILES_MS);

  for (const window of WINDOWS) {
    it(`${window}: one lane's start under the marker, nearer its low end, at its middle and nearer its high end, at every bearing: it stands where the rule puts it, and each branch of the rule is met`, () => {
      const met: Record<string, number> = {};
      const sides = new Set<Side>();
      for (let way = 0; way < WAYS; way += 1) for (const share of [LOW_SHARE, MIDDLE_SHARE, HIGH_SHARE]) {
        const b = bed(window, way);
        sides.add(b.side);
        const start = b.spot(share);
        b.lane(start);
        expect(under(b.rect, toWindow(b.state, b.lay, start)), `way ${way}, share ${share}: the bed bites, the start lies under the marker`).toBe(true);
        const rule = heldAside(`way ${way}, share ${share}`, b, markerAside(b.marker, b.state, b.lay, b.safe), [start]);
        const branch = `${share === MIDDLE_SHARE ? 'middle on middle' : 'to its own side'}, ${rule.went} ${rule.way}`;
        met[branch] = (met[branch] ?? 0) + 1;
      }
      console.info(`[marker aside] ${window}: ${JSON.stringify(met)}; sides ${[...sides].join(' ')}`);
      expect([...sides].sort(), 'the marker stood on every side of the border').toEqual([...SIDES].sort());
      const count = (words: RegExp): number => Object.entries(met).filter(([k]) => words.test(k)).reduce((sum, [, n]) => sum + n, 0);
      expect(count(/^to its own side, own after$/), 'to its own side, after the start').toBeGreaterThan(0);
      expect(count(/^to its own side, own before$/), 'to its own side, before the start').toBeGreaterThan(0);
      expect(count(/^middle on middle, own /), 'middle on middle, the roomier side').toBeGreaterThan(0);
      expect(count(/, far /), 'the far side, where its own runs past the border\'s end').toBeGreaterThan(0);
      expect(count(/, none /), 'neither side fits (no window of the plan)').toBe(0);
    }, READS_FILES_MS);

    it(`${window}: the room between the marker and the start is the plan's inset, read by name`, () => {
      for (let way = 0; way < WAYS; way += 1) {
        const b = bed(window, way);
        const start = b.spot(LOW_SHARE);
        b.lane(start);
        const laid = markerAside(b.marker, b.state, b.lay, b.safe)!;
        const [lx, ly, lw, lh] = laid.box as Box;
        const [at, size] = lies(b.side) ? [lx, lw] : [ly, lh];
        const p = alongOf(b, start);
        expect(Math.abs(Math.max(at - p, p - (at + size)) - roomOf(b.state, b.lay)), `way ${way}`).toBeLessThan(HAIR);
      }
    }, READS_FILES_MS);

    it(`${window}: two starts under it at once: it clears both, the inset from the outermost`, () => {
      for (let way = 0; way < WAYS; way += 1) {
        const b = bed(window, way);
        const starts = [b.spot(LOW_SHARE), b.spot(MIDDLE_SHARE)];
        for (const p of starts) b.lane(p);
        heldAside(`way ${way}`, b, markerAside(b.marker, b.state, b.lay, b.safe), starts);
      }
    }, READS_FILES_MS);

    it(`${window}: a fan's apex under it, and a live lane's start, move it as a lane's start in its tell does`, () => {
      for (let way = 0; way < WAYS; way += 1) {
        const fan = bed(window, way);
        const apex = fan.spot(LOW_SHARE);
        fan.bare({ kind: 'sector', x: apex.x, y: apex.y, rInner: 0, rOuter: fan.state.view.h / HALF, dir: (TAU * way) / WAYS + TAU / HALF, halfAngle: TAU / WAYS });
        heldAside(`way ${way}, a fan`, fan, markerAside(fan.marker, fan.state, fan.lay, fan.safe), [apex]);
        const live = bed(window, way);
        const start = live.spot(HIGH_SHARE);
        live.lane(start, { phase: 'live' });
        heldAside(`way ${way}, a live lane`, live, markerAside(live.marker, live.state, live.lay, live.safe), [start]);
      }
    }, READS_FILES_MS);

    it(`${window}: it is the marker itself where no start of his is under it: no mark, a start clear of it, a round mark, a mark that paints nothing or not yet, a spent one, another body's, the field's; and back at its place the step the start is clear`, () => {
      for (let way = 0; way < WAYS; way += 1) {
        const where = `way ${way}`;
        const none = bed(window, way);
        expect(markStarts(none.state), `${where}: no mark, no start`).toEqual([]);
        expect(markerAside(none.marker, none.state, none.lay, none.safe), `${where}: no mark`).toBe(none.marker);
        expect(markerAside(null, none.state, none.lay, none.safe), `${where}: no marker`).toBeNull();

        const clear = bed(window, way);
        // A start a whole marker beyond the box's high end along the border: clear of it.
        const off = clear.lane(clear.spot(1 + 1));
        expect(markStarts(clear.state).length, `${where}: the lane's start is read`).toBe(1);
        expect(markerAside(clear.marker, clear.state, clear.lay, clear.safe), `${where}: a start clear of it`).toBe(clear.marker);
        // The same lane's start come under it, then gone: aside, then back.
        clear.state.hazards.splice(clear.state.hazards.indexOf(off), 1);
        const came = clear.lane(clear.spot(LOW_SHARE));
        expect(markerAside(clear.marker, clear.state, clear.lay, clear.safe), `${where}: a start under it`).not.toBe(clear.marker);
        came.phase = 'spent';
        expect(markerAside(clear.marker, clear.state, clear.lay, clear.safe), `${where}: back at its place the step the mark is spent`).toBe(clear.marker);

        const others = bed(window, way);
        const p = others.spot(MIDDLE_SHARE);
        others.bare({ kind: 'circle', x: p.x, y: p.y, r: stampedeLaneWidthL() });
        others.bare({ kind: 'ring', x: p.x, y: p.y, rInner: stampedeLaneWidthL(), rOuter: stampedeLaneWidthL() + stampedeLaneWidthL() });
        const told: Lane = { x0: p.x, y0: p.y, x1: others.state.rider.pos.x, y1: others.state.rider.pos.y, r: stampedeLaneWidthL() / HALF };
        others.lane(p, { mark: { kind: 'none', shape: laneBox(told), from: others.state.clock.tick } });
        others.lane(p, { mark: { kind: 'lane', shape: laneBox(told), from: others.state.clock.tick + 1 } });
        others.lane(p, { ownerId: others.state.enemies[0]!.id === others.id ? -1 : others.state.enemies[0]!.id });
        others.lane(p, { ownerId: -1 });
        expect(markStarts(others.state), `${where}: none of these has a start of his`).toEqual([]);
        expect(markerAside(others.marker, others.state, others.lay, others.safe), `${where}: none of these moves it`).toBe(others.marker);
      }
    }, READS_FILES_MS);

    it(`${window}: the box that is judged is the settled one: a start under the marker as handed and clear of it as the app settles it moves nothing; one under the settled box moves it, and what is returned is not settled`, () => {
      for (let way = 0; way < WAYS; way += 1) {
        const where = `way ${way}`;
        // The app's settling, stood in: the marker a whole box of its own into the window across its border.
        const into = (b: Bed) => (m: LayoutElement): LayoutElement => {
          const [x, y, w, h] = m.box as Box;
          const sign = b.side === 'top' || b.side === 'left' ? 1 : -1;
          return { ...m, box: lies(b.side) ? [x, y + sign * h, w, h] : [x + sign * w, y, w, h] };
        };
        const handed = bed(window, way);
        handed.lane(handed.spot(LOW_SHARE));
        expect(markerAside(handed.marker, handed.state, handed.lay, handed.safe, into(handed)), `${where}: under it as handed, clear of it settled`).toBe(handed.marker);

        const settled = bed(window, way);
        const drawn = rectOf(settled.lay, into(settled)(settled.marker));
        const start = settled.spot(LOW_SHARE, drawn);
        settled.lane(start);
        expect(markerAside(settled.marker, settled.state, settled.lay, settled.safe), `${where}: clear of it as handed`).toBe(settled.marker);
        const laid = markerAside(settled.marker, settled.state, settled.lay, settled.safe, into(settled))!;
        expect(laid, `${where}: under it settled`).not.toBe(settled.marker);
        const [x, y] = settled.marker.box as Box;
        const [lx, ly] = laid.box as Box;
        expect(lies(settled.side) ? ly : lx, `${where}: returned on its own border, not settled`).toBe(lies(settled.side) ? y : x);
        expect(under(rectOf(settled.lay, into(settled)(laid)), toWindow(settled.state, settled.lay, start)), `${where}: settled, it is over no start`).toBe(false);

        // Unmoved where neither fits: a settling that puts every marker back at the first place.
        const stuck = bed(window, way);
        stuck.lane(stuck.spot(LOW_SHARE));
        expect(markerAside(stuck.marker, stuck.state, stuck.lay, stuck.safe, () => stuck.marker), `${where}: neither side fits`).toBe(stuck.marker);
      }
    }, READS_FILES_MS);

    it(`${window}: nothing handed is written on`, () => {
      for (let way = 0; way < WAYS; way += 1) {
        const b = bed(window, way);
        b.lane(b.spot(LOW_SHARE));
        const marker = structuredClone(b.marker);
        const hazards = structuredClone(b.state.hazards);
        const view = structuredClone(b.state.view);
        const safe = { ...b.safe };
        markerAside(b.marker, b.state, b.lay, b.safe);
        expect(b.marker, `way ${way}: the marker`).toEqual(marker);
        expect(b.state.hazards, `way ${way}: the hazards`).toEqual(hazards);
        expect(b.state.view, `way ${way}: the view`).toEqual(view);
        expect(b.safe, `way ${way}: the rectangle`).toEqual(safe);
      }
    }, READS_FILES_MS);
  }
});
