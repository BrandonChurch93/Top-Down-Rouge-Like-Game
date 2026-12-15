// The War Banner's outline (game-plan/ENEMIES-behaviours.md l.415: "No danger mark. A broken, warm bone
// outline, circle by default or octagon for a formation skin, unfolds from the bearer's feet with raised
// corners; it is under all hazard fills"), as the lead ruled it on Dec 4, 2026, 9:58 PM MT: the circle in
// six separated pieces on every land but the Geometric Formation's; lifted ends while it unfolds and flat
// once whole; nothing of it shown where a danger mark lies; its strength the painter's one share.
// Every part the painter asks of the sink is read back here: no picture of a pack, shapes of the scene alone.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { PACK, installEffects } from '../../../src/world/effects/index';
import { AURA, AURA_LIFTED, BONE, RALLY_LOOK, RALLY_OCTAGON, rallyAura, unfolded } from '../../../src/world/effects/banner';
import type { AuraLook } from '../../../src/world/effects/banner';

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number; p1: number };
type Asks = { markOver?: (x0: number, y0: number, x1: number, y1: number) => boolean; inMark?: (x: number, y: number) => boolean; now?: number };

/** A length of a line of the cue, in L: a sink with no point and no pixel hands the data's own. */
function run(item: Partial<WorldItem>, asks: Asks = {}, look?: AuraLook): Part[] {
  const parts: Part[] = [];
  const sink = {
    ...asks,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0 = 0, p1 = 0) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
    picture: () => { throw new Error('the outline lays no picture of a pack'); },
  };
  (look ? rallyAura(look) : rallyAura())({ id: 7, kind: 'warning', look: RALLY_LOOK, form: 'tell', x: 10, y: -4, size: REACH, t: 1, shape: 'circle', ...item } as unknown as WorldItem, sink as unknown as WorldSink);
  return parts;
}

/** A reach of the test's own, in L: no number of the game (the painter takes the item's size, whatever it is). */
const REACH = 2.5;
const TURN = Math.PI * 2;
const GRAPHITE = parseInt(settingWord('neutral_cue_outer_rgb').replace('#', ''), 16);
/** How far a part's place lies from the bearer's feet. */
const away = (p: Part, cx = 10, cy = -4): number => Math.hypot(p.x - cx, p.y - cy);
const arcs = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'sector');
const bones = (parts: Part[]): Part[] => parts.filter((p) => p.colour === BONE);

