// The marks on the ground (Q6): what the painters lay, read as true shapes (raster.ts).
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, settingWord } from '../../../src/data/index';
import { ANY, lookFor, unregister } from '../../../src/world/index';
import { MARK_ROWS, cardOf, dangerPalette, fill, installMarks, paintDanger, paintNumbers, stroke, wedgeBuild, widths, type Card, type Lay } from '../../../src/world/marks/index';
import { GLOW_STEPS, NEUTRAL, edgeLook, paintLook } from '../../../src/world/marks/numbers';
import { arena, hazard, ring, warning } from '../../../src/world/marks/paint';
import { count, grid, item, outside, recorder, type Part } from './raster';

const n = paintNumbers();
const o = n.outsetL;
// The shapes the first level lays (out/work/marks-paint/ticks.json of the replay), as shapes of a kind each;
// the sizes here are the test's own cases and reach no picture of the game.
const CARDS: Record<string, Card> = {
  cone: { kind: 'wedge', x: 1, y: -2, r: 0.75, hole: 0, dir: -3, half: 0.48 },
  wideCone: { kind: 'wedge', x: 0, y: 0, r: 2.5, hole: 0, dir: 1.2, half: 0.96 },
  rightAngle: { kind: 'wedge', x: 0, y: 0, r: 2, hole: 0, dir: 0.3, half: Math.PI / 2 },
  shockwave: { kind: 'wedge', x: 1, y: 2.5, r: 6, hole: 1, dir: -0.32, half: 2.531 },
  closing: { kind: 'wedge', x: 0, y: 0, r: 4, hole: 0, dir: 0.7, half: 2.6 },
  closed: { kind: 'wedge', x: 0, y: 0, r: 4, hole: 0, dir: 0.7, half: 3.1 },
  gapRing: { kind: 'wedge', x: 3, y: 1, r: 4.53, hole: 4.13, dir: 2, half: Math.PI - 0.35 },
  shot: { kind: 'lane', x: 6.6, y: -1.8, x2: 5.4, y2: -2.6, r: 0.26 },
  lane: { kind: 'lane', x: -5, y: 3.9, x2: 2.9, y2: 3, r: 0.8 },
  disc: { kind: 'round', x: -0.3, y: 3.3, r: 2, hole: 0 },
  small: { kind: 'round', x: 4, y: 5, r: 0.24, hole: 0 },
  ring: { kind: 'round', x: 3, y: 2, r: 4.53, hole: 4.13 },
  wideRing: { kind: 'round', x: 0, y: 0, r: 5, hole: 2.5 },
};
// What the distance is read from: a safe wedge that closes wholly is painted closed (GAME-PLAN-settings.md
// l.132, "nothing is drawn to mark the opening"), so its footprint is the round's.
const SHAPE: Record<string, Card> = { ...CARDS, closed: { kind: 'round', x: 0, y: 0, r: 4, hole: 0 } };
const EPS = 0.004;
const STEP = 0.043;

function laid(run: (lay: Lay) => void): Part[] {
  const { sink, parts } = recorder();
  run((shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1));
  return parts;
}

describe('the grown footprint', () => {
  for (const [name, card] of Object.entries(CARDS)) {
    it(`${name}: the fill is the card's shape grown by the outset, laid once on every place`, () => {
      const parts = laid((lay) => fill(lay, card, o));
      let inside = 0;
      for (const [x, y] of grid(card, o + 0.3, STEP)) {
        const d = outside(SHAPE[name]!, x, y);
        if (Math.abs(d - o) < EPS) continue;
        const c = count(parts, x, y);
        if (d < o) {
          inside++;
          // A hole or a safe wedge that the growth closes is painted closed: the distance says so too.
          expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the card`).toBe(1);
        } else {
          expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the card`).toBe(0);
        }
      }
      expect(inside).toBeGreaterThan(100);
    });

    it(`${name}: a line lies inward from the grown outline, as wide as it is asked, and nowhere else`, () => {
      const w = 0.06;
      const parts = laid((lay) => stroke(lay, card, o, w));
      for (const [x, y] of grid(card, o + 0.3, STEP)) {
        const d = outside(SHAPE[name]!, x, y);
        if (Math.abs(d - o) < EPS || Math.abs(d - (o - w)) < EPS) continue;
        const c = count(parts, x, y);
        if (d > o || d < o - w) expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the card`).toBe(0);
        else expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the card`).toBeGreaterThan(0);
      }
    });
  }

  it('names how each wedge is built', () => {
    expect(wedgeBuild(CARDS.cone as never, o)).toBe('pie');
    expect(wedgeBuild(CARDS.shockwave as never, o)).toBe('band');
    expect(wedgeBuild(CARDS.closing as never, o)).toBe('closing');
    expect(wedgeBuild(CARDS.closed as never, o)).toBe('round');
  });
});

