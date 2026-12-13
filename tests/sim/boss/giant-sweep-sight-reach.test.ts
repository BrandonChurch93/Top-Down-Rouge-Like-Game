// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 15, the first of the second pass (the keeper's row
// O3041; the lead's br192 of Dec 11, 2026): one line of src/sim/boss/index.ts that a change stood on through
// the lists, held here by scenes that turn red with that change (MEASURED, see the record). Tests alone; no
// line of src.
//
// A PLACE ON A LINE OF SIGHT PAST A PROP IS REACHED BY THE STRAIGHT RIDE, AND HIS WHOLE REACH COUNTS FOR IT
// (game-plan/ENEMIES-bosses.md l.144: the knight gets out "by a path clear of the ring wall, map walls, solid
// blocks and every mark live then"; the module's nearest clear place: "The straight way there, for his body
// less the arithmetic's own width: a line of sight itself is clear"). The line from the knight that touches a
// prop grown by his body is a straight way clear for his body: he rides it without a stride lost. The
// sweep's change took the straight way for his body AND the arithmetic's width more (`body - EDGE` to `+`):
// every place on a line of sight was then counted as one with a solid in its way, the ride to it slid round
// the solid and counted in whole strides rounded down, and a way that his reach reaches by a part of a
// stride was refused. It stood because the scenes of the lists that ride a line of sight
// (giant-sweep-sight-lines.test.ts) find the way by a search over a grid that is forgiven a few of its steps,
// more than a stride.
//
// THE SCENES: the knight in a round mark whose middle lies a little behind him, so that its nearest edge
// lies ahead; a round prop ahead of him, on his way or turned a little off it, touching his body or a gap
// from it. The place is worked out here by the plan's own geometry, not taken from the module: of the two
// lines from him that touch the prop grown by his body, the one that leaves the mark (grown by half the safe
// gap) sooner, and the point where it does. ASKED: with a reach that brings his pivot within half the clear
// width of that place and an eighth of a stride over, there is a way; with a stride more, there is a way.
// NOT ASKED: that there is none with less (a way round the prop may be shorter than the line of sight; where
// the module is shy of it is the keeper's row O3090, its cure the module's owner's).
//
// No number of the game is typed: each is read by name from the data. The turns, the gaps and the lengths
// of the scenes are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { FRAME } from '../../../src/sim/boss/index';
import { solidCircle } from '../../../src/sim/contract/index';
import type { Shape, Vec } from '../../../src/sim/contract/index';
import { at, bossFixture, enter } from './helpers';

/** The limit of a test of this file, in ms: a fixture a scene, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The scenes' own grid: the way the knight looks out, off the axes; the prop's turn off that way; its gap from his body, in L. */
const TILTS = [5 / 16, 2 + 1 / 10] as const;
const TURNS = [0, 1 / 8, -1 / 8, 1 / 4] as const;
const GAPS_L = [0, 1 / 8, 1 / 2] as const;
/** How far behind the knight the mark's middle lies, and how far the mark reaches past the prop and his body, in L: the test's own. */
const BEHIND_L = 1 / 4;
const PAST_L = 1;
/** The part of a stride his reach is over the place's distance: the test's own. */
const OVER = 1 / 8;
/** Where the boss stands, out of the scene: behind the knight on the line of his way, in the ring's radii from its middle. The test's own. */
const BOSS_OUT = 4 / 5;
/** How far behind the ring's middle the knight stands, in the ring's radii. The test's own. */
const KNIGHT_OUT = 1 / 8;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

type Kind = 'small' | 'medium';