describe('the Banner\'s outline, whole', () => {
  it('is named by installEffects for the kind warning and the look of the Banner alone, in every form', () => {
    const named: string[] = [];
    installEffects({ paint: (pack, kind, look, form) => { if (kind === 'warning') named.push([pack, look, form].join('|')); }, frameInfo: () => null, ANY: '*' });
    expect(named).toEqual([`${PACK}|${RALLY_LOOK}|*`]);
  });
  it('is the circle in six separated pieces of warm bone, each with the cue\'s graphite on every side, and nothing else', () => {
    const parts = run({ t: 1 });
    expect(parts.length).toBeGreaterThan(0);
    expect(new Set(parts.map((p) => p.colour))).toEqual(new Set([BONE, GRAPHITE]));
    expect(new Set(parts.map((p) => p.shape))).toEqual(new Set(['sector']));
    const bone = bones(parts);
    expect(bone).toHaveLength(AURA.arcs);
    // six pieces, each the same share of its sixth of the turn, their middles a sixth of a turn apart
    const mids = bone.map((p) => ((p.rot % TURN) + TURN) % TURN).sort((a, b) => a - b);
    for (let i = 1; i < mids.length; i++) expect(mids[i]! - mids[i - 1]!).toBeCloseTo(TURN / AURA.arcs, 9);
    for (const p of bone) expect(p.p0 * 2).toBeLessThan((TURN / AURA.arcs) * AURA.arcOf);
    // bare floor between two pieces: the graphite's whole spans leave the rest of the turn empty
    const spans = arcs(parts).filter((p) => p.colour === GRAPHITE).map((p) => [p.rot - p.p0, p.rot + p.p0] as const);
    const covered = (a: number): boolean => spans.some(([from, to]) => { const d = ((a - from) % TURN + TURN) % TURN; return d <= to - from + 1e-9; });
    let bare = 0;
    const N = 3600;
    for (let i = 0; i < N; i++) if (!covered((i / N) * TURN)) bare += 1;
    expect(bare / N).toBeCloseTo(1 - AURA.arcOf, 2);
  });
  it('lies on the footprint: every part is about the bearer\'s feet, none past the reach, none at the middle', () => {
    for (const p of run({ t: 1 })) {
      expect(away(p)).toBeCloseTo(0, 9);
      expect(p.sx).toBeLessThanOrEqual(REACH + 1e-9);
      expect(p.sx).toBe(p.sy);
      expect(p.p1).toBeGreaterThan(0.8);
    }
    expect(Math.max(...run({ t: 1 }).map((p) => p.sx))).toBeCloseTo(REACH, 9);
  });
  it('lays no part over another, so that its one strength is the strength of every pixel of it', () => {
    const parts = run({ t: 1 });
    for (const p of parts) expect(p.alpha).toBe(AURA.strength);
    expect(AURA.strength).toBeGreaterThan(0);
    expect(AURA.strength).toBeLessThanOrEqual(1);
    // a bone piece lies wholly inside its graphite: between the two edge bands by radius, between the two end caps by angle
    for (const b of bones(parts)) {
      const mine = arcs(parts).filter((p) => p.colour === GRAPHITE && Math.abs(p.rot - b.rot) < TURN / AURA.arcs / 2 + 1e-9);
      const outerBand = mine.find((p) => p.sx > b.sx + 1e-12 && Math.abs(p.p0 - b.p0) > 1e-12);
      expect(outerBand).toBeDefined();
      expect(outerBand!.sx * outerBand!.p1).toBeCloseTo(b.sx, 9);
      const innerBand = mine.find((p) => p.sx < b.sx - 1e-12 && Math.abs(p.sx - b.sx * b.p1) < 1e-9);
      expect(innerBand).toBeDefined();
      const caps = mine.filter((p) => Math.abs(p.sx - b.sx) < 1e-9 && p !== b);
      expect(caps).toHaveLength(2);
      for (const c of caps) expect(Math.abs(c.rot - b.rot)).toBeCloseTo(b.p0 + c.p0, 9);
    }
  });
  it('is flat once whole: no lifted end and no shadow of one (the lead, Dec 4, 2026, 9:58 PM MT, ruling 4)', () => {
    for (const t of [AURA.unfold, 0.75, 1]) expect(run({ t }).filter((p) => p.shape !== 'sector')).toHaveLength(0);
    expect(run({ t: 0.1, form: 'live' }).filter((p) => p.shape !== 'sector')).toHaveLength(0);
  });
  it('is the same picture for the same item: it reads no clock and keeps nothing', () => {
    expect(run({ t: 0.3 })).toEqual(run({ t: 0.3 }));
    expect(run({ t: 1 })).toEqual(run({ t: 1, form: 'live' }));
  });
});

describe('the unfolding', () => {
  it('runs out from about the bearer\'s own circle to the reach over the first share of the tell, slowing, and never back', () => {
    expect(unfolded(0, false)).toBe(0);
    expect(unfolded(AURA.unfold, false)).toBe(1);
    expect(unfolded(1, false)).toBe(1);
    expect(unfolded(0, true)).toBe(1);
    let last = -1;
    for (let i = 0; i <= 100; i++) {
      const far = Math.max(...run({ t: (i / 100) * AURA.unfold }).filter((p) => p.shape === 'sector').map((p) => p.sx));
      expect(far).toBeGreaterThanOrEqual(last);
      last = far;
    }
    expect(Math.max(...run({ t: 0 }).filter((p) => p.shape === 'sector').map((p) => p.sx))).toBeCloseTo(REACH * AURA.from, 9);
  });
  it('the look that lost the clip (AURA_LIFTED) lifts the ends of its pieces while it unfolds, each with its thin shadow on the floor, and never closes a gap', () => {
    const lifted = (t: number): Part[] => run({ t }, {}, AURA_LIFTED).filter((p) => p.shape === 'box');
    const early = lifted(AURA.unfold * 0.2), late = lifted(AURA.unfold * 0.4);
    expect(early.length).toBeGreaterThan(0);
    expect(late.length).toBeLessThanOrEqual(early.length);
    expect(late.length).toBeGreaterThan(0);
    // a shadow never lies without its end: where the end has sunk too short to hold bone, neither is laid
    for (let i = 0; i <= 50; i++) { const ps = lifted((i / 50) * AURA.unfold); expect(ps.filter((p) => p.colour === BONE).length).toBe(ps.filter((p) => p.alpha < AURA.strength).length); }
    // the shadows: the graphite at SHADE of the outline's strength, one an end
    const shades = (ps: Part[]): Part[] => ps.filter((p) => p.alpha < AURA.strength);
    expect(shades(early).length).toBeGreaterThanOrEqual(AURA.arcs);
    expect(shades(early).length).toBeLessThanOrEqual(AURA.arcs * 2);
    for (const s of shades(early)) { expect(s.colour).toBe(GRAPHITE); expect(s.alpha).toBeCloseTo(AURA.strength * AURA.shade, 9); }
    // two lifted ends that face each other across a gap leave a third of it bare: none is longer than a third of the gap at its radius
    for (let i = 1; i < 50; i++) {
      const ps = run({ t: (i / 50) * AURA.unfold }, {}, AURA_LIFTED);
      const b = bones(ps).find((p) => p.shape === 'sector')!;
      const mid = (b.sx + b.sx * b.p1) / 2;
      for (const s of shades(ps.filter((p) => p.shape === 'box'))) expect(s.sx).toBeLessThanOrEqual((mid * (TURN / AURA.arcs) * (1 - AURA.arcOf)) / 3 + 1e-9);
    }
  });
});