// The look ruled by the approved picture (numbers.ts; kit/00-README.md l.46): a lane with square ends, a
// fill the ground shows through that brightens to its head; the outer edge is the plan's dark rim (ruled
// back: numbers.ts, EDGE_IN_USE), the approved crimson and the plan's whole look kept beside it.
describe('a lane as the approved picture shows it', () => {
  const lanes: Record<string, Extract<Card, { kind: 'lane' }>> = {
    lane: { kind: 'lane', x: -5, y: 3.9, x2: 2.9, y2: 3, r: 0.8, square: true },
    shot: { kind: 'lane', x: 6.6, y: -1.8, x2: 5.4, y2: -2.6, r: 0.26, square: true },
  };
  // Where a place lies in the lane's own frame: along it from its first end, and across it.
  const frame = (c: Extract<Card, { kind: 'lane' }>, x: number, y: number): [number, number, number] => {
    const len = Math.hypot(c.x2 - c.x, c.y2 - c.y);
    const ux = (c.x2 - c.x) / len;
    const uy = (c.y2 - c.y) / len;
    return [(x - c.x) * ux + (y - c.y) * uy, Math.abs(-(x - c.x) * uy + (y - c.y) * ux), len];
  };
  for (const [name, card] of Object.entries(lanes)) {
    for (const t of [0, 0.37, 0.9, 1]) {
      it(`${name} at ${t}: a rectangle that holds the grown capsule; one wash, one fill, the steps of the brightening behind the head`, () => {
        const { sink, parts } = recorder(1 / 32);
        paintDanger(card, t, false, sink);
        const w = widths(n, 1 / 32);
        const big = card.r + o;
        const pal = n.palette;
        const wash = parts.filter((p) => p.colour === pal.fill);
        const core = parts.filter((p) => p.colour === pal.core);
        const glow = parts.filter((p) => p.colour === pal.bright && p.alpha < 1);
        const dark = parts.filter((p) => p.colour === n.edge);
        for (const p of core) expect(p.alpha).toBe(n.coreStrength);
        expect(glow.length).toBeLessThanOrEqual(GLOW_STEPS);
        for (const p of glow) expect(p.alpha).toBeLessThanOrEqual(n.glowMost);
        for (let i = 1; i < glow.length; i++) expect(glow[i]!.alpha).toBeGreaterThan(glow[i - 1]!.alpha);
        const edge = w.dark + w.pale;
        for (const [x, y] of grid(card, o + 0.3, STEP)) {
          const [along, across, len] = frame(card, x, y);
          // How deep inside the rectangle the place lies (negative: outside).
          const deep = Math.min(big - across, along + big, len + big - along);
          if (Math.abs(deep) < EPS || Math.abs(deep - edge) < EPS || Math.abs(deep - w.dark) < EPS) continue;
          if (deep < 0) {
            expect(count(parts, x, y), `outside at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(0);
            // Nothing of the area that hurts, grown by the outset, lies outside the painted rectangle.
            expect(outside(card, x, y)).toBeGreaterThan(o - EPS);
            continue;
          }
          expect(count(wash, x, y)).toBeLessThanOrEqual(1);
          expect(count(core, x, y)).toBeLessThanOrEqual(1);
          expect(count(glow, x, y)).toBeLessThanOrEqual(1);
          if (deep > edge + EPS) expect(count(wash, x, y)).toBe(1);
          if (deep < w.dark - EPS) expect(count(dark, x, y)).toBeGreaterThan(0);
          // The fill and its brightening lie behind the head, never ahead of it.
          // The head runs inside the two edges: from the fill's back end to its far end.
          const under = card.r + o - w.dark - w.pale / 2;
          const head = -under + t * (len + under * 2);
          if (along > head + EPS) expect(count(core, x, y) + count(glow, x, y), `ahead of the head at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(0);
        }
      });
    }
  }

  it('the look in use is the approved one; the plan\'s stands beside it and is one word away', () => {
    expect(paintLook()).toBe('approved');
    const lane = item('hazard', { look: 'capsule.Heavy', size: 0.8, x2: 5, y2: 1 });
    const now = paintNumbers();
    expect(cardOf(lane)).toMatchObject({ kind: 'lane', square: true });
    expect(now.coreStrength).toBeLessThan(0.5);
    expect(now.glowMost).toBeGreaterThan(0);
    // The edge in use is the plan's dark rim (ruled Dec 3, 4:01 AM MT); the approved crimson is one word away.
    expect(edgeLook()).toBe('plan');
    expect(now.edge).toBe(now.palette.rim);
    try {
      edgeLook('approved');
      const crimson = paintNumbers();
      expect(crimson.edge).not.toBe(crimson.palette.rim);
      expect(crimson.coreStrength).toBe(now.coreStrength);
      expect(crimson.squareLanes).toBe(true);
      paintLook('plan');
      expect(paintNumbers().edge).toBe(crimson.palette.rim);
      paintLook('approved');
    } finally {
      edgeLook('plan');
    }
    try {
      paintLook('plan');
      const plan = paintNumbers();
      expect(cardOf(lane)).toMatchObject({ kind: 'lane', square: false });
      expect(plan.coreStrength).toBe(0.82);
      expect(plan.glowMost).toBe(0);
      expect(plan.edge).toBe(plan.palette.rim);
    } finally {
      paintLook('approved');
    }
    expect(paintNumbers().coreStrength).toBe(now.coreStrength);
  });
});

describe('a danger mark', () => {
  const pal = n.palette;
  for (const [name, card] of Object.entries(CARDS)) {
    for (const t of [0, 0.37, 1]) {
      it(`${name} at ${t}: wash, front, dark edge, pale edge; nothing outside the footprint; no translucent paint twice`, () => {
        const { sink, parts } = recorder(1 / 32);
        paintDanger(card, t, false, sink);
        const w = widths(n, 1 / 32);
        // The order of painting (GAME-PLAN-settings.md l.137).
        const rank = (p: Part): number => (p.colour === pal.fill ? 0 : p.colour === pal.core ? 1 : p.colour === n.edge && p.alpha === 1 ? 2 : 3);
        const kinds = parts.map((p) => (p.colour === pal.fill ? 'wash' : p.colour === pal.core ? 'core' : p.colour === n.edge ? 'dark' : p.colour === pal.bright ? 'pale' : 'other'));
        expect(kinds).not.toContain('other');
        expect(kinds[0]).toBe('wash');
        expect(kinds[kinds.length - 1]).toBe('pale');
        const firstCore = kinds.indexOf('core');
        if (firstCore >= 0) expect(kinds.lastIndexOf('wash')).toBeLessThan(firstCore);
        void rank;
        const wash = parts.filter((p) => p.colour === pal.fill);
        const core = parts.filter((p) => p.colour === pal.core);
        for (const p of wash) expect(p.alpha).toBeCloseTo(n.washFrom + n.washClimb * t, 10);
        for (const p of core) expect(p.alpha).toBe(n.coreStrength);
        // The brightening behind a front's head is the one translucent paint of `Bright interior motion`.
        const glow = parts.filter((p) => p.colour === pal.bright && p.alpha < 1);
        for (const p of parts) if (p.colour === n.edge) expect(p.alpha).toBe(1);
        for (const p of glow) expect(p.alpha).toBeLessThanOrEqual(n.glowMost);
        expect(glow.length).toBeLessThanOrEqual(GLOW_STEPS);
        const edge = w.dark + w.pale;
        for (const [x, y] of grid(card, o + 0.3, STEP)) {
          const d = outside(SHAPE[name]!, x, y);
          if (Math.abs(d - o) < EPS) continue;
          if (d > o) expect(count(parts, x, y), `outside at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(0);
          else {
            expect(count(wash, x, y), `wash at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBeLessThanOrEqual(1);
            expect(count(core, x, y), `core at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBeLessThanOrEqual(1);
            expect(count(glow, x, y), `glow at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBeLessThanOrEqual(1);
            // The brightening lies on the fill alone.
            if (count(glow, x, y) > 0) expect(count(core, x, y), `glow off the fill at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(1);
            // Inside the two edges every place wears the wash.
            if (d < o - edge - EPS) expect(count(wash, x, y), `wash at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(1);
            // The dark edge is whole all round.
            if (d > o - w.dark + EPS) expect(count(parts.filter((p) => p.colour === n.edge), x, y)).toBeGreaterThan(0);
          }
        }
      });
    }

    it(`${name}: the strike fills the footprint inside its edges`, () => {
      const { sink, parts } = recorder(1 / 32);
      paintDanger(card, 0.2, true, sink);
      const w = widths(n, 1 / 32);
      const core = parts.filter((p) => p.colour === pal.core);
      if (wedgeBuild(card.kind === 'wedge' ? card : { r: 1, hole: 0, half: Math.PI }, o) === 'pie') return;
      for (const [x, y] of grid(card, o, STEP)) {
        const d = outside(SHAPE[name]!, x, y);
        if (d < o - w.dark - w.pale - EPS) expect(count(core, x, y)).toBe(1);
      }
    });
  }

  it('fills by the tell: the front stands further on at every later share', () => {
    const lane = CARDS.lane!;
    const disc = CARDS.disc!;
    const reach = (card: Card, t: number): number => {
      const { sink, parts } = recorder(1 / 32);
      paintDanger(card, t, false, sink);
      let far = 0;
      for (const [x, y] of grid(card, o, STEP)) {
        if (count(parts.filter((p) => p.colour === pal.core), x, y) === 0) continue;
        far = Math.max(far, card.kind === 'lane' ? Math.hypot(x - card.x, y - card.y) : Math.hypot(x - card.x, y - card.y));
      }
      return far;
    };
    for (const card of [lane, disc, CARDS.shockwave!]) {
      let before = -1;
      for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        const now = reach(card, t);
        expect(now).toBeGreaterThan(before);
        before = now;
      }
    }
  });

  it('holds the floors of its edges in points of the screen', () => {
    const near = widths(n, 0);
    expect(near.dark).toBe(n.darkL);
    const phone = widths(n, 1 / 20);
    expect(phone.dark).toBeCloseTo(settingNumber('danger_border_min_pt') / 20, 10);
    expect(phone.pale).toBeGreaterThanOrEqual(1 / 20);
    expect(phone.pale).toBeCloseTo(phone.dark / 2, 10);
  });

  it('reads its outset and its palette from the data', () => {
    expect(o).toBe(settingNumber('mark_paint_outset_L'));
    const p = dangerPalette(settingWord('danger_mark_palette'));
    expect(p).toEqual(n.palette);
    expect(new Set([p.rim, p.core, p.fill, p.bright]).size).toBe(4);
    for (const name of ['red_green', 'blue_yellow']) expect(new Set(Object.values(dangerPalette(name))).size).toBe(4);
    expect(() => dangerPalette('none')).toThrow();
  });
});

describe('the rows', () => {
  const pal = n.palette;
  const danger = new Set([n.edge, pal.core, pal.fill, pal.bright]);

  it('paints a hazard of each shape as its card grown', () => {
    for (const [look, more] of [
      ['circle.Heavy', { size: 2 }], ['capsule.Heavy', { size: 0.8, x2: 5, y2: 1 }], ['sector.Hit', { size: 6, size2: 1, angle: 1, arc: 2.5 }], ['ring.Hit', { size: 2.5, size2: 0 }],
    ] as const) {
      const it0 = item('hazard', { look, form: 'tell', t: 0.5, ...more });
      const a = recorder(1 / 32);
      hazard(it0, a.sink);
      const b = recorder(1 / 32);
      paintDanger(cardOf(it0), 0.5, false, b.sink);
      expect(a.parts).toEqual(b.parts);
      expect(a.parts.length).toBeGreaterThan(3);
    }
    expect(() => hazard(item('hazard', { look: 'square.Hit' }), recorder().sink)).toThrow(/square/);
  });

  it('paints the same parts for the same item, whatever the moment of the picture', () => {
    const it0 = item('hazard', { look: 'capsule.Heavy', form: 'tell', t: 0.4, size: 0.8, x2: 5, y2: 1 });
    const a = recorder(1 / 32, 10);
    const b = recorder(1 / 32, 99999);
    hazard(it0, a.sink);
    hazard(it0, b.sink);
    expect(a.parts).toEqual(b.parts);
  });

  it('an event\'s warning is a danger tell; an entry mark of a call is a neutral cue that never closes', () => {
    const lane = recorder(1 / 32);
    warning(item('warning', { look: 'capsule', form: 'tell', t: 0.3, size: 1, x2: 20, y2: 5 }), lane.sink);
    expect(lane.parts.some((p) => p.colour === pal.fill)).toBe(true);
    const gap = recorder(1 / 32);
    warning(item('warning', { look: 'ring', form: 'tell', t: 0.3, size: 4.53, size2: 4.13, angle: 1, arc: 0.4 }), gap.sink);
    // The gap stays open: nothing is laid on its middle line.
    for (const r of [4.2, 4.33, 4.5]) expect(count(gap.parts, Math.cos(1) * r, Math.sin(1) * r)).toBe(0);
    expect(count(gap.parts, Math.cos(1 + Math.PI) * 4.33, Math.sin(1 + Math.PI) * 4.33)).toBeGreaterThan(0);

    const entry = recorder(1 / 32);
    const r = settingNumber('rider_body_radius_L');
    warning(item('warning', { look: 'circle', form: 'tell', t: 0.3, size: r }), entry.sink);
    expect(entry.parts.length).toBeGreaterThan(0);
    for (const p of entry.parts) expect(danger.has(p.colour)).toBe(false);
    // Open between its arcs, and nothing in its middle.
    let open = 0;
    for (let k = 0; k < 360; k++) if (count(entry.parts, Math.cos((k * Math.PI) / 180) * (r + 0.05), Math.sin((k * Math.PI) / 180) * (r + 0.05)) === 0) open++;
    expect(open).toBeGreaterThan(90);
    expect(count(entry.parts, 0, 0)).toBe(0);
  });

  it('the boss\'s ring: a band outside the wall, faint in the warning, nothing inside the ring, no danger colour', () => {
    const band = settingNumber('rider_body_radius_L') > 0 ? n.arenaBandL : 0;
    const strengthOf = (form: string, flags: number, t: number): number => {
      const rec = recorder(1 / 32);
      arena(item('arena', { size: 6, form, flags, t }), rec.sink);
      for (const p of rec.parts) {
        expect(danger.has(p.colour)).toBe(false);
        expect([NEUTRAL.outer, NEUTRAL.inner, NEUTRAL.band, NEUTRAL.bandWarning]).toContain(p.colour);
      }
      for (let k = 0; k < 360; k += 7) {
        const a = (k * Math.PI) / 180;
        expect(count(rec.parts, Math.cos(a) * 5.99, Math.sin(a) * 5.99)).toBe(0);
        expect(count(rec.parts, Math.cos(a) * (6 + band + 0.01), Math.sin(a) * (6 + band + 0.01))).toBe(0);
        expect(count(rec.parts, Math.cos(a) * (6 + band / 2), Math.sin(a) * (6 + band / 2))).toBeGreaterThan(0);
      }
      return Math.max(...rec.parts.map((p) => p.alpha));
    };
    expect(strengthOf('warning', 0, 0)).toBeCloseTo(n.arenaWarningShare, 10);
    expect(strengthOf('fight', 128, 0)).toBeCloseTo(n.arenaWarningShare, 10);
    expect(strengthOf('fight', 128, 1)).toBe(1);
    expect(strengthOf('dead', 128, 0.5)).toBeCloseTo(0.5, 10);
    const gone = recorder();
    arena(item('arena', { size: 6, form: 'dead', flags: 128, t: 1 }), gone.sink);
    expect(gone.parts).toEqual([]);
  });

  it('the scene\'s ring is a neutral line that grows and fades', () => {
    const at = (t: number): Part[] => {
      const rec = recorder(1 / 32);
      ring(item('ring', { look: 'riderHit', size: 1, t }), rec.sink);
      return rec.parts;
    };
    for (const p of at(0.2)) expect(danger.has(p.colour)).toBe(false);
    expect(at(0.2)[0]!.alpha).toBeCloseTo(0.8, 10);
    expect(at(1)).toEqual([]);
    expect(count(at(0.2), 0, 0)).toBe(0);
  });

  it('registers its four rows through the seam, and a second call changes nothing', () => {
    const seen: string[] = [];
    expect(installMarks((kind, look, form) => { seen.push(`${kind}|${look}|${form}`); })).toBe(4);
    expect(seen).toEqual(['hazard|*|*', 'warning|*|*', 'arena|*|*', 'ring|riderHit|*']);
    try {
      installMarks();
      installMarks();
      for (const [kind, look, painter] of MARK_ROWS) expect(lookFor(kind, look === ANY ? 'circle.Heavy' : look, 'tell')).toBe(painter);
      expect(lookFor('ring', 'heal', 'tell')).toBeNull();
      expect(lookFor('enemy', 'x', 'y')).toBeNull();
    } finally {
      for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
    }
    expect(lookFor('hazard', 'circle.Heavy', 'tell')).toBeNull();
  });
});

describe('the source', () => {
  it('reads no wall clock and no chance, and types no colour of danger', () => {
    const dir = new URL('../../../src/world/marks/', import.meta.url);
    const files = readdirSync(dir).filter((f) => f.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(3);
    for (const f of files) {
      const text = readFileSync(new URL(f, dir), 'utf8');
      expect(text, f).not.toMatch(/Math\.random|Date\.now|new Date|performance\.now|setTimeout|setInterval|requestAnimationFrame/);
      // The danger colours are the plan's table's: none is typed here.
      for (const c of Object.values(n.palette)) expect(text.toLowerCase(), f).not.toContain(c.toString(16).padStart(6, '0'));
    }
  });
});