describe('a place on a line of sight past a prop is his by the straight ride, to a part of a stride (ENEMIES-bosses.md l.144; sweep 15 of O3041)', () => {
  for (const kind of ['small', 'medium'] as const satisfies readonly Kind[]) {
    it(`a ${kind} prop ahead of the knight, on his way out and turned off it, touching him and a gap away: with a reach an eighth of a stride over the place where the line that touches the prop leaves the mark, he has a way; with a stride more, too`, () => {
      let scenes = 0;
      for (const tilt of TILTS) {
        for (const turn of TURNS) {
          for (const gap of GAPS_L) {
            const what = `tilt ${tilt}, turn ${turn}, gap ${gap}`;
            const f = bossFixture();
            const body = enter(f, 0);
            const fight = f.state.boss!;
            const ring = fight.ring!;
            body.pos = at(ring, tilt + Math.PI, ring.r * BOSS_OUT);
            body.prev = { ...body.pos };
            const n = f.data.number;
            const stride = n('knight_ride_speed_L_s') / f.data.stepHz;
            const his = n('rider_body_radius_L');
            const propR = n(kind === 'small' ? 'prop_small_radius_L' : 'prop_medium_radius_L');
            const fromDamage = n('boss_safe_gap_L') / 2;
            const half = n('way_out_clear_L') / 2;
            // He stands behind the ring's middle on his way out, so that the place ahead has the ring's room; the boss far behind him.
            const knight = at(ring, tilt + Math.PI, ring.r * KNIGHT_OUT);
            expect(away(body.pos, knight), what).toBeGreaterThan(body.radius + his + half);
            // The mark: its middle a little behind him, its edge past the prop and his body.
            const middle = at(knight, tilt + Math.PI, BEHIND_L);
            const mark: Shape = { kind: 'circle', x: middle.x, y: middle.y, r: (propR + his) * 2 + PAST_L };
            const kept = mark.r + fromDamage;
            const prop = at(knight, tilt + turn, his + propR + gap);
            f.state.field.solids = [{ id: 1, class: kind, shape: solidCircle(prop.x, prop.y, propR) }];
            // The scene's own ground: the prop shuts his straight way to the mark's nearest edge.
            const ahead = { x: Math.cos(tilt), y: Math.sin(tilt) };
            const along = (prop.x - knight.x) * ahead.x + (prop.y - knight.y) * ahead.y;
            const off = Math.abs((prop.x - knight.x) * ahead.y - (prop.y - knight.y) * ahead.x);
            expect(along, what).toBeGreaterThan(0);
            expect(along, what).toBeLessThan(kept - BEHIND_L);
            expect(off, what).toBeLessThan(propR + his);
            // The two lines from him that touch the prop grown by his body, and where each leaves the mark grown by half the safe gap.
            const grown = propR + his;
            const bearing = Math.atan2(prop.y - knight.y, prop.x - knight.x);
            const open = Math.asin(Math.min(1, grown / away(prop, knight)));
            let far = Infinity;
            let place: Vec | null = null;
            for (const side of [1, -1]) {
              const u = { x: Math.cos(bearing + side * open), y: Math.sin(bearing + side * open) };
              const ox = knight.x - middle.x;
              const oy = knight.y - middle.y;
              const b = ox * u.x + oy * u.y;
              const t = Math.sqrt(b * b - (ox * ox + oy * oy - kept * kept)) - b;
              if (t < far) {
                far = t;
                place = { x: knight.x + u.x * t, y: knight.y + u.y * t };
              }
            }
            expect(place, what).not.toBeNull();
            // The place is clear of the prop by half the clear width and more, and the clear disk round it lies whole inside the ring.
            expect(away(place!, prop) - propR, what).toBeGreaterThan(half + stride);
            expect(away(place!, ring), what).toBeLessThan(ring.r - half - stride);
            const tellOf = (reach: number): number => n('boss_reach_margin_s') + reach / n('knight_ride_speed_L_s');
            // His pivot within half the clear width of the place, and an eighth of a stride over.
            const reach = far - half + stride * OVER;
            expect(reach, what).toBeGreaterThan(stride);
            expect(FRAME.wayOut(f.state, f.ctx, fight, knight, tellOf(reach), [mark]), `${what}: an eighth of a stride over`).toBe(true);
            expect(FRAME.wayOut(f.state, f.ctx, fight, knight, tellOf(reach + stride), [mark]), `${what}: a stride more`).toBe(true);
            scenes += 1;
          }
        }
      }
      expect(scenes).toBe(TILTS.length * TURNS.length * GAPS_L.length);
    });
  }
});