describe('under a danger mark', () => {
  it('shows nothing of itself where a mark lies as painted, by the sink\'s own answer, and all of itself elsewhere', () => {
    const whole = run({ t: 1 });
    // a mark over everything right of the bearer
    const cut = run({ t: 1 }, { markOver: (_x0, _y0, x1) => x1 > 10 });
    expect(cut.length).toBeGreaterThan(0);
    const reach = (p: Part): [number, number] => [p.rot - p.p0, p.rot + p.p0];
    for (const p of cut) {
      // no point of a laid arc lies right of the bearer
      for (const a of [...reach(p), p.rot]) expect(10 + Math.cos(a) * p.sx).toBeLessThanOrEqual(10 + 1e-6);
    }
    // the left half is whole: as much bone as the whole outline has there
    const boneLeft = (ps: Part[]): number => bones(ps).reduce((sum, p) => { let n = 0; for (let i = 0; i < 400; i++) { const a = p.rot - p.p0 + (2 * p.p0 * (i + 0.5)) / 400; if (Math.cos(a) < -0.2) n += (2 * p.p0) / 400; } return sum + n; }, 0);
    expect(boneLeft(cut)).toBeCloseTo(boneLeft(whole), 2);
    expect(run({ t: 1 }, { markOver: () => true })).toHaveLength(0);
    expect(run({ t: 1 }, { markOver: () => false })).toEqual(whole);
  });
  it('asks the place where the sink cannot say of a box, and lays as outside every mark where it can say nothing', () => {
    const cut = run({ t: 1 }, { inMark: (x) => x > 10 });
    for (const p of bones(cut)) expect(10 + Math.cos(p.rot) * p.sx).toBeLessThanOrEqual(10 + 1e-6);
    expect(cut.length).toBeGreaterThan(0);
    expect(cut.length).toBeLessThan(run({ t: 1 }).length + AURA.arcs * 6);
    expect(run({ t: 1 })).toEqual(run({ t: 1 }, { inMark: () => false })); // PICK (src/contracts/world.ts l.1498 to l.1499, "Absent: the one who lays cannot say, and a painter lays as outside every mark"; no line says by which sink a test shows it): the sink that can say nothing is held to the one whose every place says no; the one whose every box says no is l.152. To undo: drop this line and the second half of the title.
  });
  it('cuts a lifted end away with the piece it ends', () => {
    expect(run({ t: AURA.unfold * 0.3 }, {}, AURA_LIFTED).some((p) => p.shape === 'box')).toBe(true);
    expect(run({ t: AURA.unfold * 0.3 }, { markOver: () => true }, AURA_LIFTED)).toHaveLength(0);
    expect(run({ t: AURA.unfold * 0.3 }, { markOver: () => true })).toHaveLength(0);
  });
});

describe('the cut beside a danger mark (the lead, Dec 5, 2026, 12:35 AM MT: "THE PAINTER STEPS FINER ... a box of no size is the exact word of one place ...: halve a step between a place that says yes and one that says no")', () => {
  /** A mark over everything right of the line x = `edge`: the box's word and, of a box of no size, the place's own. */
  const rightOf = (edge: number, count?: { boxes: number; places: number }) => (x0: number, y0: number, x1: number, y1: number): boolean => {
    if (count) { if (x0 === x1 && y0 === y1) count.places++; else count.boxes++; }
    return Math.max(x0, x1) > edge;
  };
  /** The outer graphite of every laid run: the run's own reach of the turn. */
  const outer = (parts: Part[]): Part[] => { const rOut = Math.max(...arcs(parts).map((p) => p.sx)); return arcs(parts).filter((p) => p.sx === rOut && p.colour === GRAPHITE && p.p1 > 0.5); };
  const sizes = (): { rOut: number; rIn: number; wide: number; r: number } => {
    const whole = arcs(run({ t: 1 }));
    const rOut = Math.max(...whole.map((p) => p.sx)), rIn = Math.min(...whole.map((p) => p.sx * p.p1));
    return { rOut, rIn, wide: rOut - rIn, r: (rOut + rIn) / 2 };
  };
  /** An angle brought into (-half a turn, half a turn]. */
  const near = (a: number): number => { let b = a % TURN; if (b > TURN / 2) b -= TURN; if (b <= -TURN / 2) b += TURN; return b; };

  it('ends a cut piece within a step halved AURA.halvings times of the place where the mark first touches the line\'s breadth, and never under the mark', () => {
    const { rOut, wide, r } = sizes();
    // the mark's edge crosses two pieces aslant: at a sixth of a turn to either side of the bearer's right
    const at = TURN / 6;
    const edge = 10 + Math.cos(at) * rOut;
    const cut = run({ t: 1 }, { markOver: rightOf(edge) });
    const fine = (wide * AURA.step) / 2 ** AURA.halvings / r;
    const ends: number[] = [];
    for (const p of outer(cut)) for (const e of [p.rot - p.p0, p.rot + p.p0]) {
      // never under the mark: no end of a laid run's outer edge lies right of the mark's edge
      expect(10 + Math.cos(e) * rOut).toBeLessThanOrEqual(edge + 1e-9);
      if (Math.abs(Math.abs(near(e)) - at) < 0.2) ends.push(Math.abs(near(e)));
    }
    // one cut end on either side of the bearer's right, each beside the mark by no more than the fineness
    expect(ends).toHaveLength(2);
    for (const e of ends) { expect(e - at).toBeGreaterThanOrEqual(-1e-9); expect(e - at).toBeLessThanOrEqual(fine + 1e-9); }
    // and that fineness is under a tenth of the line's own width on the floor
    expect(fine * r).toBeLessThan(wide / 10);
  });

  it('asks one box a piece where no mark is near, and far fewer than a step a call where one crosses it', () => {
    const { wide, r } = sizes();
    const steps = AURA.arcs * Math.ceil(((TURN / AURA.arcs) * AURA.arcOf * r) / (wide * AURA.step));
    const none = { boxes: 0, places: 0 };
    run({ t: 1 }, { markOver: rightOf(1e9, none) });
    expect(none).toEqual({ boxes: AURA.arcs, places: 0 });
    const eight = { boxes: 0, places: 0 };
    run({ t: 1, shape: RALLY_OCTAGON }, { markOver: rightOf(1e9, eight) });
    expect(eight).toEqual({ boxes: AURA.sides, places: 0 });
    // a round mark as wide as a piece is long, its middle on the outline where two pieces cross the bearer's right: it covers the end of one piece
    const some = { boxes: 0, places: 0 };
    const mx = 10 + Math.cos(TURN / 12) * r, my = -4 + Math.sin(TURN / 12) * r, mr = ((TURN / AURA.arcs) * AURA.arcOf * r) / 2;
    const round = (x0: number, y0: number, x1: number, y1: number): boolean => {
      if (x0 === x1 && y0 === y1) some.places++; else some.boxes++;
      const nx = Math.max(Math.min(x0, x1), Math.min(mx, Math.max(x0, x1))), ny = Math.max(Math.min(y0, y1), Math.min(my, Math.max(y0, y1)));
      return Math.hypot(nx - mx, ny - my) <= mr;
    };
    const cut = run({ t: 1 }, { markOver: round });
    expect(cut.length).toBeLessThan(run({ t: 1 }).length + 5);
    expect(some.places).toBeGreaterThan(0);
    expect(some.boxes + some.places).toBeLessThan(steps / 2);
    // and where half of it lies under one mark, fewer asks than the steps it has
    const half = { boxes: 0, places: 0 };
    run({ t: 1 }, { markOver: rightOf(10 + Math.cos(TURN / 6) * r, half) });
    expect(half.boxes + half.places).toBeLessThan(steps);
  });

  it('keeps a lifted end whose box touches a mark where no place of the end lies under it, and cuts one away where a place does', () => {
    for (const shape of ['circle', RALLY_OCTAGON]) {
      const free = run({ t: AURA.unfold * 0.3, shape }, {}, AURA_LIFTED);
      // a sink that says yes of every box and no of every place: a mark beside everything, under nothing
      expect(run({ t: AURA.unfold * 0.3, shape }, { markOver: (x0, y0, x1, y1) => !(x0 === x1 && y0 === y1) }, AURA_LIFTED)).toEqual(free);
      // a mark over the right half: fewer parts than the free outline, and none of a lifted end (a box that is no long side of a piece) right of the edge
      const cut = run({ t: AURA.unfold * 0.3, shape }, { markOver: rightOf(10) }, AURA_LIFTED);
      expect(cut.length).toBeGreaterThan(0);
      expect(cut.length).toBeLessThan(free.length);
      for (const p of cut) if (p.shape === 'box') expect(p.x).toBeLessThanOrEqual(10 + 1e-9);
    }
  });

  it('cuts the formation skin\'s straight sides as finely', () => {
    const whole = run({ t: 1, shape: RALLY_OCTAGON });
    const bone = (ps: Part[]): Part[] => ps.filter((p) => p.shape === 'box' && p.colour === BONE);
    // the side straight under the bearer runs along x; a mark over everything right of the bearer's feet cuts it in two
    const under = (ps: Part[]): Part[] => bone(ps).filter((p) => p.y > -4 + REACH * 0.5 && Math.abs(Math.sin(p.rot)) < 1e-6);
    expect(under(whole)).toHaveLength(1);
    const all = under(whole)[0]!;
    // the line's dark edge is the long graphite's breadth; its width the bone's breadth and a dark edge on either side
    const dark = Math.min(...whole.filter((p) => p.shape === 'box' && p.colour === GRAPHITE && p.sx > all.sx).map((p) => p.sy));
    const wide = all.sy + dark * 2;
    const cut = run({ t: 1, shape: RALLY_OCTAGON }, { markOver: rightOf(10) });
    expect(under(cut)).toHaveLength(1);
    const kept = under(cut)[0]!;
    const right = (p: Part): number => p.x + p.sx / 2, left = (p: Part): number => p.x - p.sx / 2;
    // what is left of the mark stands as it stood; its bone ends left of the mark's edge by its end's graphite and no more than the fineness beyond
    expect(left(kept)).toBeCloseTo(left(all), 9);
    expect(10 - right(kept)).toBeGreaterThanOrEqual(dark - 1e-9);
    expect(10 - right(kept)).toBeLessThanOrEqual(dark + (wide * AURA.step) / 2 ** AURA.halvings + 1e-9);
  });
});

describe('the formation skin', () => {
  it('is the octagon with its corners open: seven straight sides while it unfolds, the eighth when it is whole', () => {
    const sides = (t: number): Part[] => run({ t, shape: RALLY_OCTAGON }).filter((p) => p.colour === BONE && p.alpha === AURA.strength && p.shape === 'box' && p.sx > p.sy * 4);
    expect(run({ t: 1, shape: RALLY_OCTAGON }).filter((p) => p.shape === 'sector')).toHaveLength(0);
    expect(sides(1)).toHaveLength(AURA.sides);
    expect(sides(AURA.unfold * 0.5).length).toBe(AURA.sides - 1);
    // a side's ends stop short of the corner on the footprint's circle: the corner is bare
    for (const s of sides(1)) {
      const ex = s.x + Math.cos(s.rot) * s.sx / 2, ey = s.y + Math.sin(s.rot) * s.sx / 2;
      expect(Math.hypot(ex - 10, ey + 4)).toBeLessThan(REACH - 1e-3);
      const corner = REACH * Math.sin(Math.PI / AURA.sides);
      expect(s.sx / 2).toBeLessThan(corner * AURA.sideOf + 1e-9);
    }
  });
});

describe('the end of the tell (the lead, Dec 5, 2026, 12:24 AM MT: "THE POP at the tells end ... a fade of two or three ticks inside the rules own hold")', () => {
  // the rules hold the outline for its tell alone (src/sim/enemies/banner.ts: liveAt and endAt are one tick), and
  // the scene hands a warning the tick its tell ends (src/contracts/world.ts, liveAt: "in the tell, liveAt - sink.now is the time left")
  const LIVE = 500;
  const strengths = (left: number): number[] => [...new Set(run({ t: 0.9, liveAt: LIVE }, { now: LIVE - left }).map((p) => p.alpha))];
  it('goes out over its last ticks, a step a tick, and is whole before them', () => {
    expect(Number.isInteger(AURA.fade)).toBe(true);
    expect(AURA.fade).toBeGreaterThanOrEqual(2);
    expect(AURA.fade).toBeLessThanOrEqual(3);
    for (const left of [AURA.fade + 1, AURA.fade + 2, 40]) expect(strengths(left)).toEqual([AURA.strength]);
    let before: number = AURA.strength;
    for (let left = AURA.fade; left >= 1; left--) {
      const now = strengths(left);
      expect(now).toHaveLength(1);
      expect(now[0]).toBeCloseTo((AURA.strength * left) / (AURA.fade + 1), 9);
      expect(now[0]!).toBeLessThan(before);
      expect(now[0]!).toBeGreaterThan(0);
      before = now[0]!;
    }
  });
  it('lays the same parts while it goes out: the strength alone moves', () => {
    const whole = run({ t: 0.9, liveAt: LIVE }, { now: LIVE - 40 }), going = run({ t: 0.9, liveAt: LIVE }, { now: LIVE - 1 });
    expect(going.map((p) => ({ ...p, alpha: 0 }))).toEqual(whole.map((p) => ({ ...p, alpha: 0 })));
  });
  it('does not fade where the scene names no tick or no time: an item with no liveAt, a sink with no now', () => {
    expect([...new Set(run({ t: 0.9 }, { now: LIVE - 1 }).map((p) => p.alpha))]).toEqual([AURA.strength]);
    expect([...new Set(run({ t: 0.9, liveAt: LIVE }).map((p) => p.alpha))]).toEqual([AURA.strength]);
  });
  it('fades a lifted end and its shadow with the rest, each by the same share', () => {
    const early = run({ t: AURA.unfold * 0.3, liveAt: LIVE }, { now: LIVE - 40 }, AURA_LIFTED), late = run({ t: AURA.unfold * 0.3, liveAt: LIVE }, { now: LIVE - 2 }, AURA_LIFTED);
    expect(early.some((p) => p.alpha < AURA.strength)).toBe(true);
    expect(late).toHaveLength(early.length);
    for (let i = 0; i < early.length; i++) expect(late[i]!.alpha).toBeCloseTo((early[i]!.alpha * 2) / (AURA.fade + 1), 9);
  });
});

describe('a look handed to the painter (the dev page\'s clip of the lead\'s ruling of Dec 5, 2026, 12:24 AM MT: the ends lifted beside the ends flat)', () => {
  it('paints by the look it is handed, and by AURA where it is handed none; RULED FLAT (the lead, Dec 5, 2026, 2:05 AM MT): the game\'s own look lifts no end at any moment', () => {
    expect(AURA.raised).toBe(0);
    expect(AURA_LIFTED).toEqual({ ...AURA, raised: AURA_LIFTED.raised });
    expect(AURA_LIFTED.raised).toBeGreaterThan(0);
    for (let i = 0; i <= 50; i++) {
      const t = (i / 50) * AURA.unfold;
      expect(run({ t }, {}, AURA)).toEqual(run({ t }));
      const flat = run({ t }), lifted = run({ t }, {}, AURA_LIFTED);
      // the game's outline: the line alone, no end lifted and no shadow of one
      expect(flat.filter((p) => p.shape !== 'sector')).toHaveLength(0);
      // the flat line itself is the same line as under the lifted ends
      expect(flat).toEqual(lifted.filter((p) => p.shape === 'sector'));
      for (const shape of [RALLY_OCTAGON]) expect(run({ t, shape })).toEqual(run({ t, shape }, {}, { ...AURA_LIFTED, raised: 0 }));
    }
    const t = AURA.unfold * 0.3;
    expect(run({ t }, {}, AURA_LIFTED).filter((p) => p.shape !== 'sector').length).toBeGreaterThan(0);
    // and it asks no place for an end it does not lay: a mark near costs the flat outline no more than its line's own asks
    let flatAsks = 0, liftedAsks = 0;
    run({ t }, { markOver: () => { flatAsks++; return false; } });
    run({ t }, { markOver: () => { liftedAsks++; return false; } }, AURA_LIFTED);
    expect(flatAsks).toBeLessThanOrEqual(liftedAsks);
  });
});
